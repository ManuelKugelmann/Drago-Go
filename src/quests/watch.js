// The daily goals on this device: the quest keeper wired to storage, the event bus and the game's own rules.
import { MAX_FOOD, START_FOOD, addFood } from '../care/food.js';
import { QUESTS, QUESTS_PER_DAY, QUEST_BERRIES } from '../data/quests.js';
import { emit, on } from '../events.js';
import { gamesFor } from '../games/games.js';
import { earnStars } from '../garden/earn.js';
import { homeCards } from '../home/view.js';
import { load, update } from '../storage/storage.js';
import { createQuestKeeper } from './keeper.js';

// What can be reached today, from what is stored right now.
async function possible() {
    const [friends, records, food, grade] = await Promise.all([load('friends', []), load('care', {}), load('food', START_FOOD), load('grade', 1)]);
    const cards = homeCards(friends, records, Date.now());
    return {
        friend: cards.length > 0,
        hungry: cards.some((card) => card.canFeed),
        game: cards.some((card) => gamesFor(card.friend, grade).length > 0),
        room: (Number(food) || 0) + 5 <= MAX_FOOD,
    };
}

export const questKeeper = createQuestKeeper({
    load, update, on, emit, earnStars, possible,
    now: () => Date.now(),
    pool: QUESTS, perDay: QUESTS_PER_DAY, berries: QUEST_BERRIES, startFood: START_FOOD, addFood,
});

let stop = null;
/** Starts counting towards the daily goals. Call once when the app starts; calling it again changes nothing. */
export function startQuests() {
    stop ??= questKeeper.start();
}
