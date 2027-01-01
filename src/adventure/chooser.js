// The adventure's map: one island in real depth (island/scene.js), over the whole screen. A path climbs from the beach to the summit, in every bend of it lies a
// place, and the picture shows how far the child has come (island/marks.js). A tap on a place, or the arrow keys, lets the dragon walk there; then the place opens.
// Each spot is a real button with its name on a wooden sign. Where nothing can be drawn in depth the same painting lies there flat (island/flat.js).
import './chooser.css';
import { asSignpost, lightSigns } from '../signpost.js';
import { calm } from '../calm.js';
import { ABILITIES } from '../data/abilities.js';
import { ISLAND } from '../data/island.js';
import { stillPainted } from '../dragons/canvas.js';
import { createLean } from '../encounter/lean.js';
import { LAST_DETAIL, PLAIN_FROM, detail } from '../fidelity.js';
import { createPacer } from '../games/pace.js';
import { appear, drawn } from '../kit/appear.js';
import { gripPicture } from '../kit/grip.js';
import { speaks } from '../kit/speaks.js';
import { cameraBetween, gripped, pointAt, within } from '../kit/pan.js';
import { wordsAt } from '../kit/words-at.js';
import { createLoop } from '../loop.js';
import { darkNow } from '../sunset.js';
import { loadPictures } from './art.js';
import { LIVING, createWalker } from './deep/walker.js';
import { thrownBack } from './light.js';
import { createFlatIsland } from './island/flat.js';
import { MARKS, cloudsOver, markPictures, marksAt } from './island/marks.js';
import { createIslandScene } from './island/scene.js';
import { seenFrom } from './painted/place.js';
import { BESIDE, besideClouds, islandNow, islandOn, lookAhead, lookUp, nearestOn, nextAlong, onPath, seenOn, signInSight, signShift, walkSeconds } from './island/way.js';

const OPENING = { seconds: 1.7, zoom: 1.7 }; // on opening the eye comes from the summit back over the whole island, or down to the dragon
const GLANCE = { there: 1.5, stays: 1.3, back: 1 }; // seconds: where the new place lies out of the window, the eye goes there first and sees the clouds draw aside
const SIGN = { wide: 136, tall: 48 }; // px the wooden sign of a place takes at most, twice its longer side from the middle of the place (chooser.css)
const ENTERING = { seconds: 0.5, zoom: 2.2 }; // and goes near to the place that is entered
const PARTING = 1.4; // seconds in which the clouds draw aside from a place that is new
const SAID = 6000; // ms: what the dragon says goes by itself
const REACH = 44; // px: so near the path a tap sends the dragon there
const TALL = 16; // metres of the island for a tile of a level: the dragon is a figure on a map, larger than life
const STILL = { floor: 0.86, high: 1.55 }; // its still picture: where it stands in it, and how high it is, in such tiles
const HEAD = 1.12; // of a tile: so high over its feet its head ends
const INSIDE = 30; // px it stands from the window's edge at least
const OUT = 12; // px the sign of a place hangs aside, away from the dragon (chooser.css)
const TURNS = 6; // metres of the path from one look ahead to the next
const GAP = 83; // ms from picture to picture while it stands: it moves on twos, as a drawn film does
const UNCHANGED = 400; // ms: where nothing moves by itself it looks so often whether the window has changed; everything else wakes it
const ASIDE = 9, ABOVE = 5; // metres the eye moves when the phone is tilted: near things pass far ones

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

/** What a spot says to who cannot see the picture, and what the dragon answers at a place that does not open. */
function about(place) {
    if (place.theme === 'summit' && !place.open) return `Auf der Karte brennen ${place.pieces} von ${place.total} Glutlichtern.`;
    if (!place.open) return 'Hier liegt noch Nebel.';
    if (place.begun) return 'Angefangen. Weiter geht es!';
    if (!place.finished) return place.next ? 'Hier geht es weiter!' : 'Neu für diesen Drachen!';
    return place.crystal || place.theme === 'summit' ? 'Geschafft! Nochmal spielen?' : 'Geschafft! Hier glitzert noch etwas …';
}

/**
 * places: see levelChoices in rules.js; map: see finaleChoice in story.js; at: the id of the place this dragon was at last;
 * picture: the dragon's still picture; shown(): the island is to be seen now, what lay there before can go.
 * Resolves with { id, close }: the id of the place that was entered, or null for "Zurück". The island stays as a still picture until close(), so that
 * the place can come into sight over it; after "Zurück" it is gone already.
 */
export function chooseLevel(places, friend, map, { at, picture, shown: seenNow }) {
    return new Promise((done) => {
        const { spots, s } = islandNow(places, map, at), dark = darkNow();
        const root = element('div', 'adventure chooser');
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('aria-labelledby', 'chooser-title');
        root.innerHTML = `
            <div class="chooser-world"><canvas aria-hidden="true"></canvas><ol class="chooser-places"></ol></div>
            <header class="adventure-header top-signs"><h2 id="chooser-title" class="hanging-sign">Abenteuer</h2><button type="button" class="adventure-close secondary">Zurück</button></header>
            <p class="chooser-bubble" role="status" hidden></p>`;
        const world = root.querySelector('.chooser-world'), list = root.querySelector('ol'), bubble = root.querySelector('.chooser-bubble'), pacer = createPacer(), lean = createLean();
        let canvas = root.querySelector('canvas'), scene = null, seen = null, look = null, gone = false, marks = markPictures(), walker = null, fresh = true, held = 0, shown = '';
        let stands = s, way = null, flight = null, parted = spots.some((spot) => spot.next && !spot.begun && !spot.finished) && !calm() ? 0 : 1; // stands: metres along the path
        let glance = 0; // the clock by which the eye comes back from the new place
        const size = () => [world.clientWidth, world.clientHeight], few = () => calm() || detail('scene') >= PLAIN_FROM;

        // ---------- the eye ----------
        /** As much of the island as fits, with the dragon and room towards where it goes, or can go next. */
        function atDragon(zoom = 1) {
            const [x, y] = seenOn(seen, onPath(stands)), next = spots.find((spot) => spot.next && !spot.finished), goal = way ? onPath(way.to) : next && ISLAND.places[next.id].at;
            const own = spots.find(({ id }) => Math.abs(ISLAND.places[id].stand - stands) < 1), home = own && !way ? seenOn(seen, ISLAND.places[own.id].at)[0] : x;
            return within(seen, { x: goal ? lookAhead(x, seenOn(seen, goal)[0], size()[0] / zoom, SIGN.wide / zoom, BESIDE * seen.unit, home) : x, y: lookUp(seen, y - 20 * seen.unit, y, size()[1] / zoom), zoom }, ...size());
        }
        const atPlace = (id, zoom) => { const box = seen.places[id]; return within(seen, { x: box.x + box.width / 2, y: box.y + box.height / 2, zoom }, ...size()); };
        function follow() {
            const { x, y, zoom } = look, [width, height] = size();
            list.style.transform = `translate(${width / 2 - x * zoom}px, ${height / 2 - y * zoom}px) scale(${zoom})`;
            list.style.setProperty('--near', zoom);
            if (!flight) { readable(); hangWords(); }
            held = performance.now();
            loop.wake();
        }
        const inWindow = (x, y) => { const { x: ax, y: ay, zoom } = look, [width, height] = size(); return [width / 2 + (x - ax) * zoom, height / 2 + (y - ay) * zoom]; };
        /** Every sign in the window can be read to its ends. */
        function readable() {
            for (const [id, { sign, wide }] of signs) {
                const { x, width } = seen.places[id], [at] = inWindow(x + width / 2 + ISLAND.places[id].out * OUT, 0);
                sign.style.setProperty('--in', `${signShift(at, wide, size()[0]) / look.zoom}px`);
            }
        }
        let mouth = null; // px from the bubble's left to the dragon that speaks
        speaks(bubble, () => (mouth === null ? null : [Math.round(mouth / 8) * 8, bubble.offsetHeight + 26]));
        /** What the dragon says hangs over it. */
        function hangWords() {
            if (bubble.hidden) return;
            const [x, y, z] = onPath(stands), feet = inWindow(...seenOn(seen, [x, y, z])), head = inWindow(...seenOn(seen, [x, y + HEAD * TALL, z]));
            const goal = root.querySelector('.chooser-next'), read = [...(goal ? [goal, ...goal.children] : []), ...[...signs.values()].map(({ sign }) => sign)] // the next place counts twice
                .map((node) => node.getBoundingClientRect()).map((box) => [box.left, box.top, box.right, box.bottom]);
            const { left, top, tip } = wordsAt([feet[0], head[1]], [bubble.offsetWidth, bubble.offsetHeight], size(), root.querySelector('header').getBoundingClientRect().bottom + 6, read);
            mouth = tip;
            bubble.style.cssText = `left:${left}px;top:${top}px`;
        }
        /** It flies there; the signs are gone meanwhile. then(): it has arrived. */
        function fly(to, seconds, then) {
            flight = { from: look, to, seconds, at: 0, then };
            root.classList.add('chooser-flying');
            loop.wake();
        }
        function land() {
            const { to, then } = flight;
            flight = null;
            look = to;
            root.classList.remove('chooser-flying');
            follow();
            then?.();
            if (!flight) greet();
        }

        // ---------- the pictures ----------
        /** Metres a place takes. */
        const wide = (id) => { const { box, at: [, , z] } = ISLAND.places[id]; return ((box[2] - box[0]) * ISLAND.unit[0] * (ISLAND.away - z)) / ISLAND.away; };
        function dragonNow() {
            const living = walker?.picture(), wide = (living ? LIVING.wide : STILL.high) * TALL, was = fresh;
            fresh = false;
            const breath = living || few() ? 1 : 1 + Math.sin(performance.now() / 480) * 0.016;
            return { at: onPath(stands), width: wide, height: (living ? LIVING.tall : STILL.high) * TALL * breath, below: 1 - (living ? LIVING.floor : STILL.floor), picture: living ?? picture, fresh: was };
        }
        const loop = createLoop((now, anew) => {
            if (!seen || !scene) return GAP;
            const moves = Boolean(way || flight || now - held < 200 || (parted > 0 && parted < 1)), still = few(), seconds = pacer.due(now, moves || still ? 0 : GAP);
            if (seconds === null) return undefined;
            step(seconds);
            const state = `${size()}/${look.x}/${look.y}/${look.zoom}/${stands}/${parted}`;
            if (still && !anew && !fresh && state === shown) return moves ? 0 : UNCHANGED;
            shown = state;
            const beat = still ? null : now / 1000;
            scene.draw({
                camera: look, aside: still ? [0, 0] : [lean.at(seconds) * ASIDE, lean.up() * ABOVE], seconds: beat, dragon: dragonNow(),
                marks: spots.flatMap((spot) => marksAt(spot, ISLAND.places[spot.id], wide(spot.id), marks, beat, spot.next && !spot.begun && !spot.finished ? parted : 1)),
            });
            return moves ? 0 : GAP;
        }, () => document.hidden);

        function step(seconds) {
            if (parted > 0 && parted < 1) parted = Math.min(1, parted + seconds / PARTING);
            if (flight) {
                flight.at = Math.min(1, flight.at + seconds / flight.seconds);
                look = cameraBetween(flight.from, flight.to, flight.at);
                if (flight.at >= 1) land();
            }
            if (!way) return;
            way.at = Math.min(1, way.at + seconds / way.seconds);
            const before = stands, share = way.at * way.at * (3 - 2 * way.at);
            stands = way.from + (way.to - way.from) * share;
            walker?.went(Math.abs(stands - before) / TALL);
            if (Math.abs(stands - way.turned) > TURNS) turnAhead();
            if (!flight) { // where the island is larger than the window the eye goes along
                const to = atDragon(look.zoom), near = Math.min(1, seconds * 5);
                look = { ...to, x: look.x + (to.x - look.x) * near, y: look.y + (to.y - look.y) * near };
                if (before !== stands) follow();
            }
            if (way.at < 1) return;
            const { then } = way;
            way = null;
            walker?.stay();
            then?.();
        }
        /** The dragon looks where the path goes on. */
        function turnAhead() {
            const [x, , z] = onPath(stands), ahead = onPath(stands + Math.sign(way.to - way.from) * TURNS);
            way.turned = stands;
            walker?.go({ x, y: z }, { x: ahead[0], y: ahead[2] });
        }
        function walk(to, then) {
            if (Math.abs(to - stands) < 1) { way = null; then?.(); return; }
            way = { from: stands, to, at: 0, seconds: calm() ? 0.01 : walkSeconds(to - stands), turned: stands, then };
            turnAhead();
            loop.wake();
        }

        // ---------- what is said and tapped ----------
        let said = 0;
        function say(text) {
            clearTimeout(said);
            bubble.hidden = !text;
            bubble.textContent = text ?? '';
            if (text) said = setTimeout(say, SAID, null);
            if (text && seen && look) hangWords();
        }
        /** What it says first, as soon as the eye has come down to it. */
        let greeting = !at && ABILITIES[friend?.category] ? `${friend.name} kommt mit. ${ABILITIES[friend.category].can}` : null;
        function greet() {
            if (greeting && !gone) say(greeting);
            greeting = null;
        }
        /** The dragon goes to a place and enters it; one that is not open yet gets an answer instead. */
        function visit(spot) {
            if (flight) land();
            greeting = null;
            say(null);
            const { stand, at: [x] } = ISLAND.places[spot.id];
            walk(spot.open ? stand : besideClouds(spot.id, cloudsOver(ISLAND.places[spot.id], wide(spot.id), ISLAND.away)), () => {
                walker?.stay(x > onPath(stands)[0] ? 'right' : 'left'); // it looks at the place
                if (!spot.open) say(about(spot));
                else if (calm()) leave(spot.id);
                else fly(atPlace(spot.id, ENTERING.zoom), ENTERING.seconds, () => leave(spot.id));
            });
        }
        const buttons = new Map(spots.map((spot) => {
            const button = element('button', `chooser-place${spot.next && !spot.finished ? ' chooser-next' : ''}`), item = element('li', '');
            button.type = 'button';
            button.dataset.level = spot.id;
            button.setAttribute('aria-label', `${spot.open || spot.theme === 'summit' ? spot.name : 'Ein Ort im Nebel'}. ${about(spot)}`);
            if (spot.open) button.append(element('b', 'chooser-sign', (spot.parts ?? spot.name).replaceAll('|', '\u00ad')));
            button.addEventListener('click', (event) => { event.stopPropagation(); visit(spot); });
            // with the keys one comes to places that are out of the window
            button.addEventListener('focus', () => {
                if (!seen || !button.matches(':focus-visible')) return;
                world.scrollTo(0, 0);
                look = atPlace(spot.id, look.zoom);
                follow();
            });
            item.append(button);
            list.append(item);
            return [spot.id, button];
        }));
        const signs = new Map([...buttons].map(([id, button]) => [id, { sign: button.querySelector('.chooser-sign'), wide: 0 }]).filter(([, { sign }]) => sign));
        function place() {
            for (const one of signs.values()) one.wide = one.sign.offsetWidth;
            for (const [id, button] of buttons) {
                const { x, y, width, height, foot } = seen.places[id];
                button.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px;--foot:${foot.y - y}px;--out:${ISLAND.places[id].out}`;
            }
        }

        const letGrip = gripPicture(world, {
            may: () => Boolean(seen) && !flight,
            move(from, to, times) { look = gripped(seen, look, from, to, times, ...size()); follow(); },
        });
        /** Whoever is in a hurry does not wait for the eye; a place the finger is on stays under it. */
        function settle({ target } = {}) {
            clearTimeout(glance);
            if (!flight || (flight.then && !flight.glance)) return;
            Object.assign(flight, { to: target?.closest?.('.chooser-place') ? look : atDragon(), then: null });
            land();
        }
        root.addEventListener('pointerdown', settle, true);
        world.addEventListener('click', (event) => {
            const box = world.getBoundingClientRect(), { s: to, apart } = nearestOn(seen, pointAt(look, [event.clientX - box.left, event.clientY - box.top], ...size()));
            if (apart * look.zoom > REACH) return;
            say(null);
            walk(to);
        });
        // Up and down go along the path from place to place; the place the dragon has come to is then the one that Enter opens.
        const onKey = (event) => {
            const up = { ArrowUp: 1, ArrowDown: -1 }[event.key];
            if (!up || event.altKey || event.ctrlKey || event.metaKey || (!root.contains(event.target) && event.target !== document.body)) return;
            settle();
            event.preventDefault();
            const id = !way && nextAlong(stands, up);
            if (id) { say(null); walk(ISLAND.places[id].stand, () => buttons.get(id)?.focus({ preventScroll: true })); }
        };
        document.addEventListener('keydown', onKey);

        // ---------- coming and going ----------
        /** Whether the dragon is seen in a window of this size. */
        const sees = ([width, height]) => { const [x, y] = seenOn(seen, onPath(stands)); return Math.abs(x - look.x) * look.zoom < width / 2 - INSIDE && Math.abs(y - look.y) * look.zoom < height / 2 - INSIDE; };
        let was = null; // the size of the window before
        function fit() {
            const [width, height] = size();
            if (!width || !height) return;
            const along = Boolean(was && seen && look) && sees(was);
            was = [width, height];
            const before = seen && look ? [(look.x - seen.middle[0]) / seen.unit, (look.y - seen.middle[1]) / seen.unit] : null;
            seen = islandOn(width, height);
            if (flight) { flight.to = atDragon(); flight.from = look = within(seen, { ...flight.from }, width, height); }
            else look = before ? within(seen, { x: seen.middle[0] + before[0] * seen.unit, y: seen.middle[1] + before[1] * seen.unit, zoom: look.zoom }, width, height) : atDragon();
            if (along && !flight && !sees(was)) look = atDragon(look.zoom); // whoever turns the phone goes on seeing the dragon
            walker?.fit(TALL * seen.unit);
            place();
            follow();
            scene?.seen(seen).then(() => { fresh = true; loop.wake(); }, flatten);
        }
        const sizes = new ResizeObserver(fit);
        /** Nothing can be drawn in depth, or its painting does not come. */
        function flatten(error) {
            if (error) console.warn(error);
            if (gone) return;
            scene?.leave();
            const next = document.createElement('canvas'); // the old one belongs to the graphics card
            next.setAttribute('aria-hidden', 'true');
            canvas.replaceWith(next);
            canvas = next;
            scene = createFlatIsland(canvas, dark, () => spots);
            if (seen) scene.seen(seen).then(() => { shown = ''; loop.wake(); });
        }
        async function begin() {
            const made = await createIslandScene(canvas, dark);
            if (gone) { made?.leave(); return; }
            if (made) scene = made; else flatten();
            const pictures = loadPictures(Object.values(MARKS)).catch(() => new Map());
            if (!seen) fit(); // the observer has not told the size yet
            if (made && seen) await made.seen(seen).catch(flatten);
            const loaded = await pictures;
            if (gone) return;
            marks = markPictures(Object.fromEntries(Object.entries(MARKS).map(([name, file]) => [name, loaded.get(file)]).filter(([, image]) => image)));
            shown = '';
            const open = () => { if (parted === 0) parted = 0.001; };
            if (calm() || !seen) { open(); greet(); }
            else {
                const to = atDragon(), fresh = parted === 0 && spots.find((spot) => spot.next && !spot.finished), first = fresh && !signInSight(to, seen.places[fresh.id], SIGN, ...size());
                look = atPlace('summit', OPENING.zoom);
                follow();
                if (first) {
                    fly(atPlace(fresh.id, 1), GLANCE.there, () => { glance = setTimeout(() => fly(atDragon(), GLANCE.back, null), GLANCE.stays * 1000); });
                    flight.glance = true;
                } else fly(to, OPENING.seconds, null);
                setTimeout(open, (first ? GLANCE.there : OPENING.seconds) * 700);
            }
            loop.start();
        }
        function leave(id) {
            if (gone) return;
            gone = true;
            document.removeEventListener('keydown', onKey);
            clearTimeout(said);
            clearTimeout(glance);
            sizes.disconnect();
            loop.stop();
            letGrip();
            lean.stop();
            walker?.leave();
            root.inert = true;
            const close = () => { scene?.leave(); scene = null; root.remove(); };
            if (!id) close();
            done({ id, close });
        }
        asSignpost(root.querySelector('.adventure-close'));
        lightSigns(root, dark);
        root.querySelector('.adventure-close').addEventListener('click', () => leave(null));

        document.body.append(root);
        if (detail('scene') < LAST_DETAIL) { // on the slowest devices it stays a still picture
            try { walker = createWalker(root, friend, () => { fresh = true; if (few()) loop.wake(); }, thrownBack('island', 'grass', dark), 'calm', () => seenFrom(ISLAND, onPath(stands))); } catch (error) { console.warn(error); }
        }
        stillPainted(picture).then(() => { fresh = true; }, (error) => console.warn(error));
        sizes.observe(world);
        appear(root, begin().then(drawn)).then(seenNow);
        (root.querySelector('.chooser-next') ?? root.querySelector('.adventure-close')).focus({ preventScroll: true });
    });
}
