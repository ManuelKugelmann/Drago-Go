// Draws a dragon seen from the front, from half behind or from behind.
import { bendView, cellOf, STRIP, VIEW } from '../views.js';
import { lookThrough, netOnEye } from '../eyes.js';
import { netOver } from '../morph.js';
import { netOnView } from '../worn.js';
import { clean, drawer, FOOT, paintNet } from './tool.js';

const WHOLE = [0, 0, 1, 1];

/** strip: the loaded picture of the species. eyes: of data/dragonEyes.js. dressed: { thing, image, species } of what it wears. -> draw(frame, height, tint), height: px of the dragon; gives the same as drawRig, null without WebGL */
export function createView(strip, view, body, eyes = [], dressed = null) {
    const { shares, triangles } = netOver(WHOLE);
    const placesOf = (all) => all.map(([u, v]) => [(u - 0.5) / VIEW.tall, (VIEW.floor - v) / VIEW.tall]);
    const inStrip = (all, cell) => Float32Array.from(all.flatMap(([u, v]) => [(cell + u) / STRIP.length, v]));
    const places = placesOf(shares), uvs = STRIP.map((_, cell) => inStrip(shares, cell));
    const looks = eyes.map((box) => { const net = netOnEye(box); return { box, net, places: placesOf(net.shares) }; });
    const worn = dressed && netOnView(dressed.thing, dressed.species, view), wornPlaces = worn && placesOf(worn.points);
    return function draw(frame, height, tint) {
        const tool = drawer();
        if (!tool) return null;
        const side = clean(tool, height), zoom = (2 * height) / side, shown = cellOf(view, frame);
        const bent = (all) => Float32Array.from(all.flatMap((place) => { const [x, y] = bendView(place, view, frame, body); return [x, -y]; }));
        paintNet(tool, strip, { at: bent(places), uv: uvs[STRIP.indexOf(shown)], triangles, zoom, tint });
        if (shown === 'front') for (const eye of looks) paintNet(tool, strip, { at: bent(eye.places), uv: inStrip(lookThrough(eye.net, eye.box, frame.gaze.eye), 0), triangles: eye.net.triangles, zoom, tint });
        if (worn) paintNet(tool, dressed.image, { at: bent(wornPlaces), uv: worn.uv, triangles: worn.triangles, zoom, tint: dressed.grows ? tint : { matrix: tint.matrix } });
        return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
    };
}
