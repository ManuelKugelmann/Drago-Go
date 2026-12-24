// The adventure's island flat, where nothing can be drawn in depth: the same painting, or without it an island drawn in code, and on it the same marks and the dragon.
import { artPath } from '../../art.js';
import { ISLAND } from '../../data/island.js';
import { eyeOn } from '../../kit/pan.js';
import { project, windowCamera } from '../../scene3d/maths.js';
import { unpacked } from '../../unpacked.js';
import { drawPlace } from './marks.js';
import { paintingOf } from './scene.js';

const HOURS = { day: null, dusk: 'rgb(150 70 40 / 0.16)', night: 'rgb(16 28 82 / 0.46)' }; // what lies over everything
const LAND = [[150, '#efdca6'], [122, '#7fae5a'], [11, '#e2c48c']]; // round the path, metres: the beach, the meadow, the path itself

/** The same as createIslandScene() of scene.js. spots(): of islandNow() (way.js), for the places drawn in code. */
export function createFlatIsland(canvas, time, spots) {
    const ctx = canvas.getContext('2d');
    let numbers = null, painting = null, gone = false;

    function ground(at, unit) {
        ctx.fillStyle = '#5b9fc4';
        ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
        ctx.lineCap = ctx.lineJoin = 'round';
        for (const [wide, colour] of LAND) {
            ctx.beginPath();
            for (const point of ISLAND.path) ctx.lineTo(...at(point));
            ctx.strokeStyle = colour;
            ctx.lineWidth = wide * unit;
            ctx.stroke();
        }
        for (const spot of [...spots()].reverse()) if (spot.open) drawPlace(ctx, ...at(ISLAND.places[spot.id].at), 30 * unit, spot);
    }

    return {
        async seen(next) {
            const name = paintingOf(next), other = !numbers || paintingOf(numbers) !== name;
            numbers = next;
            if (!other) return;
            const loaded = await unpacked(artPath(name)).catch(() => null);
            if (!gone && paintingOf(numbers) === name) painting = loaded;
        },
        draw({ camera, marks, dragon }) {
            const width = canvas.clientWidth, height = canvas.clientHeight, ratio = Math.min(2, window.devicePixelRatio || 1);
            if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
            if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const view = windowCamera({ ...eyeOn(numbers, camera, [0, 0], width, height), near: 200, far: 5000 }), unit = numbers.unit * camera.zoom;
            const at = (point) => { const { x, y } = project(view, point); return [((x + 1) / 2) * width, ((1 - y) / 2) * height]; };
            if (painting) {
                const [wide, high] = numbers.size.map((side) => side * unit);
                ctx.drawImage(painting, width / 2 + (numbers.middle[0] - camera.x) * camera.zoom - wide / 2, height / 2 + (numbers.middle[1] - camera.y) * camera.zoom - high / 2, wide, high);
            } else ground(at, unit);
            for (const sheet of [...marks, ...(dragon ? [dragon] : [])].sort((a, b) => a.at[2] - b.at[2])) {
                const [x, y] = at(sheet.at), share = (unit * ISLAND.away) / (ISLAND.away - sheet.at[2]), w = sheet.width * share, h = sheet.height * share;
                ctx.globalCompositeOperation = sheet.glow ? 'lighter' : 'source-over';
                ctx.drawImage(sheet.picture, x - w / 2, y - h * (1 - sheet.below), w, h);
            }
            ctx.globalCompositeOperation = 'source-over';
            if (HOURS[time]) { ctx.fillStyle = HOURS[time]; ctx.fillRect(0, 0, width, height); }
        },
        leave() { gone = true; },
    };
}
