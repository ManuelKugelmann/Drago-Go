// Draws a dragon seen from the front, from half behind or from behind.
import { bendView, cellOf, STRIP, VIEW } from '../views.js';
import { lookThrough, netOnEye } from '../eyes.js';
import { netOver } from '../morph.js';
import { netOnView, tintOn } from '../worn.js';
import { placeInView } from './marks.js';
import { clean, drawer, FOOT, paintNet } from './tool.js';

const WHOLE = [0, 0, 1, 1];

/** strip: the loaded picture of the species. eyes: of data/dragonEyes.js. dressed: [{ thing, image, grows, species }], what is laid on its head. -> draw(frame, height, tint), height: px of the dragon; gives the same as drawRig, null without WebGL */
export function createView(strip, view, body, eyes = [], dressed = []) {
    const { shares, triangles } = netOver(WHOLE);
    const placesOf = (all) => all.map(([u, v]) => [(u - 0.5) / VIEW.tall, (VIEW.floor - v) / VIEW.tall]);
    const inStrip = (all, cell) => Float32Array.from(all.flatMap(([u, v]) => [(cell + u) / STRIP.length, v]));
    const places = placesOf(shares), uvs = STRIP.map((_, cell) => inStrip(shares, cell));
    const looks = eyes.map((box) => { const net = netOnEye(box); return { box, net, places: placesOf(net.shares) }; });
    const worn = dressed.map((one) => ({ of: one, net: netOnView(one.thing, one.species, view) })).filter(({ net }) => net).map((one) => ({ ...one, places: placesOf(one.net.points) }));
    const hangs = placeInView(view), marks = hangs && { u: (STRIP.indexOf(view) + 0.5 + hangs.x) / STRIP.length, v: VIEW.floor - hangs.y, wide: STRIP.length / hangs.unit, tall: 1 / hangs.unit, turn: 0, seen: 'back' };
    return function draw(frame, height, tint) {
        const tool = drawer();
        if (!tool) return null;
        const side = clean(tool, height), zoom = (2 * height) / side, shown = cellOf(view, frame);
        const bent = (all) => Float32Array.from(all.flatMap((place) => { const [x, y] = bendView(place, view, frame, body); return [x, -y]; }));
        paintNet(tool, strip, { at: bent(places), uv: uvs[STRIP.indexOf(shown)], feet: inStrip([[0.5, VIEW.floor]], STRIP.indexOf(shown)), triangles, zoom, tint, marks });
        if (shown === 'front') for (const eye of looks) paintNet(tool, strip, { at: bent(eye.places), uv: inStrip(lookThrough(eye.net, eye.box, frame.gaze.eye), 0), feet: inStrip([[0.5, VIEW.floor]], 0), triangles: eye.net.triangles, zoom, tint });
        for (const { of, net, places: at } of worn) paintNet(tool, of.image, { at: bent(at), uv: net.uv, triangles: net.triangles, zoom, tint: tintOn(of, tint) });
        return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
    };
}
