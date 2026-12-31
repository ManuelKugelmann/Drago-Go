// The adventure's island flat, where nothing can be drawn in depth: the same painting, or without it an island drawn in code, and on it the same marks and the dragon.
import { artPath } from '../../art.js';
import { ISLAND } from '../../data/island.js';
import { LIGHTS } from '../../data/light.js';
import { eyeOn } from '../../kit/pan.js';
import { blendLight } from '../../map/three/sunlit.js';
import { project, windowCamera } from '../../scene3d/maths.js';
import { unpacked } from '../../unpacked.js';
import { drawPlace } from './marks.js';
import { PAINTING } from './scene.js';

const LAND = [[150, '#efdca6'], [122, '#7fae5a'], [11, '#e2c48c']]; // round the path, metres: the beach, the meadow, the path itself

/** The same as createIslandScene() of scene.js. spots(): of islandNow() (way.js), for the places drawn in code. */
export function createFlatIsland(canvas, dark, spots) {
    const ctx = canvas.getContext('2d');
    let numbers = null, painting = null, loading = null;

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
            numbers = next;
            loading ??= unpacked(artPath(PAINTING)).catch(() => null);
            painting = await loading;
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
            const put = (sheet) => {
                const [x, y] = at(sheet.at), share = (unit * ISLAND.away) / (ISLAND.away - sheet.at[2]), w = sheet.width * share, h = sheet.height * share;
                ctx.globalCompositeOperation = sheet.glow ? 'lighter' : 'source-over';
                ctx.drawImage(sheet.picture, x - w / 2, y - h * (1 - sheet.below), w, h);
            };
            const shines = (sheet) => sheet === dragon || sheet.shines || sheet.glow, all = [...marks, ...(dragon ? [dragon] : [])].sort((a, b) => a.at[2] - b.at[2]);
            all.filter((sheet) => !shines(sheet)).forEach(put);
            // the light of the hour on everything but the dragon and what shines by itself
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = `rgb(${blendLight(dark, (name) => LIGHTS[name].place).slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`;
            ctx.fillRect(0, 0, width, height);
            all.filter(shines).forEach(put);
            ctx.globalCompositeOperation = 'source-over';
        },
        leave() {},
    };
}
