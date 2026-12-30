// The meadow of the first questions (asking.js) as a place in depth: the hill (scene3d/hillside.js) with a trodden way and stones that carry the answers.
// What it holds: src/data/schoolway.js.
import { PLANTS, STONE, TRODDEN, TUFTS } from '../data/schoolway.js';
import { ALIKE } from '../data/alike.js';
import { varied } from '../kit/varied.js';
import { stoneReach } from './path-value.js';
import { layOn, smooth, stoneMesh, wayMesh } from '../scene3d/ground.js';
import { blend, createHillside } from '../scene3d/hillside.js';

const NUMBER_PX = 128;
const GROWS = ['encounter/flowers', 'encounter/grass', 'encounter/grass'], LOOKS = [...new Set(GROWS)].flatMap((art) => ALIKE.get(art).map(([look]) => look)); // what the tufts are, by turns

/** A number as it is cut into a stone: dark, with a bright lower edge. */
function carved(text) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = NUMBER_PX;
    ctx.font = `800 ${NUMBER_PX * (text.length > 2 ? 0.6 : 0.72)}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgb(255 250 235 / 0.75)';
    ctx.fillText(text, NUMBER_PX / 2, NUMBER_PX * 0.56);
    ctx.fillStyle = '#33261c';
    ctx.fillText(text, NUMBER_PX / 2, NUMBER_PX * 0.53);
    return canvas;
}

/**
 * canvas, light, lost: as for the hill; column(): the part of the window with the answers { left, top, width, height } in px; turned(): all lies anew, the window has another size.
 * -> null where the hill cannot be shown, else its stand, hop, show, painted and leave, and
 *   stones(list)   puts the stones there: [{ x, y, size: shares of the column in hundredths (path-value.js), text, lit }]; null takes them away
 */
export async function createMeadow(canvas, { light, column, lost, turned }) {
    const carvings = new Map();
    let listed = null;
    const place = await createHillside(canvas, { light, plants: PLANTS, arts: ['map/ground/gravel', ...LOOKS], middle: () => { const part = column(); return part.left + part.width / 2; }, laid, lost });
    if (!place) return null;
    const { stage, height, picture, shadow } = place.land;

    function laid(land) {
        const part = column();
        const tufts = TUFTS.map(([across, down], i) => {
            const spot = land.placeAt(part.left + across * part.width, part.top + (down - 0.23) / 0.77 * part.height), art = GROWS[i % GROWS.length];
            return spot && { key: `tuft${i}`, art, x: spot[0], z: spot[2], height: art === 'encounter/grass' ? 0.42 : 0.5 };
        });
        for (const { key, ...tuft } of varied(tufts.filter(Boolean))) land.plant(key, tuft);
        if (listed) layStones();
        turned();
    }
    function layStones() {
        const { placeAt, enlarge, unit } = place.land, part = column(), places = listed.map(({ x, y }) => placeAt(part.left + (x / 100) * part.width, part.top + (y / 100) * part.height));
        const line = smooth([[places[0][0] - 0.2, 4], ...places.map(([x, , z]) => [x, z])]), room = Math.min(part.width, part.height * 0.95), half = (0.075 * room) / unit(); // in a low window the rows lie closer
        stage.mesh('way', wayMesh(height, line, { wide: () => half, color: TRODDEN }), picture('map/ground/gravel'), { soft: true });
        listed.forEach(({ size: large, text, lit, y }, i) => {
            const [x, , z] = places[i], radius = (stoneReach(large) * room) / unit() / enlarge(z);
            const { mesh, top } = stoneMesh(height, { at: [x, z], radius, high: radius * 0.3, seed: i * 2.1, color: (shine) => blend(STONE.dark, STONE.bright, shine).map((one) => one * (lit ? 1.18 : 1)) });
            stage.mesh(`under${i}`, layOn({ ...top, middle: [x + radius * 0.1, height(x, z) + 0.05, z + radius * 0.1] }, { wide: radius * 2.9, tall: radius * 2.7 }), shadow, { soft: true });
            stage.mesh(`stone${i}`, mesh, picture('map/ground/gravel'));
            if (!carvings.has(text)) carvings.set(text, carved(text));
            stage.mesh(`number${i}`, layOn(top, { wide: radius * 1.35, tall: radius * 1.7 }), carvings.get(text), { soft: true });
            for (const key of ['stone', 'number']) stage.lightOn(`${key}${i}`, light.things); // the answers are easy to see at every hour
        });
    }
    return {
        ...place,
        stones(list) {
            if (listed) listed.forEach((_, i) => { for (const key of ['under', 'stone', 'number']) stage.move(`${key}${i}`, null); });
            listed = list;
            if (!list) return stage.move('way', null);
            layStones();
            list.forEach((_, i) => { for (const key of ['under', 'stone', 'number']) stage.move(`${key}${i}`, [0, 0, 0]); });
            stage.move('way', [0, 0, 0]);
        },
    };
}
