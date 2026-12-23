// The adventure's map: a small level the dragon walks (data/world.js), over the whole screen. Every place has its spot there;
// the picture shows how far the child has come: a flag on a finished place, a lantern on a begun one, its glitter crystal
// beside it, clouds over what is not reached yet, the pieces of the star map as stars over the summit. A tap on a place, or
// the arrow keys, lets the dragon walk there; then the place opens. Each spot is a real button with its name on a wooden sign.
import './chooser.css';
import { calm } from '../calm.js';
import { ABILITIES } from '../data/abilities.js';
import { WORLD } from '../data/world.js';
import { dragonReady } from '../dragons/canvas.js';
import { daytime } from '../map/life.js';
import { artNames, loadPictures } from './art.js';
import { asSignpost } from '../signpost.js';
import { pathNextTo, pathTo } from './path.js';
import { placeArt } from './placeMark.js';
import { thingAt } from './rules.js';
import { keyStep } from './steps.js';
import { createScene, drawScene, leaveScene, notePace, resizeScene, spotOf, tileAt, useArt, wakeDragon } from './view.js';
import { createWalk } from './walk.js';
import { readWorld, standBy, worldNow } from './world.js';

const OVERVIEW = 1500; // ms: on opening the eye comes down the island from the summit to the dragon
const SAID = 6000; // ms: what the dragon says goes by itself
const FINGER = 48; // CSS px

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

/** What a spot says to who cannot see the picture, and what the dragon answers at a place that does not open. */
function about(place) {
    if (place.theme === 'summit' && !place.open) return `Die Sternenkarte hat ${place.pieces} von ${place.total} Stücken.`;
    if (!place.open) return 'Hier liegt noch Nebel.';
    if (place.begun) return 'Angefangen. Weiter geht es!';
    if (!place.finished) return place.next ? 'Hier geht es weiter!' : 'Neu für diesen Drachen!';
    return place.crystal || place.theme === 'summit' ? 'Geschafft! Nochmal spielen?' : 'Geschafft! Hier glitzert noch etwas …';
}

const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * places: see levelChoices in rules.js; map: see finaleChoice in story.js; at: the id of the place this dragon was at last;
 * picture: the dragon's picture. Resolves with the id of the place that was entered, or null for "Zurück".
 */
export function chooseLevel(places, friend, map, { at, picture }) {
    return new Promise((done) => {
        const world = readWorld(WORLD, map?.id);
        const now = worldNow(world, places, map, at);
        let state = now.state;
        for (const spot of now.spots) spot.thing.place = spot.place;

        const root = element('div', 'adventure chooser');
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('aria-labelledby', 'chooser-title');
        root.innerHTML = `
            <div class="chooser-world">
                <canvas class="adventure-map" aria-hidden="true"></canvas>
                <ol class="chooser-places"></ol>
            </div>
            <header class="adventure-header"><h2 id="chooser-title">Abenteuer</h2><button type="button" class="adventure-close secondary">Zurück</button></header>
            <p class="chooser-bubble" role="status" hidden></p>`;
        const canvas = root.querySelector('canvas'), list = root.querySelector('ol'), bubble = root.querySelector('.chooser-bubble');

        const fit = () => { resizeScene(scene, canvas); room = null; draw(); };
        const scene = createScene(fit, world, picture, daytime(new Date().getHours()));
        let held = null; // the arrow key that is down
        let look = null; // the row the eye is on while it comes down the island; null: with the dragon
        const walk = createWalk(canvas, scene, {
            at: () => state,
            step: (tile) => { state = { ...state, x: tile.x, y: tile.y }; },
            draw: () => draw(),
            gap: (ms) => notePace(scene, ms),
            onward: () => (held ? keyStep(world, state, held)?.walk ?? null : null),
        });
        const pose = () => (look === null ? walk.pose() : { ...walk.pose(), look });

        let said = 0;
        function say(text) {
            clearTimeout(said);
            bubble.hidden = !text;
            bubble.textContent = text ?? '';
            room = null; // the line takes or frees room on the picture
            if (text) said = setTimeout(say, SAID, null);
            lay();
        }

        const buttons = now.spots.map(({ thing, place }) => {
            const button = element('button', `chooser-place${place.next && !place.finished ? ' chooser-next' : ''}`);
            button.type = 'button';
            button.dataset.theme = place.open ? place.theme : 'hidden';
            button.dataset.level = place.id;
            button.setAttribute('aria-label', `${place.open || place.theme === 'summit' ? place.name : 'Ein Ort im Nebel'}. ${about(place)}`);
            if (place.open) button.append(element('b', 'chooser-sign', (place.parts ?? place.name).replaceAll('|', '\u00ad')));
            button.addEventListener('click', () => visit(thing));
            const item = element('li', '');
            item.append(button);
            list.append(item);
            return { button, sign: button.firstElementChild, thing, place };
        });

        // What lies on the picture and how large the signs are, measured once per size of the screen and per line of the
        // dragon: the places are then laid out by numbers alone, picture after picture, without asking the page again.
        let room = null;
        function measure() {
            const box = canvas.getBoundingClientRect();
            const fixed = [...root.querySelectorAll('.adventure-header > *, .chooser-bubble:not([hidden])')].map((each) => each.getBoundingClientRect())
                .map((lies) => ({ left: lies.left - box.left, right: lies.right - box.left, top: lies.top - box.top, bottom: lies.bottom - box.top }));
            for (const each of buttons) if (each.sign) Object.assign(each, { wide: each.sign.offsetWidth, tall: each.sign.offsetHeight });
            room = { width: box.width, height: box.height, fixed };
        }

        // Every spot's button lies where its picture is, as large as the picture and only what of it lies in the screen. A
        // place out of sight keeps a button at the edge it lies behind, so keys and screen readers still reach it. A sign
        // stands over its place and is pushed in from the side edges; one that would lie on another sign, on the title, on
        // the dragon or outside the picture goes under its place, and gives way only if it has no room there either. Far
        // away a sign would be larger than its place: the name shows when the dragon comes near. The next place is asked
        // first, then the nearer ones.
        function lay() {
            if (!room) measure();
            const { width, height } = room, taken = [...room.fixed];
            const dragon = spotOf(scene, walk.pose());
            if (dragon) taken.push({ left: dragon.x - dragon.unit * 0.45, right: dragon.x + dragon.unit * 0.45, top: dragon.y - dragon.unit, bottom: dragon.y });
            const near = (each) => Math.abs(each.thing.x - state.x) + Math.abs(each.thing.y - state.y) - (each.place.next ? 100 : 0);
            for (const each of [...buttons].sort((a, b) => near(a) - near(b))) {
                const { button, sign, thing, place } = each;
                const here = spotOf(scene, thing);
                if (!here) continue;
                const half = Math.max(FINGER, here.unit * 1.25 * thing.size) / 2, middle = here.y - here.unit * 0.35 * thing.size;
                let left = Math.max(0, here.x - half), right = Math.min(width, here.x + half), top = Math.max(0, middle - half), bottom = Math.min(height, middle + half);
                const seen = right - left >= FINGER && bottom - top >= FINGER;
                if (!seen) { // a finger's square at the edge it lies behind
                    left = Math.max(0, Math.min(width - FINGER, here.x - FINGER / 2)); right = left + FINGER;
                    top = Math.max(0, Math.min(height - FINGER, middle - FINGER / 2)); bottom = top + FINGER;
                }
                button.classList.toggle('out', !seen);
                Object.assign(button.style, { left: `${(left + right) / 2}px`, top: `${(top + bottom) / 2}px`, width: `${right - left}px`, height: `${bottom - top}px` });
                if (!sign) continue;
                let shown = seen && (place.next || here.unit * 1.25 * thing.size >= FINGER);
                if (shown) {
                    const centre = Math.max(each.wide / 2 + 4, Math.min(width - each.wide / 2 - 4, (left + right) / 2));
                    const at = (below) => ({ left: centre - each.wide / 2, right: centre + each.wide / 2, top: below ? bottom - 4 : top + 4 - each.tall, bottom: below ? bottom - 4 + each.tall : top + 4 });
                    const free = (lies) => lies.top >= 0 && lies.bottom <= height && !taken.some((other) => overlap(lies, other));
                    // (the summit's sign goes under it first: over it are its stars)
                    const over = at(false), under = at(true), [first, second] = place.theme === 'summit' ? [under, over] : [over, under];
                    const lies = free(first) ? first : free(second) ? second : null;
                    shown = Boolean(lies);
                    if (lies) {
                        taken.push(lies);
                        sign.classList.toggle('below', lies === under);
                        sign.style.left = `calc(50% + ${centre - (left + right) / 2}px)`;
                    }
                }
                sign.style.visibility = shown ? '' : 'hidden';
            }
        }
        function draw() {
            drawScene(scene, canvas, state, pose(), walk.target());
            lay();
        }

        // On opening the eye comes down the island once, from the summit to the dragon: the child sees how far it still is,
        // also where the map is longer than the screen. It waits at the summit until the painted pictures are there. Not for
        // who wants little movement; any tap or key ends it.
        const top = Math.min(...now.spots.map((spot) => spot.thing.y));
        if (!calm() && state.y - top >= 2) look = top;
        function overview() {
            if (look === null) return;
            let from = null;
            const next = (ms) => {
                if (look === null || !canvas.isConnected) return;
                from ??= ms;
                const share = Math.min(1, (ms - from) / OVERVIEW), eased = share * share * (3 - 2 * share);
                look = share < 1 ? top + (state.y - top) * eased : null;
                draw();
                if (look !== null) requestAnimationFrame(next);
            };
            requestAnimationFrame(next);
        }
        const settle = () => { if (look !== null) { look = null; draw(); } };

        const sizes = new ResizeObserver(fit);
        function leave(id) {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onKeyUp);
            clearTimeout(said);
            sizes.disconnect();
            leaveScene(scene);
            root.remove();
            done(id);
        }

        /** The dragon goes to a spot and enters it; a place that is not open yet gets an answer instead. */
        function visit(thing) {
            say(null);
            // by keys it may stand right next to the spot already; else it goes to the spot's place on the path
            const stand = Math.abs(thing.x - state.x) + Math.abs(thing.y - state.y) === 1 ? null : standBy(world, state, thing);
            const way = stand ? pathTo(world, state, stand.x, stand.y) : pathNextTo(world, state, thing);
            const arrive = () => {
                const side = Math.sign(thing.x - state.x) || 1; // it looks at the place
                walk.face(side);
                scene.walker?.stay(side > 0 ? 'right' : 'left');
                draw();
                if (thing.place.open) leave(thing.place.id);
                else say(about(thing.place));
            };
            if (!way?.length) return arrive();
            walk.go(way, thing, arrive);
        }

        root.addEventListener('pointerdown', settle, true);
        canvas.addEventListener('click', (event) => {
            const box = canvas.getBoundingClientRect(), tile = tileAt(scene, event.clientX - box.left, event.clientY - box.top);
            const thing = thingAt(world, tile.x, tile.y);
            if (thing?.kind === 'place') return visit(thing);
            const way = pathTo(world, state, tile.x, tile.y);
            say(null);
            if (way) walk.go(way, tile);
        });

        // Arrow keys: one tile a press, a held key keeps walking; into a spot: as a tap on it. Heard on the whole page, for the
        // focus may lie on nothing (a tap on the picture); a key that is let go elsewhere, or a window that is left, ends it.
        const onKey = (event) => {
            if (!root.contains(event.target) && event.target !== document.body) return;
            settle();
            const step = keyStep(world, state, event.key);
            if (!step) return;
            event.preventDefault();
            held = event.key;
            if (walk.busy()) return; // on the way: the held key goes on at the next tile
            if (step.walk) { say(null); walk.go([step.walk], null); } else if (step.visit?.kind === 'place' && !event.repeat) visit(step.visit); // a held key walks, it enters nothing
        };
        const onKeyUp = (event) => { if (event.type === 'blur' || event.key === held) held = null; };
        document.addEventListener('keydown', onKey);
        document.addEventListener('keyup', onKeyUp);
        window.addEventListener('blur', onKeyUp);
        asSignpost(root.querySelector('.adventure-close'));
    root.querySelector('.adventure-close').addEventListener('click', () => leave(null));

        document.body.append(root);
        wakeDragon(scene, root, friend, () => { if (!walk.busy()) draw(); });
        sizes.observe(canvas);
        const later = (promise, work) => promise.then((value) => { if (canvas.isConnected) work(value); }).catch((error) => console.warn(error));
        later(dragonReady(friend), () => requestAnimationFrame(() => { if (canvas.isConnected) draw(); })); // once more when the dragon has been painted
        // the painted ground and the places' pictures, when they have loaded; until then, and without them, all is drawn in code
        // (none of them is waited for longer than a level waits for its pictures; then the eye comes down)
        later(loadPictures([...artNames(world.theme), ...placeArt(now.spots.map((spot) => spot.place))]).catch(() => new Map()), (art) => {
            if (art.size) { useArt(scene, art); fit(); }
            overview();
        });
        const ability = ABILITIES[friend?.category];
        if (ability) say(`${friend.name} kommt mit. ${ability.can}`);
        (root.querySelector('.chooser-next') ?? root.querySelector('.adventure-close')).focus({ preventScroll: true });
    });
}
