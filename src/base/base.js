// The dragons' home. Seen from far it is one hollow world under ground with an opening for every cavern (hollow/); the child taps one and
// the camera flies into it: a world of its own that fills the window, with the dragons that live there (world/). Tapped again, a dragon comes to the front and says what it would like.
import './base.css';
import { openPhoto } from '../ar/photo.js';
import { openBook } from '../book/book.js';
import { openAdventure } from '../adventure/adventure.js';
import { DISCOVERIES, GLAD, keepsakeText, KIN, kinText, pastimeLine, PASTIMES, SIGNS, TEXTS, undugText } from '../data/base.js';
import { NATURE_CHAPTERS } from '../data/natureLessons.js';
import { CATEGORIES } from '../data/dragons.js';
import { between, callText, inOrder, spokenFrom, wantOf } from '../care/calls.js';
import { IN_HOLLOW } from '../data/calls.js';
import { nowAndThen } from '../kit/now-and-then.js';
import { setArt } from '../art.js';
import { topScreen } from '../back.js';
import { count, fly } from '../motion.js';
import { READING } from '../data/reading.js';
import { STORY } from '../data/story.js';
import { ISLANDS } from '../data/islands.js';
import { RIBBON_TEXT } from '../data/ribbons.js';
import { WORLDS } from '../data/worlds.js';
import { natureOf } from '../dragons/canvas.js';
import { emit, on } from '../events.js';
import { askBetween, mayAsk, tasksFirst } from '../between.js';
import { GAMES, gamesFor, playGame } from '../games/games.js';
import { createHand } from '../games/hand.js';
import { sayGameMissing } from '../games/missing.js';
import { earnStars, earnedStars } from '../garden/earn.js';
import { somethingRipe, visitFarm } from '../farm/visit.js';
import { openGarden } from '../garden/garden.js';
import { spent as spentOnGarden, validGarden } from '../garden/rules.js';
import { missingText } from '../garden/view.js';
import { NO_FRIENDS_TEXT, REPLIES, basketText, createKeeper } from '../home/keeper.js';
import { askTask } from '../home/task.js';
import { TASK_TEXT } from '../data/taskWords.js';
import { openLessons } from '../lessons/lessons.js';
import { natureChapter } from '../tasks/nature.js';
import { asked, closed as notYet, practice } from '../storage/learned.js';
import { openQuests } from '../quests/quests.js';
import { cookDinner, goShopping, toMarket } from '../errand/errand.js';
import { dinnerNow, errandCall } from '../errand/needs.js';
import { goalCall, goalNews, goalWish } from '../quests/telling-now.js';
import { questKeeper } from '../quests/watch.js';
import { load, save, update } from '../storage/storage.js';
import { isOpen as isKnown, nextToShow, withShown } from '../unlock/rules.js';
import { keepShown, knownNow } from '../unlock/unlock.js';
import { today } from '../storage/today.js';
import { homeLayout, roomsIn } from './layout.js';
import { asksToShop, isCured, needSigns, wantsBerry } from './needs.js';
import { createRubbleBook } from '../clear/book.js';
import { eggFromFar } from '../hatch/far.js';
import { createHatchery } from '../hatch/hatchery.js';
import { createEgg } from './world/egg.js';
import { allHits, hitsLeft, strike } from '../clear/heap.js';
import { COATS, HEAPS_IN } from '../data/rubble.js';
import { baseBalance, closedRooms, dig, discover, farthest, found, homeNow, isOpen, keepsakes, relit, roomLights, tasksLeft, validBase } from './rules.js';
import { restWhenHidden, showTime } from './ambience.js';
import { carryBerries } from './carry.js';
import { element } from './dom.js';
import { middleOf, showHearts, throwBerry } from './feeding.js';
import { loadThings } from './painted.js';
import { createHollow } from './hollow/hollow.js';
import { bedtimeHint, eveningWords, sleepinessNow } from '../care/evening.js';
import { awayId } from '../care/exploring.js';
import { EGG_PLACE, EGG_TEXT } from '../data/egg.js';
import { exploreLine } from '../data/explore.js';
import { WHICH_WAY } from '../data/ways.js';
import { meetOnLedge } from './ledge.js';
import { appear } from '../kit/appear.js';
import { darken, lighten } from '../kit/darkness.js';
import { kitMark } from '../kit/kit.js';
import { tellHome } from '../map/outdoors.js';
import { nearShot } from '../kit/pan.js';
import { asSignpost, lightSigns, titleSign } from '../signpost.js';
import { waysFor } from '../station/journey.js';
import { darkNow, inSunlight, timeNow } from '../sunset.js';
import { thingSvg } from './things.js';
import { wishes } from './wishes.js';
import { brooding } from './world/room.js';
import { flyBetween, visitCavern } from './world/visit.js';

const GLIMPSE_MS = 1200; // longer the painting is not waited for: the home opens with the glimpse of it, and its openings can be tapped
const HOME = 'Drachenhöhle'; // the name of all caverns together, on the sign
const TASKS_IN_A_RUN = 5; // when a dragon asks to learn
const SNOW_WAITS = 1200; // ms at most
const TOY = 'toy-'; // and the game: a toy that lies ready in a cavern
const NATURE = 'nature-'; // and the chapter: something out of nature there
const EAT_SECONDS = 3.4; // the live dragon takes about this long for a berry; a change of its size would interrupt it
const CHEER_SECONDS = 2.4, BOARD_SECONDS = 5;
const FEW_WORDS = 30; // letters of a caption that find room between the basket and the board (base.css)
/** How a care mood looks on the dragon. */
const RIG_MOOD = { happy: 'happy', hungry: 'grumpy', curious: 'curious', sick: 'sleepy' };
const STORY_GAME = GAMES.find(({ id }) => id === 'story'); // what a tired dragon asks for
/** While snow lies outside, the snow behind a game is worked out before it opens. */
const FRONT_ASIDE = 9; // px that the rock in front goes aside while the child looks from the middle of the cavern to its edge (base.css: it goes on so far beyond the window)
const DROP_REACH = 26; // px around an opening where a dropped berry still means it
/** In each of them the dragons are up to something else (layout.js). */
const partOfDay = (time = timeNow(), hour = new Date().getHours()) => `${today()}/${time !== 'day' ? time : hour < 11 ? 'morning' : hour < 14 ? 'noon' : 'afternoon'}`;
const LEVELS = ISLANDS.map((island) => island.id);
const FIELD = 'field', EGG = 'egg', GOALS = 'goals', SHOP = 'shop'; // who calls when something is ripe on the farm, for the egg in the nests, for what there is to do today, and when something has to be bought
const LIT = { from: 0.5, to: 0.8 }; // so much of the light is in a cavern that has no lantern yet, before and after all is cleared away

// A thing that can be tapped: its picture and a name for screen readers.
function thingButton(id, label, state) {
    const button = element('button', `base-thing base-${id}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.innerHTML = thingSvg(id, state);
    return button;
}

/**
 * Opens the home over the map. Resolves when the child leaves it: by the signpost, or through one of the great gates; then with the land it leads to, and in the dark (kit/darkness.js).
 * to: the id of a friend or of a cavern (ROOMS): the way leads straight there.
 * berry: the child comes from the basket on the map: the way leads straight to the dragon that wants a berry most.
 * todo: what the child has tapped on the list of today (`go` in data/quests.js): the way leads there.
 */
export async function openBase({ berry = false, to = null, todo = null } = {}) {
    loadThings(); // nobody waits for them: what comes later is painted in its place then (late.js)
    const keeper = await createKeeper({ load, update, earnStars, emit });
    // who has come up from an adventure through a cave has found the way to it (older games kept that cave by itself)
    const wayFound = () => update('base', null, (stored) => found(validBase(stored), 'sea'));
    if (await load('cave', null)) { await wayFound(); await save('cave', null); }
    const [earnedAtOpen, gardenAtOpen, homeAtOpen, adventureAtOpen, keptAtOpen, cavesAtOpen, knowsWay] = await Promise.all([earnedStars(), load('garden', null), load('base', null), load('adventure', null), load('keepsakes', null), load('caves', []), load('homeShown', {})]);
    const [rubble, hatchery, knownAtOpen] = await Promise.all([createRubbleBook({ load, update, today }), createHatchery({ load, update }), knownNow()]);

    return new Promise((done) => {
        tellHome(true);
        const screen = element('div', 'base moves');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', HOME);
        const { node: sign, name, stars: purse } = titleSign(HOME), way = Object.assign(element('button', 'base-way', SIGNS.exit), { type: 'button' }), board = element('p', 'base-board'), front = element('div', 'base-front');
        board.setAttribute('role', 'status');
        asSignpost(way);
        lightSigns(screen, darkNow());
        const signs = element('div', 'base-signs top-signs');
        signs.append(sign);
        screen.append(signs, way, board, front);

        let residents = [], rooms = []; // who lives here, the neediest first, and the caverns with those who are in them (layout.js)
        let doors = null; // where the openings are on the screen (hollow/window.js)
        let known = knownAtOpen; // what the child has been shown of the game (unlock/rules.js)
        let [due, beside] = ['home', 'dragon'].map((where) => nextToShow(known, earnedAtOpen, where, homeNow(homeAtOpen, known).done)), ahead = null, posing = null; // what is shown to it at this visit, in the main cavern or by a dragon that has come; { friend, room, text, way }: the one that stands before the stones it wants to have cleared, or before a way to the market, or, way null, before all of them; who asks for a photo
        const withKnown = (stored) => homeNow(stored, known), may = (id) => isKnown(known, home.done, id);
        let home = withKnown(homeAtOpen); // what is discovered
        let stars = Math.max(0, earnedAtOpen - spentOnGarden(validGarden(gardenAtOpen))); // earned stars that the garden has not spent
        let inside = null, cavern = null, clearing = null, broods = false; // the cavern the child is in: its id, what world/visit.js gives, what lies about there (world/clearing.js), and whether a nest there is kept for the egg
        let part = 0; // a cavern with more dragons than places goes on farther back: which part the child is in
        let staying = new Map(); // friend id -> cavern: while the child is there nobody moves out of it
        let chosen = null, partner = null; // the dragon that has come to the child: its id, and world/partner.js, or ledge.js where no world can be drawn
        let wantsOut = false; // the child asked to go back while something was going on
        let returns = false, meant = null; // the view is on its way out of a cavern, and where the child has asked to go meanwhile
        let dark = 0; // of darkNow()
        let crystals = keepsakes(adventureAtOpen, LEVELS); // the glitter crystals found in the adventures
        let doneToday = []; // what there is to do today: which of it is done
        let emberLantern = keptAtOpen?.[STORY.keepsake] === true; // the keepsake of the adventure's last place hangs in the kitchen
        let gone = null; // the one dragon that has gone exploring (care/exploring.js)
        let boardTimer = 0, closed = false, busy = false, news = null; // news: what is told when the child is back in the home
        const cured = new Map(); // dragons that became well a moment ago, and what they say to that
        const readTo = new Set(); // dragons that fell asleep over a story this evening
        const turns = new Map(); // which game the chest gives next, who is next on the ledge

        const now = () => Date.now();
        const residentOf = (id) => residents.find((one) => one.friend.id === id);
        const roomOf = (id) => rooms.find((room) => room.id === id);
        const homeOf = (id) => rooms.find((room) => room.friends.includes(id));
        /** What it does where it is; null while it needs something. */
        const pastimeOf = (resident) => (resident.mood === 'happy' && !isTired(resident) ? PASTIMES[homeOf(resident.friend.id)?.view] ?? null : null);
        const nextOf = (key, all) => { const turn = turns.get(key) ?? 0; turns.set(key, turn + 1); return all[turn % all.length]; };

        const goneLine = () => exploreLine('away', residentOf(gone).friend.name);
        async function lookWhoIsAway() {
            const id = await awayId();
            if (id === gone || closed) return;
            gone = id;
            settle();
            if (gone != null && chosen === gone) stepBack();
        }

        // ---------- stars and words ----------

        // Stars are shared with the garden, which may have spent some since we last looked.
        async function readPurse(from) {
            const [earned, garden, stored] = await Promise.all([earnedStars(), load('garden', null), load('base', null), hatchery.reload(), rubble.reload()]);
            stars = Math.max(0, earned - spentOnGarden(validGarden(garden)));
            home = withKnown(stored);
            showPurse(from);
        }
        // from: what has earned new stars; one of them flies from there to the others.
        function showPurse(from = null) {
            const left = baseBalance(stars, home), number = purse.querySelector('.base-stars-count');
            purse.setAttribute('aria-label', `${left} Sterne`);
            if (!number) { purse.innerHTML = `${kitMark('star', '⭐')} <span class="base-stars-count">${left}</span>`; return; }
            if (from && left > Number(number.textContent)) fly(from, purse.firstElementChild);
            count(number, left);
        }

        function tell(text) {
            clearTimeout(boardTimer);
            board.textContent = text;
            board.classList.toggle('base-long', text.length > FEW_WORDS || window.innerWidth < 340);
            if (text) board.style.setProperty('--under', `${Math.round(sign.getBoundingClientRect().bottom) + 5}px`); // the sign is higher where more hangs on it
            board.classList.toggle('base-show', !!text);
            if (text) boardTimer = setTimeout(() => board.classList.remove('base-show'), BOARD_SECONDS * 1000);
        }

        // ---------- who is where, and how it looks ----------

        // In the evening they yawn and want a story, nothing else, and then they fall asleep, the little ones first (care/bedtime.js). Who sleeps is left to sleep.
        const lateFor = ({ friend }) => sleepinessNow(keeper.grade, friend.growth), isTired = (resident) => lateFor(resident) !== 'awake';
        const asleep = (resident) => lateFor(resident) === 'asleep' || (readTo.has(resident.friend.id) && isTired(resident));
        const sleeps = (id) => asleep(residentOf(id)), tellSleeps = (id) => tell(eveningWords().asleep.replace('{name}', residentOf(id).friend.name));
        /** Why no dragon does anything with the child just now. */
        const nobodyText = () => (!residents.length ? NO_FRIENDS_TEXT : residents.some((one) => !asleep(one)) ? eveningWords().done : eveningWords().home.late);
        // A dragon that needs nothing is as it is by nature: proud, shy, curious ...
        const lookOf = (resident) => ({ growth: resident.friend.growth, fed: resident.friend.fed, mood: asleep(resident) ? 'sleepy' : isTired(resident) ? 'tired' : resident.mood === 'happy' ? natureOf(resident.friend) : RIG_MOOD[resident.mood] });
        /** Who comes to the child or lends a hand is awake: one that dozed in its nest because it lacks something only yawns. */
        const upOf = (resident) => { const look = lookOf(resident); return look.mood === 'sleepy' && !asleep(resident) ? { ...look, mood: 'tired' } : look; };
        const stateOf = (id) => {
            const resident = residentOf(id), { berry: hungry, slate, resting } = needSigns(resident), late = lateFor(resident), rests = asleep(resident);
            return { friend: resident.friend, resident, needs: rests ? [] : [hungry && 'food', late === 'tired' ? 'energy' : slate && 'learning'].filter(Boolean), resting, asleep: rests, gone: id === gone, look: `${rests ? 'asleep' : isTired(resident) ? late : resident.mood}/${resident.level}/${resident.friend.fed}` };
        };

        const hollow = createHollow({ host: screen, optionsOf: lookOf, onOpen: (room) => andThen(() => openRoom(room)), onWay: (id) => andThen(() => takeWay(id)), onDragon: (id) => andThen(() => { tell(''); learnt('tap'); if (id === ahead?.friend) follow(); else if (id === FIELD) goOut(visitFarm); else if (id === SHOP) shop(); else if (id === GOALS) openToday(); else if (id === EGG) openRoom(roomOf(EGG_PLACE.room)); else if (id === gone) tell(goneLine()); else call(id); }), onMoved: () => { learnt('move'); leanFront(); } });
        screen.prepend(hollow.node);

        const workOf = (room) => DISCOVERIES.find((one) => one.room === room.id), mayWork = (work) => isOpen(home, work.id) && (!work.shown || known.includes(work.id));
        const facts = () => ({
            friendOf: stateOf,
            left: (id) => { const work = workOf({ id }); return tasksLeft(home, work.id) / allHits(HEAPS_IN[work.id]); },
            ready: (id) => mayWork(workOf({ id })),
            lights: roomLights(home),
            nameOf: (room) => (room.state === 'rock' ? '' : room.name),
            labelOf: (room) => (room.state === 'rock' ? undugText(room, CATEGORIES[room.kind]?.name) : room.state === 'work' ? `${workOf(room).name}${workOf(room).cost ? `, ${workOf(room).cost} Sterne` : ''}` : `${room.name}${room.friends.length ? `: ${room.friends.map((id) => residentOf(id).friend.name).join(', ')}` : ''}`),
        });

        // Now and then one of them calls out of its cavern what it would like; a tap on that leads to it.
        const wantsNow = () => inOrder(residents.filter((one) => one.friend.id !== gone).map((one) => ({
            id: one.friend.id, want: asleep(one) ? null : wantOf(Object.fromEntries(['food', 'learning', 'play', 'explore'].map((need) => [need, one[need] / 100])), lateFor(one)),
        })).filter(({ want }) => want !== 'explore' || may('sea')));
        const calling = nowAndThen({
            ...IN_HOLLOW,
            hide: () => hollow.call(null),
            async show(turn) {
                const [ripe, goal, lacks] = await Promise.all([somethingRipe(), goalCall(turn), errandCall(turn)]);
                if (busy || cavern || partner || document.hidden || topScreen() !== screen) return false;
                if (ahead) return askAhead();
                const up = residents.filter((one) => one.friend.id !== gone && lateFor(one) === 'awake').map((one) => homeOf(one.friend.id).id);
                let all = wantsNow().map(({ id, want }) => ({ id, want, rooms: [homeOf(id).id] }));
                if (hatchery.lies() && up.length) all.push({ id: EGG, want: 'egg', rooms: spokenFrom(EGG_PLACE.room, up) });
                if (ripe && up.length) all.push({ id: FIELD, want: 'ripe', rooms: spokenFrom('gate', up) });
                if (goal && up.length) all.push({ id: GOALS, want: 'goal', words: goal, rooms: spokenFrom('nook', up) });
                if (lacks && up.length) all = between(all, { id: SHOP, want: 'shop', rooms: spokenFrom('pantry', up) });
                return all.some((_, i) => { const { id, want, rooms: from, words } = all[(turn + i) % all.length], text = words ?? callText(want, turn); return from.some((room) => hollow.call({ id, want, room, text })); });
            },
        });

        let eggSeen = '';
        /** The egg as it is now lies in the opening of the nests. */
        async function showEgg() {
            const dragon = hatchery.lies() ? hatchery.dragon() : null, warmth = dragon && hatchery.warmth(now()), seen = dragon ? [dragon.seed, warmth.embers, warmth.lost].join() : '';
            if (seen === eggSeen) return;
            eggSeen = seen;
            const picture = dragon && await eggFromFar(dragon.category, dragon.seed, warmth);
            if (seen === eggSeen) hollow.egg(picture);
        }

        /** The light of the hour on all there is. */
        function shine(next) {
            dark = next;
            showTime(screen, dark);
            lightSigns(screen, dark);
            hollow.hour(dark);
            cavern?.look(dark);
        }

        /** Reads who lives here and how they feel, and shows it. */
        function settle() {
            const before = new Map(residents.map((one) => [one.friend.id, one.mood]));
            residents = keeper.residents(now());
            for (const one of residents) if (isCured(before.get(one.friend.id), one.mood)) cured.set(one.friend.id, GLAD[before.get(one.friend.id)]);
            rooms = homeLayout(residents.map((one) => ({ ...one, tired: isTired(one) })), closedRooms(home), staying, partOfDay(), ahead);
            hollow.show({ rooms, ways: waysFor(keeper.grade, may), facts: facts() });
            showEgg().catch((error) => console.warn(error));
            if (cavern) showCavern();
            const basket = front.querySelector('.base-basket');
            if (basket) basket.firstElementChild.outerHTML = thingSvg('basket', keeper.basket());
            // nobody lives here yet, or a dragon waits for a berry and the basket is empty: the way to the map shows itself
            way.classList.toggle('base-ready', !residents.length || (!keeper.hasFood() && !!wantsBerry(residents)));
            for (const id of cured.keys()) celebrate(id);
        }

        const thingState = { basket: keeper.basket, crystals: () => ({ found: crystals }), lantern: () => ({ color: roomLights(home)[inside] }) };
        const lanternsOf = (work) => work.looks.map((look) => ({ id: 'lantern', state: { color: look.color }, name: look.name, key: look.id }));
        let relighting = false; // the child chooses another light for the lantern that stands there
        function showCavern() {
            const work = roomOf(inside).state === 'work' ? workOf(roomOf(inside)) : null;
            cavern.dim(work ? lit(work) : 1);
            cavern.lantern(work || relighting ? null : roomLights(home)[inside] ?? null);
            if (work) { cavern.live([], tasksLeft(home, work.id) ? [] : lanternsOf(work)); return; }
            const room = roomOf(inside), places = roomsIn(room), list = room.friends.slice(part * places, (part + 1) * places).map((id) => {
                const one = stateOf(id);
                return { ...one, look: { mood: lookOf(one.resident).mood, pose: one.resting || isTired(one.resident) ? 'lie' : nextPose(id) }, label: one.gone ? goneLine() : one.asleep ? eveningWords().asleep.replace('{name}', one.friend.name) : `${one.friend.name}: ${pastimeOf(one.resident)?.says ?? one.resident.says}` };
            });
            if (relighting) { cavern.live(list, lanternsOf(workOf(room))); return; }
            const things = [...room.things.filter((id) => (id !== 'emberlamp' || emberLantern) && (id !== 'list' || may('market'))), ...(room.friends.length > places ? ['tunnel'] : [])];
            const toys = (room.toys ?? []).map((game) => ({ id: 'toy', key: `${TOY}${game}`, state: { game }, name: GAMES.find(({ id }) => id === game).name }));
            const nature = room.nature ? [{ id: 'nature', key: `${NATURE}${room.nature}`, state: { chapter: room.nature }, name: NATURE_CHAPTERS[room.nature].name }] : [];
            cavern.live(list, [...things.map((id) => ({ id, state: thingState[id]?.() })), ...toys, ...nature]);
        }
        /** Into the part of the cavern where a dragon lives (null: into the next one). */
        function goDeeper(id = null) {
            const { friends } = roomOf(inside), places = roomsIn(roomOf(inside)), to = id === null ? (part + 1) % Math.ceil(friends.length / places) : Math.max(0, Math.floor(friends.indexOf(id) / places));
            if (to === part) return;
            part = to;
            showCavern();
        }
        // some of them stand, some sit: always the same ones
        const nextPose = (id) => (homeOf(id).friends.indexOf(id) % 3 === 1 ? 'sit' : 'stand');

        // A dragon that is well again jumps for joy where it stands; the one at the front says so too.
        function celebrate(id) {
            const button = (cavern ? cavern.buttonOf(id) : hollow.standOf(id)) ?? null;
            if (!button || button.querySelector('.base-cheer')) return;
            button.insertAdjacentHTML('beforeend', `<span class="base-cheer">${kitMark('star', '★').repeat(3)}</span>`);
            const cheer = button.lastElementChild;
            setTimeout(() => { cheer.remove(); cured.delete(id); }, CHEER_SECONDS * 1000);
        }

        // ---------- the overview ----------

        const size = () => [screen.clientWidth, screen.clientHeight];
        let measured = '';
        function measure() {
            const [width, height] = size();
            if (measured === `${width}/${height}`) return;
            measured = `${width}/${height}`;
            const { front: high, doors: next } = hollow.measure(width, height);
            doors = next;
            screen.style.setProperty('--front', `${high}px`);
            leanFront();
        }
        /** The rock in front is the nearest layer: it goes farther aside than the cavern behind it. */
        function leanFront() { front.style.setProperty('--aside', `${(-FRONT_ASIDE * hollow.aside()).toFixed(1)}px`); }

        /** What is done today has a tick on the board in front. */
        const showGoals = async () => {
            doneToday = (await questKeeper.view()).goals.map(({ done: is }) => is);
            const notes = front.querySelector('.base-goals svg');
            if (notes) notes.outerHTML = thingSvg('goals', { done: doneToday });
        };
        /** What stands in front: the basket, and the board with what there is to do today. */
        function showLedge() {
            const basket = thingButton('basket', SIGNS.basket, keeper.basket());
            carryBerries(basket, {
                screen, thing: () => { const { food, treats } = keeper.basket(); return food ? 'berry' : treats[0]; }, canCarry: () => !busy && keeper.hasFood() && residents.length > 0, missed: () => tell(TEXTS.dropBerry),
                at: (x, y) => hungriest(roomOf(hollow.doorAt(x, y, DROP_REACH))?.friends ?? []), give: (id, from) => feedDragon(id, from),
            }); // first, so the end of a carry is not taken for a tap
            basket.addEventListener('click', () => {
                if (!keeper.hasFood() || !residents.length) tell(residents.length ? basketText(0) : `${basketText(keeper.basket().food)} ${NO_FRIENDS_TEXT}`);
                else call(hungriest());
            });
            const rocks = ['left', 'right'].map((side) => { const rock = element('i', `base-rock ${side}`); setArt(rock, `base/front-${side}`); return rock; }), board = thingButton('goals', SIGNS.goals, { done: doneToday });
            board.append(element('span', 'base-word', TEXTS.today));
            board.addEventListener('click', () => openToday());
            front.replaceChildren(...rocks, basket, board);
            showGoals().catch((error) => console.warn(error));
        }

        /** Who of them (or of all) wants a berry most, or null. */
        function hungriest(ids = null) {
            const there = residents.filter((one) => one.friend.id !== gone && !asleep(one) && (!ids || ids.includes(one.friend.id)));
            return (wantsBerry(there) ?? there.find((one) => one.canFeed) ?? there[0])?.friend.id ?? null;
        }
        /** Who does something with the child where no dragon was chosen: one that is here, who needs it most first; else any other. yawning: also one that only wants a story now. */
        function helper(yawning = false) {
            const able = residents.filter((one) => one.friend.id !== gone && !(yawning ? asleep(one) : isTired(one)));
            return able.find((one) => inside && roomOf(inside).friends.includes(one.friend.id)) ?? able[0] ?? null;
        }

        async function toIsland() {
            const book = await load('adventure', null), able = residents.filter((one) => one.friend.id !== gone && !isTired(one)).map((one) => one.friend.id), id = farthest(book, able, LEVELS) ?? helper()?.friend.id;
            if (id) adventureWith(id); else tell(nobodyText());
        }

        // A hand shows at first that an opening is tapped, the one where a dragon lives; and, once the child knows that, that there is more of the cavern than one sees, there and inside.
        // Whoever has done it knows it for good.
        const knows = { ...knowsWay };
        const hand = createHand(screen);
        const toDoor = () => {
            const [width, height] = size(), door = residents.map((one) => hollow.buttonOf(homeOf(one.friend.id)?.id)?.getBoundingClientRect()).find((box) => box && box.left > 0 && box.right < width && box.top > 0 && box.bottom < height);
            return !door || cavern || busy || hollow.waits() ? null : { points: [[door.left + door.width / 2, door.top + door.height * 0.6]], taps: true };
        };
        const toMove = () => {
            const [width, height] = size(), [across, down] = hollow.seenPart();
            if (cavern || busy || hollow.waits() || Math.min(across, down) > 0.85) return null;
            return { points: down <= across ? [[width / 2, height * 0.3], [width / 2, height * 0.62]] : [[width * 0.72, height / 2], [width * 0.28, height / 2]] };
        };
        const toLookRound = () => {
            const [width, height] = size();
            return cavern?.goesOn() && !busy && !partner && !clearing ? { points: [[width * 0.74, height * 0.4], [width * 0.26, height * 0.4]] } : null;
        };
        /** first: nothing else is going on, so there is time for something new. */
        async function showHow(first = true) {
            if (residents.length && !knows.tap) hand.show(toDoor, 1200);
            else if (!(first && await showNew()) && knows.tap && !knows.move) hand.show(toMove, 1200);
        }
        function learnt(what) {
            if (knows[what]) return;
            knows[what] = true;
            hand.hide();
            save('homeShown', knows).catch((error) => console.warn(error));
        }

        // ---------- what the child has not met yet (data/unlocks.js) ----------

        /** It has been shown: from now on it is there. */
        function met(id) {
            if (!known || known.includes(id)) return;
            if ([due?.id, beside?.id].includes(id)) due = beside = null; // one new thing a visit
            known = withShown(known, id);
            keepShown(id).catch((error) => console.warn(error));
        }
        /** In the main cavern: a star flies into the purse, or one of the dragons goes to stones that can be cleared now. What belongs to a dragon that has come is shown there (showBeside). -> whether there was something */
        async function showNew() {
            if (due && hollow.waits()) { // on a slow phone the child may be somewhere else by the time there is something to be seen: then it is shown another time
                await hollow.seen();
                if (closed || busy || cavern || partner) return true;
            }
            const who = due && helper(), work = who && DISCOVERIES.find((one) => one.id === due.id), { id, line, way: along } = due ?? {};
            if (!who) return false;
            met(id);
            if (work || along) {
                const lead = () => leadTo(work ?? { room: 'station', way: along }, line, (residents.find((one) => one.mood === 'happy' && one.friend.id !== gone && !isTired(one)) ?? who).friend.id);
                await (busy ? lead() : once(lead)); // on the way back from a cavern it belongs to that step
            } else { fly(hollow.standOf(who.friend.id), purse.firstElementChild); tell(`${who.friend.name}: ${line}`); }
            return true;
        }
        const askAhead = () => hollow.call({ id: ahead.friend, want: 'explore', room: ahead.room, text: ahead.text });
        async function leadTo({ room, way: along }, text, friend) {
            ahead = { friend, room, text, way: along };
            settle();
            const view = along === undefined ? hollow.viewOf(room) : hollow.viewOfWays();
            await flyBetween(hollow, hollow.camera, () => view);
            hollow.lookAt(view);
            askAhead();
            hand.show(() => { const box = ahead && !busy && (hollow.wayOf(ahead.way) ?? hollow.buttonOf(ahead.room)).getBoundingClientRect(); return box ? { points: [[box.left + box.width / 2, box.top + box.height * 0.5]], taps: true } : null; }, 1200);
        }
        /** It is tapped, or what it says: there it goes. */
        function follow() {
            const { room, way: along } = ahead;
            if (along) takeWay(along); else if (along === undefined) openRoom(roomOf(room)); else askAhead();
        }
        /** Out of a cavern, away from a dragon, to the ledge where the ways to the market begin; who comes along asks which one. */
        async function askWay(friend) {
            if (partner) await sendBack();
            if (cavern) await leaveCavern();
            if (friend) await leadTo({ room: 'station', way: null }, WHICH_WAY, friend.id); else tell(nobodyText());
        }
        /** by: of data/ways.js, or 'train'. The one that asked goes along, else whoever is awake. */
        function takeWay(by) {
            const friend = residentOf(ahead?.friend)?.friend ?? helper()?.friend ?? null;
            if (friend || by === 'train') goOut(() => toMarket({ friend, grade: keeper.grade, by })); else tell(nobodyText());
        }
        /** Something else is done now: it goes back to the others, the stones can be cleared at any time. */
        function leaveStones() {
            if (!ahead) return;
            ahead = null;
            hand.hide();
            hollow.call(null);
            settle();
        }

        /** Through the gate into the garden or straight onto the field: what was earned and picked there is counted here, too. */
        const goOut = (visit) => once(() => away(async () => { await visit(); await keeper.reload(); await readPurse(); }));
        /** The garden; its signpost to the market leads to the ways that begin in here. */
        const toGarden = async () => { let to = null; await goOut(async () => { to = await openGarden(); }); if (to === 'market') once(() => askWay(helper()?.friend)); };
        /** The shopping list: written in the kitchen, taken to the market. friend: who goes along; without one whoever is awake. */
        async function shop(friend = null, anyway = false) {
            let off = false;
            await goOut(async () => { const { goes, says } = await goShopping({ friend, anyway }); [off, news] = [goes, says]; });
            if (off) once(() => askWay(friend ?? helper()?.friend));
        }
        /** The pot: whoever is hungry gets a meal out of the basket; when all are full or it is empty, it is the game in the kitchen. */
        async function cook(friend) {
            const rows = await dinnerNow(), games = gamesFor(friend, keeper.grade);
            if (rows.length) goOut(() => cookDinner({ friend, rows })); else playWith(friend.id, games.find((game) => game.id === 'kitchen') ?? nextOf('chest', games));
        }
        /** What there is to do today: the lanterns over the evening hill, and then to the place of the one that was tapped. */
        async function openToday() {
            let to = null;
            await once(async () => { to = await away(() => openQuests()); });
            if (!closed && to) goTo(to);
        }
        /** to: 'map', or `go` of data/quests.js */
        function goTo(to) {
            const litter = to === 'clear' && rooms.find((room) => room.state === 'open' && !room.passage && rubble.littered(room.id, room.view));
            if (to === 'map') leave();
            else if (to === 'market') shop(null, true);
            else if (to === 'farm') goOut(visitFarm);
            else if (to === 'feed') call(hungriest());
            else if (to === 'island') toIsland();
            else if (litter) openRoom(litter);
            else {
                const friend = helper()?.friend, games = friend ? gamesFor(friend, keeper.grade) : [];
                if (!friend) tell(nobodyText());
                else if (to === 'pot') cook(friend);
                else if (to === 'learn') learnWith(friend.id, null);
                else if (to === 'lesson') learnNew(friend.id);
                else playWith(friend.id, games.find((game) => game.id === to) ?? nextOf('chest', games));
            }
        }
        /** Into the library, where the dragon shows something new. */
        async function learnNew(id) {
            if (!cavern) await once(() => enter('nook'));
            readWith(id, true);
        }
        const noMoreTasks = mayAsk(screen, { free: () => !busy, ask: (many) => goOut(() => askBetween(many)) });
        function openRoom(room) {
            tell('');
            learnt('tap');
            if (room.state === 'rock') tell(undugText(room, CATEGORIES[room.kind]?.name));
            else if (room.state === 'work') explore(workOf(room));
            else if (room.id === 'gate') toGarden();
            else if (room.id === 'sea') toIsland();
            else if (room.id === 'station') takeWay('train');
            else if (room.leads) once(() => goThrough(room));
            else once(async () => {
                // who lives alone where nothing else is to be done comes at once
                const only = room.friends.length === 1 && !room.things.length && !rubble.littered(room.id, room.view) && !(room.id === EGG_PLACE.room && hatchery.lies()) && room.friends[0] !== gone && !sleeps(room.friends[0]) ? room.friends[0] : null;
                if (await enter(room.id)) { if (only !== null) await meet(only); return; }
                const up = room.friends.filter((id) => !sleeps(id));
                if (up.length) await meetInFront(nextOf(room.id, up)); else tell(room.friends.length ? eveningWords().home.late : TEXTS.dark);
            });
        }

        /** Into the gate until all is dark; on its other side lies the map. */
        async function goThrough(room) {
            way.hidden = true;
            await flyBetween(hollow, hollow.camera, () => nearShot(doors[room.id], ...size()));
            await darken();
            leave(room.leads);
        }

        // ---------- in a cavern ----------

        // One thing at a time: a second tap while a berry is on its way or a panel opens does nothing.
        async function once(act) {
            if (busy) return;
            busy = true;
            leaveStones();
            try { await act(); } finally { busy = false; }
            if (wantsOut) { stepBack(); return; }
            const go = meant;
            meant = null;
            go?.();
        }
        /** What is tapped while the view still comes out of a cavern counts: it goes there as soon as it is out. */
        function andThen(go) {
            if (!returns) { go(); return; }
            meant = go;
            wantsOut = false;
        }

        /** The camera flies into the cavern. -> whether its world can be drawn */
        async function enter(id) {
            const room = roomOf(id);
            partner?.drop(); // on the ledge
            partner = chosen = null;
            way.hidden = true; // the way out of the world takes its place, also for the phone's back button
            const keeps = id === EGG_PLACE.room && hatchery.lies();
            const next = await visitCavern({
                host: screen, overview: hollow, from: hollow.camera, to: () => nearShot(doors[id], ...size()),
                sign, world: keeps ? brooding(WORLDS[room.view], EGG_PLACE) : WORLDS[room.inside ?? room.view], name: room.name, dark, onPick: (friend) => tapDragon(friend), onThing: useThing,
                onLook: () => learnt('look'), onLeave: stepBack, walker: () => { const who = helper(); return who && { friend: who.friend, look: upOf(who) }; },
            });
            if (!next) { way.hidden = false; showLedge(); return false; }
            inside = id;
            broods = keeps;
            relighting = false;
            part = 0;
            cavern = next;
            name.textContent = room.name; // it is out of sight during the flight
            tidy();
            staying = new Map(room.friends.map((friend) => [friend, id]));
            showCavern();
            await cavern.open();
            hollow.rest(true);
            front.inert = true; // the cavern covers it: the Tab key must not find the basket there, which would open a second one
            if (!knows.look) hand.show(toLookRound, 1600);
            return true;
        }

        const guestOf = (id) => ({ friend: residentOf(id).friend, kind: residentOf(id).kind, look: { ...upOf(residentOf(id)), pose: poseOf(residentOf(id)) }, stays: isTired(residentOf(id)), onWish: grant, onTie: () => tie(id) });
        /** Who is tired is in its bed and stays there. */
        const poseOf = (resident) => (isTired(resident) ? 'lie' : 'stand');
        /** A dragon of the cavern the child is in comes to the front; one that is in bed hears its story there. */
        async function meet(id, from) {
            goDeeper(id);
            chosen = id;
            name.textContent = residentOf(id).friend.name;
            partner = await cavern.come({ ...guestOf(id), from });
            if (!partner) { chosen = null; name.textContent = roomOf(inside).name; await cavern.back(); return; }
            await greet();
        }
        // where no world can be drawn
        async function meetInFront(id) {
            if (id === gone) { tell(goneLine()); return; }
            partner?.drop();
            chosen = id;
            name.textContent = residentOf(id).friend.name;
            partner = meetOnLedge({ ...guestOf(id), sign, front });
            await greet();
        }
        /** Straight to one dragon, wherever it is. */
        const call = (id) => once(async () => {
            if (id === null) { tell(nobodyText()); return; }
            const there = await enter(homeOf(id).id);
            if (sleeps(id)) tellSleeps(id); else if (there) await meet(id); else await meetInFront(id);
        });

        function tapDragon(id) {
            tell('');
            if (id === gone) tell(goneLine()); else if (sleeps(id)) tellSleeps(id); else once(() => meet(id));
        }

        // One step back: from the dragon to its cavern, from there to the overview, from there to the map. Asked for while something is going on, it waits until that is over.
        function stepBack() {
            wantsOut = busy;
            meant = null;
            if (busy) return;
            if (partner) once(sendBack);
            else if (cavern) once(async () => {
                returns = true;
                try { await leaveCavern(); } finally { returns = false; }
                if (!meant) await showHow();
            });
            else leave();
        }
        async function sendBack() {
            if (cavern) await cavern.back(); else partner.drop();
            partner = chosen = null;
            name.textContent = cavern ? roomOf(inside).name : HOME;
            settle();
            if (!cavern) showLedge();
        }
        async function leaveCavern() {
            const from = inside;
            inside = null;
            staying = new Map();
            const leaving = cavern;
            cavern = null;
            hollow.rest(false);
            front.inert = false;
            settle();
            showLedge();
            await leaving.leave();
            way.hidden = false;
            name.textContent = HOME;
            hollow.buttonOf(from)?.focus({ preventScroll: true }); // who plays with the keyboard goes on from here
        }

        // Runs something that covers the home (a task, a game, the book, the garden); nothing moves behind it.
        async function away(visit) {
            cavern?.pause(true);
            hollow.rest(true);
            if (!cavern) partner?.pause(true);
            try {
                return await visit();
            } finally {
                settle();
                cavern?.pause(false);
                hollow.rest(Boolean(cavern));
                if (!cavern) { partner?.pause(false); if (!partner) showLedge(); }
                showPartner();
                lookWhoIsAway();
                if (news) { tell(news); news = null; }
            }
        }

        // The things that stand in a cavern: the dragon that lives there does something with them.
        function useThing(id, button, drop) {
            tell('');
            const work = roomOf(inside).state === 'work' && workOf(roomOf(inside));
            if (work) { once(() => finishWork(work, id, helper())); return; }
            if (relighting) { once(() => relight(id)); return; }
            if (id === 'tunnel') { once(async () => { await darken(); goDeeper(); lighten(); }); return; }
            if (id === 'lantern') { relighting = true; showCavern(); tell(TEXTS.chooseAgain); return; }
            if (id === 'lectern') { once(() => away(() => openBook())); return; }
            if (id === 'crystals') { tell(keepsakeText(crystals.filter(Boolean).length, crystals.length)); return; }
            if (id === 'emberlamp') { tell(TEXTS.emberLantern); return; }
            if (id === 'basket' && !keeper.hasFood()) { tell(TEXTS.berriesOutside); return; }
            const friend = drop?.who ?? (id === 'basket' ? hungriest(roomOf(inside).friends) ?? null : null) ?? (helper() ?? helper(true))?.friend.id ?? null;
            if (friend === null) { tell(nobodyText()); return; }
            if (friend === gone) { tell(goneLine()); return; }
            if (sleeps(friend)) { tellSleeps(friend); return; }
            if (id === 'basket') feedDragon(friend, drop?.from ?? middleOf(button));
            else if (isTired(residentOf(friend))) playWith(friend, STORY_GAME);
            else if (id === 'slate') readWith(friend);
            else if (id === 'well') learnWith(friend, natureChapter('water'));
            else if (id === 'list') shop(residentOf(friend).friend);
            else if (id === 'pot') cook(residentOf(friend).friend);
            else if (id.startsWith(NATURE)) learnWith(friend, natureChapter(id.slice(NATURE.length)));
            else if (id.startsWith(TOY)) playWith(friend, GAMES.find((game) => id === `${TOY}${game.id}`));
            else {
                const games = gamesFor(residentOf(friend).friend, keeper.grade);
                playWith(friend, nextOf('chest', games));
            }
        }

        // ---------- together with one dragon ----------

        const grant = ({ kind, id }, button, from = middleOf(button)) => {
            if (kind === 'basket') { if (keeper.eats(chosen)) feedDragon(chosen, from); else showPartner(TEXTS.berriesOutside); }
            else if (kind === 'task') learnWith(chosen);
            else if (kind === 'adventure') adventureWith(chosen);
            else if (kind === 'errand') shop(residentOf(chosen).friend);
            else if (kind === 'photo') { const { friend } = residentOf(chosen); once(() => away(() => openPhoto(friend, { growth: friend.growth }))); }
            else playWith(chosen, gamesOf(residentOf(chosen)).find((game) => game.id === id));
        };

        /** The chest, or a photo: shown by the dragon that has come, as soon as it needs nothing. -> what it says to that, or null */
        function showBeside(resident) {
            const shows = pastimeOf(resident) && beside;
            if (!shows) return null;
            met(shows.id);
            if (shows.id === 'photo') posing = chosen;
            else { // the hand points at it until the child does something
                hand.show(() => { const box = screen.querySelector('.world-other svg')?.getBoundingClientRect(); return box?.width ? { points: [[box.left + box.width / 2, box.top + box.height * 0.6]], taps: true } : null; }, 1200);
                screen.addEventListener('pointerdown', () => hand.hide(), { once: true });
            }
            return shows.line;
        }
        let lacking = false, asks = 0; // whether something has to be bought, and how often a dragon has said so
        let proposed = null; // the chapter the dragon that has come would like to practise once more: its tasks are of that then
        /** It has come: what it needs comes first, then what has to be bought; who needs nothing tells of the goals of the day now and then, or says what there is to be practised. */
        async function greet() {
            const resident = residentOf(chosen);
            const easy = pastimeOf(resident), call = isTired(resident) || needSigns(resident).resting ? null : await errandCall(asks), short = asksToShop(resident, Boolean(keeper.eats(chosen))) ? call : null;
            lacking = Boolean(call);
            posing = null;
            const told = showBeside(resident) ?? (easy ? goalNews() : null) ?? short ?? (easy ? await goalWish() : null);
            if (short && told === short) asks += 1;
            const [chapter = null] = easy && !told ? practice.weakIn(asked(resident.friend.subject), keeper.grade, notYet()) : [];
            proposed = chapter;
            showPartner(chapter ? TASK_TEXT.repeat(chapter.name) : told);
        }
        // What the dragon says and would like now.
        function showPartner(reply) {
            const resident = residentOf(chosen);
            if (!resident || !partner) return;
            const well = cured.get(chosen), games = gamesOf(resident), late = isTired(resident), rests = asleep(resident), looks = { ...upOf(resident), pose: poseOf(resident) };
            const bedtime = rests ? eveningWords().asleep.replace('{name}', resident.friend.name) : late && eveningWords().tired[today() % eveningWords().tired.length];
            const pastime = pastimeOf(resident), own = rests ? [] : late ? [{ kind: 'game', id: STORY_GAME.id }] : wishes(resident, games.map((game) => game.id), today(), pastime?.games, { first: lacking ? 'errand' : posing === chosen ? 'photo' : null, shut: [!may('sea') && 'adventure', !may('photo') && 'photo'] });
            if (well) partner.action('happy');
            partner.show({
                resident,
                line: well ?? reply ?? (bedtime || (pastime ? pastimeLine(pastime, own) : resident.says)),
                look: looks,
                asleep: rests,
                resting: needSigns(resident).resting,
                wishes: own.map((wish) => ({ ...wish, ...keeper.basket(resident.friend.id), eats: keeper.eats(resident.friend.id), name: games.find((game) => game.id === wish.id)?.name })),
                games: late || !may('chest') ? [] : games,
            });
        }

        // The dragon answers: close up, or from its place in the cavern.
        /** Its ribbon was tapped. -> whether it wears one now */
        async function tie(id) {
            const tied = await keeper.tie(id);
            if (id === chosen) partner?.set({ ribbon: tied });
            settle();
            answer(id, tied ? RIBBON_TEXT.tied : RIBBON_TEXT.loose);
            partner?.action(tied ? 'happy' : 'nod');
            return tied;
        }
        /** What it has to tell when it has eaten or jumped for joy, if it is still there by then and nothing else goes on. lineOf(resident) -> the line, or null */
        const tellLater = (near, seconds, lineOf) => setTimeout(() => { const line = partner === near && !busy && lineOf(residentOf(chosen)); if (line) showPartner(line); }, seconds * 1000);
        function answer(id, says) {
            if (partner && id === chosen) showPartner(says);
            else tell(`${residentOf(id).friend.name}: ${cured.get(id) ?? says}`);
        }
        /** The element where a dragon is seen now: close up, at its place in the cavern, or in its opening. */
        const standOf = (id) => (partner && id === chosen ? partner.stand : cavern?.buttonOf(id) ?? hollow.standOf(id) ?? hollow.buttonOf(homeOf(id).id));

        // from: where the berry comes from on the screen – the finger that let it go, the basket or the wish.
        const feedDragon = (id, from) => once(async () => {
            if (cavern && roomOf(inside).friends.includes(id)) goDeeper(id);
            const near = id === chosen ? partner : null, stand = standOf(id);
            const { fed, says, thing } = await keeper.feed(id, now());
            if (!fed) {
                settle();
                answer(id, says);
                return;
            }
            await throwBerry(cavern?.node ?? screen, from, stand, thing);
            showHearts(stand);
            settle();
            if (!near) { answer(id, says); return; }
            near.action('eat', { food: thing });
            near.say(says);
            // it eats in peace; then it may have grown or become well
            tellLater(near, EAT_SECONDS, (resident) => showBeside(resident) ?? says);
        });

        /** Tasks with one dragon. only: of one chapter (src/tasks/chapters.js); teach(chapter id): the child wants to be shown what was hard. -> { solved, says: what it has to tell when it has grown } */
        async function learnTogether(id, only = null, teach = null) {
            let says = '';
            const solved = await askTask(residentOf(id).friend, keeper.grade, {
                many: TASKS_IN_A_RUN, onward: true, only, teach, content: () => keeper.residents(now()).find((one) => one.friend.id === id).learning / 100,
                async solved() { const line = await keeper.learned(id, 'task', now()); if (line !== REPLIES.task) says = line; return line === REPLIES.task ? '' : line; },
                missed: () => keeper.missed(id, now()),
            });
            return { solved, says };
        }
        /** The chapter on reading is practised with a story. -> as learnTogether() */
        async function readStory(id, subject) {
            const { won } = await playGame(STORY_GAME.id, { friend: { ...residentOf(id).friend, subject }, grade: keeper.grade });
            return won ? { solved: 1, says: await keeper.learned(id, 'game', now(), STORY_GAME.id) } : { solved: 0, says: '' };
        }
        /** The exercise book: chapters, how they are done, and tasks of just one of them. how: `fresh` or `taught` of openLessons(). -> as learnTogether() */
        async function readTogether(id, how) {
            const all = { solved: 0, says: '' };
            await openLessons({ friend: residentOf(id).friend, grade: keeper.grade, ...how, async practise(chapter) { const { solved, says } = await (chapter.kind === READING ? readStory(id, chapter.subject) : learnTogether(id, chapter)); all.solved += solved; all.says = says || all.says; } });
            return all;
        }
        const learnWith = (id, chapter = proposed) => once(async () => {
            const { solved, says } = await away(async () => {
                let hard = null;
                const run = await learnTogether(id, chapter, (one) => { hard = one; }), read = hard ? await readTogether(id, { taught: hard }) : { solved: 0, says: '' };
                return { solved: run.solved + read.solved, says: read.says || run.says };
            });
            if (solved) await cheer(id, says || REPLIES.task); else settle();
        });
        const readWith = (id, fresh = false) => once(async () => {
            const { solved, says } = await away(() => readTogether(id, { fresh }));
            if (solved) await cheer(id, says || REPLIES.task); else settle();
        });

        /** The games it can be asked for. When it is tired it hears a story, also a dragon of numbers: a German one. */
        const gamesOf = (resident) => { const games = gamesFor(resident.friend, keeper.grade); return isTired(resident) && !games.some(({ id }) => id === STORY_GAME.id) ? [STORY_GAME, ...games] : games; };
        const playWith = (id, game) => once(async () => {
            const resident = residentOf(id), { friend } = resident, bed = game.id === STORY_GAME.id && isTired(resident);
            const snowy = import('../games/in-snow.js').then(({ prepareSnow }) => prepareSnow(game, friend)).catch(() => {}); // the flight of an ice dragon, while the child solves the tasks before it; without any it waits a little
            const { won, missing, ended } = await away(async () => { if (game.id !== STORY_GAME.id) await tasksFirst(askBetween); await Promise.race([snowy, new Promise((done) => setTimeout(done, SNOW_WAITS))]); return playGame(game.id, { friend: gamesFor(friend, keeper.grade).some(({ id: fits }) => fits === game.id) ? friend : { ...friend, subject: game.subjects.includes('german') ? 'german' : 'math' }, grade: keeper.grade }); });
            if (missing) sayGameMissing();
            if (bed && ended) {
                if (won) await keeper.learned(id, 'game', now(), game.id);
                readTo.add(id);
                await readPurse(standOf(id));
                settle();
                answer(id, nextOf('read', eveningWords().read));
                return;
            }
            if (won) { const says = await keeper.learned(id, 'game', now(), game.id); await cheer(id, (says === REPLIES.game && hatchery.wonIn(game.id)) || says); }
        });

        // The long game: an island to explore together. It pays its own stars and growth.
        const adventureWith = (id) => once(async () => {
            const resident = residentOf(id);
            const says = await away(async () => {
                const { finished } = await openAdventure({ friend: resident.friend, grade: keeper.grade });
                crystals = keepsakes(await load('adventure', null), LEVELS);
                await readPurse();
                return keeper.returned(id, resident.level, finished);
            });
            if (says) await cheer(id, says);
        });

        async function cheer(id, says) {
            await readPurse(standOf(id));
            settle();
            const near = id === chosen ? partner : null, grown = !Object.values(REPLIES).includes(says); // that it has grown is told first
            const fresh = (resident) => (grown ? says : (near && showBeside(resident)) ?? goalNews());
            if (near) near.action('happy'); else showHearts(standOf(id));
            if (near && cured.has(id)) { answer(id, says); tellLater(near, CHEER_SECONDS, (resident) => { cured.delete(id); return fresh(resident); }); } // first it is glad to be well
            else answer(id, fresh(residentOf(id)) ?? says);
        }

        // ---------- discovering the home ----------

        // The dragon digs while the child solves tasks; the stars are paid when the work is done.
        const explore = (work) => once(async () => {
            await readPurse();
            const digger = helper();
            if (!digger) { tell(nobodyText()); return; }
            if (!mayWork(work)) { tell(`${digger.friend.name}: ${TEXTS.notYet}`); return; }
            if (await enter(work.room)) { if (tasksLeft(home, work.id)) showPiece(); else await askForLight(work); return; }
            partner?.drop(); // on the ledge: it is needed for the light
            partner = chosen = null;
            await away(async () => {
                await askTask(digger.friend, keeper.grade, {
                    many: tasksLeft(home, work.id),
                    async solved() {
                        await keeper.learned(digger.friend.id, 'task', now());
                        home = withKnown(await update('base', null, (stored) => dig(validBase(stored), work.id)));
                    },
                    missed: () => keeper.missed(digger.friend.id, now()),
                });
                await readPurse();
            });
            if (tasksLeft(home, work.id) > 0) { tell(TEXTS.digLater); return; }
            const missing = work.cost - baseBalance(stars, home);
            if (missing > 0) tell(missingText(missing));
            else if (work.looks.length) showLooks(work, digger);
            else await finishWork(work, true, digger);
        });

        /** What lies about in the cavern the child is in: before it is discovered all that shuts it, later what falls down or grows there from day to day. helped: the dragon stands before the child already. */
        function tidy(helped = false) {
            const id = inside, room = roomOf(id), work = room.state === 'work' ? workOf(room) : null, who = residentOf(cavern?.helps()) ?? helper(); // who helps already goes on, even where another one lives now
            if (broods && hatchery.lies()) { clearing = tend(who); return; }
            const { pieces, hits: before } = work ? { pieces: HEAPS_IN[work.id], hits: home.dug[work.id] ?? {} } : rubble.lies(id, room.view);
            if (!who || (!work && !helped && !hitsLeft(pieces, before))) { clearing = cavern.clear(null); return; } // who has helped to clear it up is there, too, when it gets its light
            clearing = cavern.clear({
                who: { friend: who.friend, look: upOf(who) }, before: helped, grade: keeper.grade, pieces, hits: before, colours: COATS[room.view], materials: rubble.materials(),
                async strike(piece) {
                    const { hits, gives } = work ? strike(pieces, home.dug[work.id] ?? {}, piece) : await rubble.strike(id, room.view, piece);
                    learnt('clear');
                    if (work) home = withKnown(await update('base', null, (stored) => dig(validBase(stored), work.id, piece)));
                    if (gives) { emit('clear:away'); await rubble.gather(gives); }
                    await keeper.learned(who.friend.id, 'task', now());
                    readPurse();
                    if (inside === id && work) cavern.dim(lit(work));
                    return { hits, gives, materials: rubble.materials() };
                },
                onClean: () => { if (work && inside === id) once(async () => { await readPurse(); await askForLight(work); }); },
            });
        }
        /** The egg in the nests: a right answer about stones lets an ember go into it. */
        const tend = (resident, friend = resident?.friend) => cavern.clear({
            who: resident && { friend, look: upOf(resident) }, grade: keeper.grade, materials: rubble.materials(), land: hatchery.dragon().category, dragon: hatchery.dragon(),
            warmth: () => hatchery.warmth(now()), question: () => hatchery.question(keeper.grade),
            async give() {
                await hatchery.give(now());
                await rubble.spend({ crystal: 1 });
                await keeper.learned(friend.id, 'task', now());
                readPurse();
                return { materials: rubble.materials() };
            },
            missed: () => keeper.missed(friend.id, now()), onQuiet: () => tell(EGG_TEXT.asleep),
            onPlay: async () => { await playWith(friend.id, GAMES.find(({ id }) => id === 'ember')); await hatchery.reload(); clearing?.come(); },
            onHatched: (lands) => once(async () => {
                const child = await hatchery.hatch(now());
                await keeper.adopt(child);
                await earnStars('dragon');
                emit('friend:new', child);
                await readPurse();
                staying.set(child.id, inside);
                settle();
                clearing = null; // the cavern puts the egg away itself, once the child stands there
                await meet(child.id, lands);
                answer(child.id, EGG_TEXT.born(child.name));
            }),
        }, createEgg);
        const lit = (work) => LIT.from + (LIT.to - LIT.from) * (1 - facts().left(work.room));
        /** At first a hand shows that a piece is tapped. */
        function showPiece() {
            clearing?.come();
            if (!knows.clear) hand.show(() => { const box = cavern && !busy && clearing?.first()?.getBoundingClientRect(); return box ? { points: [[box.left + box.width / 2, box.top + box.height * 0.6]], taps: true } : null; }, 1600);
        }
        /** All is cleared away: now it gets its light, and that costs stars. */
        async function askForLight(work) {
            const missing = work.cost - baseBalance(stars, home);
            if (missing > 0) { tell(missingText(missing)); return; }
            if (work.looks.length) { clearing?.waits(); showCavern(); tell(TEXTS.chooseLight); return; }
            await finishWork(work, true, helper());
        }

        async function relight(look) {
            home = withKnown(await update('base', null, (stored) => relit(validBase(stored), workOf({ id: inside }).id, look)));
            relighting = false;
            showCavern();
        }
        async function finishWork(work, look, digger) {
            await readPurse();
            home = withKnown(await update('base', null, (stored) => discover(validBase(stored), stars, work.id, look)));
            await readPurse();
            if (inside === work.room && home.done[work.id]) staying = new Map();
            settle();
            if (!cavern) showLedge(); else if (work.kind === 'room') { tidy(true); clearing?.waits(); front.replaceChildren(); }
            if (!home.done[work.id]) return;
            if (work.brings) met(work.brings);
            if (cavern && work.kind !== 'room') wantsOut = true; // the way leads on from the overview
            news = null;
            tell(`${digger.friend.name}: ${work.line}`);
            shineOut(work.room);
        }

        // The child chooses how the lantern of the new cavern shines.
        function showLooks(work, digger) {
            const row = element('div', 'base-shelf base-looks');
            for (const look of work.looks) {
                const choice = thingButton('lantern', look.name, { color: look.color });
                choice.append(element('span', 'base-tag', look.name));
                choice.addEventListener('click', () => once(() => finishWork(work, look.id, digger)));
                row.append(choice);
            }
            front.replaceChildren(row);
            tell(TEXTS.chooseLight);
        }

        function shineOut(id) {
            const button = hollow.buttonOf(id);
            button.classList.add('base-new');
            setTimeout(() => button.classList.remove('base-new'), CHEER_SECONDS * 1000);
        }

        // ---------- the life of the screen ----------

        // A daily goal finished while the home is open pays stars and berries: show them at once.
        const stopListening = [
            on('keepsake:earned', ({ id }) => { if (id === STORY.keepsake) emberLantern = true; }), // given while an adventure lies over the home: the next settle() shows it
            on('cave:exit', async () => { const before = home; home = withKnown(await wayFound()); if (!before.done.sea && home.done.sea) news = TEXTS.wayFound; }),
            on('quests:changed', () => showGoals().catch((error) => console.warn(error))),
            on('quest:done', async () => {
                if (closed) return;
                await keeper.reload();
                await readPurse();
                if (!closed && !busy) settle();
            }),
        ];
        const noMoreSun = inSunlight(shine);
        // Coming back to the page may be at another time of day.
        const stopResting = restWhenHidden(screen, () => { if (!closed && !busy) settle(); });
        const watcher = new ResizeObserver(measure);

        function leave(land = null) {
            if (closed) return;
            closed = true;
            tellHome(false);
            calling.stop();
            stopResting();
            noMoreSun();
            noMoreTasks();
            for (const stop of stopListening) stop();
            cavern?.drop();
            if (!cavern) partner?.drop();
            hollow.leave();
            hand.stop();
            clearTimeout(boardTimer);
            watcher.disconnect();
            screen.remove();
            done(land);
        }
        way.addEventListener('click', stepBack);

        // The last to yawn asks for the story, so it is one that is still up.
        async function hintAtBed() {
            const how = await bedtimeHint(keeper.grade), awake = residents.filter((one) => one.friend.id !== gone && !asleep(one)), asks = awake.find(isTired) ?? awake[0];
            if (how && !closed) tell(how === 'soon' && asks ? `${asks.friend.name}: ${eveningWords().home.soon}` : eveningWords().home.late);
        }

        // Dragons come into the openings, and the child is greeted. A cavern that one kind has dug since the child was here last shows itself.
        function moveIn() {
            settle();
            showLedge();
            lookWhoIsAway();
            watcher.observe(screen);
            const cave = !berry && rooms.find((room) => room.kind && room.state === 'open' && !cavesAtOpen.includes(room.kind));
            if (cave) {
                tell(kinText(CATEGORIES[cave.kind].name, KIN.names[cave.kind]));
                shineOut(cave.id);
                update('caves', [], (known) => [...new Set([...known, cave.kind])]).catch((error) => console.warn(error));
            }
            if (!residents.length) tell(TEXTS.findDragon);
            else { if (!berry) showHow(to === null && !todo && !cave); if (!cave) hintAtBed(); }
            if (berry && keeper.hasFood() && hungriest() !== null) call(hungriest());
            else if (residentOf(to)) call(to);
            else if (roomOf(to)) openRoom(roomOf(to));
            else if (todo) goTo(todo);
        }

        showPurse();
        document.body.append(screen);
        appear(screen, hollow.seen(), GLIMPSE_MS);
        screen.tabIndex = -1;
        screen.focus({ preventScroll: true });
        measure();
        // The hollow world is seen first, the rest a picture later: both at once held a slow phone up for a quarter of a second.
        requestAnimationFrame(() => setTimeout(() => { if (!closed) moveIn(); }));
    });
}
