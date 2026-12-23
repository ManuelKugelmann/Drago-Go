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
import { loadArt, picture as loadPicture } from './art.js';
import { pathNextTo, pathTo } from './path.js';
import { placeArt } from './placeMark.js';
import { thingAt } from './rules.js';
import { keyStep } from './steps.js';
import { createScene, drawScene, leaveScene, resizeScene, spotOf, tileAt, useArt, wakeDragon } from './view.js';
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

        const fit = () => { resizeScene(scene, canvas); draw(); };
        const scene = createScene(fit, world, picture, daytime(new Date().getHours()));
        let held = null; // the arrow key that is down
        let look = null; // the row the eye is on while it comes down the island; null: with the dragon
        const walk = createWalk(canvas, scene, {
            at: () => state,
            step: (tile) => { state = { ...state, x: tile.x, y: tile.y }; },
            draw: () => draw(),
            onward: () => (held ? keyStep(world, state, held)?.walk ?? null : null),
        });
        const pose = () => (look === null ? walk.pose() : { ...walk.pose(), look });

        let said = 0;
        function say(text) {
            clearTimeout(said);
            bubble.hidden = !text;
            bubble.textContent = text ?? '';
            if (!text) return;
            said = setTimeout(say, SAID, null);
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
            return { button, thing, place };
        });

        // Every spot's button lies where its picture is. A sign stands over its place and is pushed in from the side edges; one
        // that would lie on another sign, on the title or outside the picture goes under its place, and gives way only if it
        // has no room there either. The next place is asked first, then the nearer ones.
        function lay() {
            const box = canvas.getBoundingClientRect();
            const taken = [...root.querySelectorAll('.adventure-header > *, .chooser-bubble:not([hidden])')].map((each) => each.getBoundingClientRect());
            const dragon = spotOf(scene, walk.pose()); // no sign lies on the dragon
            if (dragon) taken.push({ left: box.left + dragon.x - dragon.unit * 0.45, right: box.left + dragon.x + dragon.unit * 0.45, top: box.top + dragon.y - dragon.unit, bottom: box.top + dragon.y });
            const near = (each) => Math.abs(each.thing.x - state.x) + Math.abs(each.thing.y - state.y) - (each.place.next ? 100 : 0);
            for (const { button, thing, place } of [...buttons].sort((a, b) => near(a) - near(b))) {
                // as large as the picture, and only what of it lies in the screen: at least a finger's width must be left
                const here = spotOf(scene, thing), half = here && Math.max(FINGER, here.unit * 1.25 * thing.size) / 2, middle = here && here.y - here.unit * 0.35 * thing.size;
                const left = here && Math.max(0, here.x - half), right = here && Math.min(box.width, here.x + half), top = here && Math.max(0, middle - half), bottom = here && Math.min(box.height, middle + half);
                const seen = here && right - left >= FINGER && bottom - top >= FINGER;
                button.hidden = !seen;
                if (!seen) continue;
                Object.assign(button.style, { left: `${(left + right) / 2}px`, top: `${(top + bottom) / 2}px`, width: `${right - left}px`, height: `${bottom - top}px` });
                const sign = button.firstElementChild;
                if (!sign) continue;
                // far away a sign would be larger than its place and hide the next one: the name shows when the dragon comes near
                if (here.unit * 1.25 * thing.size < FINGER && !place.next) { sign.style.visibility = 'hidden'; continue; }
                sign.style.left = '50%';
                const wide = sign.getBoundingClientRect(), push = Math.max(0, box.left + 4 - wide.left) - Math.max(0, wide.right - box.right + 4);
                sign.style.left = `calc(50% + ${push}px)`;
                const fits = (below) => {
                    sign.classList.toggle('below', below);
                    const lies = sign.getBoundingClientRect();
                    const free = lies.top >= box.top && lies.bottom <= box.bottom && !taken.some((other) => overlap(lies, other));
                    if (free) taken.push(lies);
                    return free;
                };
                sign.style.visibility = fits(false) || fits(true) ? '' : 'hidden';
            }
        }

        function draw() {
            drawScene(scene, canvas, state, pose(), walk.target());
            lay();
        }

        // On opening the eye comes down the island once, from the summit to the dragon: the child sees how far it still is,
        // also where the map is longer than the screen. Not for who wants little movement; any tap or key ends it.
        function overview() {
            const top = Math.min(...now.spots.map((spot) => spot.thing.y));
            if (calm() || state.y - top < 2) return;
            let from = null;
            look = top;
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

        // arrow keys: one tile a press, a held key keeps walking; into a spot: as a tap on it
        root.addEventListener('keydown', (event) => {
            settle();
            const step = keyStep(world, state, event.key);
            if (!step) return;
            event.preventDefault();
            held = event.key;
            if (walk.busy()) return; // on the way: the held key goes on at the next tile
            if (step.walk) { say(null); walk.go([step.walk], null); } else if (step.visit?.kind === 'place') visit(step.visit);
        });
        root.addEventListener('keyup', (event) => { if (event.key === held) held = null; });
        root.querySelector('.adventure-close').addEventListener('click', () => leave(null));

        document.body.append(root);
        wakeDragon(scene, root, friend, () => { if (!walk.busy()) draw(); });
        sizes.observe(canvas);
        const later = (promise, work) => promise.then((value) => { if (canvas.isConnected) work(value); }).catch((error) => console.warn(error));
        later(dragonReady(friend), () => requestAnimationFrame(() => { if (canvas.isConnected) draw(); })); // once more when the dragon has been painted
        // the painted ground and the places' pictures, when they have loaded; until then, and without them, all is drawn in code
        const names = placeArt(now.spots.map((spot) => spot.place));
        later(Promise.all([loadArt(world.theme), ...names.map(loadPicture)]), ([art, ...pictures]) => {
            pictures.forEach((image, n) => { if (image) art.set(names[n], image); });
            if (art.size) { useArt(scene, art); fit(); }
        });
        const ability = ABILITIES[friend?.category];
        if (ability) say(`${friend.name} kommt mit. ${ability.can}`);
        (root.querySelector('.chooser-next') ?? root.querySelector('.adventure-close')).focus({ preventScroll: true });
        overview();
    });
}
