// The map screen: shows where the player is, lets dragons appear around them, and starts an
// encounter when a nearby dragon is tapped.
import { CATEGORIES, SPECIES, pickSpecies } from '../data/dragons.js';
import { dragonImage, dragonStripSteps, natureOf } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { campCount, createCamp } from './camp.js';
import { createNoticeBoard } from './notice-board.js';
import { createCover } from './cover.js';
import { BAITED, FIRST, USUAL, arrivalsAt, isDue, rarest } from './arrivals.js';
import { ashore } from './ashore.js';
import { besideWay, crowded, openPlace, standingPlace } from './standing.js';
import { NOTICES_M, stepNearer } from './curious.js';
import { TURNED, strollSpots } from './stroll.js';
import { startEncounter } from '../encounter/encounter.js';
import { sceneAt } from '../encounter/place.js';
// Loaded with the map, not on demand: after an app update mid-game an on-demand chunk would be gone.
import { topScreen } from '../back.js';
import { eggOf } from '../care/egg.js';
import { EGG_PLACE } from '../data/egg.js';
import { goShopping } from '../errand/errand.js';
import { errandCall } from '../errand/needs.js';
import { somethingRipe, visitFarm } from '../farm/visit.js';
import { openHome } from '../home/home.js';
import { emit, on } from '../events.js';
import { PLAIN_FROM, detail, lower } from '../fidelity.js';
import { watchSpeed } from '../speed.js';
import { askBetween, mayAsk, watchShare } from '../between.js';
import { earnStars } from '../garden/earn.js';
// Loaded with the map, like the home screen (see there).
import { openQuests } from '../quests/quests.js';
import { goalCall, goalNews } from '../quests/telling-now.js';
import { questKeeper } from '../quests/watch.js';
import { grow, growthOf } from '../care/growth.js';
import { nameOf } from '../care/naming.js';
import { wildGrowth, wildLook, wildXp } from '../care/wild.js';
import { load, update } from '../storage/storage.js';
import { keepAwake } from './awake.js';
import { thingSvg } from '../base/things.js';
import { carryBerries, isOn } from '../base/carry.js';
import { flyBerry, middleOf } from '../base/feeding.js';
import { materialPicture } from '../clear/material.js';
import { arrive } from '../motion.js';
import { darken, lighten } from '../kit/darkness.js';
import { seasonIn } from '../season.js';
import { loadThings } from '../base/painted.js';
import { besides, distanceMeters, offset } from './geo.js';
import { childsEveningNow, sleepinessNow } from '../care/evening.js';
import { awayNow, cameBack } from '../care/exploring.js';
import { EVENING } from '../data/evening.js';
import { TASK_TEXT } from '../data/taskWords.js';
import { exploreLine } from '../data/explore.js';
import { startLife } from './life.js';
import { darkNow, timeNow } from '../sunset.js';
import { TEST_START, watchLocation } from './location.js';
import { createDoors } from './enter-doors.js';
import { whatIsOpen } from '../unlock/unlock.js';
import { createFinds } from './find-places.js';
import { createWorks } from './work-places.js';
import { createWayside } from './wayside-places.js';
import { createPlaceMarkers } from './placeMarkers.js';
import { STEPS, watchPictures } from './quality.js';
import { spawnsAtLure } from './places.js';
import { skyDragon } from './sky.js';
import { spawnsAround } from './spawn.js';
import { needLine, needing } from './needs.js';
import { between, callsOf } from '../care/calls.js';
import { createPortalCall } from './portal-call.js';
import { isTag, mixSeed, saltFor, tagOf } from './tag.js';
import { aboveRock, categoryFromTerrain, followsTerrain } from './terrain.js';
import { tellSky } from './outdoors.js';
import { FAIR, WEATHERS } from './weather.js';
import { watchWeather } from './watch-weather.js';
import { reachFor, nextSpeed, REACH_WALK_M } from './reach.js';
import { ORBIT_START_PX } from './orbit.js';
import { createNudge, within } from './nudge.js';
import { createSteadyPlace } from './steady.js';
import { createFoundValleys } from './found-valleys.js';
import { LANDS, OUTSIDE, homeOf, landOf, reachable } from './lands.js';
import { STRETCH_M, addStep, createPace, movesOn } from './walk.js';
import { MOST_EXTRA, START_FOOD, addFood, useFood } from '../care/food.js';
import { EATS_M, STANDS_M, baitFor, comesDown, luredBy } from './bait.js';
import { createBaits } from './baits.js';
import { createThrowHint } from './throw-hint.js';
import { createTreatsRow } from './treats-row.js';
import { addTreat, favouriteOf, useTreat } from '../care/treats.js';
import { FOODS } from '../data/foods.js';
import { createView as createBlank } from './view/blank.js';
import { createView } from './view/solid.js';
import { dragonPoints } from './three/eye.js';
import { isPhone } from './three/scale.js';

/** Dragons are shown up to this distance. */
const VIEW_RADIUS_M = 350;
/** So many near the child are many. */
const CROWD = 7;
/** Up to this distance they breathe and stroll; farther away they stand still. */
const LIVELY_M = 230;
/** After a piece of the map has come, dragons and places wait this long for the next one. */
const BEFORE_GATE = 26 / 111320; // in degrees: so far south of a gate one comes out of it
const BERRY_APART_MS = 130; // between two berries that fly from a bush into the basket
const SETTLE_MS = 120;
/** So close one sees whether a dragon that walks shows its back or its face: only there it gets these views. */
const TURNED_M = 120;
/** A dragon that stood as near to the child as it liked comes after it when the child is so far away from where it was. */
const MOVED_ON_M = 12;
/** So long after the last look from high above the pictures for it are kept. */
const KEEP_BACK_MS = 30000;
/** Who has eaten a berry from the ground comes so near to the child, metres; first it chews. */
const FRIENDLY_M = 14, CHEWS_MS = 1800;
const REFRESH_MS = 15000;
/** So long new dragons are put up in one go, and so soon the next ones come. */
const AT_ONCE_MS = 6, NEXT_MS = 50;
/** The drawn dragon, where none can be painted. */
const MARKER_PX = 76;
let dragonPx = 0; // kept until the window changes: asking for its size makes the browser lay out the page, for every dragon anew
window.addEventListener('resize', () => { dragonPx = 0; });
/** The painting of a dragon for the scene, in points of the page (dragons/canvas.js paints at most two real points for each). */
const picturePx = () => {
    if (!dragonPx) { const ratio = Math.min(2, window.devicePixelRatio || 1); dragonPx = dragonPoints(window.innerWidth, window.innerHeight, ratio) / ratio; }
    return dragonPx;
};

/** Pictures of a strip: a phone keeps a leaner walk, every dragon has two strips in memory. */
const stripFrames = (action) => (action && isPhone(window.innerWidth, window.innerHeight) ? 6 : 8);

/** A location that takes longer than this does not hold up the game: it starts without one meanwhile. */
const LOCATION_PATIENCE_MS = 9000;
/** m/s: whoever is faster is on the way, and nobody asks tasks then. */
const STANDS = 0.4;
/** The map keeps this share of the reach between the child and a thing it walks to by a tap. */
const WALK_UP_TO = 0.5;

const NO_LOCATION_TEXT = {
    denied: 'Es geht auch ohne deinen Standort: Tippe auf die Karte!',
    unsupported: 'Dieses Gerät kennt deinen Standort nicht. Tippe auf die Karte!',
    unavailable: 'Ich finde dich noch nicht. Draußen klappt es besser. Bis dahin: Tippe auf die Karte!',
    timeout: 'Ich finde dich noch nicht. Draußen klappt es besser. Bis dahin: Tippe auf die Karte!'
};
/** A fix so vague, metres, is worth a word. */
const VAGUE_M = 30, VAGUE_TEXT = 'Stehst du woanders? Dann zieh deine Nadel dorthin!';
/** So often the child has walked by a tap in a land where that is the way to walk; then the hint is gone. */
const KNOWS_TAPS = 3;
/** A click on the map where the device knows its place. */
const LOCATED_TEXT = 'Ich sehe, wo du bist. Geh los, dann läufst du auch auf der Karte!';
/** The child asked for the location, but the browser still holds a no from before and does not ask again. */
const BLOCKED_TEXT = 'Der Standort ist für diese Seite gesperrt. Frag einen Erwachsenen: in den Einstellungen der Seite den Standort erlauben, dann nochmal tippen.';

/** Opens the map inside root. test: no GPS, start in a park (or at test = { lat, lon }) and walk by tapping the map, in friendly weather or in the one that is named (weather.js). */
export async function openMap(root, { test = false, weather = 'fair' } = {}) {
    const cover = createCover(root);
    root.insertAdjacentHTML('beforeend', `
        <div class="map-screen moves">
            <div class="map-gl"></div>
            <p class="map-hint" hidden></p>
            <button type="button" class="map-locate secondary" hidden>Standort einschalten</button>
            <div class="camp-bar">
                <button type="button" class="map-food camp-marker" hidden><span class="camp-icon"></span>${campCount('berry')}</button>
            </div>
            <p class="map-toast" role="status" hidden></p>
        </div>`);
    const $ = (selector) => root.querySelector(selector);
    const screen = $('.map-screen'), hint = $('.map-hint');

    let friends = await load('friends', []);
    const grade = await load('grade', 1);
    // A random string that stays on this device and is replaced every day. Spawn ids, bush keys and spawn seeds
    // are worked out from map coordinates, so they are only ever stored mixed with it (see tag.js). Once the
    // day's salt is gone, nothing that is still stored can be traced back to a place.
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    const fresh = Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('');
    const clock = new Date();
    const kept = await update('salt', null, (old) => saltFor(old, today, fresh, clock.getHours() * 60 + clock.getMinutes()));
    const salt = kept.value;
    const tag = (id) => tagOf(id, salt);
    /** Was this spot remembered? Just after midnight also under yesterday's salt – a spawn lives up to half an hour. */
    const wasMet = (id) => metIds.has(tag(id)) || (kept.before ? metIds.has(tagOf(id, kept.before)) : false);
    // Tags of spawns that already joined. Pruned on expiry; entries from before tags existed are dropped.
    const met = await update('met', [], (list) => list.filter((m) => isTag(m.id) && m.until > Date.now()));
    const metIds = new Set(met.map((m) => m.id));

    /** The drawn map (see view/solid.js); set with the first place. */
    let view = null;
    let me = null;
    // the child is somewhere else: which weather is there? (watch-weather.js, as soon as there is a map)
    let tellWeather = () => {}, changeAir = () => {}, skyNow = FAIR; // the weather over the map
    /** The land the child walks through (lands.js), and where it was outside before it went into the other one; only lives in memory. */
    let land = test ? landOf(test) : OUTSIDE, outsideAt = null, tapped = 0;
    let works = null; // what is built in the valleys
    const foundValleys = createFoundValleys((text, ms) => toast(text, ms), (id) => {
        const wish = allSleep() ? null : works?.wishOf(id); // at night nobody there is awake to wish for something, and none of the child's own could ask the sums
        if (!wish) return;
        toast(wish.said, 6000);
        view.lookTo(wish.place);
    });
    /** The device does not say where the child is, or that does not matter here. */
    const byTaps = () => test || land.taps;
    /** A dragon or a bush can be reached from this distance. Generous on foot (dragons also land on roads and
     *  water) and wider the faster the child travels – see reach.js. The speed only lives in memory. */
    let reach = REACH_WALK_M;
    let speed = 0;
    let inEncounter = false;
    let stopWatching = () => {};
    /** Set on slow phones: dragons stand still and get no new animated loops. */
    let calm = false, settling = 0;
    /** Berry bushes and meeting points; set once the map has loaded. */
    let placeMarkers = null, portals = null;
    /** Meeting points and towers around the player: each attracts a few extra dragons. */
    let lures = [];
    let toastTimer = 0;
    // The toast lives on the page, not in the map: goals are mostly finished inside the base, a game or a
    // cave, which lie over the map, and the cheer has to show there too.
    const toastEl = $('.map-toast');
    document.body.append(toastEl);
    /** Spawn id -> species id, so a dragon keeps its kind for the whole session. */
    const resolved = new Map();
    /** Spawn id -> { dragon, stood, element } for dragons on the map. */
    const outside = () => ({ time: Number($('.map-screen').dataset.dark ?? darkNow()), weather: skyNow, season: seasonIn(land) }); // a meeting in the light the map has just now, as it glides (sunset.js), and in its season
    const shown = new Map(), THROWN_NEAR = 26, SMELLS_IT = 2; // px beside a dragon where a berry still reaches it; it comes from so many times as far as the child reaches
    let foodShown = null;
    loadThings().then(() => { if (foodShown !== null) showFood(foodShown); }); // the basket, and the berry a child takes out of it

    /** The gate to the dragons; set once the map exists. */
    let camp = null, board = null, portalCall = null;
    const showFriends = async () => {
        camp?.count(friends.length);
        board?.there(friends.length > 0); // the first dragon comes before everything else
        // If a dragon in there is hungry, wants to learn or is unwell, the gate shows it – the child need not
        // open the home to find out.
        const [first] = needing(friends, await load('care', {}), Date.now());
        camp?.need(first ? needLine(first.friend.name, first.mood) : null);
    };

    let firstFriend = null; // the child has not been with it at home yet
    /** What they call out of the portal just now; who has gone exploring is not in there. */
    async function callsNow(turn) {
        if (firstFriend) return [{ id: firstFriend.id, name: firstFriend.name, want: 'home' }];
        const [records, book, egg, ripe, goal, lacks] = await Promise.all([load('care', {}), load('growth', {}), load('egg', null), somethingRipe(), goalCall(turn), errandCall(turn)]), open = await whatIsOpen(), home = friends.filter(({ id }) => id !== explorer?.friend.id);
        const lateOf = ({ id }) => sleepinessNow(grade, growthOf(book[id]).growth), up = home.find((friend) => lateOf(friend) === 'awake');
        const waits = [eggOf(egg).nest && 'egg', ripe && 'ripe'].filter((want) => want && up); // what needs somebody who is awake
        const all = [...callsOf(home, records, Date.now(), lateOf), ...waits.map((want) => ({ id: up.id, name: up.name, want })), ...(goal && up ? [{ id: up.id, name: up.name, want: 'goal', words: goal }] : [])];
        const known = all.filter(({ want }) => want !== 'explore' || open('sea')); // the way to the adventure
        return lacks && up ? between(known, { id: up.id, name: up.name, want: 'shop' }) : known;
    }

    // What the child has earned for good (the star lantern of the adventure) hangs at the gate.
    const keepsakes = await load('keepsakes', {});
    on('keepsake:earned', ({ id }) => {
        keepsakes[id] = true;
        camp?.keepsake(id);
    });
    // A finished daily goal may pay berries: show the new count and cheer.
    on('quest:done', async () => {
        const count = await load('food', START_FOOD);
        showFood(count);
    });
    /** Has a goal come nearer, one of the dragons says so as soon as nothing lies on top of the map. The first friend only says where it lives: one thing after the other. */
    function tellGoal() {
        const words = inEncounter || document.hidden || topScreen() ? null : goalNews();
        if (words && !firstFriend) toast(friends.length ? `${friends[Math.floor(Math.random() * friends.length)].name}: ${words}` : words, 5000);
    }

    /** A new child's portals sleep until there are stars enough. */
    async function wakePortals() {
        if (!inEncounter && !document.hidden && !topScreen() && toastEl.hidden && await portals?.wake(me)) placeMarkers.refresh(me);
    }

    /** The berry basket in the corner: fuller the more berries there are, with the number on a wooden tag. */
    function showFood(count) {
        const el = $('.map-food');
        el.querySelector('.camp-icon').innerHTML = thingSvg('basket', { food: count });
        el.querySelector('.camp-count > :first-child').textContent = count;
        el.setAttribute('aria-label', `${count === 1 ? '1 Beere' : `${count} Beeren`} im Korb. Tippe, um einen Drachen zu füttern.`);
        el.hidden = false;
        if (foodShown !== null && count > foodShown) {
            el.classList.remove('grew');
            void el.offsetWidth; // restart the little hop
            el.classList.add('grew');
        }
        foodShown = count;
    }

    /** Berries fly from the bush into the basket, one by one. */
    async function gathered(count, { from = null, at = from?.isConnected ? middleOf(from) : null, gained = 0, treat = null } = {}) {
        const basket = $('.map-food');
        if (at && !basket.hidden) {
            const box = basket.querySelector('.camp-icon').getBoundingClientRect();
            await Promise.all(Array.from({ length: gained }, (_, i) => flyBerry(screen, at, { x: box.left + box.width / 2, y: box.top + box.height * 0.45 }, { delay: i * BERRY_APART_MS })));
            if (treat) await flyBerry(screen, at, middleOf(treatsRow.of(treat) ?? basket), { thing: treat });
        }
        if (treat) showTreats();
        showFood(count);
    }

    /** What was found flies into the basket, piece by piece. from: its element. */
    async function found(material, count, from) {
        const basket = $('.map-food');
        if (!from.isConnected || basket.hidden) return;
        const at = middleOf(from), to = middleOf(basket);
        await Promise.all(Array.from({ length: count }, (_, i) => flyBerry(screen, at, to, { delay: i * BERRY_APART_MS, picture: materialPicture(material) })));
    }

    /** At a berry bush, or where something else is to be had: the dragon that has learned least comes along and asks, every right answer is a berry. */
    async function askAt(place, { scene = null, many, solved, own = null, words: { alone = 'Such dir erst einen Drachen. Dann pflückt ihr zusammen Beeren!', ...words } = TASK_TEXT.berries }) {
        if (inEncounter) return null;
        if (!friends.length) return toast(alone);
        const { createKeeper } = await import('../home/keeper.js'), keeper = await createKeeper({ load, update, earnStars, emit });
        const who = keeper.residents(Date.now()).filter((one) => sleepinessNow(grade, one.growth) !== 'asleep').sort((a, b) => a.learning - b.learning)[0];
        if (!who) return toast(EVENING.map.late);
        inEncounter = true;
        try {
            const { askTask } = await import('../home/task.js'), { id } = who.friend;
            return await askTask(who.friend, keeper.grade, {
                many, own, ...words, ...outside(), scene: scene ?? sceneAt(view, place.lat, place.lon, Boolean(land.vault)),
                async solved() { await solved(); await keeper.learned(id, 'task', Date.now()); },
                missed: () => keeper.missed(id, Date.now()),
            });
        } finally {
            inEncounter = false;
        }
    }

    /** The child has taken back what lay on the ground. */
    const takenBack = (at, food) => (food === 'berry' ? update('food', START_FOOD, (have) => addFood(have, 1)).then((count) => gathered(count, { at, gained: 1 }))
        : update('treats', {}, (all) => addTreat(all, food)).then(() => gathered(foodShown, { at, treat: food })));

    /** The dragons' home. berry: the child comes from the basket, the way leads straight to the dragon that wants a berry most; to: to this one. */
    async function visitHome(options) {
        firstFriend = null;
        hush();
        const to = await openHome(options);
        if (to) goInto(LANDS[to]);
        await backOutside();
    }
    async function visitField() {
        hush();
        await visitFarm();
        await backOutside();
    }
    /** The shopping list in the kitchen, and with it to the market (errand/errand.js). */
    async function visitMarket() {
        hush();
        const line = await goShopping();
        await backOutside();
        if (line) toast(line, 5000);
    }
    /** What there is to do today: a tap on one leads straight to its place, or out here. */
    async function visitToday() {
        hush();
        const todo = await openQuests();
        if (todo && todo !== 'map') await visitHome({ todo });
    }
    /** What the child did in there may have changed everything that is shown out here. */
    async function backOutside() {
        friends = await load('friends', []);
        showFood(await load('food', START_FOOD));
        showTreats();
        showFriends();
        showExplorer();
    }
    $('.map-food').addEventListener('click', () => {
        if (!foodShown) toast('Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!');
        else if (friends.length === 0) { throwHint.show(); toast('Wirf eine Beere auf die Wiese. Das lockt Drachen an!'); }
        else visitHome({ berry: true });
    });

    // A berry thrown from the basket to a dragon on the map: it comes and eats it. On the ground it stays, and dragons come for it.
    const throwHint = createThrowHint(screen, $('.map-food'));
    let baits = null;
    /** Things are thrown out of the basket or from beside it: to a dragon, or onto the ground. */
    const throwing = {
        screen,
        at: (x, y) => [...shown.values()].find(({ element, asleep }) => !asleep && element.style.display !== 'none' && isOn(element, x, y, THROWN_NEAR)) ?? null,
        lay(point, from, food) {
            const to = me && view?.placeAt(point.x, point.y);
            if (!to || !baits.lay(me, to, from, food)) return false;
            throwHint.done();
            return true;
        },
        missed: () => toast('Dort kommt kein Drache hin. Wirf es auf eine Wiese oder einen Weg!'),
    };
    carryBerries($('.map-food'), {
        ...throwing, canCarry: () => foodShown > 0 && !inEncounter,
        give: ({ dragon }) => { showFood(foodShown); meet(dragon, null, { treat: 'berry' }); },
        lay(point, from) {
            const lies = throwing.lay(point, from, 'berry');
            if (lies) update('food', START_FOOD, useFood).then(showFood);
            return lies;
        },
        taken: (out) => { $('.map-food .camp-icon').innerHTML = thingSvg('basket', { food: foodShown - (out ? 1 : 0) }); },
    });
    const treatsRow = createTreatsRow($('.map-food'), {
        carry: (button, thing) => carryBerries(button, {
            ...throwing, thing, canCarry: () => !inEncounter,
            give({ dragon }) {
                const best = favouriteOf(dragon.category);
                if (best === thing()) meet(dragon, null, { treat: best }); else toast(`${dragon.name} mag lieber Beeren oder ${FOODS[best].many}.`);
            },
            lay(point, from) {
                const food = thing(), lies = throwing.lay(point, from, food);
                if (lies) update('treats', {}, (all) => useTreat(all, food)).then(treatsRow.show);
                return lies;
            },
        }),
        told: (id) => toast(`${CATEGORIES[FOODS[id].likes].name} lieben ${FOODS[id].many}. Zieh das auf die Wiese!`),
    });
    const showTreats = async () => treatsRow.show(await load('treats', {}));
    loadThings().then(showTreats);

    /**
     * The line at the top of the map says the one thing that matters most right now: that the dragons sleep (those at home who want
     * a story call by the portal themselves), that the map is missing,
     * what a child without a dragon should do first, or – at the desk – how test mode works.
     */
    /** 'never': this device cannot draw the map at all. */
    let mapMissing = false;
    function refreshHint() {
        const evening = EVENING.map[friends.length ? childsEveningNow(grade) : 'day'];
        const text = evening && friends.length + shown.size ? evening
            : mapMissing === 'never' ? 'Dieses Gerät kann die Karte nicht zeichnen. Deine Drachen kannst du trotzdem besuchen!'
            : mapMissing ? `${land.whole ? 'Die Karte braucht noch einen Moment.' : 'Die Karte lädt nicht. Hast du gerade Internet?'} Deine Drachen kannst du trotzdem besuchen.`
            : friends.length === 0 ? (byTaps() ? 'Tippe auf die Karte und lauf zu einem Drachen. Dann tippe ihn an!' : 'Geh zu einem Drachen und tippe ihn an!')
            : test || (land.taps && tapped < KNOWS_TAPS) ? 'Tippe auf die Karte, um dorthin zu laufen.' : '';
        hint.textContent = text;
        hint.hidden = !text;
    }

    /**
     * Shows a short message. Messages wait for each other: two things often happen in the same moment (a dragon
     * joins and a goal is done), and the child should be able to read both.
     */
    const toastQueue = [];
    function toast(text, ms = 3500) {
        if (!toastEl.hidden && toastEl.textContent === text) return;
        toastQueue.push({ text, ms });
        if (toastEl.hidden) nextToast();
    }
    /** What was said was about the map: it does not follow the child into the home. */
    function hush() {
        toastQueue.length = 0;
        clearTimeout(toastTimer);
        nextToast();
    }
    function nextToast() {
        const next = toastQueue.shift();
        if (!next) {
            toastEl.hidden = true;
            return;
        }
        toastEl.textContent = next.text;
        toastEl.hidden = false;
        arrive([toastEl]);
        clearTimeout(toastTimer);
        // with more toastQueue, each one gets a shorter turn so the queue never drags
        toastTimer = setTimeout(nextToast, toastQueue.length > 1 ? Math.min(next.ms, 2200) : next.ms);
    }

    /**
     * A tap on the map or on a thing that is out of reach: only while the device cannot say where the child is, a tap walks there.
     * -> false when it has a location; to a mouse, which is not out on a walk, it is said why nothing happens.
     */
    function walkTo(place, event, gap = 0) {
        if (!byTaps() && me && !gap && event?.pointerType === 'mouse') toast(LOCATED_TEXT);
        if (!byTaps() || !me) return false;
        if (land.taps && ++tapped === KNOWS_TAPS) refreshHint();
        const to = reachable(me, gap ? besides(me, place, gap) : place);
        setPlace(gap ? to : ashore(view, me, to)); // a dragon out on the lake is reached all the same
        return true;
    }

    /** The kinds of all wild dragons on the map now, one id for every dragon. */
    const kindsHere = () => [...shown.values()].map(({ dragon }) => dragon.species);

    /**
     * Where and what a spawn is: { species, lat, lon }. null while the map under it is not known yet; false when
     * it would stand in a garden or on a house and no way is near – then it does not appear at all. It keeps away from those who are there, and is of a kind
     * that is seen least among them.
     */
    function resolve(spawn) {
        const known = resolved.get(spawn.id), others = [...shown.values(), ...(explorer ? [explorer] : [])].map(({ stood }) => stood.place());
        if (known === false || (known && !crowded(known, others))) return known;
        const spot = standingPlace(view, spawn.lat, spawn.lon, { others });
        // Without a map (no network) the dragons still come; their place cannot be checked then.
        if (spot === null) return mapMissing ? { species: pickSpecies(spawn.roll, undefined, kindsHere()), lat: spawn.lat, lon: spawn.lon } : null;
        const kind = followsTerrain(spawn.seed) ? homeOf(spawn)?.lives ?? categoryFromTerrain(land.vault ? aboveRock(spot.under) : spot.under) : null;
        const sky = skyDragon(spawn, { time: timeNow(), weather: skyNow, free: !kind && !land.vault, rise: view.rise(spawn.lat, spawn.lon) });
        const species = known?.species ?? (sky ? SPECIES.find(({ id }) => id === sky) : pickSpecies(spawn.roll, kind, kindsHere()));
        const home = spot.lat === undefined ? false : { species, lat: spot.lat, lon: spot.lon };
        resolved.set(spawn.id, home);
        return home;
    }

    // ---- One of the child's own dragons has gone exploring (rules: src/care/explore.js) ----
    // It waits near the child, marked as theirs. Where it waits is worked out from where the child is when it is
    // first shown, kept only while the map is open and never stored.
    /** { friend, until, at, stood } while a dragon is out and shown */
    let explorer = null;
    let explorerAsked = 0;
    let seenAbove = 0;
    function hideExplorer() {
        explorer?.stood.remove();
        explorer = null;
    }
    async function showExplorer() {
        if (!me || !view || inEncounter) return;
        explorerAsked = Date.now();
        const wasOut = explorer?.friend;
        const [care, book] = await Promise.all([load('care', {}), load('growth', {})]), [away] = await awayNow(friends, care);
        if (!away) {
            // its time was up while the map was open: it went home by itself
            if (wasOut) toast(exploreLine('home', wasOut.name), 6000);
            hideExplorer();
            return;
        }
        if (explorer?.friend.id === away.friend.id && explorer.asleep === (sleepinessNow(grade, explorer.dragon.growth) === 'asleep')) return;
        hideExplorer();
        // a direction and a distance that belong to this dragon; the first that is public ground is taken
        const seed = away.friend.seed >>> 0;
        let at = null;
        for (let turn = 0; turn < 4 && !at; turn++) {
            const spot = standingPlace(view, ...Object.values(offset(me, 90 + (seed % 70), (seed % 360) + turn * 90)), { others: [...shown.values()].map(({ stood }) => stood.place()) });
            if (spot === null) {
                // the map there is not known yet: look again in a few seconds, not only with the minute
                setTimeout(showExplorer, 4000);
                return;
            }
            if (spot.lat !== undefined) at = { lat: spot.lat, lon: spot.lon };
        }
        if (!at) return;
        const dragon = { ...away.friend, ...at, growth: growthOf(book[away.friend.id]).growth }, asleep = sleepinessNow(grade, dragon.growth) === 'asleep';
        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'dragon-marker';
        element.setAttribute('aria-label', `${dragon.name}, dein Drache. Er ist auf Entdeckungsreise.`);
        try {
            element.append(dragonImage(dragon, picturePx(), { compact: true, growth: dragon.growth, ...lookOf({ dragon, asleep }) }));
        } catch (error) {
            console.warn(error);
            element.innerHTML = dragonSvg(dragon, MARKER_PX);
        }
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            meetExplorer(event);
        });
        const stood = view.stand(element, at, { kind: 'dragon', dragon, canvas: element.querySelector('canvas'), asleep });
        explorer = { friend: away.friend, until: away.until, dragon, element, stood, asleep };
        animate(explorer);
        stood.set({ near: !asleep && distanceMeters(me, at) <= reach });
        if (!asleep) toast(`${dragon.name} ist in der Nähe unterwegs. Findest du deinen Drachen?`, 6000);
    }
    async function meetExplorer(event) {
        if (inEncounter || !me || !explorer) return;
        const { dragon, friend } = explorer, here = explorer.stood.place();
        if (explorer.asleep) { toast(EVENING.asleep.replace('{name}', dragon.name)); return; }
        const distance = distanceMeters(me, here);
        if (distance > reach) {
            if (walkTo(here, event, reach * WALK_UP_TO)) return;
            toast(`${dragon.name} ist noch ${Math.round(distance - reach)} m zu weit weg. Geh näher ran!`);
            return;
        }
        inEncounter = true;
        const scene = sceneAt(view, here.lat, here.lon, Boolean(land.vault));
        const { joined } = await startEncounter(dragon, { scene, returning: true, ...outside() });
        inEncounter = false;
        // the dragon may have been given a berry
        showFood(await load('food', START_FOOD));
        showTreats();
        if (!joined) return;
        await cameBack(friend.id, { found: true });
        hideExplorer();
        showFriends();
        toast(exploreLine('found', friend.name), 7000);
    }

    /** The wild ones go to bed first: when they are tired they sleep already (care/bedtime.js). For a child without a dragon they stay up: whoever begins in the evening finds the first one, too. By and by, or all at once: also the oldest. */
    const sleepsNow = (growth) => friends.length > 0 && sleepinessNow(grade, growth) !== 'awake', allSleep = () => sleepsNow(1);
    const lookOf = ({ dragon, asleep }) => (asleep ? { mood: 'sleepy', pose: 'lie' } : { mood: natureOf(dragon) });
    /** Evening has come, or morning: it lies down where it is, or gets up. */
    function turnIn(entry) {
        const { dragon, stood } = entry;
        stood.remove();
        shown.delete(dragon.id);
        return putUp({ ...dragon, ...stood.place() });
    }
    function addDragon(spawn, species) {
        // The seed drives the look and is kept when the dragon joins: never the spawn's own, see tag.js.
        const seed = mixSeed(spawn.seed, salt), look = wildLook(seed, species.id), alone = !friends.length, dragon = { ...spawn, seed, xp: wildXp(seed, alone), growth: wildGrowth(seed, alone), look, species: species.id, name: nameOf(species.id, seed, look), category: species.category, subject: species.subject };
        return putUp(dragon);
    }
    function putUp(dragon) {
        const element = document.createElement('button'), asleep = sleepsNow(dragon.growth);
        element.type = 'button';
        element.className = 'dragon-marker';
        element.setAttribute('aria-label', asleep ? `${dragon.name} schläft` : dragon.name);
        // The rigged dragon itself stands on the map; the drawn head is the fallback.
        try {
            element.append(dragonImage(dragon, picturePx(), { compact: true, patient: true, growth: dragon.growth, ...lookOf({ dragon, asleep }) }));
        } catch (error) {
            console.warn(error);
            element.innerHTML = dragonSvg(dragon, MARKER_PX);
        }
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            meet(dragon, event);
        });
        const entry = { dragon, stood: view.stand(element, dragon, { kind: 'dragon', dragon, canvas: element.querySelector('canvas'), asleep }), element, asleep };
        shown.set(dragon.id, entry);
        return entry;
    }

    // Dragons on the map breathe, sway and blink, and they stroll: each gets two strips of frames, of its idle loop and of
    // its walk. A strip costs far more than a still, so they are made one at a time, one picture per frame.
    const waiting = [];
    let working = false;
    function nextStrip() {
        const job = waiting.shift();
        if (!job) { working = false; return; }
        const { entry, wish, action, view: seen } = job, { dragon, element, stood } = entry;
        const later = () => (window.requestIdleCallback ?? ((run) => setTimeout(run, 60)))(nextStrip);
        if (!element.isConnected || entry.lively !== wish) return later();
        if (job.comes) { comeNearer(entry); return later(); }
        if (action === 'walk' && !seen && !job.spots) {
            // who has nowhere to go needs no second strip; looking for the spots takes a turn of its own
            job.spots = strollSpots(view, stood.place());
            if (job.spots.length) waiting.unshift(job);
            return later();
        }
        let strip;
        try {
            strip = dragonStripSteps(dragon, picturePx(), { compact: true, growth: dragon.growth, ...lookOf(entry), action, view: seen, frames: stripFrames(action) });
        } catch (error) {
            console.warn(error); // the still stays
            return later();
        }
        // One picture of the loop per animation frame, so walking and panning stay smooth meanwhile.
        const paint = () => {
            let more;
            try {
                more = strip.next();
            } catch (error) {
                console.warn(error);
                return later();
            }
            if (more) return requestAnimationFrame(paint);
            if (element.isConnected && entry.lively === wish) {
                stood.animate(strip, seen ?? { walk: 'walking', fly: 'flying' }[action] ?? 'idle');
                job.setOff?.();
                // it sets off when it can walk: towards the child, or else it strolls
                if (action === 'walk' && !seen) {
                    entry.roams = wish;
                    comeNearer(entry);
                } else if (!action && !calm && !entry.asleep) waiting.push({ entry, wish, action: 'walk' });
            }
            later();
        };
        requestAnimationFrame(paint);
    }
    /** entry: { dragon, element, stood }. Its `lively` is the wish for strips that counts: an older one still in the queue is void. */
    function animate(entry) {
        if (calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const wish = entry.lively = {};
        const body = detail('map') < PLAIN_FROM && !entry.asleep ? entry.stood.embody() : Promise.resolve(false);
        body.then((has) => {
            if (entry.lively !== wish) return;
            entry.body = has;
            if (!has) return order({ entry, wish });
            // with a body it needs no strips and sets off at once
            entry.roams = wish;
            comeNearer(entry);
        });
    }
    /** Back to its still picture. */
    function rest(entry) {
        entry.lively = null;
        entry.body = false;
        entry.stood.hush();
    }
    /** It walks close by: from now on it shows its back when it goes away and its face when it comes. */
    function turnRound(entry) {
        if (calm || !entry.lively || entry.roams !== entry.lively || entry.turns === entry.lively || entry.body || detail('map') >= PLAIN_FROM) return;
        entry.turns = entry.lively;
        for (const view of TURNED) order({ entry, wish: entry.lively, action: 'walk', view });
    }
    /** Seen from high above, a dragon lies flat on the ground and shows its back. */
    function showBack(entry) {
        if (calm || entry.asleep || !entry.lively || entry.back === entry.lively || entry.body || detail('map') >= PLAIN_FROM) return;
        entry.back = entry.lively;
        order({ entry, wish: entry.lively, action: 'walk', view: 'back' });
    }
    /** The eye has been low again for a while: the pictures from above make room. */
    function hideBack(entry) {
        entry.back = null;
        entry.stood.drop('back');
    }
    /** It is curious about the child: when it has looked around it goes a little nearer, and then again. For a berry on the ground it drops everything and runs. */
    function comeNearer(entry) {
        entry.asked = false;
        if (!me) return;
        const { stood, dragon } = entry, seed = dragon.seed >>> 0, place = stood.place(), others = [...shown.values()].filter((one) => one !== entry).map((one) => one.stood.place());
        const bait = baitFor(place, others, baits.all, dragon.category);
        if (!bait && !stood.settled()) return;
        if (bait && distanceMeters(place, bait.place) <= EATS_M) return eat(entry, bait);
        const spot = stepNearer(view, place, bait?.place ?? me, seed, others, bait ? { nearest: STANDS_M, company: Infinity } : entry.ate ? { nearest: FRIENDLY_M, company: Infinity } : {});
        entry.here = spot || bait ? null : me; // it is as near as it likes, or nothing leads nearer: asked again when the child has moved on
        if (spot) stood.come(spot, seed, entry.steps = (entry.steps ?? 0) + 1, () => goesOn(entry), bait ? 'runs' : 'walks');
        else if (bait && !entry.flies) flyTo(entry, comesDown(view, place, bait, others));
        else if (entry.roams && entry.roams === entry.lively) stood.roam(strollSpots(view, place), seed);
    }
    const goesOn = (entry) => { if (shown.get(entry.dragon.id) === entry) curious(entry); };
    /** No way leads to the berry: it flies there, as soon as its wings are painted. spot: metres from where it stands, or null */
    function flyTo(entry, spot) {
        if (!spot) return;
        entry.flies = true;
        const setOff = () => entry.stood.come(spot, entry.dragon.seed >>> 0, entry.steps = (entry.steps ?? 0) + 1, () => { entry.flies = false; entry.stood.drop('flying'); goesOn(entry); }, 'flies');
        if (calm || entry.body) setOff(); else order({ entry, wish: entry.lively, action: 'fly', setOff }, true);
    }
    /** It was the first at the berry: it eats, and is less shy of the child from then on. */
    function eat(entry, bait) {
        baits.eaten(bait, entry.element);
        emit('dragon:fed', { friendId: null });
        entry.ate = true;
        setTimeout(goesOn, CHEWS_MS, entry);
    }
    /** A berry lies on the ground: all who can walk look whether they want it. */
    function lured() {
        for (const entry of shown.values()) if (!entry.asleep && (calm || (entry.roams && entry.roams === entry.lively))) ask(entry);
        refresh();
    }
    function ask(entry) {
        entry.asked = true;
        order({ entry, wish: entry.lively, comes: true }, true);
    }
    function curious(entry) {
        if (entry.asked || !entry.stood.settled() || (entry.here && distanceMeters(entry.here, me) < MOVED_ON_M)) return;
        ask(entry);
    }
    /** first: a small thing that need not wait until the strips are painted */
    function order(job, first = false) {
        if (first) waiting.unshift(job); else waiting.push(job);
        if (working) return;
        working = true;
        (window.requestIdleCallback ?? ((run) => setTimeout(run, 60)))(nextStrip);
    }

    /** A dragon that comes along because few are left around the child (arrivals.js): the one of those that found a place whose kind it knows least. */
    let cameLast = 0;
    function nextArrival(now) {
        if (allSleep()) return null;
        const there = [...shown.values()].map(({ stood }) => stood.place()), due = (wish, places = there) => isDue(places.map((place) => distanceMeters(me, place)), now, cameLast, wish);
        const homesOf = (spawns) => spawns.filter((spawn) => !wasMet(spawn.id)).map((spawn) => ({ spawn, ...resolve(spawn) })).filter(({ species }) => species);
        // the first of all shall not stand behind a house: who does so does not count, as long as another one finds a better place
        const near = !friends.length && due(FIRST, there.filter(view.free)) ? homesOf(arrivalsAt(me, now, FIRST.from)) : [], free = near.filter(view.free);
        if (!free.length && !(!friends.length && due(FIRST)) && !due(baits.all.length ? BAITED : USUAL)) return null;
        const homes = [free, near].find((some) => some.length) ?? homesOf(arrivalsAt(me, now)); // close by there may be nothing but gardens
        const next = rarest(homes, [...friends.map(({ species }) => species), ...kindsHere()]);
        if (next) cameLast = now;
        // what one kind likes best lies there: it is one of them that comes, most of the time
        const wanted = luredBy(baits.all);
        if (next && wanted && next.spawn.seed % 4) resolved.set(next.spawn.id, { ...resolved.get(next.spawn.id), species: pickSpecies(next.spawn.roll, wanted, kindsHere()) });
        return next && { ...next.spawn, distance: distanceMeters(me, next) };
    }

    /** Brings the dragons on the map in line with place and time. New ones come the nearest first, before all others those in sight, as many as there is time for; the others follow a moment later. */
    let more = 0, coming = null; // coming: who comes along (nextArrival) and is not on the map yet, because there was no time left
    function refresh() {
        if (!me || !view) return;
        clearTimeout(more);
        const until = performance.now() + AT_ONCE_MS;
        let late = false;
        // the dragon that is out exploring: looked for once a minute, and its glow follows the reach
        if (Date.now() - explorerAsked > 60000) showExplorer();
        explorer?.stood.set({ near: !explorer.asleep && distanceMeters(me, explorer.stood.place()) <= reach });
        const live = new Set();
        const now = Date.now();
        if (view.above()) seenAbove = now;
        baits.forget((place) => distanceMeters(me, place) > VIEW_RADIUS_M);
        const spawns = spawnsAround(me, VIEW_RADIUS_M, now);
        for (const lure of lures) {
            for (const spawn of spawnsAtLure(lure, now)) {
                const distance = distanceMeters(me, spawn);
                if (distance <= VIEW_RADIUS_M) spawns.push({ ...spawn, distance });
            }
        }
        // who has come after the child is still there, wherever it was at first; and nobody who is near leaves only because its time is over, unless there are many
        const there = [...shown.values()].map(({ dragon, stood }) => ({ dragon, away: distanceMeters(me, stood.place()) })), crowd = there.filter(({ away }) => away <= NOTICES_M).length;
        for (const { dragon, away } of there) if ((dragon.until > now ? away <= VIEW_RADIUS_M : away <= NOTICES_M && crowd <= CROWD) && !spawns.some(({ id }) => id === dragon.id)) spawns.push(dragon);
        const arrival = coming ?? nextArrival(now);
        coming = null;
        if (arrival) spawns.unshift(arrival);
        const later = new Map(spawns.map((spawn) => [spawn, shown.has(spawn.id) || view.sees(spawn) ? 0 : 1]));
        spawns.sort((a, b) => later.get(a) - later.get(b));
        for (const spawn of spawns) {
            if (wasMet(spawn.id)) continue;
            let entry = shown.get(spawn.id);
            if (!entry) {
                if (performance.now() > until) {
                    late = true;
                    if (spawn === arrival) coming = arrival;
                    continue;
                }
                const home = resolve(spawn);
                if (!home) continue;
                entry = addDragon({ ...spawn, lat: home.lat, lon: home.lon }, home.species);
            } else if (entry.asleep !== sleepsNow(entry.dragon.growth)) entry = turnIn(entry);
            live.add(spawn.id);
            const away = distanceMeters(me, entry.stood.place());
            entry.stood.set({ near: !entry.asleep && away <= reach });
            // the strips of a dragon take more memory than all else about it: only who is near enough to be seen well has them
            if (away < LIVELY_M && !entry.lively) animate(entry);
            else if (away > LIVELY_M * 1.3 && entry.lively) rest(entry);
            else if (view.above()) showBack(entry);
            else if (away < TURNED_M) turnRound(entry);
            if (entry.back && now - seenAbove > KEEP_BACK_MS) hideBack(entry);
            if (away < NOTICES_M && !entry.asleep && (calm || entry.roams === entry.lively)) curious(entry);
        }
        for (const [id, entry] of shown) {
            if (live.has(id)) continue;
            entry.stood.remove();
            shown.delete(id);
        }
        if (late) more = setTimeout(refresh, NEXT_MS);
    }

    async function meet(dragon, event, { treat = null } = {}) {
        if (inEncounter || !me) return;
        if (shown.get(dragon.id)?.asleep) { toast(EVENING.asleep.replace('{name}', dragon.name)); return; }
        // it strolls about: what counts is where it is now
        const here = shown.get(dragon.id)?.stood.place() ?? dragon, distance = distanceMeters(me, here);
        // for a berry it comes a part of the way
        if (distance > reach * (treat || shown.get(dragon.id)?.ate ? SMELLS_IT : 1)) {
            if (walkTo(here, event, reach * WALK_UP_TO)) return;
            toast(`${dragon.name} ist noch ${Math.round(distance - reach)} m zu weit weg. ${distance < NOTICES_M ? 'Geh hin, oder warte ein bisschen: Neugierige Drachen kommen näher.' : 'Geh näher ran!'}`);
            return;
        }
        inEncounter = true;
        // The scene behind the dragon is the place on the map where it stands.
        const scene = sceneAt(view, here.lat, here.lon, Boolean(land.vault));
        const { joined } = await startEncounter(dragon, { first: friends.length === 0, scene, treat, ...outside() });
        inEncounter = false;
        // the dragon may have been given a berry
        showFood(await load('food', START_FOOD));
        showTreats();
        if (!joined) return;
        const friend = {
            id: `${dragon.seed}-${Date.now()}`,
            species: dragon.species,
            name: dragon.name,
            category: dragon.category,
            subject: dragon.subject,
            seed: dragon.seed,
            ...(dragon.look && { look: dragon.look }),
            since: Date.now()
        };
        metIds.add(tag(dragon.id));
        // It is as old at home as it was out here.
        await update('growth', {}, (all) => grow(all, friend.id, dragon.xp));
        // update() is a serialized read-change-write, so other screens never lose this write.
        [friends] = await Promise.all([
            update('friends', [], (list) => [...list, friend]),
            update('met', [], (list) => [...list.filter((m) => isTag(m.id) && m.until > Date.now()), { id: tag(dragon.id), until: dragon.until }])
        ]);
        earnStars('dragon');
        refreshHint();
        emit('friend:new', friend);
        showFriends();
        refresh();
        // The first friend says itself where it went: the number at the portal has only changed silently.
        if (friends.length === 1) { firstFriend = friend; portalCall?.now(); }
        else toast(`${dragon.name} kommt mit dir mit!`);
    }

    /** Where the device sees the child; how far off it is, as the child says that pulled its pin (nudge.js). Only live in memory. */
    let seenAt = null, toldVague = false;
    const nudge = createNudge();
    function pulled(place) {
        if (byTaps() || !seenAt) return setPlace(reachable(me ?? place, place));
        nudge.pull(seenAt, place);
        lastFix = null; // that way was not walked
        setPlace({ ...nudge.at(seenAt), walks: false });
    }

    /** The fix before this one and when it came; only lives in memory. */
    let lastFix = null;
    /** When the speed was last worked out. Standing still brings no counted step, so the speed is let down by time. */
    let speedAt = Date.now();
    const pace = createPace();
    function slowDown() {
        const idle = (Date.now() - speedAt) / 1000;
        if (idle < 5 || speed === 0) return;
        speedAt = Date.now();
        speed = nextSpeed(speed, 0, idle);
        if (speed < 0.2) speed = 0;
        const next = reachFor(speed);
        if (next === reach) return;
        reach = next;
        view?.reach(reach);
        refresh();
    }
    async function countWalk(place) {
        if (land.taps) return;
        const now = Date.now();
        const from = lastFix;
        // A vague fix (indoors, between houses) would add metres nobody walked.
        if (place.accuracy > 40) return;
        // Small moves are collected: the start point stays until the child is clearly away from it.
        if (!movesOn(from, place, place.accuracy)) return slowDown();
        lastFix = { lat: place.lat, lon: place.lon, time: now };
        if (!from) return;
        // In test mode a tap is a walk at a child's pace.
        const seconds = test ? distanceMeters(from, place) / 1.4 : (now - from.time) / 1000;
        speed = nextSpeed(speed, distanceMeters(from, place), seconds);
        speedAt = now;
        reach = reachFor(speed);
        let stretches = 0;
        await update('walk', 0, (walked) => {
            const step = addStep(walked, from, place, seconds, pace);
            stretches = step.stretches;
            return step.walked;
        });
        if (!stretches) return;
        await update('extraBerries', 0, (have) => Math.min(MOST_EXTRA, have + stretches));
        emit('walk:stretch', { meters: stretches * STRETCH_M });
        toast(`Du bist ${STRETCH_M} m gelaufen. Am nächsten Beerenbusch wächst eine Beere mehr!`);
    }

    function setPlace(place) {
        countWalk(place);
        me = { lat: place.lat, lon: place.lon };
        foundValleys.at(me);
        if (!view) createMap();
        view.reach(reach);
        view.center(me, place.walks);
        tellWeather();
        if (placeMarkers) lures = placeMarkers.refresh(me);
        refresh();
    }

    /** Through the dark into another land, or back to where the child is outside. The map is laid out anew behind the dark, and it gets light when the land stands. */
    function goInto(next) {
        if (next === land) return lighten();
        if (land === OUTSIDE) outsideAt = me;
        land = next;
        screen.toggleAttribute('data-visiting', land !== OUTSIDE); // no new version is loaded meanwhile (update.js)
        lastFix = null; // that way was not walked
        hideExplorer();
        explorerAsked = 0;
        setPlace({ ...(land.start ?? outsideAt), walks: false });
        changeAir();
        showLocate();
        refreshHint();
    }

    /** Through a gate of the hollow world: the child comes out before the one in the other valley. */
    async function throughGate(gate) {
        hush();
        await darken();
        hideExplorer();
        setPlace({ lat: gate.lat - BEFORE_GATE, lon: gate.lon, walks: false });
    }

    function createMap() {
        cover.found();
        const noteGap = watchSpeed('map');
        let judge = null;
        const wishes = {
            at: me,
            metres: reach,
            on: {
                ready: startPlaces,
                above: refresh,
                settled() {
                    // pieces of the map come in bunches, and each of them costs time already
                    clearTimeout(settling);
                    settling = setTimeout(() => {
                        if (me && placeMarkers) lures = placeMarkers.refresh(me, true);
                        refresh();
                    }, SETTLE_MS);
                },
                shown() { cover.lift(); lighten(); },
                missing(is) {
                    mapMissing = is;
                    if (is) cover.lift();
                    refreshHint();
                },
                renewed() {
                    for (const entry of shown.values()) entry.lively = null;
                    if (explorer) animate(explorer);
                    refresh();
                },
                moved: (ms) => { judge?.(ms); noteGap(ms); },
                tap: walkTo,
                pull: (place) => (byTaps() || !seenAt ? reachable(me, place) : within(seenAt, place)),
                pulled
            }
        };
        try {
            view = createView($('.map-gl'), wishes);
        } catch (error) {
            console.warn(error);
            view = createBlank($('.map-gl'), wishes);
        }
        baits = createBaits(view, { screen, lies: lured, taken: takenBack });
        turnWithFinger();
        const life = startLife($('.map-screen'));
        let outdoors = [FAIR, false]; // how it looks outside, and whether somebody has measured that
        changeAir = () => { const [sky, real] = land.vault ? [FAIR, false] : outdoors; skyNow = sky; view.weather(sky, real); life.weather(sky); };
        const under = (...air) => { outdoors = air; tellSky(air[0]); changeAir(); };
        if (testStart) under(WEATHERS[weather] ?? FAIR, false);
        else tellWeather = watchWeather(() => (land === OUTSIDE ? me : outsideAt), (sky) => under(sky ?? FAIR, Boolean(sky)));
        refreshHint();
        keepAwake();
        // On a phone that cannot keep up, show a little less rather than stutter; one that was slow last time begins with less.
        const showLess = (level) => {
            const step = STEPS[level];
            calm = !step.strolls; // no new animated loops
            view.ease(step);
            if (level >= PLAIN_FROM) for (const entry of [...shown.values(), explorer]) if (entry?.body) { rest(entry); animate(entry); } // bodies cost more than strips
            return level;
        };
        judge = watchPictures(() => showLess(lower('map')), showLess(detail('map')));
        camp = createCamp($('.camp-bar'), visitHome);
        board = createNoticeBoard(camp.element, visitToday);
        for (const id of Object.keys(keepsakes)) camp.keepsake(id);
        view.camp($('.camp-bar'));
        const showGoals = () => questKeeper.view().then(({ goals }) => board.show(goals.map((goal) => goal.done))).catch((error) => console.warn(error));
        showGoals();
        on('quests:changed', showGoals);
        showFriends();
        portalCall = createPortalCall($('.camp-bar'), { may: () => !inEncounter && !document.hidden && !topScreen() && toastEl.hidden, calls: callsNow, go: ({ id, want }) => (want === 'ripe' ? visitField() : want === 'shop' ? visitMarket() : want === 'goal' ? visitToday() : visitHome({ to: want === 'egg' ? EGG_PLACE.room : id })) });
        on('back:map', () => { if (land !== OUTSIDE) darken().then(() => goInto(OUTSIDE)); toast('Noch einmal zurück beendet das Spiel.'); });
        window.addEventListener('offline', () => toast('Kein Internet: Die Karte wächst erst später weiter.'));
        setInterval(() => { slowDown(); refresh(); refreshHint(); showThrow(); tellGoal(); wakePortals().catch((error) => console.warn(error)); }, REFRESH_MS);
    }

    /** Nobody is near for a while: a hand shows once that a berry brings somebody. */
    function showThrow() {
        if (inEncounter || document.hidden || topScreen() || allSleep()) return;
        throwHint.look([...shown.values()].some(({ stood }) => distanceMeters(me, stood.place()) <= reach), foodShown ?? 0);
    }


    /** The map is there: bushes and meeting points appear, and the dragons learn where they stand. */
    async function startPlaces() {
        refresh();
        const walkUp = (place, event) => walkTo(place, event, reach * WALK_UP_TO);
        const doors = portals = await createDoors({ tag, toast, reach: () => reach, walkTo: walkUp, friends: () => friends, asleep: allSleep, busy(is) { inEncounter = is; }, lookTo: (place) => view.lookTo(place) });
        const finds = await createFinds({ tag, toast, reach: () => reach, walkTo: walkUp, askAt, onFound: found });
        works = await createWorks({ toast, reach: () => reach, walkTo: walkUp, askAt, grade: () => grade });
        const wayside = await createWayside({ toast, reach: () => reach, walkTo: walkUp, askAt, grade: () => grade, lookTo: (place) => view.lookTo(place), goTo: throughGate });
        placeMarkers = await createPlaceMarkers(view, {
            own: { door: doors, find: finds, work: works, sign: wayside, gate: wayside, spring: wayside },
            viewRadius: VIEW_RADIUS_M,
            // without a map (no network) the bushes stay at their points
            standAt: ({ lat, lon, kind }) => (['find', 'work', 'sign', 'gate', 'spring'].includes(kind) ? { lat, lon } : (kind === 'door' ? openPlace : besideWay)(view, lat, lon)) ?? (mapMissing ? { lat, lon } : null),
            reach: () => reach,
            walkTo: walkUp,
            tag, tagBefore: kept.before ? (id) => tagOf(id, kept.before) : null,
            toast,
            onFood: gathered,
            askAt,
            categories: () => friends.map(({ category }) => category)
        });
        if (me) lures = placeMarkers.refresh(me);
        refresh();
    }

    /** One finger (or the mouse) turns the view around the child and tilts it; a short tap stays a tap. */
    function turnWithFinger() {
        const { pad } = view;
        const fingers = new Map();
        let turning = false;
        pad.addEventListener('pointerdown', (event) => {
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            turning = false;
        });
        pad.addEventListener('pointermove', (event) => {
            const last = fingers.get(event.pointerId);
            if (!last || fingers.size !== 1 || !me) return;
            const dx = event.clientX - last.x;
            const dy = event.clientY - last.y;
            if (!turning && Math.hypot(dx, dy) < ORBIT_START_PX) return;
            turning = true;
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            view.turn(dx, dy);
        });
        const lift = (event) => fingers.delete(event.pointerId);
        for (const type of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(type, lift);
    }

    const testStart = test;
    const locateButton = $('.map-locate');

    const showLocate = () => { locateButton.hidden = !test || testStart !== false || land.taps; };

    /** Without a location the child walks by tapping the map; the button asks for the location (again). */
    function walkByTapping() {
        test = true;
        lastFix = null;
        showLocate();
        locateButton.disabled = false;
        refreshHint();
    }

    function startTest() {
        walkByTapping();
        setPlace(typeof testStart === 'object' ? testStart : TEST_START);
    }

    /**
     * Looks for the child's location. While it is not known, or may not be seen, the game starts at a fixed place
     * (TEST_START); as soon as a location comes, the child is there. asked: the child tapped the button.
     */
    function startGps({ asked = false } = {}) {
        let found = false, told = false;
        stopWatching();
        const patience = setTimeout(() => { if (!view) startTest(); }, LOCATION_PATIENCE_MS);
        const steady = createSteadyPlace();
        const stop = watchLocation((fix) => {
            clearTimeout(patience);
            if (!found && test) {
                test = false;
                // the way from the start place to here was not walked
                lastFix = null;
                speed = 0;
                showLocate();
                refreshHint();
                if (land === OUTSIDE) toast('Jetzt sehe ich, wo du bist. Los geht’s!');
            }
            found = true;
            const place = steady(fix, Date.now());
            if (!place) return slowDown();
            if (place.walks && seenAt) nudge.walked(distanceMeters(seenAt, place));
            seenAt = place;
            if (land !== OUTSIDE) { outsideAt = nudge.at(place); return; }
            setPlace(nudge.at(place));
            if (place.accuracy > VAGUE_M && !toldVague) { toldVague = true; cover.gone.then(() => toast(VAGUE_TEXT, 7000)); }
        }, (reason) => {
            if (found) return; // a lost signal later: the last place stays
            clearTimeout(patience);
            locateButton.disabled = false;
            // a no is final until it is asked again; a signal that is only weak may still come
            if (reason === 'denied' || reason === 'unsupported') stopWatching();
            if (!view) startTest();
            if (told) return;
            told = true;
            cover.gone.then(() => toast(asked && reason === 'denied' ? BLOCKED_TEXT : NO_LOCATION_TEXT[reason] ?? NO_LOCATION_TEXT.unavailable, 9000));
        });
        stopWatching = () => {
            clearTimeout(patience);
            stop();
        };
    }

    locateButton.addEventListener('click', () => {
        locateButton.disabled = true;
        startGps({ asked: true });
    });

    // tasks in between: never while the child is on its way
    mayAsk(null, { free: () => Boolean(view) && !inEncounter && (byTaps() || speed < STANDS), async ask(many) {
        inEncounter = true;
        try { await askBetween(many, { ...outside(), scene: sceneAt(view, me.lat, me.lon, Boolean(land.vault)) }); } finally { inEncounter = false; }
        await backOutside();
    } });
    watchShare();

    if (test) startTest();
    else startGps();
}
