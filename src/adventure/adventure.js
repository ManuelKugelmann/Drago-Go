// "Abenteuer": the child's dragon walks a small island. Tap where to go; chests, the bridge, the sleeping
// guardian and the hungry creature each want a solved task. Three gems for the shrine finish the island.
// Progress is kept per friend and level under the storage key `adventure` (see savedStates in rules.js),
// so the child can stop and go on later. Without a level the child picks one on the chooser (chooser.js).
import './adventure.css';
import { FINALE, ISLANDS } from '../data/islands.js';
import { STORY } from '../data/story.js';
import { newRecord, taskSolved } from '../care/care.js';
import { earn } from '../care/growth.js';
import { dragonImage, dragonReady } from '../dragons/canvas.js';
import { asideFrom } from './deep/eye.js';
import { dragonSvg } from '../dragons/sprite.js';
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { calm } from '../calm.js';
import { askTask } from '../home/task.js';
import { watchSpeed } from '../speed.js';
import { daytime } from '../map/life.js';
import { load, update } from '../storage/storage.js';
import { loadArt, picture } from './art.js';
import { chooseLevel } from './chooser.js';
import { FAREWELL, GROWING } from './farewell.js';
import { pathNextTo, pathTo } from './path.js';
import { SAVE_VERSION, approach, complete, levelChoices, readIsland, restore, savedFinished, savedSecrets, savedStates, thingAt, withSecretTaken } from './rules.js';
import { finaleChoice, mapPieces, mapPlaces, withKeepsake } from './story.js';
import { createScene, drawScene, leaveScene, notePace, resizeScene, tileAt, useArt, wakeDragon } from './view.js';
import { kitMark } from '../kit/kit.js';

const STEP = 0.17; // seconds per tile
const MAX_FRAME = 0.05;
const TOP_GRADE = 13;
const LEVEL_IDS = ISLANDS.map((level) => level.id);
const MAP_IDS = mapPlaces(ISLANDS);
const PLACES = [...ISLANDS, FINALE]; // everything that can be played

const PICTURE = 128; // CSS px: as large as the dragon ever is on a tile (scene.js)

function pictureOf(friend) {
    try {
        return dragonImage(friend, PICTURE, { growth: friend.growth });
    } catch (error) {
        console.warn(error);
        const drawn = new Image();
        drawn.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dragonSvg(friend, PICTURE))}`;
        return drawn;
    }
}

const quietly = (promise) => Promise.resolve(promise).catch((error) => console.warn(error));

/**
 * Opens the adventure over the current screen. `level` is a level id from src/data/islands.js and goes straight there;
 * without one (or with an unknown one) the child chooses a place, and comes back to the chooser after each level.
 * Resolves when it is closed: { finished: was a level finished? }.
 */
export async function openAdventure({ friend, grade, level }) {
    if (PLACES.some((place) => place.id === level)) return playLevel({ friend, grade, level });
    let finished = false;
    for (;;) {
        const book = (await load('adventure', {})) ?? {};
        const others = Object.keys(book).filter((id) => id !== friend.id).map((id) => book[id]);
        const picked = await chooseLevel(levelChoices(ISLANDS, book[friend.id], others), friend, finaleChoice(book, friend.id, MAP_IDS, FINALE));
        if (!picked) return { finished };
        finished = (await playLevel({ friend, grade, level: picked })).finished || finished;
    }
}

async function playLevel({ friend, grade, level }) {
    const book = (await load('adventure', {})) ?? {};
    const saved = book[friend.id];
    let islandsDone = Number.isInteger(saved?.count) && saved.count >= 0 ? saved.count : 0;
    const island = readIsland(PLACES.find((one) => one.id === level) ?? ISLANDS[islandsDone % ISLANDS.length]);
    const finale = island.id === FINALE.id;
    // does the child already have what this place gives (its piece of the star map, or the keepsake)? then the story is not told again
    const told = finale ? finaleChoice(book, friend.id, MAP_IDS, FINALE).finished : Boolean(mapPieces(book, LEVEL_IDS)[island.id]);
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
        <header class="adventure-header"><h2></h2><button type="button" class="adventure-close secondary">Zurück</button></header>
        <canvas class="adventure-map" aria-label="Das Abenteuer. Tippe, wohin du laufen willst."></canvas>
        <ul class="adventure-bag" aria-label="Das hast du dabei">
            <li>${kitMark('berry', island.theme === 'cave' ? '🫐' : '🍓')}<b data-count="berries"></b><small>Beeren</small></li>
            <li>${kitMark('key', '🔑')}<b data-count="keys"></b><small>Schlüssel</small></li>
            <li>${kitMark('gem', '💎')}<b data-count="gems"></b><small>Edel\u00adsteine</small></li>
            <li>${kitMark('crystal', '✨')}<b data-count="placed"></b><small>im Schrein</small></li>
        </ul>
        <div class="adventure-talk"><p role="status"></p><button type="button" class="adventure-do" hidden></button></div>`;
    const $ = (selector) => root.querySelector(selector);
    const canvas = $('.adventure-map'), doButton = $('.adventure-do');
    $('h2').textContent = (island.parts ?? island.name).replaceAll('|', '\u00ad');
    const fit = () => { resizeScene(scene, canvas); draw(); };
    const scene = createScene(fit, island, pictureOf(friend), daytime(new Date().getHours()));

    let route = [], arrived = null, target = null;
    let from = { x: state.x, y: state.y }, progress = 1, facing = 1;
    let running = false, last = 0, asking = false, finished = false;
    let onDo = null;

    const say = (text) => { $('.adventure-talk p').textContent = text; };
    function offer(label, action) {
        onDo = action;
        doButton.hidden = !action;
        if (action) doButton.textContent = label;
    }
    function showBag() {
        for (const key of ['berries', 'keys', 'gems']) $(`[data-count="${key}"]`).textContent = state[key];
        $('[data-count="placed"]').textContent = `${state.placed}/${island.gems}`;
    }
    function draw() {
        const hop = Math.sin(progress * Math.PI);
        drawScene(scene, canvas, state, { x: from.x + (state.x - from.x) * progress, y: from.y + (state.y - from.y) * progress, hop, facing }, target);
    }
    const keep = () => quietly(update('adventure', {}, (all) => {
        const states = { ...savedStates(all?.[friend.id]) };
        if (finished || state === untouched) delete states[island.id]; else states[island.id] = state;
        secrets = { ...savedSecrets(all?.[friend.id]), ...secrets };
        const levels = { ...savedFinished(all?.[friend.id], LEVEL_IDS, [FINALE.id]), ...(finished ? { [island.id]: true } : {}) };
        return { ...all, [friend.id]: { version: SAVE_VERSION, count: islandsDone, states, secrets, finished: levels } };
    }));

    const noteGap = watchSpeed('adventure');
    function frame(ms) {
        if (!canvas.isConnected) { running = false; return; }
        const dt = Math.min(MAX_FRAME, last ? (ms - last) / 1000 : 0);
        if (last) { noteGap(ms - last); notePace(scene, ms - last); }
        last = ms;
        if (progress >= 1 && route.length) {
            const step = route.shift();
            from = { x: state.x, y: state.y };
            if (step.x !== state.x) facing = step.x > state.x ? 1 : -1;
            scene.walker?.go(state, step);
            state = { ...state, x: step.x, y: step.y };
            progress = 0;
        }
        if (progress < 1) progress = Math.min(1, progress + dt / STEP);
        draw();
        if (progress < 1 || route.length) return requestAnimationFrame(frame);
        running = false;
        target = null;
        scene.walker?.stay();
        draw();
        keep();
        const then = arrived;
        arrived = null;
        then?.();
    }
    function walk(way, goal, then) {
        route = way;
        target = way.length ? goal : null;
        arrived = then;
        offer('', null);
        if (running) return;
        running = true;
        last = 0;
        requestAnimationFrame(frame);
    }

    function payTask() {
        const now = Date.now();
        // care and a star for every task; the dragon grows from the finished island as a whole
        quietly(update('care', {}, (all) => ({ ...all, [friend.id]: taskSolved(all[friend.id] ?? newRecord(friend), now) })));
        quietly(earnStars('task'));
        emit('task:solved', { friendId: friend.id });
    }
    /** Funkel flies home and leaves its lantern. -> { give(): the lantern becomes large } */
    function farewell(lamp) {
        const ending = scene.ending = { seconds: 0, lamp, image: null, gift: null }, still = calm();
        let before = null; // when the last picture was drawn; null while nothing moves
        const next = (ms) => {
            if (!canvas.isConnected) return;
            const dt = before === null ? 0 : still ? FAREWELL : (ms - before) / 1000;
            before = ms;
            ending.seconds += dt;
            if (ending.gift !== null) ending.gift += dt;
            draw();
            if (ending.seconds < FAREWELL || (ending.gift !== null && ending.gift < GROWING)) requestAnimationFrame(next);
            else before = null;
        };
        const play = () => { if (before === null) requestAnimationFrame(next); };
        play();
        if (lamp) quietly(picture('things/starlamp').then((image) => { ending.image = image; play(); }));
        return { give() { ending.gift = 0; play(); } };
    }
    async function finishIsland() {
        finished = true;
        if (!finale) islandsDone += 1;
        await keep(); // first note that it is done, then pay: opening it again cannot pay twice
        const now = Date.now();
        quietly(update('growth', {}, (all) => earn(all, friend.id, 'island', now)));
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
        const stars = await quietly(earnStars('game'));
        if (!root.isConnected) return;
        const goodbye = finale ? farewell(lantern) : null;
        const well = lantern ? 'Die Sternenlaterne gehört dir! Sie hängt jetzt bei deinen Drachen.' : island.theme === 'cave' ? 'Geschafft! Du bist wieder oben im Licht.' : 'Geschafft! Alle Edelsteine leuchten.';
        const last = () => {
            if (lantern) goodbye.give();
            say(`${well}${stars > 0 ? ` Du bekommst ${stars} Sterne.` : ''}`);
            offer('Fertig', () => close());
        };
        const ending = told ? null : STORY.places[island.id]?.end;
        if (!ending) return last();
        say(ending);
        offer('Weiter', last);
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
        if (state.finished) return finishIsland();
        keep();
        if (approach(island, state, thing, friend).ask) offer('Nächste Aufgabe', () => solveFor(thing));
        else offer('', null);
    }
    async function solveFor(thing, hard) {
        if (asking) return;
        asking = true;
        const solved = await askTask(friend, hard ? Math.min(TOP_GRADE, (Number(grade) || 1) + 1) : grade);
        asking = false;
        if (!root.isConnected) return;
        if (!solved) return say('Kein Problem. Tippe nochmal auf den Knopf, wenn du magst.');
        payTask();
        happen(thing);
    }
    function visit(thing) {
        facing = Math.sign(thing.x - state.x || -asideFrom(island, state, state)) || facing; // it looks at the thing
        scene.walker?.stay(facing > 0 ? 'right' : 'left');
        draw();
        const plan = approach(island, state, thing, friend);
        say(plan.text);
        if (!plan.can) return;
        if (plan.ask) offer(plan.hard ? 'Knifflige Aufgabe lösen' : 'Aufgabe lösen', () => solveFor(thing, plan.hard));
        else happen(thing);
    }

    canvas.addEventListener('click', (event) => {
        if (asking || finished) return;
        const box = canvas.getBoundingClientRect();
        const tile = tileAt(scene, event.clientX - box.left, event.clientY - box.top);
        const thing = thingAt(island, tile.x, tile.y);
        const open = thing && pathTo(island, state, tile.x, tile.y); // an open gate or the finished bridge is walked over
        if (thing && !open) {
            const way = pathNextTo(island, state, thing);
            if (!way) return say('Da kommst du noch nicht hin. Vielleicht gibt es einen anderen Weg?');
            return walk(way, tile, () => visit(thing));
        }
        const way = open || pathTo(island, state, tile.x, tile.y);
        if (!way) return say('Dort kannst du nicht laufen.');
        say('');
        walk(way, tile, null);
    });
    doButton.addEventListener('click', () => onDo?.());

    let done;
    const closed = new Promise((resolve) => { done = resolve; });
    const sizes = new ResizeObserver(fit);
    function close() {
        sizes.disconnect();
        leaveScene(scene);
        root.remove();
        Promise.resolve(finished ? null : keep()).then(() => done({ finished })); // stored before the chooser reads it
    }
    $('.adventure-close').addEventListener('click', close);

    document.body.append(root);
    showBag();
    const hello = begun ? 'Weiter geht es! Tippe, wohin du laufen willst.' : `Bring ${island.gems} Edelsteine zum Schrein. Tippe, wohin du laufen willst.`;
    const opening = begun || told ? null : STORY.places[island.id]?.start;
    if (opening) {
        say(opening);
        offer('Los!', () => { say(hello); offer('', null); });
    } else say(hello);
    wakeDragon(scene, root, friend, () => { if (!running) draw(); }); // on the way the level is drawn anyway
    sizes.observe(canvas);
    // the level is drawn only when something moves: once more when the dragon has been painted
    quietly(dragonReady(friend).then(() => requestAnimationFrame(() => { if (canvas.isConnected) draw(); })));
    // the painted pictures come when they have loaded; until then, and without them, the level is drawn in code
    quietly(loadArt(island.theme).then((art) => {
        if (!art.size || !canvas.isConnected) return;
        useArt(scene, art);
        resizeScene(scene, canvas);
        draw();
    }));
    return closed;
}
