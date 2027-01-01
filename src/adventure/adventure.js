// "Abenteuer": the child's dragon walks a small island. Tap where to go; chests, the bridge, the
// void over a way and the dragon it holds each want solved tasks. The ember crystals for the shrine finish the island.
// Progress is kept per friend and level under the storage key `adventure` (see savedStates in rules.js),
// so the child can stop and go on later. Without a level the child picks one on the chooser (chooser.js).
import './adventure.css';
import { FINALE, ISLANDS } from '../data/islands.js';
import { SIGHTS } from '../data/sights.js';
import { EMBER_MAP } from '../data/emberMap.js';
import { STORY } from '../data/story.js';
import { explored, newRecord, taskMissed, taskSolved } from '../care/care.js';
import { earn } from '../care/growth.js';
import { gather } from '../care/materials.js';
import { dragonImage, stillPainted } from '../dragons/canvas.js';
import { asideFrom } from './deep/eye.js';
import { dragonSvg } from '../dragons/sprite.js';
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { calm } from '../calm.js';
import { ember } from '../motion.js';
import { askTask } from '../home/task.js';
import { watchSpeed } from '../speed.js';
import { darkNow } from '../sunset.js';
import { load, update } from '../storage/storage.js';
import { artNames, loadPictures, picture, wholeArt } from './art.js';
import { HELD } from './thingsArt.js';
import { funkelReady } from './funkel.js';
import { FIRE_ART } from './fire.js';
import { heldDragon } from './held.js';
import { asSignpost } from '../signpost.js';
import { chooseLevel } from './chooser.js';
import { FAREWELL, FIRE, GROWING, SETTLED, firelight, lampRoom } from './farewell.js';
import { taskPlace, thrownBack } from './light.js';
import { FOUND } from './found.js';
import { pathNextTo, pathTo } from './path.js';
import { HEAD, createCarried } from './carried.js';
import { createSpoken } from './spoken.js';
import { keyStep } from './steps.js';
import { createWalk } from './walk.js';
import { createDiscovery } from './discover.js';
import { SAVE_VERSION, approach, complete, crystalsBrought, levelChoices, readIsland, restore, savedFinished, savedSecrets, savedSights, savedStates, tasksLeft, thingAt, withSecretTaken } from './rules.js';
import { finaleChoice, mapPieces, mapPlaces, withKeepsake } from './story.js';
import { appear, drawn } from '../kit/appear.js';
import { reply } from '../kit/reply.js';
import { onDragon } from './poked.js';
import { createScene, drawScene, isPainted, joyScene, leaveScene, notePace, resizeScene, spotOf, stirScene, tileAt, useArt, wakeDragon } from './view.js';



const TOP_GRADE = 13;
const QUICK = 1.5; // seconds a tapped way takes at most: a long one is run
const ARRIVED_MS = 400; // the dragon is seen beside a thing before its tasks come
const LEVEL_IDS = ISLANDS.map((level) => level.id);
const MAP_IDS = mapPlaces(ISLANDS);
const CHART = 400; // CSS px: the map with the ember lights is high at most
const PLACES = [...ISLANDS, FINALE]; // everything that can be played

const PICTURE = 128; // CSS px: as large as the dragon ever is on a tile (scene.js)

/** place: of thrownBack(), where it is seen. */
function pictureOf(friend, place) {
    try {
        return dragonImage(friend, PICTURE, { growth: friend.growth, place });
    } catch (error) {
        console.warn(error);
        const plain = new Image();
        plain.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dragonSvg(friend, PICTURE))}`;
        return plain;
    }
}

const quietly = (promise) => Promise.resolve(promise).catch((error) => console.warn(error));

const KEPT_IN_SIGHT = new Set(['shrine', 'exit', 'chest', 'captive']); // what the words of the place do not lie on where they have the choice
const COUNTED = ['', '', 'zwei', 'drei', 'vier', 'fünf']; // so many ember crystals a place gives at most (crystalsBrought)
const EMBERS = { after: 250, apart: 180, above: 40, up: 0.5 }; // on the summit: ms until the first ember of a run rises to the well and between two of them; px over the window's edge they fly to while the well is out of sight; tiles over the ground of its tile the mouth of the well lies, and the middle of a thing
const YOUNG = 0.5; // how grown the dragon is that the void holds: smaller than most that come to free it
/** The two pictures of the dragon the void holds in this place, by the names thingsArt.js asks for: asleep while it is held, glad once it is free. They are made, not loaded; without them only the void is seen. */
function heldPictures(island, friend, place) {
    const dragon = heldDragon(island, friend.species);
    try {
        return new Map(dragon ? [[HELD.asleep, 'sleepy'], [HELD.free, 'happy']].map(([name, mood]) => [name, dragonImage(dragon, PICTURE, { growth: YOUNG, mood, place })]) : []);
    } catch (error) {
        console.warn(error);
        return new Map();
    }
}

/**
 * Opens the adventure over the current screen. `level` is a level id from src/data/islands.js and goes straight there;
 * without one (or with an unknown one) the child chooses a place, and comes back to the chooser after each level.
 * Resolves when it is closed: { finished: was a level finished? }.
 */
export async function openAdventure({ friend, grade, level }) {
    if (PLACES.some((place) => place.id === level)) return playLevel({ friend, grade, level });
    let finished = false, last = () => {}; // last: takes away the level that was left; its last picture stays until the island is there again
    for (;;) {
        const book = (await load('adventure', {})) ?? {};
        const others = Object.keys(book).filter((id) => id !== friend.id).map((id) => book[id]);
        const { id: picked, close } = await chooseLevel(levelChoices(ISLANDS, book[friend.id], others), friend, { ...finaleChoice(book, friend.id, MAP_IDS, FINALE), parts: FINALE.parts },
            { at: book[friend.id]?.at, picture: pictureOf(friend, thrownBack('island', 'grass', darkNow())), shown: last });
        if (!picked) { last(); return { finished }; }
        // the island stays as a still picture until the level is there
        const played = await playLevel({ friend, grade, level: picked, came: close, stays: true }).finally(close);
        last = played.gone;
        finished = played.finished || finished;
    }
}

// came(): the level is to be seen now. stays: when it is left its last picture stays, until gone() of the result is called.
async function playLevel({ friend, grade, level, came, stays = false }) {
    const book = (await load('adventure', {})) ?? {};
    const saved = book[friend.id];
    let islandsDone = Number.isInteger(saved?.count) && saved.count >= 0 ? saved.count : 0;
    const island = readIsland(PLACES.find((one) => one.id === level) ?? ISLANDS[islandsDone % ISLANDS.length]);
    const finale = island.id === FINALE.id;
    // does the child already have what this place gives (its piece of the map, or the keepsake)? then the story is not told again
    const pieces = mapPieces(book, LEVEL_IDS), told = finale ? finaleChoice(book, friend.id, MAP_IDS, FINALE).finished : Boolean(pieces[island.id]);
    if (finale) Object.values(FIRE_ART).forEach((name) => quietly(picture(name))); // wanted at the end, at once
    else if (!told) quietly(picture(EMBER_MAP.art));
    let secrets = savedSecrets(saved);
    let state = restore(island, savedStates(saved)[island.id]);
    const begun = Object.keys(state.done).length > 0 || state.x !== island.start.x || state.y !== island.start.y;
    if (secrets[island.id]) state = withSecretTaken(island, state);
    const untouched = begun ? null : state; // a level only looked at is not noted as begun

    const root = document.createElement('div');
    root.className = 'adventure';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = `
        <header class="adventure-header top-signs"><h2 class="hanging-sign"></h2><button type="button" class="adventure-close secondary">Zurück</button></header>
        <canvas class="adventure-map" tabindex="0" aria-label="Das Abenteuer. Tippe, wohin du laufen willst, oder nimm die Pfeiltasten."></canvas>
        <ul class="adventure-bag" aria-label="Das hast du dabei" hidden></ul>
        <ol class="adventure-seats" hidden></ol>
        <div class="adventure-talk"><p role="status"></p><button type="button" class="adventure-do act" hidden></button></div>`;
    const $ = (selector) => root.querySelector(selector);
    const canvas = $('.adventure-map'), doButton = $('.adventure-do');
    reply(doButton);
    $('h2').textContent = island.name;
    let dressedFor = null; // whether the pictures that were asked for are those of a painted landscape; null: none yet
    const fit = () => {
        if (dressedFor !== null && dressedFor !== isPainted(scene)) quietly(dressUp()); // the painting cannot be shown: the level needs its ground
        resizeScene(scene, canvas);
        carried.resized();
        spoken.resized();
        draw();
        if (scene.ending?.place) { scene.ending.place = lampPlace(); draw(); } // the room for the lantern is another one now
        if (scene.found?.fresh) { Object.assign(scene.found, { place: chartPlace(), sheets: null }); draw(); } // and for the map
    };
    const dark = darkNow(), place = thrownBack(`place-${island.id}`, island.theme, dark), scene = createScene(fit, island, pictureOf(friend, place), dark); // the light of the hour as it is when the place is entered, gliding between day, dusk and night

    let asking = false, finished = false, story = false, held = null, left = false; // story: a piece of the story waits for its button; held: the arrow key that is down
    let onDo = null, coming = 0; // coming: the wait before a thing's tasks come

    let discovery = null;
    const say = (text) => { $('.adventure-talk p').textContent = text || (discovery?.owes() ?? ''); }; // when nobody speaks, what is still to be said about the scenery
    function offer(label, action) {
        onDo = action;
        if (!action && document.activeElement === doButton) canvas.focus({ preventScroll: true }); // the keys go on in the level
        doButton.hidden = !action;
        if (action) doButton.textContent = label;
    }
    const carried = createCarried(root, island), spoken = createSpoken(root);
    const showBag = () => carried.show(state);
    const inSight = () => island.things.filter(({ kind }) => KEPT_IN_SIGHT.has(kind)).map((thing) => spotOf(scene, thing)).filter(Boolean); // for the words of a phone held sideways (spoken.js)
    function draw() {
        if (left) return; // what stays is its last picture
        drawScene(scene, canvas, state, walking.pose(), walking.target());
        spoken.lay(spotOf(scene, walking.pose()), finished, carried.lay(scene, walking.pose(), finished), inSight);
    }
    const keep = () => quietly(update('adventure', {}, (all) => {
        const states = { ...savedStates(all?.[friend.id]) };
        if (finished || state === untouched) delete states[island.id]; else states[island.id] = state;
        secrets = { ...savedSecrets(all?.[friend.id]), ...secrets };
        const sights = { ...savedSights(all?.[friend.id], SIGHTS), ...(discovery.found().length ? { [island.id]: discovery.found() } : {}) };
        const levels = { ...savedFinished(all?.[friend.id], LEVEL_IDS, [FINALE.id]), ...(finished ? { [island.id]: true } : {}) };
        return { ...all, [friend.id]: { version: SAVE_VERSION, count: islandsDone, states, secrets, sights, finished: levels, at: island.id } }; // at: where the dragon stands on the adventure's map
    }));

    const noteGap = watchSpeed('adventure');
    const walking = createWalk(canvas, scene, {
        at: () => state,
        step: (tile) => { state = { ...state, x: tile.x, y: tile.y }; },
        draw,
        rested: () => keep(),
        gap: (ms) => { noteGap(ms); notePace(scene, ms); },
        onward: () => (held && !asking && !finished ? keyStep(island, state, held)?.walk ?? null : null),
    });
    // the scenery beside the way: a tap on it is answered, and the dragon looks there if it stands
    discovery = createDiscovery(island, savedSights(saved, SIGHTS)[island.id] ?? [], {
        say(text) { offer('', null); say(text); }, // words and button belong together: the thing is one tap away
        shown: () => $('.adventure-talk p').textContent,
        answer: (sight) => stirScene(scene, sight),
        glad() { scene.walker?.cheer(); joyScene(scene, state); emit('sights:found', { friendId: friend.id, level: island.id }); },
        keep,
    });
    scene.sights = { found: discovery.found };
    function walk(way, goal, then) {
        clearTimeout(coming);
        offer('', null);
        walking.go(way, goal, then, QUICK);
    }
    function payTask() {
        const now = Date.now();
        // care for every task, and a star as for every task in the game, without a word; the dragon grows from the finished island as a whole
        quietly(update('care', {}, (all) => ({ ...all, [friend.id]: explored(taskSolved(all[friend.id] ?? newRecord(friend), now), now) })));
        quietly(earnStars('task'));
        emit('task:solved', { friendId: friend.id });
    }
    /** A wrong answer costs the dragon a little of its contentment, nothing else. */
    function missTask() {
        const now = Date.now();
        quietly(update('care', {}, (all) => (all[friend.id] ? { ...all, [friend.id]: taskMissed(all[friend.id], now) } : all)));
    }
    /** Draws picture after picture while step(seconds since the last one) says that it goes on; long: seconds that are taken at once where nothing shall move. -> play(), which begins it */
    function moving(step, long) {
        const still = calm();
        let before = null; // when the last picture was drawn; null while nothing moves
        const next = (ms) => {
            if (!canvas.isConnected) return;
            const on = step(before === null ? 0 : still ? long : (ms - before) / 1000);
            before = ms;
            draw();
            if (on) requestAnimationFrame(next);
            else before = null;
        };
        return () => { if (before === null) requestAnimationFrame(next); };
    }
    /** Funkel brings the piece of the map whose ember light burns again to the others (drawFound.js); after an outing it only hops. */
    async function rejoice() {
        const fresh = MAP_IDS.includes(island.id) ? island.id : null, image = fresh && await quietly(picture(EMBER_MAP.art));
        if (fresh) await rested(); // the map hangs where the dragon leaves room: where it stands once the camera has come to it
        if (!root.isConnected) return;
        const found = scene.found = { seconds: 0, image, fresh, have: MAP_IDS.filter((id) => pieces[id] && id !== fresh), place: fresh && chartPlace() };
        moving((dt) => (found.seconds += dt) < FOUND, FOUND)();
    }
    /** Waits until the camera rests over the dragon: at the end of a place it comes nearer, so that the dragon is seen over the last words. */
    async function rested() {
        draw();
        for (let waited = 0, last = null; waited < RESTS.most && root.isConnected; waited += RESTS.every) {
            await new Promise((done) => setTimeout(done, RESTS.every));
            const now = spotOf(scene, walking.pose());
            if (!now || (last && Math.hypot(now.x - last.x, now.y - last.y) < RESTS.px)) return;
            last = now;
            draw();
        }
    }
    /** The great fire burns again, Funkel flies up into the sky and leaves its lantern. -> { give(): the lantern becomes large } */
    function farewell(lamp) {
        const ending = scene.ending = { seconds: 0, lamp, image: null, gift: null, fire: null }, glow = scene.glows?.find(({ kind }) => kind === 'shrine'), first = glow && { ...glow };
        const play = moving((dt) => {
            ending.seconds += dt;
            if (glow) Object.assign(glow, firelight(first, ending.seconds));
            if (ending.gift !== null) ending.gift += dt;
            return ending.seconds < FAREWELL || (ending.gift !== null && ending.gift < GROWING);
        }, FAREWELL);
        play();
        quietly(Promise.all(Object.values(FIRE_ART).map(picture)).then(([flame, embers]) => { ending.fire = { flame, embers }; play(); }));
        if (lamp) quietly(picture('things/ember-lantern').then((image) => { ending.image = image; play(); }));
        return {
            async give() { // a child that reads on at once: the lantern waits beside the fire until the eye has looked up, else it would hang on the dragon
                for (let waited = 0; ending.seconds < SETTLED && waited < SETTLED * 1500 && root.isConnected; waited += RESTS.every) await new Promise((done) => setTimeout(done, RESTS.every));
                await rested();
                if (!root.isConnected) return;
                ending.place = lampPlace(); ending.gift = 0; play();
            },
        };
    }
    // Where the lantern and the map hang large: in the room that the words, the dragon and the shrine leave free.
    const RESTS = { every: 120, most: 1500, px: 0.5 }; // ms between two looks at where the dragon is seen, ms waited at most, px it may still have moved
    const STANDS = [{ half: 0.9, up: 1.5 }, { half: 0.6, up: finale ? FIRE.high + 0.55 : 1.1 }]; // tiles the dragon and the shrine take, on the summit with its fire, from the middle of their tile
    const lampPlace = () => freeRoom((box, unit) => ({ most: Math.min(unit * 2.4, box.height * 0.6), wish: { x: box.width / 2, y: box.height * 0.6 } }));
    const chartPlace = () => freeRoom((box) => ({ most: Math.min(CHART, box.height * 0.62), shape: EMBER_MAP.shape, wish: { x: box.width / 2, y: box.height * 0.32 } }));
    function freeRoom(wanted) {
        const box = canvas.getBoundingClientRect(), words = $('.adventure-talk').getBoundingClientRect();
        const stands = [walking.pose(), island.things.find(({ kind }) => kind === 'shrine')].map((tile) => tile && spotOf(scene, tile)).filter(Boolean);
        const blocks = [
            { left: words.left - box.left, top: words.top - box.top, right: words.right - box.left, bottom: words.bottom - box.top },
            ...stands.map(({ x, y, unit }, who) => ({ left: x - unit * STANDS[who].half, top: y - unit * STANDS[who].up, right: x + unit * STANDS[who].half, bottom: y + unit * 0.4 })),
        ];
        const unit = stands[0]?.unit ?? box.height / 8;
        return lampRoom({ width: box.width, height: box.height, top: HEAD }, blocks, wanted(box, unit));
    }
    async function finishIsland() {
        finished = true;
        if (!finale) islandsDone += 1;
        await keep(); // first note that it is done, then pay: opening it again cannot pay twice
        const now = Date.now();
        quietly(update('growth', {}, (all) => earn(all, friend.id, 'island')));
        emit('island:done', { friendId: friend.id });
        if (island.theme === 'cave') emit('cave:exit', { friendId: friend.id, level: island.id });
        let lantern = false;
        if (finale) {
            await quietly(update('keepsakes', {}, (have) => {
                const result = withKeepsake(have, STORY.keepsake);
                lantern = result.fresh;
                return result.keepsakes;
            }));
            if (lantern) emit('keepsake:earned', { id: STORY.keepsake }); // stored first, so it is given once
        }
        const brought = crystalsBrought(island, told); // into the one purse of the home, garden and field
        await quietly(update('materials', null, (purse) => gather(purse, { crystal: brought })));
        if (!root.isConnected) return;
        const goodbye = finale ? farewell(lantern) : null;
        const well = lantern ? 'Die Glutlaterne gehört dir! Sie hängt jetzt bei deinen Drachen.' : island.theme === 'cave' ? 'Geschafft! Du bist wieder oben im Licht.' : 'Geschafft! Alle Glutkristalle leuchten.';
        const last = () => {
            say(`${well} ${brought === 1 ? 'Du nimmst einen Glutkristall mit nach Hause.' : `Du nimmst ${COUNTED[brought]} Glutkristalle mit nach Hause.`}`);
            offer('Fertig', () => close());
            if (lantern) goodbye.give(); // after the words: the lantern hangs where they leave room
        };
        const ending = told ? null : STORY.places[island.id]?.end;
        if (!ending) return last();
        say(ending);
        offer('Weiter', last);
        if (!finale) rejoice();
    }
    function happen(thing) {
        const result = complete(island, state, thing, friend);
        state = result.state;
        scene.walker?.cheer();
        say(result.text);
        showBag();
        draw();
        if (thing.kind === 'secret') {
            secrets = { ...secrets, [island.id]: true };
            emit('secret:found', { friendId: friend.id, level: island.id });
        }
        if (state.finished) {
            if (thing.kind === 'exit') walking.go([{ x: thing.x, y: thing.y }], null); // the last step: it stands in the gate, in front of the arch
            return finishIsland();
        }
        keep();
        offer('', null);
        return result.text;
    }
    // Every solved task of the run sends an ember from its thing up to the well, now that the place is seen again.
    function embersRise(thing, many) {
        const [from, well] = [thing, island.things.find(({ kind }) => kind === 'shrine')].map((each) => spotOf(scene, each)).map((spot) => spot && { x: spot.x, y: spot.y - spot.unit * EMBERS.up });
        const box = canvas.getBoundingClientRect();
        if (!from) return;
        // a well that is out of sight lies somewhere up the mountain: the embers leave over the top edge, drawn a little towards the middle
        const inWindow = ({ x, y }) => ({ x: box.left + x, y: box.top + y }), seen = well && well.y > 0 && well.y < box.height && well.x > 0 && well.x < box.width;
        const to = seen ? well : { x: (from.x + box.width / 2) / 2, y: -EMBERS.above - box.top };
        for (let n = 0; n < many; n++) ember(inWindow(from), inWindow(to), { delay: EMBERS.after + n * EMBERS.apart });
    }
    /** The thing's run of tasks, in one sheet: every right answer counts at once, so a run that is put away goes on later where it stopped. */
    async function solveFor(thing) {
        const plan = approach(island, state, thing, friend);
        if (asking || !plan.ask) return;
        asking = true;
        held = null; // the key's end is heard by the task
        offer('', null);
        let solved = 0;
        await askTask(friend, plan.hard ? Math.min(TOP_GRADE, (Number(grade) || 1) + 1) : grade, {
            many: tasksLeft(island, state, thing),
            hello: plan.text,
            missed: missTask,
            ...taskPlace(island, darkNow()), // in this place and at its hour, not in the dragon's own cave
            solved() { solved += 1; payTask(); return happen(thing); }, // what the task did to the thing is what the dragon says before the next one
        });
        asking = false;
        if (!root.isConnected) return;
        if (island.well) embersRise(thing, solved);
        canvas.focus({ preventScroll: true }); // the task's sheet took the focus along
        const rest = approach(island, state, thing, friend);
        if (!rest.ask) return;
        say('Kein Problem. Tippe nochmal auf den Knopf, wenn du magst.');
        offer(rest.hard ? 'Knifflige Aufgabe lösen' : tasksLeft(island, state, thing) > 1 ? 'Aufgaben lösen' : 'Aufgabe lösen', () => solveFor(thing));
    }
    function visit(thing) {
        const side = Math.sign(thing.x - state.x || -asideFrom(island, state, state)); // it looks at the thing
        if (side) walking.face(side);
        scene.walker?.stay(walking.pose().facing > 0 ? 'right' : 'left');
        draw();
        const plan = approach(island, state, thing, friend);
        say(plan.text);
        if (!plan.can) return;
        if (!plan.ask) return happen(thing);
        clearTimeout(coming); // its tasks come by themselves, once the dragon is seen beside it
        coming = setTimeout(() => { if (root.isConnected && !finished && !walking.busy()) solveFor(thing); }, ARRIVED_MS);
    }

    /** What a finger on the picture means: { tile, thing, itself: the dragon }. A thing it half covers is still that thing. */
    function meant({ clientX, clientY }) {
        const box = canvas.getBoundingClientRect(), x = clientX - box.left, y = clientY - box.top, tile = tileAt(scene, x, y), thing = tile.sight ? null : thingAt(island, tile.x, tile.y);
        return { tile, thing, itself: !thing && !walking.busy() && onDragon(spotOf(scene, state), x, y) };
    }

    canvas.addEventListener('click', (event) => {
        if (asking || finished || scene.walker?.stroked()) return;
        const opened = story; // a tap on the picture while the opening waits is a "Los!" itself: nobody is stuck who does not read the button
        if (opened) onDo();
        const { tile, thing, itself } = meant(event);
        // the dragon itself: it has felt the finger, or else is glad, and stays where it is, with its words
        if (itself) { if (!opened && !scene.walker?.felt()) scene.walker?.cheer(); return; }
        if (tile.sight) {
            if (opened) return; // that only ended the opening
            const stands = spotOf(scene, state), side = stands ? Math.sign(event.clientX - canvas.getBoundingClientRect().left - stands.x) : 0;
            if (side && !walking.busy()) { walking.face(side); scene.walker?.stay(side > 0 ? 'right' : 'left'); draw(); }
            return discovery.tap(tile.sight);
        }
        const open = thing && pathTo(island, state, tile.x, tile.y); // an open gate or the finished bridge is walked over
        if (thing && !open) {
            const way = pathNextTo(island, state, thing);
            if (!way) { if (!opened) { offer('', null); say('Da kommst du noch nicht hin. Vielleicht gibt es einen anderen Weg?'); } return; }
            return walk(way, tile, () => visit(thing));
        }
        const way = open || pathTo(island, state, tile.x, tile.y);
        if (!way) { if (!opened && !onDo) say('Dort kannst du nicht laufen.'); return; } // while a button is offered its words stay
        if (!opened) say(''); // the greeting stays while it sets off
        walk(way, tile, null);
    });
    doButton.addEventListener('click', () => onDo?.());
    doButton.addEventListener('keydown', (event) => { if (event.repeat) event.preventDefault(); }); // Enter held from the map does not press "Los!"
    // Arrow keys walk one tile, a held one keeps walking; what stands in the way is visited as by a tap. Enter or space
    // presses the button that is offered. Nothing while a task is asked or a piece of the story waits for its button.
    const onKey = (event) => {
        if (asking || (!root.contains(event.target) && event.target !== document.body)) return;
        if ((event.key === 'Enter' || event.key === ' ') && onDo && !event.target.closest('button')) {
            event.preventDefault();
            if (!event.repeat) onDo(); // a key held from before presses nothing
            return;
        }
        const step = finished || story ? null : keyStep(island, state, event.key);
        if (!step) return;
        event.preventDefault();
        held = event.key;
        if (walking.busy()) return; // on the way: the held key goes on at the next tile
        if (step.walk) { say(''); walk([step.walk], null, null); } else if (event.repeat) return; // a held key walks, it starts nothing
        else if (step.visit) visit(step.visit); else if (!onDo) say('Dort kannst du nicht laufen.');
    };
    const onKeyUp = (event) => { if (event.type === 'blur' || event.key === held) held = null; };
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onKeyUp);

    let done;
    const closed = new Promise((resolve) => { done = resolve; });
    const sizes = new ResizeObserver(fit);
    function close() {
        clearTimeout(coming);
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onKeyUp);
        sizes.disconnect();
        discovery.stop();
        left = true;
        leaveScene(scene);
        if (stays) root.inert = true; else root.remove();
        Promise.resolve(finished ? null : keep()).then(() => done({ finished, gone: () => root.remove() })); // stored before the chooser reads it
    }
    asSignpost($('.adventure-close'));
    $('.adventure-close').addEventListener('click', close);

    document.body.append(root);
    showBag();
    const hello = begun ? 'Weiter geht es! Tippe, wohin du laufen willst.' : `Bring ${island.gems} Glutkristalle zum ${island.shrine}. Tippe, wohin du laufen willst.`;
    const opening = begun || told ? null : STORY.places[island.id]?.start;
    if (opening) {
        say(opening);
        story = true;
        offer('Los!', () => { story = false; say(hello); offer('', null); canvas.focus({ preventScroll: true }); });
    } else say(hello);
    wakeDragon(scene, root, friend, place, () => { if (!walking.busy()) draw(); }); // on the way the level is drawn anyway
    scene.walker?.feel(canvas, () => spotOf(scene, state), (event) => !story && !asking && !finished && meant(event).itself);
    sizes.observe(canvas);
    (opening ? doButton : canvas).focus({ preventScroll: true });
    // the level is drawn only when something moves: once more when the dragon has been painted
    const painted = quietly(stillPainted(scene.picture).then(() => { if (canvas.isConnected) draw(); }));
    // the painted pictures come when they have loaded; without them the level is drawn in code, and waits for them no longer
    const asleep = heldPictures(island, friend, place); // the dragon the void holds here: its pictures are made, not loaded
    let worn = null;
    const dress = (art) => {
        if (!canvas.isConnected) return;
        worn = art;
        useArt(scene, new Map([...art, ...asleep]));
        resizeScene(scene, canvas);
        draw();
    };
    async function dressUp() {
        const seen = dressedFor = isPainted(scene), names = artNames(island, seen), art = await loadPictures(names);
        if (seen !== dressedFor) return; // it is shown in another way by now, with more pictures
        dress(art);
        // pictures that came too late are used as well: once, when the last of them has come or failed
        quietly(wholeArt(names).then((whole) => { if (seen === dressedFor && whole.size > art.size) dress(whole); }));
    }
    quietly(funkelReady()); // it is among the pictures that are waited for, too
    quietly(Promise.all([...asleep.values()].map((one) => stillPainted(one))).then(() => { if (worn) dress(worn); })); // what shows the level has taken copies: anew, once that dragon is painted
    const dressed = quietly(dressUp());
    // the screen before stays until the level stands there painted, with its dragon
    appear(root, Promise.all([dressed, painted, scene.shown]).then(drawn)).then(() => came?.());
    return closed;
}
