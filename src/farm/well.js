// The well on the farm: the beds are thirsty, the dragon says how much each of them needs, and the child winds up as many buckets as that makes: one tap, one bucket; a full one can be poured out again.
// Where all stands: well-layout.js; what is reckoned: tasks/water.js.
import '../base/world/bubbles.css';
import '../market/market.css';
import './well.css';
import { topScreenLately } from '../back.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { createSettle, lines, tellIn } from '../clear/settle.js';
import { PATH } from '../data/farmFields.js';
import { DRAWING, MOST_BUCKETS, WELL, YARDS } from '../data/well.js';
import { farBehind } from '../data/backdrops.js';
import { FIELD_PLANTS } from '../data/farmland.js';
import { LIGHTS } from '../data/light.js';
import { mountDragon } from '../dragons/canvas.js';
import { emit } from '../events.js';
import { createHand } from '../games/hand.js';
import { helper } from '../greeter.js';
import { appear } from '../kit/appear.js';
import { reply } from '../kit/reply.js';
import { mouthIn, speaks, tallIn } from '../kit/speaks.js';
import { overMouth } from '../kit/words-at.js';
import { createLoop } from '../loop.js';
import { blendLight } from '../map/three/sunlit.js';
import { darkNow } from '../sunset.js';
import { smooth } from '../scene3d/ground.js';
import { canvasWide, createHillside } from '../scene3d/hillside.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { closed } from '../storage/learned.js';
import { waterSum } from '../tasks/water.js';
import { sizeOf } from '../unpacked.js';
import { MOUTH } from './bubble.js';
import { pathMesh, rowsBetween, stepped, tuftsAlong } from './ground.js';
import { layGrass, TUFT, TURF, turfRow } from './turf.js';
import { WALL_ARTS, layWalls } from './walls.js';
import { yardIn } from './well-layout.js';
import { wellPictures } from './well-picture.js';

const COMES_MS = 640, HURRY = 0.4, FLIES_MS = 380, QUICK_MS = 33, HOPS = 0.5; // a bucket comes up, and so much faster for each that is still wanted; it goes to its place; units: how high on its way
const DRAGON = 1.9, FINGER = 56, NET = 0.36; // units high; px; how fine the net of the ground is, units
const SOIL = PATH.art, BEHIND = -3.4; // the trodden earth; z from where on the plants of the farm are seen here, too
const CLEAR = 6, STEP = 0.1, NEAREST = 2; // px between the words and the well; units: how far the yard comes nearer until it is clear of them

/** friend: the dragon that helps, with its `growth`, or null: then another one does (greeter.js); thirsty: how many beds. -> for how many of them there is water now; 0: the child went back */
export async function openWell({ friend, grade, thirsty }) {
    const sum = waterSum({ thirsty, grade, closed: closed(), random: Math.random }), dark = darkNow(), [pictures, helps] = await Promise.all([wellPictures(), friend ?? helper()]);
    return new Promise((done) => {
        const screen = element('div', 'market well'), canvas = element('canvas', 'well-place'), spot = element('div', 'well-dragon'), header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', DRAWING.name);
        const back = element('button', 'market-close secondary', 'Zurück'), says = element('p', 'world-bubble market-says'), crank = element('button', 'well-tap well-crank'), row = element('div', 'well-row'), out = element('button', 'well-tap well-out'), go = element('button', 'well-go', DRAWING.done);
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'well-title');
        title.id = 'well-title';
        for (const button of [back, crank, out, go]) button.type = 'button';
        crank.setAttribute('aria-label', DRAWING.crank);
        out.setAttribute('aria-label', DRAWING.back);
        says.setAttribute('role', 'status');
        const balloon = speaks(says, () => mouth ? [mouth[0] - says.getBoundingClientRect().left, mouth[1] - says.getBoundingClientRect().top] : mouthIn(spot, says));
        reply(go);
        header.append(title, back);
        asSignpost(back);
        const light = blendLight(dark, (name) => LIGHTS[name]);
        lightSigns(screen, dark);
        screen.append(canvas, spot, row, crank, out, header, says, go);
        document.body.append(screen);

        let turf = null, place = null, live = null, loop = null, yard = null, over = false, mouth = null; // px in the scene; null: the dragon lies on the screen
        let full = 0, waiting = 0, up = null, seen = 0, drawn = -1; // buckets that stand there; how many are still wanted; how far the next one has come, 0 .. 1; when that was; how many are laid
        const flying = new Map(); // number of a bucket -> since when it is on its way
        const hand = createHand(screen);

        const told = (...said) => tellIn(says, said);
        const ask = () => told(DRAWING.thirsty[sum.beds], ...lines(sum.text), DRAWING.ask);

        /** A bucket with its shadow; at: [x, z], lifted: units over the ground. */
        function bucket(key, picture, [x, z], lifted = 0) {
            const { stage, height, shadow } = place.land, [w, h] = sizeOf(picture), high = yard.bucket;
            stage.sheet(`${key}-shadow`, { at: [x, height(x, z), z - 0.02], width: high * 1.25, height: high * 0.3, below: 0.5, picture: shadow, onTop: true, shared: true });
            stage.sheet(key, { at: [x, height(x, z) + lifted, z], width: (high * w) / h, height: high, below: 0.04, picture, onTop: true, shared: true, light: light.things });
        }
        const gone = (key) => { place.land.stage.remove(key); place.land.stage.remove(`${key}-shadow`); };
        function layBuckets(now) {
            for (let i = 0; i < full; i++) {
                const t = flying.has(i) ? Math.min(1, (now - flying.get(i)) / FLIES_MS) : 1, to = yard.spots[i];
                if (t === 1) { if (flying.delete(i) || i >= drawn) bucket(`bucket-${i}`, pictures.full, to); continue; }
                const { x, z, high } = yard.well, [u, v] = pictures.above(), from = [x + (u - 0.5) * high * WELL.shape, z + 0.05]; // it is taken off the rope
                bucket(`bucket-${i}`, pictures.full, from.map((one, side) => one + (to[side] - one) * t), (1 - v) * high * (1 - t) + HOPS * 4 * t * (1 - t));
            }
            for (let i = full; i < drawn; i++) gone(`bucket-${i}`);
            drawn = full;
        }
        /** Wall, path and what grows there. */
        function layYard(land) {
            land.stage.mesh('path', pathMesh(land.height, smooth(yard.path), PATH), land.picture(SOIL), { soft: true, plain: true });
            land.stage.mesh('path-tufts', tuftsAlong(land.height, smooth(yard.path), PATH.half, TUFT), land.picture(TURF[1]), { edges: true });
            layWalls(land, yard.steps);
            yard.plants.forEach((plant, i) => land.plant(`yard-${i}`, { ...plant, turned: i % 2 === 1 }));
        }
        function layWell() {
            const { stage, height } = place.land, { x, z, high } = yard.well;
            stage.sheet('well-shadow', { at: [x, height(x, z), z - 0.02], width: high * 0.9, height: high * 0.24, below: 0.42, picture: place.land.shadow, onTop: true, shared: true });
            stage.sheet('well', { at: [x, height(x, z), z], width: high * WELL.shape, height: high, below: 0.03, picture: pictures.well, onTop: true, light: light.things });
            layGrass(place.land, 'well', { at: [x, z], wide: high * WELL.shape * 0.86, seed: 3 }, turf ??= turfRow(TURF.map((name) => place.land.picture(name))), light);
        }
        const boxOf = ([x, z], wide, high) => { const { x: left, y, unit } = place.land.pxOf([x, place.land.height(x, z), z]), width = Math.max(FINGER, wide * unit), tall = Math.max(FINGER, high * unit); return { left: left - width / 2, top: y - tall, width, height: tall }; };
        const lay = (node, box) => { for (const [side, px] of Object.entries(box)) node.style[side] = `${px}px`; };
        /** The window has got its size. */
        function laid(land) {
            place = { ...place, land };
            yard = yardIn(land.seen());
            hangWords();
            const words = says.getBoundingClientRect(), covered = ({ x, z, high }) => { const { x: middle, y, unit } = land.pxOf([x, land.height(x, z), z]); return middle < words.right && y - high * unit < words.bottom + CLEAR; };
            for (let nearer = STEP; nearer <= NEAREST && covered(yard.well); nearer += STEP) yard = yardIn(land.seen(), nearer);
            layYard(land);
            layWell();
            if (place.stand) standDragon();
            drawn = 0;
            layBuckets(performance.now());
            lay(crank, boxOf([yard.well.x, yard.well.z], yard.well.high * WELL.shape, yard.well.high));
            const all = yard.spots.map((spot) => boxOf(spot, yard.bucket * 1.2, yard.bucket)), left = Math.min(...all.map((box) => box.left)), top = Math.min(...all.map((box) => box.top));
            lay(out, { left, top, width: Math.max(...all.map((box) => box.left + box.width)) - left, height: Math.max(...all.map((box) => box.top + box.height)) - top });
        }
        /** Its feet, its height and its mouth in the yard as it is laid now, px. */
        function dragonNow() { const [x, z] = yard.dragon, { x: left, y, unit } = place.land.pxOf([x, place.land.height(x, z), z]), tall = DRAGON * unit, itself = tall * tallIn(spot); return { x: left, y, tall, mouth: [left + MOUTH[0] * itself, y - MOUTH[1] * itself] }; }
        function standDragon() { const { mouth: at, ...feet } = dragonNow(); place.stand(feet); spot.style.width = `${canvasWide(feet.tall)}px`; mouth = at; balloon.again(); }
        const placed = ({ left = '', right = '', top = '', bottom = '', translate = '' }) => Object.assign(says.style, { left, right, top, bottom, translate }); // {}: where the style sheet has them
        /** In a wide window the words hang over the dragon, not at the upper edge far above it, wherever there is room for them. */
        function hangWords() {
            placed({});
            if (!screen.classList.contains('across')) return;
            const { x, y, tall, mouth: at } = dragonNow(), { left, top, width } = boxOf([yard.well.x, yard.well.z], yard.well.high * WELL.shape, yard.well.high);
            const spot = overMouth(at, [says.offsetWidth, says.offsetHeight], screen.clientWidth, header.offsetTop + header.offsetHeight, [[x - tall / 2, y - tall, x + tall / 2, y], [left, top, left + width, top + 1]]);
            if (spot) placed({ left: `${spot.middle}px`, right: 'auto', top: 'auto', bottom: `${screen.clientHeight - spot.bottom}px`, translate: '-50% 0' });
        }
        function layFlat() {
            row.replaceChildren(...Array.from({ length: full }, () => { const one = Object.assign(document.createElement('canvas'), { width: 120, height: 120 }); one.getContext('2d').drawImage(pictures.full, 0, 0, 120, 120); return one; }));
            lay(out, { left: row.offsetLeft, top: row.offsetTop, width: row.offsetWidth, height: row.offsetHeight });
        }

        const count = () => full + waiting + (up === null ? 0 : 1);
        function press() {
            if (settle.locked() || over || count() >= MOST_BUCKETS) return;
            hand.stop();
            waiting++;
            if (calm()) { full += waiting; waiting = 0; shown(); }
        }
        function shown() { if (place) layBuckets(performance.now()); else layFlat(); }
        /** One picture of the drawing. -> whether anything moves */
        function draws(now) {
            if (up === null && waiting) { up = 0; waiting--; emit('well:up'); } else if (up !== null) up += ((now - seen) / COMES_MS) * (1 + waiting * HURRY);
            seen = now;
            if (up !== null) {
                if (up >= 1) { up = null; full++; flying.set(full - 1, now); pictures.draw(0); if (!place) layFlat(); } else pictures.draw(up * up * (3 - 2 * up));
                if (place) place.land.stage.repaint('well');
            }
            if (flying.size && place) layBuckets(now); else if (!place) flying.clear();
            return up !== null || waiting > 0 || flying.size > 0;
        }
        const painted = (now = performance.now()) => { const moves = draws(now); place?.painted?.(now); return moves ? 0 : QUICK_MS; };

        const settle = createSettle({
            screen, sum, many: sum.buckets, words: DRAWING, go, add: crank, told,
            onAnswer(right) { live?.action(right ? 'happy' : 'think'); },
            done: () => leave(sum.beds),
        });
        function leave(beds) {
            if (over) return;
            over = true;
            hand.stop();
            loop?.stop();
            live?.destroy();
            place?.leave?.();
            pictures.leave();
            screen.remove();
            done(beds);
        }

        crank.addEventListener('click', press);
        out.addEventListener('click', () => { if (settle.locked() || over || up !== null || waiting || !full) return; full--; flying.delete(full); emit('well:pour'); shown(); });
        go.addEventListener('click', () => { if (!over && count() === full) settle.check(full); });
        back.addEventListener('click', () => leave(0));
        const goFlat = () => { place = mouth = null; placed({}); screen.classList.remove('deep'); spot.style.width = ''; crank.replaceChildren(pictures.well); lay(crank, { left: screen.clientWidth * 0.5, top: screen.clientHeight * 0.28, width: 150, height: 207 }); layFlat(); };
        const plants = FIELD_PLANTS.filter(({ art, z }) => z < BEHIND && art !== 'farm/well-far'), grown = Object.values(YARDS).flatMap((one) => one.plants).map(({ art }) => art);
        const shape = (hill, seen, low, ends) => { const { steps } = yardIn(seen); return { height: stepped(hill, steps), step: NET, rowsAt: rowsBetween(steps, { ...ends, step: NET }) }; };
        const ready = createHillside(canvas, { light, plants, arts: [...new Set([SOIL, ...TURF, ...WALL_ARTS, ...grown])], far: farBehind('field'), shape, laid, lost: goFlat }).then((made) => {
            if (over) return made?.leave();
            if (!made) return goFlat();
            place = made;
            screen.classList.add('deep');
            standDragon();
            made.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
            painted();
        }).catch((error) => { console.warn(error); goFlat(); });
        try { live = mountDragon(spot, helps, { mood: 'curious', growth: helps.growth, ground: true, look: 'child', facing: 'right', above: () => place?.seenFrom?.(), place: { name: 'meadow', much: light.thrown }, onPaint: painted }); } catch (error) { console.warn(error); }
        if (!live) { loop = createLoop(painted, () => topScreenLately() !== screen); loop.start(); }
        const watcher = () => screen.classList.toggle('across', screen.clientWidth > screen.clientHeight);
        watcher();
        new ResizeObserver(watcher).observe(screen);
        ask();
        appear(screen, ready).then(() => { if (!over) hand.show(() => { const box = crank.getBoundingClientRect(); return count() ? null : { points: [[box.x + box.width * 0.8, box.y + box.height * 0.4]], taps: true }; }); });
        back.focus();
    });
}
