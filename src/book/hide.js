// What a dragon not met yet hides behind in a land of the book: it grows out of the painted ground and takes on its colour (foot.js).
import { artPath } from '../art.js';
import { EXTENTS } from '../data/extents.js';
import { pointsOf, sizeOf, unpacked } from '../unpacked.js';
import { element } from './element.js';
import { footOf, HIDE, toneOf } from './foot.js';
import { sharp } from './press/picture.js';
import { pressReady, printOn } from './press/press.js';

const SMALL = [24, 42], OWN = [12, 12]; // points of the small copies that are asked for their colour

/** A small copy of a painting, to ask for the colour of its ground. -> a promise; null without the picture */
export const groundOf = (art) => unpacked(artPath(art), 96).then((picture) => ({ points: pointsOf([picture], ...SMALL), wide: SMALL[0], high: SMALL[1] }), () => null);

/**
 * art: its picture; turned: seen in the mirror.
 * -> { nodes, stand(at, ground, size) } at: where in the painting its foot is, [across, down] as shares; ground: from groundOf; size: of its place, px
 */
export function createHide({ art, turned }) {
    const node = element('canvas', 'book-hide'), drawn = element('canvas', ''), shadow = element('span', 'book-hide-shadow'), loaded = unpacked(artPath(art)).catch(() => null);
    loaded.then((picture) => {
        if (!picture) return;
        [drawn.width, drawn.height] = sizeOf(picture);
        if (turned) drawn.getContext('2d').setTransform(-1, 0, 0, 1, drawn.width, 0); // from now on
        const { cut, full, sinks, wide, shade } = footOf(art, drawn.width, drawn.height);
        for (const [name, share] of Object.entries({ cut, full, sinks, wide })) for (const one of [node, shadow]) one.style.setProperty(`--${name}`, `${(share * 100).toFixed(1)}%`);
        shadow.style.opacity = shade;
    });
    async function stand(at, ground, size) {
        const [picture, painted] = await Promise.all([loaded, ground, pressReady()]);
        if (!picture || !painted || !node.isConnected) return;
        const tone = toneOf(art, painted, pointsOf([picture], ...OWN), at), ctx = drawn.getContext('2d');
        ctx.globalCompositeOperation = 'copy';
        ctx.drawImage(picture, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        for (let n = 0; n < 4; n++) ctx.drawImage(picture, 0, 0); // its edge is made solid first: a tone laid over half clear points leaves a light rim
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgb(${tone.map((one) => Math.round(one * 255))})`;
        ctx.fillRect(0, 0, drawn.width, drawn.height);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(picture, 0, 0);
        const ratio = sharp(), by = Math.min(size / drawn.width, size * HIDE / drawn.height) * ratio;
        [node.width, node.height] = [drawn.width, drawn.height].map((one) => Math.max(1, Math.round(one * by)));
        const fades = EXTENTS[art]?.fades, wide = node.width / ratio; // a cloud whose sides are painted soft: the press cuts hard edges, so they run out as the washes do
        printOn(node, drawn, { px: ratio, ...(fades && { frame: [wide * fades / 2, -2 * wide, wide * (1 - fades / 2), 3 * wide], runs: wide * fades }) });
    }
    return { nodes: [shadow, node], stand };
}
