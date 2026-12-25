// Draws a dragon seen from the front, from half behind or from behind.
import { bendView, cellOf, STRIP, VIEW } from '../views.js';
import { lookThrough, netOnEye } from '../eyes.js';
import { paintIris } from '../irises/draw.js';
import { eyeNets, lidAt } from '../seated.js';
import { levelNets } from '../level.js';
import { netOver } from '../morph.js';
import { tintOn, wornOn } from '../worn.js';
import { placeInView } from './marks.js';
import { clean, drawer, FOOT, paintNet } from './tool.js';

const WHOLE = [0, 0, 1, 1];

/** strip: the loaded picture of the species. eyes: of data/dragonEyes.js. dressed: of dressingOf (sheets.js), what grows and lies on its head. lids: of lidsOf (eyes.js), iris: of irisOf (irises/). -> draw(frame, height, tint), height: px of the dragon; gives the same as drawRig, null without WebGL */
export function createView(strip, view, body, eyes = [], dressed = [], lids = null, iris = null) {
    const { shares, triangles } = netOver(WHOLE);
    const placesOf = (all) => all.map(([u, v]) => [(u - 0.5) / VIEW.tall, (VIEW.floor - v) / VIEW.tall]);
    const inStrip = (all, cell) => Float32Array.from(all.flatMap(([u, v]) => [(cell + u) / STRIP.length, v]));
    const places = placesOf(shares), uvs = STRIP.map((_, cell) => inStrip(shares, cell));
    const looks = eyes.map((box, i) => { const net = netOnEye(box); return { box, net, iris: iris?.eyes.front[i], places: placesOf(net.shares) }; });
    const half = lids?.lid ? eyes.map((box) => { const eye = eyeNets(box), { at, from } = lidAt(eye, lids.lid, box[0] < 0.5 ? lids.slant : -lids.slant); return { places: placesOf(at), uv: inStrip(from, 0), triangles: eye.lid.triangles }; }) : [];
    const worn = wornOn(dressed, view).map((one) => ({ ...one, places: placesOf(one.points) }));
    const parts = view === 'back' && body.tail ? levelNets(body.tail, body.hat).map((part) => ({ ...part, uv: inStrip(part.places.map(([x, y]) => [0.5 + x * VIEW.tall, VIEW.floor - y * VIEW.tall]), STRIP.indexOf(view)) })) : [];
    const hangs = placeInView(view), marks = hangs && { u: (STRIP.indexOf(view) + 0.5 + hangs.x) / STRIP.length, v: VIEW.floor - hangs.y, wide: STRIP.length / hangs.unit, tall: 1 / hangs.unit, turn: 0, seen: 'back' };
    return function draw(frame, height, tint) {
        const tool = drawer();
        if (!tool) return null;
        const side = clean(tool, height), zoom = (2 * height) / side, shown = cellOf(view, frame);
        const bent = (all, part) => Float32Array.from(all.flatMap((place) => { const [x, y] = bendView(place, view, frame, body, part); return [x, -y]; }));
        const wear = (behind) => { for (const one of worn) if (one.behind === behind) paintNet(tool, one.image, { at: bent(one.places, one.tail ? frame.level && 'tail' : 'head'), uv: one.uv, stays: true, triangles: one.triangles, zoom, tint: tintOn(one, tint) }); };
        wear(true);
        const whole = { feet: inStrip([[0.5, VIEW.floor]], STRIP.indexOf(shown)), zoom, tint, marks };
        if (frame.level && parts.length) for (const part of parts) paintNet(tool, strip, { ...whole, at: bent(part.places, part.part), uv: part.uv, stays: true, triangles: part.triangles });
        else paintNet(tool, strip, { ...whole, at: bent(places), uv: uvs[STRIP.indexOf(shown)], stays: true, triangles });
        if (shown === 'front') for (const eye of looks) {
            const seen = lookThrough(eye.net, eye.box, frame.gaze.eye), over = { at: bent(eye.places), triangles: eye.net.triangles, zoom, tint };
            paintNet(tool, strip, { ...over, uv: inStrip(seen, 0), eye: true, feet: inStrip([[0.5, VIEW.floor]], 0) });
            if (eye.iris) paintIris(tool, iris, eye.iris, frame.mood, { ...over, seen });
        }
        if (shown === 'front') for (const lid of half) paintNet(tool, strip, { at: bent(lid.places), uv: lid.uv, stays: true, feet: inStrip([[0.5, VIEW.floor]], 0), triangles: lid.triangles, zoom, tint });
        wear(false);
        return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
    };
}
