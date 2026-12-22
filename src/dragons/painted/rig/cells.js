// Draws a dragon between two painted poses: both pictures bend towards each other, the second fades in over the first.
// The standing dragon stays on its bones meanwhile, so it neither stops nor jumps.
import { SHEET } from '../../../data/dragonArt.js';
import { swell } from '../body.js';
import { blendOf, fieldsBetween, netOver } from '../morph.js';
import { drawRig } from './draw.js';
import { clean, drawer, FOOT, textureOf } from './tool.js';

const HERE = [0, 0];
const MOST = 4; // so many sheets stay on the graphics card
let context = null, textures = new Map(); // of this context: the sheet's image -> its texture, the one used last at the end

function sheetTexture(gl, image) {
    if (context !== gl) { context = gl; textures = new Map(); }
    const texture = textures.get(image) ?? textureOf(gl, image);
    textures.delete(image);
    textures.set(image, texture);
    if (textures.size > MOST) { const [oldest] = textures.keys(); gl.deleteTexture(textures.get(oldest)); textures.delete(oldest); }
    return texture;
}

/**
 * parts: { image, rig }, image: the sheet, boxes and points: of the species, bend: (share of width, share of height, frame, cell) -> [dx, dy] as shares of the figure.
 * own: { body, mouth } as for drawRig.
 * -> draw(frame, size, tint) with size: px per cell, for a pose or the way between two; it gives the same as drawRig, null without WebGL
 */
export function createMorph(parts, image, boxes, points, bend, own) {
    const fields = new Map(), nets = new Map(), [left, top, right, bottom] = parts.rig.box, stands = boxes.stand[3] - boxes.stand[1];
    const share = stands / (bottom - top); // of a cell, per px of the parts' painting
    const room = Math.max((right - left) * share, stands);

    // Where this dragon is rounder or slimmer and its head larger or smaller than painted, per pose.
    const places = Object.fromEntries(Object.entries(points).map(([cell, { eye, nape, haunch, chest = haunch }]) => {
        const [l, , r, b] = boxes[cell], at = ([x, y], [u, v]) => [(x + u - l - r) / 2, (y + v) / 2 - b];
        return [cell, [[...at(haunch, chest), 0.21, own.body.belly], [...at(eye, eye), 0.27, own.body.head]]];
    }));

    function fieldsOf(morph) {
        const key = `${morph.from} ${morph.to}`;
        if (!fields.has(key)) fields.set(key, fieldsBetween(boxes, points, morph));
        return fields.get(key);
    }

    // The net of a picture with the way each of its points goes, worked out once.
    function netOf(cell, morph, field) {
        const key = morph ? `${cell} ${morph.from} ${morph.to}` : cell;
        if (!nets.has(key)) {
            const net = netOver(boxes[cell]), at = net.points.map((point) => swell(point, places[cell]));
            nets.set(key, { ...net, points: at, ways: field ? at.map(field) : null });
        }
        return nets.get(key);
    }

    function paintCell(tool, cell, frame, { size, side, tint, net, way, show }) {
        const { gl, uniform } = tool, [l, t, r, b] = boxes[cell], index = SHEET.cells.indexOf(cell);
        const at = new Float32Array(net.points.length * 2), uv = new Float32Array(net.points.length * 2);
        net.points.forEach(([x, y], i) => {
            const [u, v] = net.shares[i], [dx, dy] = bend(u, v, frame, cell);
            const [wx, wy] = net.ways?.[i] ?? HERE;
            at[i * 2] = x + dx * (b - t) + way * wx;
            at[i * 2 + 1] = y + dy * (b - t) + way * wy;
            uv[i * 2] = ((index % SHEET.columns) + l + u * (r - l)) / SHEET.columns;
            uv[i * 2 + 1] = (Math.floor(index / SHEET.columns) + t + v * (b - t)) / SHEET.rows;
        });
        tool.scratch ??= [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
        gl.bindTexture(gl.TEXTURE_2D, sheetTexture(gl, image));
        const zoom = (2 * size) / side;
        gl.uniform4f(uniform.u_view, zoom, -zoom, 0, -1 + 2 * FOOT);
        gl.uniformMatrix3fv(uniform.u_tint, false, tint);
        gl.uniform3f(uniform.u_light, 1, 1, 1);
        gl.uniform1f(uniform.u_shut, 2);
        gl.uniform4f(uniform.u_lid, 0, 0, 1, 1);
        gl.uniform1f(uniform.u_show, show);
        gl.uniform4f(uniform.u_eye, 0, 0, 0, 0);
        for (const [buffer, place, values] of [[tool.scratch[0], tool.at, at], [tool.scratch[1], tool.uv, uv]]) {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, values, gl.DYNAMIC_DRAW);
            gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tool.scratch[2]);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(net.triangles), gl.DYNAMIC_DRAW);
        gl.drawElements(gl.TRIANGLES, net.triangles.length, gl.UNSIGNED_SHORT, 0);
    }

    return function draw(frame, size, tint) {
        const tool = drawer();
        if (!tool) return null;
        const { morph } = frame;
        if (!morph) {
            const side = clean(tool, room * size);
            paintCell(tool, frame.cell, frame, { size, side, tint, net: netOf(frame.cell), way: 0, show: 1 });
            return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
        }
        const { first, second } = fieldsOf(morph), { gone, ...show } = blendOf(morph), side = clean(tool, room * size);
        if (show.first > 0) {
            if (morph.from === 'stand') {
                const warp = ([px, py]) => {
                    const x = (px - (left + right) / 2) * share, y = (py - bottom) * share, [dx, dy] = first([x, y]);
                    return [px + (gone * dx) / share, py + (gone * dy) / share];
                };
                drawRig(parts, frame, size * share, tint, { ...own, warp, show: show.first, over: side });
            } else paintCell(tool, morph.from, frame, { size, side, tint, net: netOf(morph.from, morph, first), way: gone, show: show.first });
        }
        if (show.second > 0) paintCell(tool, morph.to, frame, { size, side, tint, net: netOf(morph.to, morph, second), way: 1 - gone, show: show.second });
        return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
    };
}
