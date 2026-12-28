// The pump on the farm: the beds are thirsty, the dragon says how much each of them needs, and the child pumps as many buckets as that makes: one stroke of the lever fills one, a full one can be poured out again.
// Where all stands: pump-layout.js; what is reckoned: tasks/water.js.
import '../market/market.css';
import './pump.css';
import { topScreenLately } from '../back.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { createSettle, lines } from '../clear/settle.js';
import { MOST_BUCKETS, PUMP } from '../data/pump.js';
import { FIELD_PLANTS, WINTER_PLANTS } from '../data/farmland.js';
import { LIGHTS } from '../data/light.js';
import { mountDragon } from '../dragons/canvas.js';
import { letFall } from '../encounter/falling.js';
import { weathered } from '../encounter/light.js';
import { emit } from '../events.js';
import { createHand } from '../games/hand.js';
import { appear } from '../kit/appear.js';
import { isWinter, winterLight } from '../kit/winter.js';
import { createLoop } from '../loop.js';
import { daytime } from '../map/life.js';
import { skyOutside } from '../map/outdoors.js';
import { createHillside } from '../scene3d/hillside.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { closed } from '../storage/learned.js';
import { waterSum } from '../tasks/water.js';
import { sizeOf } from '../unpacked.js';
import { yardIn } from './pump-layout.js';
import { pumpPictures } from './pump-picture.js';

const STROKE_MS = 460, FLIES_MS = 360, QUICK_MS = 33, HOPS = 0.9; // a stroke of the lever; a bucket goes to its place; units: how high on its way
const DRAGON = 1.9, FINGER = 56; // units high; px
const CLEAR = 6, STEP = 0.1, NEAREST = 2; // px between the words and the pump; units: how far the yard comes nearer until it is clear of them

/** friend: the dragon that helps, with its `growth`, or null; thirsty: how many beds. -> for how many of them there is water now; 0: the child went back */
export async function openPump({ friend, grade, thirsty }) {
    const sum = waterSum({ thirsty, grade, closed: closed(), random: Math.random }), pictures = await pumpPictures();
    return new Promise((done) => {
        const screen = element('div', 'market pump'), canvas = element('canvas', 'pump-place'), spot = element('div', 'pump-dragon'), header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', PUMP.name);
        const back = element('button', 'market-close secondary', 'Zurück'), says = element('p', 'world-bubble market-says'), lever = element('button', 'pump-tap pump-lever'), row = element('div', 'pump-row'), out = element('button', 'pump-tap pump-out'), go = element('button', 'pump-go', PUMP.done);
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'pump-title');
        title.id = 'pump-title';
        for (const button of [back, lever, out, go]) button.type = 'button';
        lever.setAttribute('aria-label', PUMP.lever);
        out.setAttribute('aria-label', PUMP.back);
        says.setAttribute('role', 'status');
        header.append(title, back);
        asSignpost(back);
        const time = daytime(new Date().getHours()), sky = skyOutside(), light = weathered(isWinter(sky) ? winterLight(time) : LIGHTS[time], sky);
        lightSigns(screen, time);
        screen.append(canvas, spot, row, lever, out, header, says, go);
        document.body.append(screen);

        let place = null, live = null, loop = null, yard = null, over = false;
        let full = 0, waiting = 0, since = null, drawn = -1; // buckets that stand there; strokes still to come; when this one began; how many are laid
        const flying = new Map(); // number of a bucket -> since when it is on its way
        const hand = createHand(screen);

        const told = (...said) => { says.replaceChildren(said.slice(0, -1).map((line) => `${line}\n`).join(''), element('b', '', said.at(-1))); };
        const ask = () => told(PUMP.thirsty[sum.beds], ...lines(sum.text), PUMP.ask);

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
                bucket(`bucket-${i}`, pictures.full, yard.under.map((one, side) => one + (to[side] - one) * t), HOPS * 4 * t * (1 - t));
            }
            for (let i = full; i < drawn; i++) gone(`bucket-${i}`);
            drawn = full;
        }
        function layPump() {
            const { stage, height } = place.land, { x, z, high } = yard.pump;
            stage.sheet('pump-shadow', { at: [x, height(x, z), z - 0.02], width: high * 0.62, height: high * 0.16, below: 0.5, picture: place.land.shadow, onTop: true, shared: true });
            stage.sheet('pump', { at: [x, height(x, z), z], width: high, height: high, below: 0.04, picture: pictures.pump, onTop: true, light: light.things });
        }
        const boxOf = ([x, z], wide, high) => { const { x: left, y, unit } = place.land.pxOf([x, place.land.height(x, z), z]), width = Math.max(FINGER, wide * unit), tall = Math.max(FINGER, high * unit); return { left: left - width / 2, top: y - tall, width, height: tall }; };
        const lay = (node, box) => { for (const [side, px] of Object.entries(box)) node.style[side] = `${px}px`; };
        /** The window has got its size. */
        function laid(land) {
            place = { ...place, land };
            yard = yardIn(land.seen());
            const words = says.getBoundingClientRect(), covered = ({ x, z, high }) => { const { x: middle, y, unit } = land.pxOf([x, land.height(x, z), z]); return middle < words.right && y - high * unit < words.bottom + CLEAR; };
            for (let nearer = STEP; nearer <= NEAREST && covered(yard.pump); nearer += STEP) yard = yardIn(land.seen(), nearer);
            layPump();
            if (place.stand) standDragon();
            drawn = 0;
            layBuckets(performance.now());
            layUnder();
            lay(lever, boxOf([yard.pump.x, yard.pump.z], yard.pump.high * 0.96, yard.pump.high));
            const first = boxOf(yard.spots[0], yard.bucket * 1.2, yard.bucket), last = boxOf(yard.spots.at(-1), yard.bucket * 1.2, yard.bucket), right = boxOf(yard.spots[4], yard.bucket * 1.2, yard.bucket);
            lay(out, { left: first.left, top: first.top, width: right.left + right.width - first.left, height: last.top + last.height - first.top });
        }
        /** The bucket under the spout; when all stand there, there is none. */
        function layUnder(isFull = false) { if (full === MOST_BUCKETS) gone('under'); else bucket('under', isFull ? pictures.full : pictures.empty, yard.under); }
        function standDragon() { const [x, z] = yard.dragon, { x: left, y, unit } = place.land.pxOf([x, place.land.height(x, z), z]); place.stand({ x: left, y, tall: DRAGON * unit }); }
        function layFlat() {
            row.replaceChildren(...Array.from({ length: full }, () => { const one = Object.assign(document.createElement('canvas'), { width: 120, height: 120 }); one.getContext('2d').drawImage(pictures.full, 0, 0, 120, 120); return one; }));
            lay(out, { left: row.offsetLeft, top: row.offsetTop, width: row.offsetWidth, height: row.offsetHeight });
        }

        const count = () => full + waiting + (since === null ? 0 : 1);
        function press() {
            if (settle.locked() || over || count() >= MOST_BUCKETS) return;
            hand.stop();
            waiting++;
            if (calm()) { full += waiting; waiting = 0; shown(); }
        }
        function shown() { if (place) { layBuckets(performance.now()); layUnder(); } else layFlat(); }
        /** One picture of the pumping. -> whether anything moves */
        function pumps(now) {
            if (since === null && waiting) { since = now; waiting--; emit('pump:stroke'); }
            if (since !== null) {
                const t = (now - since) / STROKE_MS;
                if (t >= 1) { since = null; full++; flying.set(full - 1, now); pictures.draw({ lever: 0, water: 0, at: 0 }); if (place) layUnder(); else layFlat(); } else {
                    pictures.draw({ lever: Math.sin(Math.PI * Math.min(1, t * 1.25)), water: Math.min(1, Math.max(0, t - 0.2) * 6, (1 - t) * 6), at: now / 1000 });
                    if (place && t > 0.7) layUnder(true);
                }
                if (place) place.land.stage.repaint('pump');
            }
            if (flying.size && place) layBuckets(now); else if (!place) flying.clear();
            return since !== null || waiting > 0 || flying.size > 0;
        }
        const painted = (now = performance.now()) => { const moves = pumps(now); place?.painted?.(now); return moves ? 0 : QUICK_MS; };

        const settle = createSettle({
            screen, sum, many: sum.buckets, words: PUMP, go, add: lever, told,
            onAnswer(right) { live?.action(right ? 'happy' : 'think'); },
            done: () => leave(sum.beds),
        });
        function leave(beds) {
            if (over) return;
            over = true;
            dry();
            hand.stop();
            loop?.stop();
            live?.destroy();
            place?.leave?.();
            pictures.leave();
            screen.remove();
            done(beds);
        }

        lever.addEventListener('click', press);
        out.addEventListener('click', () => { if (settle.locked() || over || since !== null || waiting || !full) return; full--; flying.delete(full); emit('pump:stroke'); shown(); });
        go.addEventListener('click', () => { if (!over && count() === full) settle.check(full); });
        back.addEventListener('click', () => leave(0));
        const goFlat = () => { place = null; screen.classList.remove('deep'); lever.replaceChildren(pictures.pump); lay(lever, { left: screen.clientWidth * 0.5, top: screen.clientHeight * 0.3, width: 150, height: 150 }); layFlat(); };
        const plants = (isWinter(sky) ? WINTER_PLANTS : FIELD_PLANTS).filter(({ z }) => z < -3);
        const ready = createHillside(canvas, { light, plants, laid, lost: goFlat }).then((made) => {
            if (over) return made?.leave();
            if (!made) return goFlat();
            place = made;
            screen.classList.add('deep');
            standDragon();
            made.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
            painted();
        }).catch((error) => { console.warn(error); goFlat(); });
        try { if (friend) live = mountDragon(spot, friend, { mood: 'curious', growth: friend.growth, ground: true, look: 'child', facing: 'right', place: { name: 'meadow', much: LIGHTS[time].thrown }, onPaint: painted }); } catch (error) { console.warn(error); }
        if (!live) { loop = createLoop(painted, () => topScreenLately() !== screen); loop.start(); }
        const dry = letFall(canvas, sky, () => topScreenLately() !== screen), watcher = () => screen.classList.toggle('across', screen.clientWidth > screen.clientHeight);
        watcher();
        new ResizeObserver(watcher).observe(screen);
        ask();
        appear(screen, ready).then(() => { if (!over) hand.show(() => { const box = lever.getBoundingClientRect(); return count() ? null : { points: [[box.x + box.width * 0.8, box.y + box.height * 0.4]], taps: true }; }); });
        back.focus();
    });
}
