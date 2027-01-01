// For the people who build the game: how smoothly it runs on this phone, measured by itself. The page opens the large places of the game one after the other, looks at each for some
// seconds and ends with lines that can be passed on with one touch: screen, chip, steps of detail and times, no place and no name. Opened by ?tempo in the address; nothing here is
// linked for children, nothing is stored but the steps of detail the game finds for itself as in play, nothing is sent by itself. The map is the built-in town, the location is not asked for.
import './tempo.css';
import { goOut, topScreen } from '../back.js';
import { SPECIES } from '../data/dragons.js';
import { deviceNote } from '../device.js';
import { firstFormAt, firstFormNote } from '../dragons/first-form.js';
import { LAST_DETAIL, detail } from '../fidelity.js';
import { drawn } from '../kit/appear.js';
import { visit } from '../scene3d/pace.js';
import { load, pretend, save } from '../storage/storage.js';
import { chipTime } from './chip-time.js';
import { firstLine, paceOf, placeLine } from './pace-note.js';

const SETTLE_MS = 1500, MEASURE_MS = 4000, CHIP_MS = 2500, SWAY_MS = 700, MOST_MS = 20000, LOOK_MS = 100; // a place that needs longer than MOST_MS is measured as it is then
const SMOOTH = 36, JUDGES_MS = 12000; // pictures a second; with fewer it is looked at again until the game has found its step: none taken for so long, there comes no more
const HELD = new URLSearchParams(location.search).has('detail'); // it stays at the step in the address, and how long the chip draws is measured, too
const FIRST_MS = 60000, COMES_MS = 3000; // so long it waits for the first 3D dragon, whose programs are made anew for it as on a first visit; so long after that it looks how smoothly it came
const STORED_MS = 600000; // so long it waits for the newest version to be on the device: what is fetched meanwhile would be measured, too
const RENEWS_MS = 3000; // the page loads itself anew for it (update.js) and then begins here again
const dragon = (species, id) => { const { name, category, subject } = SPECIES.find((one) => one.id === species); return { id, species, name, category, subject, seed: 20261229, growth: 0.5 }; };
const FRIEND = dragon('frostling', 'tempo'), GRADE = 3;
const GUESTS = ['frostling', 'glutnase', 'pilzhuetchen', 'perlenauge'].map((species, i) => dragon(species, `tempo-${i}`)); // who lives there where fewer than four do
const BEDS = { a: 'carrot', b: 'wheat', c: 'strawberry', d: 'tomato', e: 'pumpkin', f: 'potato' }, GROWN_MS = 9e8; // all that can be harvested on the field at once
const game = (id) => async () => (await import('../games/games.js')).playGame(id, { friend: FRIEND, grade: GRADE });
/** Four that live at home at least; it is kept in memory only (pretend()). */
async function guests() {
    const own = await load('friends', []);
    if (own.length >= GUESTS.length) return own.slice(0, GUESTS.length);
    await save('friends', [...own, ...GUESTS]);
    return GUESTS;
}
async function cook() {
    const eaters = (await guests()).map(({ id }) => id);
    return (await import('../errand/errand.js')).cookDinner({ friend: { id: eaters[0] }, rows: [{ good: 'carrot', eaters, each: 2 }] });
}
async function farm() {
    const beds = Object.fromEntries(Object.entries(BEDS).map(([bed, crop]) => [bed, { crop, done: 4, since: Date.now() - GROWN_MS }]));
    await save('farm', { beds, dug: 99, built: [], water: 6, seen: [] });
    return (await import('../farm/farm.js')).openFarm({ friend: FRIEND, grade: GRADE });
}
const home = (to) => async () => { await guests(); return (await import('../base/base.js')).openBase({ to }); }; // with four dragons that live there and move
// [what it is called, the part of the game whose step of detail it goes by (fidelity.js), how it is opened]; the map comes last, there is no way back from it
const PLACES = [
    ['Treffen', 'scene', async () => (await import('../encounter/encounter.js')).startEncounter(FRIEND, { scene: 'town' })],
    ['Drachenhöhle', 'scene', home(null)],
    ['Nester', 'scene', home('nest')],
    ['Küche', 'scene', home('pantry')],
    ['Garten', 'scene', async () => (await import('../garden/garden.js')).openGarden()],
    ['Acker', 'scene', farm],
    ['Kochen', 'scene', cook],
    ['Drachenflug', 'race', game('race')],
    ['Obstsalat', 'slice', game('slice')],
    ['Flüsterwald', 'scene', async () => (await import('../adventure/adventure.js')).openAdventure({ friend: FRIEND, grade: GRADE, level: 'forest' })],
    ['Drachenbuch', 'scene', async () => (await import('../book/book.js')).openBook()],
    ['Karte', 'map', async () => (await import('../map/map.js')).openMap(document.getElementById('app'), { test: true })],
];

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const until = async (there, most = MOST_MS) => { for (const end = performance.now() + most; !there() && performance.now() < end;) await wait(LOOK_MS); };

/** The ms between the pictures of the screen, for so long. */
function gapsFor(ms) {
    return new Promise((done) => {
        const gaps = [];
        let from = null, last = null;
        requestAnimationFrame(function picture(at) {
            if (last !== null) gaps.push(at - last);
            last = at;
            from ??= at;
            if (at - from < ms) requestAnimationFrame(picture); else done(gaps);
        });
    });
}

const stepNow = (part) => `${detail(part)}${part === 'scene' && visit.tooSlow ? ', flach' : ''}`; // flat: the scenes are not shown in depth any more
/** A slow device: looks on while the game steps down (scene3d/pace.js, map/quality.js, games/pace.js). -> { after: ms, found, step } at the step it stays at, or null: it took none */
async function settled(part, step, rate) {
    const from = performance.now();
    let now = step, since = from, after = 0, found = null;
    while (rate < SMOOTH && performance.now() - since < JUDGES_MS) {
        found = paceOf(await gapsFor(MEASURE_MS), []);
        if (stepNow(part) !== now) { now = stepNow(part); since = performance.now(); after = since - from; continue; } // measured partly before it
        rate = found.rate;
        if (now !== step && (part === 'scene' ? visit.tooSlow : detail(part) === LAST_DETAIL)) break;
    }
    return now === step ? null : { after, found, step: now };
}

/** Watches the pictures of the screen from now on. -> (since: ms) => the longest that one of them stood after that, ms; then it stops */
function watchLongest() {
    const seen = [];
    let last = null, on = true;
    requestAnimationFrame(function picture(at) {
        if (last !== null) seen.push([at, at - last]);
        last = at;
        if (on) requestAnimationFrame(picture);
    });
    return (since) => { on = false; return Math.max(0, ...seen.filter(([at]) => at > since).map(([, gap]) => gap)); };
}

/** Waits for the newest version to be on the device, and counts on the sign what has come of it. -> whether it is there */
async function stored(sign) {
    let there = false;
    // the old version is "ready", too, while a new one is on its way
    navigator.serviceWorker.ready.then(async (registration) => {
        await registration.update().catch(() => {}); // no network: it is measured as it is
        const { installing } = registration;
        while (registration.installing || registration.waiting) await wait(LOOK_MS);
        if (installing) await wait(RENEWS_MS);
        there = true;
    });
    await wait(LOOK_MS);
    for (const end = performance.now() + STORED_MS; !there; await wait(1000)) {
        if (performance.now() > end) return false;
        const files = await Promise.all((await caches.keys()).map(async (name) => (await (await caches.open(name)).keys()).length)).catch(() => []);
        sign.textContent = `Das Spiel wird erst ganz geladen, am besten im WLAN. Schon da: ${files.reduce((sum, many) => sum + many, 0)} Dateien.`;
    }
    return true;
}

/** As a finger that goes slowly to and fro: a place in depth leans after it and is drawn anew all the time, as in play; at rest many of them draw nothing. -> stop() */
function sway() {
    let on = true;
    requestAnimationFrame(function move(at) {
        if (!on) return;
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: window.innerWidth * (0.5 + 0.4 * Math.sin(at / SWAY_MS)), clientY: window.innerHeight / 2, pointerType: 'touch' }));
        requestAnimationFrame(move);
    });
    return () => { on = false; };
}

/** Everything that was opened is left again by its own way out; a game asks once more. */
async function leaveAll() {
    for (let i = 0; i < 8 && topScreen(); i++) {
        const sure = topScreen().querySelector('.game-go');
        if (sure?.checkVisibility()) sure.click(); else goOut();
        await wait(700);
    }
}

export async function openTempo() {
    pretend(); // nothing of it counts for the child
    const shield = make('div', 'tempo'), sign = make('p', 'tempo-sign');
    shield.append(sign);
    document.body.append(shield);
    const awake = await navigator.wakeLock?.request('screen').catch(() => null); // or the screen goes dark meanwhile
    const lines = [], first = [], longest = watchLongest();
    if (navigator.serviceWorker && !import.meta.env.DEV && !await stored(sign)) lines.push('Das Spiel war noch nicht ganz geladen.');
    (await import('../dragons/form/figure.js')).forgetPrograms(Math.random());
    for (const [i, [name, part, open]] of PLACES.entries()) {
        sign.textContent = `Misst ${i + 1} von ${PLACES.length}: ${name}. Bitte nicht berühren.`;
        const from = performance.now(), map = part === 'map';
        try {
            open().catch((error) => console.warn(error));
            await until(() => (map ? document.querySelector('.map-gl canvas') && !document.querySelector('.start') : topScreen() && !document.querySelector('.arriving')));
            await drawn();
            const after = performance.now() - from;
            if (!i) {
                await until(firstFormAt, FIRST_MS);
                await wait(COMES_MS);
                first.push(firstLine(firstFormAt() && longest(firstFormAt())));
            }
            await wait(SETTLE_MS);
            const stop = sway(), step = stepNow(part), found = paceOf(await gapsFor(MEASURE_MS), []);
            const later = HELD ? null : await settled(part, step, found?.rate ?? 0);
            const chip = HELD ? await chipTime(async () => (await gapsFor(CHIP_MS)).length) : null; // only where the step is held: it slows the game down, which would look for a lower one
            stop();
            lines.push(placeLine(name, after, found, step, later, chip));
        } catch (error) { lines.push(`${name}: ging nicht (${error.message})`); }
        if (!map) await leaveAll();
    }
    awake?.release();
    tell(shield, [`DraGo ${__VERSION__} (${__BUILD__})`, ...deviceNote(), ...firstFormNote(), ...first, ...lines].join('\n'));
}

function tell(shield, text) {
    const sheet = make('div', 'tempo-sheet'), pass = make('button', '', navigator.share ? 'Teilen' : 'Kopieren'), back = make('button', 'secondary', 'Zurück');
    pass.type = back.type = 'button';
    pass.addEventListener('click', async () => {
        try {
            if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); pass.textContent = 'Kopiert'; }
        } catch (error) { if (error.name !== 'AbortError') pass.textContent = 'Bitte markieren'; }
    });
    back.addEventListener('click', () => { const address = new URL(location.href); address.searchParams.delete('tempo'); location.replace(address); });
    sheet.append(make('h2', '', 'Fertig!'), make('p', 'tempo-note', text), pass, back);
    shield.replaceChildren(sheet);
}
