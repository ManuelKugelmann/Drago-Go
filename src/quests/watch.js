// The daily goals on this device: the quest keeper wired to storage, the event bus and the game's own rules.
import { levelChoices } from '../adventure/rules.js';
import { mayDraw, ripeNow, validFarm } from '../care/crops.js';
import { MAX_FOOD, START_FOOD, addFood } from '../care/food.js';
import { ISLANDS } from '../data/islands.js';
import { CHORES_PER_DAY, FIRST_DAY, QUESTS, QUESTS_PER_DAY } from '../data/quests.js';
import { emit, on } from '../events.js';
import { gamesFor } from '../games/games.js';
import { earnStars } from '../garden/earn.js';
import { homeCards } from '../home/view.js';
import { load, update } from '../storage/storage.js';
import { reachable } from '../unlock/rules.js';
import { whatIsOpen } from '../unlock/unlock.js';
import { crystalNow, learned } from './crystal.js';
import { createQuestKeeper } from './keeper.js';

// What can be reached today, from what is stored right now.
async function possible() {
    const [{ dinnerNow }, { litteredRooms }] = await Promise.all([import('../errand/needs.js'), import('../clear/littered.js')]);
    const [friends, records, food, treats, grade, adventure, farm, dinner, litter] = await Promise.all([load('friends', []), load('care', {}), load('food', START_FOOD), load('treats', {}), load('grade', 1), load('adventure', {}), load('farm', null), dinnerNow(), litteredRooms()]);
    const saves = adventure ?? {};
    // a crystal can be found where a dragon may go and has not found it yet
    const hides = (friend) => levelChoices(ISLANDS, saves[friend.id], Object.keys(saves).filter((id) => id !== friend.id).map((id) => saves[id])).some((place) => place.open && !place.crystal);
    const now = Date.now(), cards = homeCards(friends, records, now), offers = (id) => cards.some((card) => gamesFor(card.friend, grade).some((game) => game.id === id));
    return reachable({
        friend: cards.length > 0,
        hungry: cards.some((card) => card.canFeed),
        game: cards.some((card) => gamesFor(card.friend, grade).length > 0),
        room: (Number(food) || 0) + 5 <= MAX_FOOD,
        crystal: cards.some((card) => hides(card.friend)),
        gems: offers('gems'),
        tidy: offers('tidy'),
        meal: dinner.length > 0,
        litter: cards.length > 0 && litter.length > 0,
        field: cards.length > 0 && mayDraw(validFarm(farm, now), now),
        ripe: ripeNow(validFarm(farm, now), now, { food, treats }),
    }, await whatIsOpen());
}

const FEEDS = ['task:solved', 'game:won']; // what counts as learned today

export const questKeeper = createQuestKeeper({
    load, update, on, emit, earnStars, possible,
    now: () => Date.now(),
    pool: QUESTS, perDay: QUESTS_PER_DAY, chores: CHORES_PER_DAY, startFood: START_FOOD, addFood, firstDay: FIRST_DAY.goals,
});

/** How the ember crystal of learning is now (crystal.js). */
export const learningCrystal = async () => crystalNow(await load('flame', null), Date.now());
async function charge() {
    const now = Date.now();
    let before = null, after = null, one = null;
    await update('flame', null, (stored) => {
        one = learned(stored, now);
        [before, after] = [stored, one.state].map((state) => crystalNow(state, now));
        return one.state;
    });
    if (one.grown || one.cracked || one.full) (await import('./crystal-pop.js')).popCrystal(before, after);
}

let stop = null;
/** Starts counting towards the daily goals and the crystal. Call once when the app starts; calling it again changes nothing. */
export function startQuests() {
    if (stop) return;
    const stops = [questKeeper.start(), ...FEEDS.map((event) => on(event, () => charge().catch((error) => console.warn(error))))];
    stop = () => stops.forEach((one) => one());
}
