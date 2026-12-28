// The finds of the hollow world as things on the map (rules: finds.js): how they look, what a tap does, and what was taken today. The device keeps only tags of today (tag.js).
import { artPath } from '../art.js';
import { gather } from '../care/materials.js';
import { coat } from '../clear/coat.js';
import { lump } from '../clear/lump.js';
import { COATED, FINDS_ON_MAP, FIND_WORDS } from '../data/finds.js';
import { COATS, RUBBLE } from '../data/rubble.js';
import { update } from '../storage/storage.js';
import { findsText } from './doors.js';
import { piecesOf, stateOfFind } from './finds.js';
import { distanceMeters } from './geo.js';
import { isTag } from './tag.js';
import { valleyAt } from './valleys.js';

const PX = 256, FOOT = 0.93, WIDE = 0.94; // points of its picture; the ground in it, and how wide it is at most, shares
const LEFT = 0.42; // where there is no picture of what is left, a little of it still stands: that share
const midnight = () => new Date().setHours(24, 0, 0, 0);
const today = (all) => Object.fromEntries(Object.entries(all ?? {}).filter(([key, one]) => isTag(key) && one?.until > Date.now()));

/**
 * tag(key): the tag a place has today. reach(): metres. walkTo(place, event): sets off to a place out of reach, else false. toast(text).
 * askAt(place, { many, solved, words }): a dragon asks there -> how many were solved, null when nobody can. onFound(material, count, element): they fly from there into the basket, a promise.
 */
export async function createFinds({ tag, reach, walkTo, toast, askAt, onFound }) {
    let taken = await update('finds', {}, today), busy = false;
    const takenAt = (place) => taken[tag(place.key)]?.taken ?? 0, all = (place) => piecesOf(tag(place.key)), stateAt = (place) => stateOfFind(takenAt(place), all(place));
    const pictures = new Map(); // art -> the promise of its picture, null where there is none
    const painted = (art) => {
        if (!pictures.has(art)) { const image = Object.assign(new Image(), { src: artPath(art) }); pictures.set(art, image.decode().then(() => image, () => null)); }
        return pictures.get(art);
    };

    /** Draws it as it is now. */
    async function draw(canvas, place) {
        const { piece } = FINDS_ON_MAP[place.subclass], { art } = RUBBLE[piece], state = stateAt(place), own = art ? null : state === 'whole' ? '' : `-${state}`;
        const picture = await painted(art ?? `clear/${piece}${own}`) ?? lump(place.subclass), pen = canvas.getContext('2d', { willReadFrequently: true });
        if (state !== stateAt(place)) return; // meanwhile it was drawn anew
        const w = picture.naturalWidth || picture.width, h = picture.naturalHeight || picture.height, less = state === 'rest' && (art || !picture.naturalWidth) ? LEFT : 1, scale = Math.min((PX * WIDE) / w, (PX * FOOT) / h) * less;
        pen.clearRect(0, 0, PX, PX);
        pen.drawImage(picture, (PX - w * scale) / 2, PX * FOOT - h * scale, w * scale, h * scale);
        const like = COATS[COATED[valleyAt(place)?.id]];
        if (!like) return;
        const points = pen.getImageData(0, 0, PX, PX);
        coat(points.data, like);
        pen.putImageData(points, 0, 0);
    }

    async function search(place, element) {
        const { subclass: material } = place, key = tag(place.key), many = all(place) - takenAt(place);
        const gained = await askAt(place, {
            many, words: { hello: FIND_WORDS.hello(FINDS_ON_MAP[material].one), praise: FIND_WORDS.praise, alone: FIND_WORDS.alone },
            async solved() {
                taken = await update('finds', {}, (book) => { const now = today(book); return { ...now, [key]: { taken: (now[key]?.taken ?? 0) + 1, until: midnight() } }; });
                await update('materials', null, (purse) => gather(purse, { [material]: 1 }));
            },
        });
        if (!gained) return;
        await onFound(material, gained, element);
        toast(FIND_WORDS.found(findsText({ [material]: gained })));
    }

    return {
        name: (place) => FINDS_ON_MAP[place.subclass].name,
        /** The look for view.stand(). again(): draws it as it is now, a promise. */
        look(place) {
            const canvas = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), again = () => draw(canvas, place);
            return { kind: 'find', canvas, ready: again(), again };
        },
        sleeps: (place) => stateAt(place) === 'rest',
        /** What it looks like now, so the map knows when to draw it anew. */
        state: stateAt,
        async enter(place, event, me) {
            if (busy || !me) return;
            const distance = distanceMeters(me, place), element = event.currentTarget;
            if (distance > reach()) { if (!walkTo(place, event)) toast(FIND_WORDS.far(Math.round(distance - reach()))); return; }
            if (this.sleeps(place)) return toast(FIND_WORDS.empty);
            busy = true;
            try { await search(place, element); } finally { busy = false; }
        },
    };
}
