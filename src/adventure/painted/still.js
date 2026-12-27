// The stage of a painted place on a device that cannot draw it in depth: the painting lies still on a plain canvas, and what lies and stands in
// it is drawn over it, the farthest first. It answers to those calls of scene3d/stage.js that painted.js makes. What it leaves out: nothing
// moves behind near land when the eye goes aside, and no land hides who stands behind it; the places are built so low that this hardly shows.
import { letGo } from '../../unpacked.js';
import { canvasOf } from '../deep/pictures.js';
import { through } from './place.js';

const FOOT = { across: 256, down: 32 }; // points of the mask with which a thing runs out into the ground
const GREY = '#808080'; // laid over a picture as its saturation, it takes the colour out and leaves the light

/** The order in which what stands in a place is drawn: the farthest first, what is laid over everything last. sheets: [{ at: [x, y, z], over }], the eye looks along -z. */
export const farFirst = (sheets) => [...sheets].sort((a, b) => Number(Boolean(a.over)) - Number(Boolean(b.over)) || a.at[2] - b.at[2]);

/** Where an upright picture is drawn in the window, px. by: where its foot is seen, { x, y, unit } -> { left, top, wide, high, mirrored } */
export function standsAt({ width, height, below = 0 }, { x, y, unit }) {
    const wide = Math.abs(width) * unit, high = height * unit;
    return { left: x - wide / 2, top: y - (1 - below) * high, wide, high, mirrored: width < 0 };
}

/** How much of a thing is left at a point of its foot, 0..1, as on the other stage (scene3d/stage.js, u_foot). across: 0..1; up: 0 its lower edge .. 1 where the foot ends. */
export function footAt(across, up, waves, soft) {
    const at = across * waves, tuft = 0.5 + 0.3 * Math.sin(at) + 0.2 * Math.sin(at * 2.7 + 1.3), t = Math.min(1, Math.max(0, (up - tuft * (1 - soft)) / soft));
    return t * t * (3 - 2 * t);
}

// What is not there of a foot: black where the thing has already gone.
const footMask = (waves, soft) => canvasOf(FOOT.across, FOOT.down, (ctx, { width, height }) => {
    const points = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) points.data[(y * width + x) * 4 + 3] = 255 * (1 - footAt((x + 0.5) / width, 1 - (y + 0.5) / height, waves, soft));
    ctx.putImageData(points, 0, 0);
});

const sizeOf = (picture) => [picture.naturalWidth || picture.width, picture.naturalHeight || picture.height];

/** -> the stage; draw(ctx, width, height) paints into the window's own canvas. painting(picture): what lies behind everything, the size of the place. */
export function createStill(size) {
    const lying = new Map(), sheets = new Map(), worn = new WeakMap(), masks = new Map(); // worn: picture -> { key, canvas }, as it is seen in this light
    let view = null, light = [1, 1, 1, 0], ground = null;

    /** The picture with the air over it, without some of its colour, and run out into the ground at its foot. */
    function wearing(picture, { haze = [0, 0, 0, 0], fade = 0, foot = 0, waves = 0, soft = 1 }) {
        if (!haze[3] && !fade && !foot) return picture;
        const key = [...haze.map((part) => part.toFixed(2)), fade.toFixed(2), foot.toFixed(3), waves.toFixed(1), soft].join(), known = worn.get(picture);
        if (known?.key === key) return known.canvas;
        const canvas = canvasOf(...sizeOf(picture), (ctx, { width, height }) => {
            ctx.drawImage(picture, 0, 0, width, height);
            const over = (how, colour, share) => { ctx.globalCompositeOperation = how; ctx.globalAlpha = share; ctx.fillStyle = colour; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = 1; };
            if (haze[3]) over('source-atop', `rgb(${haze.slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`, haze[3]);
            if (fade) {
                over('saturation', GREY, fade);
                ctx.globalCompositeOperation = 'destination-in'; // the grey went beside the picture, too
                ctx.drawImage(picture, 0, 0, width, height);
            }
            if (!foot) return;
            const kind = `${waves.toFixed(1)} ${soft}`;
            if (!masks.has(kind)) masks.set(kind, footMask(waves, soft));
            ctx.globalCompositeOperation = 'destination-out';
            ctx.drawImage(masks.get(kind), 0, height * (1 - foot), width, height * foot);
        });
        worn.set(picture, { key, canvas });
        return canvas;
    }

    // Four corners on the ground, two triangles as netMesh makes them, seen from so far away that it is as good as a parallelogram. part: how much it reaches over the next one, px
    function layDown(ctx, sees, picture, { positions, uvs, at }, over) {
        const [wide, high] = sizeOf(picture), corner = (n) => sees([0, 1, 2].map((i) => positions[n * 3 + i] + at[i]));
        for (let n = 0; n < positions.length / 3; n += 6) {
            const [from, low, right] = [corner(n), corner(n + 1), corner(n + 2)], [u, v] = [uvs[n * 2], uvs[n * 2 + 1]], [across, down] = [uvs[(n + 2) * 2] - u, uvs[(n + 1) * 2 + 1] - v];
            ctx.save();
            ctx.transform(right.x - from.x, right.y - from.y, low.x - from.x, low.y - from.y, from.x, from.y);
            ctx.drawImage(picture, u * wide, v * high, across * wide, down * high, 0, 0, 1 + over / Math.hypot(right.x - from.x, right.y - from.y), 1 + over / Math.hypot(low.x - from.x, low.y - from.y));
            ctx.restore();
        }
    }

    function stand(ctx, sees, one) {
        const { left, top, wide, high, mirrored } = standsAt(one, sees(one.at)), waves = Math.abs(one.width) * (one.tufts ? 34 : 9);
        const picture = one.glow ? one.picture : wearing(one.picture, { haze: one.haze, fade: (one.light ?? light)[3] ?? 0, foot: one.foot / one.height, waves, soft: one.tufts ? 0.35 : 0.7 });
        ctx.save();
        if (one.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, 1 - one.haze[3]); } // it is light, and the air before it takes some
        if (mirrored) { ctx.translate(2 * left + wide, 0); ctx.scale(-1, 1); }
        ctx.drawImage(picture, left, top, wide, high);
        ctx.restore();
    }

    return {
        painting(picture) { ground = picture; },
        ready: async () => true,
        look(next) { view = next; },
        light(colour) { light = colour; },
        mesh(key, { positions, uvs }, picture) { lying.set(key, { at: [0, 0, 0], light: null, ...lying.get(key), positions, uvs, picture }); },
        move(key, at) { const one = lying.get(key); if (one) one.at = at; },
        lightOn(key, colour) { const one = lying.get(key); if (one) one.light = colour; },
        sheet(key, { haze = [0, 0, 0, 0], glow = 0, foot = 0, ...one }) { sheets.set(key, { ...one, haze, glow, foot }); },
        remove(key) { sheets.delete(key); },
        repaint(key) { const one = sheets.get(key); if (one) worn.delete(one.picture); },
        draw(ctx, width, height) {
            if (!view || !ground) return;
            const sees = (point) => through(view, width, point), first = sees([-size[0] / 2, size[1] / 2, 0]), last = sees([size[0] / 2, -size[1] / 2, 0]);
            const [wide, high] = sizeOf(ground), [across, down] = [wide / (last.x - first.x), high / (last.y - first.y)], fade = light[3] ?? 0;
            ctx.imageSmoothingQuality = 'medium';
            ctx.drawImage(ground, -first.x * across, -first.y * down, width * across, height * down, 0, 0, width, height);
            if (fade) {
                ctx.save();
                ctx.globalCompositeOperation = 'saturation';
                ctx.globalAlpha = fade;
                ctx.fillStyle = GREY;
                ctx.fillRect(0, 0, width, height);
                ctx.restore();
            }
            for (const one of lying.values()) if (one.at) layDown(ctx, sees, wearing(one.picture, { fade: (one.light ?? light)[3] ?? 0 }), one, one.positions.length > 18 ? 0.7 : 0);
            for (const one of farFirst(sheets.values())) stand(ctx, sees, one);
        },
        dispose() { letGo(ground); ground = null; },
    };
}
