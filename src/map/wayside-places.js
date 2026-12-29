// Signposts, gates and springs of the hollow world as things on the map (rules: wayside.js): how they look and what a tap does. A dragon of the child's asks there, and what is woken stays awake until midnight.
// The device keeps only the names of invented valleys.
import { artPath } from '../art.js';
import { fetched, validFarm } from '../care/crops.js';
import { COMPASS_FROM, GATE_VIEWS, RING, SIGN_GLOWS, WAYSIDE_LIGHTS, WAYSIDE_THINGS, WAYSIDE_WORDS } from '../data/wayside.js';
import { HOLLOW } from '../data/hollowWorld.js';
import { closed } from '../storage/learned.js';
import { load, update } from '../storage/storage.js';
import { createWorkSums } from '../tasks/workSums.js';
import { distanceMeters } from './geo.js';
import { compassTask, gateTo, shownFrom, waysideAround, waysideAt } from './wayside.js';

const PX = 384, HIGH = 0.9, FOOT = 0.93; // points of the square picture; how high the thing is in it and where it stands, shares
const SEEN_M = 700, LONG_MS = 6000, DAY = 24 * 60 * 60 * 1000;
const midnight = () => new Date().setHours(24, 0, 0, 0);
const today = (all) => Object.fromEntries(Object.entries(all ?? {}).filter(([, one]) => one?.until > Date.now()));
const nameOf = (id) => HOLLOW.valleys.find((one) => one.id === id).name;

/** Warm light on the stone and around it, by day too. */
function glow(pen, x, y, r) {
    const light = pen.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, colour] of [[0, 'rgba(255, 226, 150, 0.95)'], [0.35, 'rgba(255, 196, 96, 0.5)'], [1, 'rgba(255, 176, 70, 0)']]) light.addColorStop(at, colour);
    pen.fillStyle = light;
    pen.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** toast(text, ms). reach(): metres. walkTo(place, event): sets off to a place out of reach, else false. askAt(place, { many, solved, own, words }): a dragon asks there -> how many were solved, null when nobody can.
 *  grade(): the child's. lookTo(place): the view turns there. goTo(place): through the dark to another place of this land. */
export async function createWayside({ toast, reach, walkTo, askAt, grade, lookTo, goTo }) {
    let woken = await update('wayside', {}, today), busy = false;
    const pictures = new Map(); // art -> the promise of its picture, null where there is none
    const painted = (art) => {
        if (!pictures.has(art)) { const image = Object.assign(new Image(), { src: artPath(art) }); pictures.set(art, image.decode().then(() => image, () => null)); }
        return pictures.get(art);
    };
    const now = ({ key }) => (woken[key]?.until > Date.now() ? woken[key].solved : 0), awake = (place) => now(place) >= WAYSIDE_THINGS[place.kind].tasks;

    async function draw(canvas, place) {
        const { kind, id } = place, open = awake(place), [thing, view] = await Promise.all([painted(WAYSIDE_THINGS[kind].art), kind === 'gate' && painted(GATE_VIEWS[gateTo(id)])]);
        if (open !== awake(place)) return; // meanwhile it was drawn anew
        const pen = canvas.getContext('2d'), high = PX * HIGH, wide = thing ? (high * thing.naturalWidth) / thing.naturalHeight : high * 0.3, left = (PX - wide) / 2, top = PX * FOOT - high;
        pen.clearRect(0, 0, PX, PX);
        if (view) {
            const rx = RING.wide * wide, ry = RING.high * high, x = left + RING.x * wide, y = top + RING.y * high, size = Math.max((2 * rx) / view.naturalWidth, (2 * ry) / (view.naturalHeight * 0.6)), w = view.naturalWidth * size, h = view.naturalHeight * size;
            pen.save();
            pen.globalAlpha = open ? 1 : RING.closed;
            pen.beginPath();
            pen.ellipse(x, y, rx + 1, ry + 1, 0, 0, 2 * Math.PI);
            pen.clip();
            pen.drawImage(view, x - w / 2, y - h * 0.42, w, h);
            pen.restore();
        }
        if (thing) {
            pen.drawImage(thing, left, top, wide, high);
            if (kind === 'sign' && open) for (const { x, y, r } of SIGN_GLOWS) glow(pen, x * PX, y * PX, r * PX);
            return;
        }
        Object.assign(pen, { fillStyle: '#b9ab8c', strokeStyle: '#4b3423', lineWidth: 4 }); // without its painting: a standing stone
        pen.beginPath();
        pen.roundRect(left, top, wide, high, wide * 0.3);
        pen.fill();
        pen.stroke();
    }

    /** The tasks there, one after the other: sums about ways or water; at a signpost the last one is about the points of the compass. */
    function tasksAt({ kind, id }, before) {
        const { sums, tasks } = WAYSIDE_THINGS[kind];
        if (!sums) return null;
        const next = createWorkSums({ name: sums, grade: grade(), random: Math.random, closed: closed() });
        return (run) => (kind === 'sign' && grade() >= COMPASS_FROM && before + run === tasks - 1 ? compassTask(id, target(id), Math.random) : next());
    }
    let found = [];
    const target = (id) => shownFrom(id, found, Math.floor(Date.now() / DAY));

    async function wake(place) {
        const { kind } = place, { tasks } = WAYSIDE_THINGS[kind], before = now(place), { hello } = WAYSIDE_WORDS[kind], pair = kind === 'gate' ? [place.key, waysideAt('gate', gateTo(place.id)).key] : [place.key];
        found = await load('valleys', []);
        return askAt(place, {
            many: tasks - before, own: tasksAt(place, before), words: { hello, praise: WAYSIDE_WORDS.praise, alone: WAYSIDE_WORDS.alone },
            async solved() { woken = await update('wayside', {}, (all) => { const kept = today(all); return { ...kept, ...Object.fromEntries(pair.map((key) => [key, { solved: Math.min(tasks, (kept[key]?.solved ?? 0) + 1), until: midnight() }])) }; }); },
        });
    }

    /** What an awake one does. */
    const does = {
        sign({ id }) {
            const to = target(id), { shows, fresh } = WAYSIDE_WORDS.sign;
            lookTo(waysideAt('sign', to));
            toast(`${shows(nameOf(to))}${found.includes(to) ? '' : ` ${fresh}`}`, LONG_MS);
        },
        gate: ({ id }) => goTo(waysideAt('gate', gateTo(id))),
        spring: () => toast(WAYSIDE_WORDS.spring.empty),
    };
    /** And what is told or given when it has just been woken. gained: right answers */
    const firstDoes = {
        ...does,
        gate: () => toast(WAYSIDE_WORDS.gate.open, LONG_MS),
        async spring(place, gained) {
            let cans = 0;
            await update('farm', null, (all) => { const farm = validFarm(all, Date.now()), full = fetched(farm, gained); cans = full.water - farm.water; return { ...full, seen: all?.seen }; });
            toast(cans ? WAYSIDE_WORDS.spring.water(cans) : WAYSIDE_WORDS.spring.enough, LONG_MS);
        },
    };

    return {
        around: (me) => waysideAround(me, SEEN_M),
        name: ({ kind, id }) => (kind === 'gate' ? WAYSIDE_WORDS.gate.name(nameOf(gateTo(id))) : WAYSIDE_WORDS[kind].name),
        /** The look for view.stand(). again(): draws it as it is now, a promise; lights(): what shines there in the dark. */
        look(place) {
            const canvas = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), again = () => draw(canvas, place);
            return { kind: place.kind, canvas, ready: again(), again, lights: () => (place.kind === 'spring' || awake(place) ? WAYSIDE_LIGHTS[place.kind] : []) };
        },
        sleeps: () => false,
        state: (place) => awake(place),
        async enter(place, event, me) {
            if (busy || !me) return;
            const far = distanceMeters(me, place) - reach();
            if (far > 0) { if (!walkTo(place, event)) toast(WAYSIDE_WORDS.far(Math.round(far))); return; }
            busy = true;
            try {
                if (awake(place)) { found = await load('valleys', []); await does[place.kind](place); return; }
                const gained = await wake(place);
                if (gained && awake(place)) await firstDoes[place.kind](place, WAYSIDE_THINGS[place.kind].tasks);
            } finally { busy = false; }
        },
    };
}
