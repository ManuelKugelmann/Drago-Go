// What is built in the valleys of the hollow world, as things on the map (rules: works.js): how it looks after every step, and what a tap does: what is missing is said, or a dragon of the child's asks,
// and with the last right answer of a step its part stands there for good. The device keeps only the id of the valley and how far it is.
import { artPath } from '../art.js';
import { spend } from '../care/materials.js';
import { WORKS, WORK_TASKS, WORK_WORDS } from '../data/works.js';
import { inHollow } from '../encounter/place.js';
import { emit } from '../events.js';
import { closed } from '../storage/learned.js';
import { load, update } from '../storage/storage.js';
import { createWorkSums } from '../tasks/workSums.js';
import { distanceMeters } from './geo.js';
import { answered, missingOf, missingText, partsOf, placeOf, stateOf, worksAround } from './works.js';

const PX = 640; // points of its picture
const PLANNED = 0.34; // so faint is what is to be built next
const SIGN = { x: 0.79, y: 0.95, wide: 0.36, high: 0.13, each: 0.17 }; // where the board stands that says what is needed: its middle and its foot; each: the room for one material, shares of the picture
const LETTERS = '700 38px Georgia, serif', INK = '#33200f', WOOD = '#c79f69', POST = '#7a5334', EDGE = '#4b3423';
const LONG_MS = 6500;
const SEEN_M = 900; // from so far, and it stands high above the trees

/** toast(text, ms). reach(): metres. walkTo(place, event): sets off to a place out of reach, else false. grade(): the child's. askAt(place, { scene, many, solved, own, words }): a dragon asks there -> how many were solved, null when nobody can. */
export async function createWorks({ toast, reach, walkTo, askAt, grade }) {
    let book = await load('works', {}), busy = false;
    const pictures = new Map(); // art -> the promise of its picture, null where there is none
    const painted = (art) => {
        if (!pictures.has(art)) { const image = Object.assign(new Image(), { src: artPath(art) }); pictures.set(art, image.decode().then(() => image, () => null)); }
        return pictures.get(art);
    };
    const stateAt = ({ id }) => stateOf(book, id);

    async function put(pen, { art, x, y, wide }, strength = 1) {
        const picture = await painted(art);
        if (!picture) return;
        const width = wide * PX, height = (width * picture.naturalHeight) / picture.naturalWidth;
        pen.globalAlpha = strength;
        pen.drawImage(picture, x * PX - width / 2, y * PX - height, width, height);
        pen.globalAlpha = 1;
    }
    /** The board beside it: the materials of the next step, and how many of each. */
    async function sign(pen, price) {
        const kinds = Object.entries(price), wide = Math.max(SIGN.wide / 2, kinds.length * SIGN.each) * PX, high = SIGN.high * PX, left = SIGN.x * PX - wide / 2, foot = SIGN.y * PX, top = foot - high * 1.75;
        const arts = await Promise.all(kinds.map(([kind]) => painted(`things/material-${kind}`)));
        Object.assign(pen, { strokeStyle: EDGE, lineWidth: 3, lineJoin: 'round', fillStyle: POST });
        for (const x of [left + wide * 0.2, left + wide * 0.8]) { pen.beginPath(); pen.rect(x - 6, top + 6, 12, foot - top - 6); pen.fill(); pen.stroke(); }
        const board = await painted('school/name-sign');
        pen.fillStyle = WOOD;
        if (board) pen.drawImage(board, left, top, wide, high); else { pen.beginPath(); pen.rect(left, top, wide, high); pen.fill(); pen.stroke(); }
        Object.assign(pen, { font: LETTERS, textBaseline: 'middle', fillStyle: INK });
        kinds.forEach(([, many], i) => {
            const at = left + (wide * (i + 0.5)) / kinds.length, size = high * 0.72, text = String(many), long = pen.measureText(text).width, from = at - (size + long + 6) / 2;
            if (arts[i]) pen.drawImage(arts[i], from, top + (high - size) / 2, size, size);
            pen.fillText(text, from + size + 6, top + high / 2 + 2);
        });
    }
    /** Draws it as it is now: what stands, faintly what comes next, and the board with what that takes. */
    async function draw(canvas, place) {
        const { steps, next } = stateAt(place), work = WORKS[place.id], fresh = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), pen = fresh.getContext('2d');
        const { stands, planned, under } = partsOf(work, steps);
        if (under) for (const part of planned) await put(pen, part, PLANNED);
        for (const part of stands) await put(pen, part);
        if (!under) for (const part of planned) await put(pen, part, PLANNED);
        if (next) await sign(pen, next.price);
        if (steps !== stateAt(place).steps) return; // meanwhile it was drawn anew
        const whole = canvas.getContext('2d');
        whole.clearRect(0, 0, PX, PX);
        whole.drawImage(fresh, 0, 0);
    }

    async function build(place, step) {
        const { solved: before } = stateAt(place), sums = createWorkSums({ name: step.sums, grade: grade(), random: Math.random, closed: closed() });
        await askAt(place, {
            scene: inHollow(WORKS[place.id].scene), many: WORK_TASKS.all - before, own: (run) => (before + run < WORK_TASKS.sums ? sums() : null),
            words: { hello: step.hello, praise: WORK_WORDS.praise, alone: WORK_WORDS.alone },
            async solved() {
                const { steps } = stateAt(place);
                book = await update('works', {}, (all) => answered(all, place.id));
                if (stateAt(place).steps === steps) return;
                await update('materials', null, (purse) => spend(purse, step.price));
                emit('work:built', { id: place.id, step: steps });
            },
        });
        if (stateAt(place).next !== step) toast(stateAt(place).next ? step.done : `${step.done} ${WORKS[place.id].stands}`, LONG_MS);
    }

    return {
        around: (me) => worksAround(me, SEEN_M),
        name: ({ id }) => WORKS[id].name,
        /** What the dragons of a valley still wish for, and where: { said, place }, or null. */
        wishOf: (id) => (WORKS[id] && stateOf(book, id).next ? { said: `${WORKS[id].wish} ${WORKS[id].where}`, place: placeOf(id) } : null),
        /** The look for view.stand(). again(): draws it as it is now, a promise; lights(): what shines there in the dark. */
        look(place) {
            const canvas = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), again = () => draw(canvas, place);
            return { kind: 'work', canvas, ready: again(), again, lights: () => WORKS[place.id].steps.slice(0, stateAt(place).steps).flatMap((step) => step.lights ?? []) };
        },
        /** All of it stands. */
        sleeps: (place) => !stateAt(place).next,
        state: (place) => stateAt(place).steps,
        async enter(place, event, me) {
            if (!me || busy) return;
            const { next, steps, solved } = stateAt(place), work = WORKS[place.id], far = distanceMeters(me, place) - reach();
            if (far > 0) { if (!walkTo(place, event)) toast(work.wish); return; }
            if (!next) { toast(work.stands); return; }
            const missing = missingOf(await load('materials', null), next.price);
            if (missing) { toast(`${steps || solved ? '' : `${work.wish} `}${missingText(place.id, next, missing)}`, LONG_MS); return; }
            busy = true;
            try { await build(place, next); } finally { busy = false; }
        },
    };
}
