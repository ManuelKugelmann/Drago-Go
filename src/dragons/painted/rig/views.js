// Draws a dragon seen from the front, from half behind or from behind.
import { bendView, cellOf, STRIP, VIEW } from '../views.js';
import { netOver } from '../morph.js';
import { clean, drawer, FOOT, paintNet } from './tool.js';

const WHOLE = [0, 0, 1, 1];

/** strip: the loaded picture of the species. -> draw(frame, height, tint), height: px of the dragon; gives the same as drawRig, null without WebGL */
export function createView(strip, view, body) {
    const { shares, triangles } = netOver(WHOLE);
    const places = shares.map(([u, v]) => [(u - 0.5) / VIEW.tall, (VIEW.floor - v) / VIEW.tall]);
    const uvs = STRIP.map((_, cell) => Float32Array.from(shares.flatMap(([u, v]) => [(cell + u) / STRIP.length, v])));
    return function draw(frame, height, tint) {
        const tool = drawer();
        if (!tool) return null;
        const side = clean(tool, height), at = Float32Array.from(places.flatMap((place) => { const [x, y] = bendView(place, view, frame, body); return [x, -y]; }));
        paintNet(tool, strip, { at, uv: uvs[STRIP.indexOf(cellOf(view, frame))], triangles, zoom: (2 * height) / side, tint });
        return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
    };
}
