// Draws a painted dragon from its parts: nets that follow bones, with living eyes behind the cut-open lids. The caller
// copies the finished picture from the shared canvas (tool.js).
import { swell } from '../body.js';
import { lidsOf } from '../eyes.js';
import { paintIris } from '../irises/draw.js';
import { inIris, netOnIris } from '../irises/place.js';
import { gapeOf, roomForJaw } from '../mouth.js';
import { tintOn } from '../worn.js';
import { placesOf } from '../shape.js';
import { axisOf, shaped } from '../wings.js';
import { bendOf, depthAt, poseOf } from './pose.js';
import { headAt } from './light.js';
import { followRow, layOf, moveRow, swellRow, wingRow } from './rows.js';
import { followOf, moved } from './skin.js';
import { form } from './relief.js';
import { mark } from './marks.js';
import { clean, drawer, dress, FOOT, openJaw, paintNet, SWELLS, tellSwells, textureOf } from './tool.js';

const FAR = [0.76, 0.79, 0.87], LIT = [1, 1, 1]; // wing and arm on the far side lie in cool shade: darker, and their colours stronger
const BELLY_REACH = 215; // px of the painting
const ON_HEAD = new Set(['horn', 'eye', 'snout', 'chin']);
const NO_FACE = [0, 0, 0, 0];
const EYES = new Set(['ball', 'iris']); // they keep the colours they were painted in
const FORMED = new Set(['body', 'wing', 'arm', 'lid', 'farLid']);
const CHEST = { at: [112, 185], reach: 95, out: 17 }; // below that head its chest is round: px of the painting from the top joint of the neck, how far round it and how far out
const NEARER = { head: [11, 190], tail: [7, 210], wing: 8 }; // px of the painting the head goes against the way of the eye, and the tail and the far wing with it; how far round them
const NECK = { under: 14, slope: 0.32, behind: 265 }; // where the head is taken off for one that looks at the child: px of the painting below the top joint of the neck, rising to the nape, and how far behind it
const EYE = { x: 0.42, y: 0.26 }; // how far the iris travels (shares of its half size)

// A part that has no net of its own (eyeball, iris, lid) gets a small one.
function gridOf({ at: [left, top], size: [wide, tall] }, cells) {
    const points = [], triangles = [];
    for (let r = 0; r <= cells; r++) for (let c = 0; c <= cells; c++) {
        points.push([left + (wide * c) / cells, top + (tall * r) / cells]);
        if (r < cells && c < cells) { const i = r * (cells + 1) + c, below = i + cells + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, triangles };
}

// Puts the sheet and the nets of a species on the graphics card; tool.nets keeps them there for a while.
function loadNets(tool, sheet) {
    const { gl } = tool, { image, rig } = sheet, [sheetWide, sheetTall] = rig.size;
    const texture = textureOf(gl, image);
    const parts = {}, headBone = 1 + rig.legs + rig.joints.neck.length - 1;
    const load = (name, part, { points, triangles }) => {
        const { near, arm } = rig.joints, aside = name === 'arm' ? [near[0] - arm[0][0], near[1] - arm[0][1]] : [0, 0]; // it is painted elsewhere than it sits
        const [u, v, wide, tall] = part.from, uvs = new Float32Array(points.length * 2);
        points.forEach(([x, y], i) => {
            uvs[i * 2] = (u + ((x - part.at[0]) / part.size[0]) * wide) / sheetWide;
            uvs[i * 2 + 1] = (v + ((y - part.at[1]) / part.size[1]) * tall) / sheetTall;
        });
        const depth = name === 'arm' || name === 'wing' ? null : points.map((point) => depthAt(point, rig.face)); // of the body only as much as follows its head
        const deep = name === 'body' ? depth.map((much, i) => much * (part.follow[i].find((_, at, all) => at % 2 && all[at - 1] === headBone) ?? 0)) : depth;
        const made = { points, count: triangles.length, lay: layOf(points, { deep, follow: part.follow }), at: gl.createBuffer(), uv: gl.createBuffer(), order: gl.createBuffer(),
            lid: [u / sheetWide, v / sheetTall, wide / sheetWide, tall / sheetTall],
            feet: [(u + (((rig.box[0] + rig.box[2]) / 2 - aside[0] - part.at[0]) / part.size[0]) * wide) / sheetWide, (v + ((rig.box[3] - aside[1] - part.at[1]) / part.size[1]) * tall) / sheetTall],
            eye: [(u + ((rig.eye.at[0] - part.at[0]) / part.size[0]) * wide) / sheetWide, (v + ((rig.eye.at[1] - part.at[1]) / part.size[1]) * tall) / sheetTall, (sheetWide * part.size[0]) / wide, (sheetTall * part.size[1]) / tall] };
        gl.bindBuffer(gl.ARRAY_BUFFER, made.uv);
        gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, made.order);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
        return made;
    };
    for (const [name, part] of Object.entries(rig.parts)) parts[name] = load(name, part, part.points ? part : gridOf(part, name === 'lid' || name === 'farLid' ? 4 : 1));
    const { body } = rig.parts;
    // parts.jaw: the body with room for its jaw, made when it first opens its mouth
    return { texture, parts, speaks: (line) => parts.jaw ??= load('body', body, { points: roomForJaw(body.points, body.triangles, rig.eye.at, line), triangles: body.triangles }) };
}

const PAINTED = {}; // the wing as it was painted
/** A wing of this shape, ready for wingRow; each shape once. */
function wingLay(part, root, shape) {
    const lays = part.lays ??= new Map(), key = shape ?? PAINTED;
    if (!lays.has(key)) {
        const reach = Math.max(...part.points.map(([x, y]) => Math.hypot(x - root[0], y - root[1]))), points = shape ? part.points.map((point) => shaped(point, root, axisOf(part.points, root), shape)) : part.points;
        lays.set(key, layOf(points, { deep: points.map((point) => bendOf(point, root, reach)) }));
    }
    return lays.get(key);
}

const irises = new WeakMap(); // where an iris lies -> its net
function irisLay(at, face) {
    if (!irises.has(at)) {
        const { shares, triangles } = netOnIris(at);
        irises.set(at, { lay: layOf(shares, { deep: shares.map((point) => depthAt(point, face)) }), uv: inIris(shares, at), triangles });
    }
    return irises.get(at);
}

const netsOf = (tool, sheet) => tool.nets.get(sheet.species, () => loadNets(tool, sheet));
/** Puts them there ahead of the first picture. */
export function rigReady(sheet) {
    const tool = drawer();
    if (tool) netsOf(tool, sheet);
}

/**
 * sheet: { species, image, rig }. frame: of motion.js. scale: px on the target per px of the painting.
 * warp: bends every point once more. show: how solid. over: the side of the square that is in work already (else a new one).
 * body: of body.js. mouth: where its corner lies (src/data/dragonFaces.js), for the looks of the mood; line: along which it opens (src/data/dragonMouths.js).
 * spots: of shape.js, snout: those of another muzzle (snout.js), spotAt: (name) -> where that spot is in the painting, cell: px of the painting per cell of the sheet.
 * ahead: of createHeadAhead (ahead.js), the head it shows while frame.ahead.
 * lids: of lidsOf (eyes.js), the shape of its eyes. iris: of irisOf (irises/), far: where the iris of its far eye lies, px of the painting; null: as painted.
 * worn: [{ image, grows, tail, behind, points, uv, triangles }], what grows and lies on its head or at its tail (worn.js), points: px of the painting.
 * -> { canvas, side, floor, high } the picture (its upper left square of that side), how far down in it the feet stand, in the middle, and, if measured, how far up from there it reaches; null without WebGL
 */
export function drawRig(sheet, frame, scale, tint, { warp = null, measured = false, show = 1, over, body = { belly: 0, head: 0, short: 0, wings: 1 }, mouth = null, line = null, spots = [], snout = [], spotAt, cell, worn = [], lids = lidsOf(null), iris = null, ahead = null } = {}) {
    const tool = drawer();
    if (!tool) return null;
    const { gl, canvas, uniform } = tool, { rig } = sheet, { texture, parts, speaks } = netsOf(tool, sheet), [left, top, right, bottom] = rig.box;
    const room = Math.max(right - left, bottom - top) * scale, side = over ?? clean(tool, room), pose = poseOf(rig, { ...frame, short: body.short, neck: body.neck, wings: body.wings }), { mood } = frame;
    const { neck, tail } = rig.joints, middle = moved(pose.body[0], [(tail[0][0] + 3 * neck[0][0]) / 4, (tail[0][1] + neck[0][1]) / 2]);
    const places = [[...middle, BELLY_REACH, body.belly], [...moved(pose.head, rig.face.at), 1.5 * rig.face.size[0], body.head],
        ...placesOf(frame.ahead && ahead ? spots : [...spots, ...snout], (name) => { const at = spotAt(name); return at && moved(ON_HEAD.has(name) ? pose.head : pose.body[0], at); }, cell)].filter(([, , , share, right, down]) => share || right || down);
    if (frame.ahead && ahead) places.push([...moved(pose.body[0], [neck.at(-1)[0] + CHEST.at[0], neck.at(-1)[1] + CHEST.at[1]]), CHEST.reach, 0, CHEST.out]);
    const eyeway = frame.aside ?? 0;
    if (eyeway) places.push([...moved(pose.head, rig.face.at), NEARER.head[1], 0, -NEARER.head[0] * eyeway], [...moved(pose.body.at(-1), tail.at(-1)), NEARER.tail[1], 0, NEARER.tail[0] * eyeway]);
    const zoom = (2 * scale) / side, middleX = (left + right) / 2;
    // the body swells on the graphics card, unless the points are wanted here
    const swells = warp || measured || places.length > SWELLS ? 0 : places.length, whole = { zoom, tint, show, from: [middleX, bottom], swells };
    let steep = 0, highest = bottom; // the uppermost point of all that is painted
    const begin = () => {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform4f(uniform.u_view, zoom, -zoom, -middleX * zoom, -1 + 2 * FOOT + bottom * zoom);
        dress(tool, tint);
        steep = form(tool, sheet.image, tint.element);
        gl.uniform1f(uniform.u_show, show);
        gl.uniform1i(uniform.u_swells, swells);
    };
    if (swells) tellSwells(tool, places);
    begin();
    if (!warp) { // on its way into another pose its head is where the two pictures meet (figure.js)
        const [hx, hy] = swell(moved(pose.head, frame.ahead && ahead ? ahead.middle : rig.face.at), places);
        tool.headSeen = [(hx - middleX) * scale, (bottom - hy) * scale];
        headAt(tool, side, FOOT, ...tool.headSeen);
    }
    openJaw(tool, null);
    if (mouth) { gl.uniform2fv(uniform.u_mouth, mouth); gl.uniform4f(uniform.u_look, mood.brow + lids.brow, mood.frown + lids.slant, mood.smile, mood.blush); }

    // the markings hang on the thigh; part.eye knows how the painting lies in the sheet
    const markAt = ({ eye: [u, v, wide, tall] }) => { const [x, y] = spotAt('haunch'), unit = Math.hypot(...spotAt('nape').map((at, k) => at - spotAt('haunch')[k])); return { u: u + (x - rig.eye.at[0]) / wide, v: v + (y - rig.eye.at[1]) / tall, wide: wide / unit, tall: tall / unit, turn: 0 }; };
    // The points of a row, moved by the bones, get what the body and another pose do to them.
    const settle = (row) => {
        if (swells) return row;
        swellRow(row, places);
        for (let i = 0; i < row.length; i += 2) {
            if (warp) [row[i], row[i + 1]] = warp([row[i], row[i + 1]]);
            if (row[i + 1] < highest) highest = row[i + 1];
        }
        return row;
    };
    // row: where the bones have moved its points to
    const paint = (name, row, { light = LIT, shut = 2, part = parts[name] } = {}) => {
        settle(row);
        if (measured) return;
        gl.uniform3fv(uniform.u_light, light);
        gl.uniform1f(uniform.u_worn, tint.colours && !EYES.has(name) ? 1 : 0);
        gl.uniform1f(uniform.u_steep, FORMED.has(name) ? steep : 0);
        gl.uniform2fv(uniform.u_feet, part.feet);
        mark(tool, tint.marks, name === 'body' && tint.marks && markAt(part));
        gl.uniform1f(uniform.u_shut, shut);
        gl.uniform4fv(uniform.u_lid, part.lid);
        gl.uniform4fv(uniform.u_eye, mouth && name === 'body' ? part.eye : NO_FACE);
        gl.bindBuffer(gl.ARRAY_BUFFER, part.uv);
        gl.vertexAttribPointer(tool.uv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, part.at);
        gl.bufferData(gl.ARRAY_BUFFER, row, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(tool.at, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.order);
        gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0);
    };
    const paintOnHead = (name, more, dx = 0, dy = 0) => paint(name, moveRow(parts[name].lay, pose.head, pose.face, dx, dy), more);
    const [ex, ey] = frame.gaze.eye, [rx, ry] = rig.eye.size, dx = ex * EYE.x * rx, dy = ey * EYE.y * ry;

    const root = rig.joints.wing, wing = wingLay(parts.wing, root, body.wingShape);
    paint('wing', wingRow(wing, root, pose.farWing, pose.farFlex, NEARER.wing * eyeway), { light: FAR });
    if (pose.farArm) paint('arm', followRow(parts.arm.lay, pose.farArm), { light: FAR });
    const dressed = (behind, atTail = false) => {
        const all = worn.filter((one) => one.tail === atTail && one.behind === behind);
        for (const one of all) {
            // it grows along the back and bends with it, or sits on the head or at the tail
            one.lay ??= layOf(one.points, one.roots ? { follow: followOf(one.roots, rig.parts.body) } : atTail ? {} : { deep: one.points.map((point) => depthAt(point, rig.face)) });
            const row = one.roots ? followRow(one.lay, pose.body) : moveRow(one.lay, atTail ? pose.body.at(-1) : pose.head, pose.face);
            settle(row);
            if (!measured) paintNet(tool, one.image, { ...whole, at: row, uv: one.uv, stays: true, triangles: one.triangles, tint: tintOn(one, tint) });
        }
        if (all.length && !measured) begin();
    };
    dressed(true, true);
    // the light iris at one place of the painting; right, down: how far the eye has moved
    const light = (at, right, down) => {
        if (measured) return; // it lies within the head
        const { lay, uv, triangles } = irisLay(at, rig.face);
        paintIris(tool, iris, at, mood, { ...whole, at: settle(moveRow(lay, pose.head, pose.face, right, down)), uv, stays: true, triangles });
        begin();
    };
    const other = frame.ahead ? ahead : null; // another head than the painted one
    if (!other) {
        dressed(true);
        paintOnHead('ball');
        paintOnHead('iris', {}, dx, dy);
        if (iris) light(rig.eye.lies ??= [...rig.eye.at, ...rig.eye.size], dx, dy); // over it, behind the lids as well
    }
    const open = !other && line && frame.mouth > 0.01, torso = open ? speaks(line) : parts.body;
    if (open) openJaw(tool, { eye: torso.eye, gape: gapeOf(line, frame.mouth), line: line.slice(2) });
    if (other) { const joint = neck.at(-1), [ex0, ey0] = rig.eye.at; gl.uniform4f(uniform.u_off, joint[1] + NECK.under - ey0 + NECK.slope * (ex0 - joint[0]), NECK.slope, joint[0] - NECK.behind - ex0, 1); }
    paint('body', followRow(torso.lay, pose.body, pose.face), { part: torso });
    gl.uniform4f(uniform.u_off, 0, 0, 0, 0);
    openJaw(tool, null);
    dressed(false, true);
    const nearWing = () => paint('wing', wingRow(wing, root, pose.wing, pose.flex));
    if (other) { // it leans out towards the child, before the wing
        nearWing();
        const place = (lay, way) => settle(moveRow(lay, pose.head, way));
        if (measured) other.measure(place, frame);
        else { other(tool, place, frame, whole); begin(); }
    } else {
        for (const at of iris?.far ?? []) light(at, 0, 0);
        const shut = Math.max(frame.lid, lids.lid);
        if (shut > 0.02) paintOnHead('lid', { shut });
        if (frame.lid > 0.5 && parts.farLid) paintOnHead('farLid');
        dressed(false);
        nearWing();
    }
    paint('arm', followRow(parts.arm.lay, pose.arm));
    return { canvas, side, floor: side * (1 - FOOT), high: (bottom - highest) * scale };
}
