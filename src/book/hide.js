// What a dragon not met yet hides behind in a land of the book: it grows out of the painted ground and takes on its colour (foot.js).
import { artPath } from '../art.js';
import { pointsOf, sizeOf, unpacked } from '../unpacked.js';
import { element } from './element.js';
import { footOf, toneOf } from './foot.js';

const SMALL = [24, 42], OWN = [12, 12]; // points of the small copies that are asked for their colour

/** A small copy of a painting, to ask for the colour of its ground. -> a promise; null without the picture */
export const groundOf = (art) => unpacked(artPath(art), 96).then((picture) => ({ points: pointsOf([picture], ...SMALL), wide: SMALL[0], high: SMALL[1] }), () => null);

/**
 * art: its picture; turned: seen in the mirror.
 * -> { nodes, stand(at, ground) } at: where in the painting its foot is, [across, down] as shares; ground: from groundOf
 */
export function createHide({ art, turned }) {
    const node = element('canvas', 'book-hide'), shadow = element('span', 'book-hide-shadow'), loaded = unpacked(artPath(art)).catch(() => null);
    loaded.then((picture) => {
        if (!picture) return;
        [node.width, node.height] = sizeOf(picture);
        const ctx = node.getContext('2d');
        if (turned) ctx.setTransform(-1, 0, 0, 1, node.width, 0); // from now on
        ctx.drawImage(picture, 0, 0);
        const { cut, full, sinks, wide, shade } = footOf(art, node.width, node.height);
        for (const [name, share] of Object.entries({ cut, full, sinks, wide })) for (const one of [node, shadow]) one.style.setProperty(`--${name}`, `${(share * 100).toFixed(1)}%`);
        shadow.style.opacity = shade;
    });
    async function stand(at, ground) {
        const [picture, painted] = await Promise.all([loaded, ground]);
        if (!picture || !painted) return;
        const tone = toneOf(art, painted, pointsOf([picture], ...OWN), at), ctx = node.getContext('2d');
        ctx.globalCompositeOperation = 'copy';
        ctx.drawImage(picture, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        for (let n = 0; n < 4; n++) ctx.drawImage(picture, 0, 0); // its edge is made solid first: a tone laid over half clear points leaves a light rim
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgb(${tone.map((one) => Math.round(one * 255))})`;
        ctx.fillRect(0, 0, node.width, node.height);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(picture, 0, 0);
    }
    return { nodes: [shadow, node], stand };
}
