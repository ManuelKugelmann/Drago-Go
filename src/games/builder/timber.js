// Draws what a bridge is made of: planks, struts that turn from wood to red under load, and the joints. In CSS px.
import { lineTone } from '../line-tone.js';
import { boardOver, picture } from './art.js';
import { GOLD, INK, STRAIN, TIMBER } from './themes.js';

const TAU = Math.PI * 2;
export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// Colours for a load of 0, 1/20 … 1, so none is made while drawing.
const mix = (a, b, t) => a.map((value, index) => Math.round(value + (b[index] - value) * t));
const colourAt = (load) => (load < 0.5 ? mix(STRAIN[0], STRAIN[1], load * 2) : mix(STRAIN[1], STRAIN[2], load * 2 - 1));
const css = (colour) => `rgb(${colour.join(' ')})`;
const STEPS = Array.from({ length: 21 }, (_, index) => { const colour = colourAt(index / 20); return { main: css(colour), light: css(mix(colour, [255, 244, 214], 0.45)), dark: css(mix(colour, [80, 44, 22], 0.45)) }; });
const strain = (load) => STEPS[Math.round(Math.max(0, Math.min(1, load)) * 20)];

function curve(ctx, ax, ay, bx, by, bow, shift = 0) {
    const long = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / long, ny = (bx - ax) / long;
    ctx.beginPath();
    ctx.moveTo(ax + nx * shift, ay + ny * shift);
    ctx.quadraticCurveTo((ax + bx) / 2 + nx * (shift + bow * 2), (ay + by) / 2 + ny * (shift + bow * 2), bx + nx * shift, by + ny * shift);
}

/** A strut from a to b. bow: how far its middle bends out. load: 0..1. */
export function drawStrut(ctx, ax, ay, bx, by, thick, bow, load) {
    const colours = strain(load);
    ctx.lineCap = 'round';
    curve(ctx, ax, ay, bx, by, bow);
    if (load > 0.72) { ctx.strokeStyle = `rgb(255 120 70 / ${(load - 0.72) * 1.6})`; ctx.lineWidth = thick + 13; ctx.stroke(); }
    ctx.strokeStyle = TIMBER.line;
    ctx.lineWidth = thick + 2.8;
    ctx.stroke();
    ctx.strokeStyle = colours.main;
    ctx.lineWidth = thick;
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.lineWidth = thick * 0.26;
    ctx.strokeStyle = colours.light;
    curve(ctx, ax, ay, bx, by, bow, -thick * 0.24);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = colours.dark;
    curve(ctx, ax, ay, bx, by, bow, thick * 0.22);
    ctx.stroke();
}

const HEMP = { main: '#d8c08c', dark: '#9c7f4c' };

/** A rope from a to b. sag: px its middle hangs down, where nothing pulls at it. load: 0..1. */
export function drawRope(ctx, ax, ay, bx, by, thick, sag, load) {
    const path = () => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag * 2, bx, by); };
    ctx.lineCap = 'round';
    path();
    if (load > 0.72) { ctx.strokeStyle = `rgb(255 120 70 / ${(load - 0.72) * 1.6})`; ctx.lineWidth = thick + 11; ctx.stroke(); }
    ctx.strokeStyle = TIMBER.line;
    ctx.lineWidth = thick + 2.4;
    ctx.stroke();
    ctx.strokeStyle = load > 0.5 ? strain(load).main : HEMP.main;
    ctx.lineWidth = thick;
    ctx.stroke();
    ctx.lineCap = 'butt'; // its twist: short darker turns along it
    ctx.setLineDash([thick * 0.45, thick * 1.05]);
    ctx.strokeStyle = HEMP.dark;
    ctx.lineWidth = thick * 0.8;
    ctx.stroke();
    ctx.setLineDash([]);
}

const STEEL = { main: '#7b8d9c', light: '#c6d3dc', dark: '#4c5b68', line: lineTone('#3c4752', 0.25) };

/** A girder of steel from a to b: grey with two flanges and a row of rivets; it turns red under load as wood does. bow, load: as drawStrut. */
export function drawGirder(ctx, ax, ay, bx, by, thick, bow, load) {
    ctx.lineCap = 'round';
    curve(ctx, ax, ay, bx, by, bow);
    if (load > 0.72) { ctx.strokeStyle = `rgb(255 120 70 / ${(load - 0.72) * 1.6})`; ctx.lineWidth = thick + 13; ctx.stroke(); }
    ctx.strokeStyle = STEEL.line;
    ctx.lineWidth = thick + 2.8;
    ctx.stroke();
    ctx.strokeStyle = load > 0.5 ? strain(load).main : STEEL.main;
    ctx.lineWidth = thick;
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.lineWidth = thick * 0.22;
    for (const [colour, shift] of [[STEEL.light, -thick * 0.36], [STEEL.dark, thick * 0.36]]) {
        ctx.strokeStyle = colour;
        curve(ctx, ax, ay, bx, by, bow, shift);
        ctx.stroke();
    }
    ctx.lineCap = 'round'; // rivets: dots along its middle
    ctx.setLineDash([0.01, thick * 1.5]);
    ctx.lineWidth = thick * 0.2;
    ctx.strokeStyle = STEEL.dark;
    curve(ctx, ax, ay, bx, by, bow);
    ctx.stroke();
    ctx.setLineDash([]);
}

/** The far side of the bridge: the same beam in the shade, without an outline. */
export function drawShade(ctx, ax, ay, bx, by, thick, bow) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#7a5236';
    ctx.lineWidth = thick * 0.8;
    curve(ctx, ax, ay, bx, by, bow);
    ctx.stroke();
}

/** The top of a plank as the eye sees it: a narrow band from its near edge (a to b, with its sag) to its far one, the boards' ends running across. far(x, y) -> [x, y] of the far edge. */
export function drawDeck(ctx, ax, ay, bx, by, sag, boards, far) {
    const long = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / long, ny = (bx - ax) / long, steps = boards * 2;
    const near = Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, hang = sag * 4 * t * (1 - t); return [ax + (bx - ax) * t + nx * hang, ay + (by - ay) * t + ny * hang]; });
    const back = near.map(([x, y]) => far(x, y));
    ctx.beginPath();
    near.forEach(([x, y]) => ctx.lineTo(x, y));
    [...back].reverse().forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = TIMBER.light;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = TIMBER.line;
    ctx.stroke();
    ctx.strokeStyle = TIMBER.dark;
    ctx.beginPath();
    for (let i = 2; i < steps; i += 2) { ctx.moveTo(...near[i]); ctx.lineTo(...back[i]); }
    ctx.stroke();
}

/** A plank of the deck from a to b (its walking side). sag: how far its middle hangs. boards: one for each unit of its length, a child may count them. */
export function drawPlank(ctx, ax, ay, bx, by, thick, sag, load, boards) {
    const colours = strain(load), long = Math.hypot(bx - ax, by - ay) || 1;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    curve(ctx, ax, ay, bx, by, sag, thick / 2);
    ctx.strokeStyle = TIMBER.line;
    ctx.lineWidth = thick + 2.8;
    ctx.stroke();
    ctx.strokeStyle = colours.main;
    ctx.lineWidth = thick;
    ctx.stroke();
    curve(ctx, ax, ay, bx, by, sag, thick * 0.2);
    ctx.strokeStyle = colours.light;
    ctx.lineWidth = thick * 0.36;
    ctx.stroke();
    const nx = -(by - ay) / long, ny = (bx - ax) / long;
    ctx.strokeStyle = colours.dark;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 1; i < boards; i++) {
        const t = i / boards, hang = sag * 4 * t * (1 - t), x = ax + (bx - ax) * t + nx * hang, y = ay + (by - ay) * t + ny * hang;
        ctx.moveTo(x, y);
        ctx.lineTo(x + nx * thick, y + ny * thick);
    }
    ctx.stroke();
    ctx.fillStyle = colours.dark;
    ctx.beginPath();
    for (let i = 0; i < boards; i++) for (const side of [0.2, 0.8]) { // two nails in every board
        const t = (i + side) / boards, down = sag * 4 * t * (1 - t) + thick * 0.62, x = ax + (bx - ax) * t + nx * down, y = ay + (by - ay) * t + ny * down;
        ctx.moveTo(x + 1.3, y);
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    }
    ctx.fill();
}

/** Half the width of a tag with this writing, px. Leaves the tag's font set. */
export function tagHalf(ctx, text, size) {
    ctx.font = `800 ${size}px ${FONT}`;
    return ctx.measureText(text).width / 2 + 9;
}
export const tagHigh = (size) => size * 1.56;

/** A small plank with a number on it: the painted board of the kit, or plain wood without it. */
export function drawTag(ctx, text, x, y, size = 15) {
    const half = tagHalf(ctx, text, size), high = tagHigh(size), painted = picture('kit/board');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (painted) boardOver(ctx, painted, 60, Math.min(9, high / 2 - 1), [x - half, y - high / 2, half * 2, high]);
    else {
        ctx.fillStyle = TIMBER.light;
        ctx.strokeStyle = TIMBER.line;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(x - half, y - high / 2, half * 2, high, 5);
        ctx.fill();
        ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.fillText(text, x, y - 0.5);
}

function disc(ctx, x, y, radius, fill, line = 1.6) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = line;
    ctx.strokeStyle = lineTone(fill);
    ctx.stroke();
}

/** kind: 'bank' and 'firm' (iron ring in the stone), 'free' (a rope knot, in a bubble while nothing holds it), 'deck' (a brass bolt, golden while it is bare). */
export function drawJoint(ctx, kind, x, y, { bare = false, time = 0 } = {}) {
    if (kind === 'free') {
        if (bare) {
            const float = Math.sin(time * 1.7 + x) * 1.5;
            y += float;
            ctx.beginPath();
            ctx.arc(x, y, 17, 0, TAU);
            ctx.fillStyle = 'rgb(255 255 255 / 0.3)';
            ctx.fill();
            ctx.lineWidth = 1.6;
            ctx.strokeStyle = 'rgb(255 255 255 / 0.9)';
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(x - 1, y - 1, 12.5, Math.PI * 1.05, Math.PI * 1.45);
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        const knot = picture('builder/joint-loose');
        if (knot) { ctx.drawImage(knot, x - 11, y - 11, 22, 22); return; }
        disc(ctx, x, y, 8.5, '#ecd29a');
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#a9803f';
        ctx.beginPath();
        for (const lean of [-3.4, 0, 3.4]) { ctx.moveTo(x + lean - 3.5, y + 4.6); ctx.quadraticCurveTo(x + lean + 2.5, y + 0.5, x + lean + 1.5, y - 5); }
        ctx.stroke();
        return;
    }
    if (kind === 'deck') {
        if (bare) {
            ctx.beginPath();
            ctx.arc(x, y, 12.5 + 2.5 * Math.sin(time * 4), 0, TAU);
            ctx.fillStyle = 'rgb(255 214 90 / 0.45)';
            ctx.fill();
        }
        disc(ctx, x, y, 8, bare ? GOLD : '#d8a24a');
        disc(ctx, x, y, 2.6, INK, 0);
        return;
    }
    const iron = picture('builder/joint');
    if (iron) { ctx.drawImage(iron, x - 13, y - 13, 26, 26); return; }
    disc(ctx, x, y, 10, '#8d97a0');
    disc(ctx, x, y, 5.2, '#4b535c', 1.2);
    ctx.beginPath();
    ctx.arc(x, y, 7.6, Math.PI * 1.1, Math.PI * 1.6);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgb(255 255 255 / 0.75)';
    ctx.stroke();
}
