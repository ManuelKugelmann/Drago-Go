// The sky of a painted place gets deeper towards its top while all look up at the end of the story: a veil over the open sky only, not over the peaks
// that stand in it. Where the sky is open is read off the painting's relief (place.js openSky), once.
import { knotAt } from '../../kit/net.js';
import { DEEP } from '../deep/sky.js';

const STRONG = 0.8; // how much of the night's blue lies over the sky at its very top
const BELOW = 0.04; // so much of the painting below where its sky ends the veil knows: peaks' feet

/** net: the relief; farthest: the largest of net.far; sky: place.sky. -> draw(ctx, { width, height }, corner, across, horizon, share) */
export function createDusk(net, farthest, sky) {
    const { columns, rows } = net, deep = Math.min(rows, Math.ceil((sky + BELOW) * rows)), open = document.createElement('canvas'), veil = document.createElement('canvas');
    open.width = columns + 1;
    open.height = deep + 1;
    const dots = open.getContext('2d'), mask = dots.createImageData(open.width, open.height);
    for (let row = 0; row <= deep; row++) for (let column = 0; column <= columns; column++) mask.data[(row * open.width + column) * 4 + 3] = knotAt(net, column, row) > farthest * 0.995 ? 255 : 0;
    dots.putImageData(mask, 0, 0);
    /**
     * corner: [x, y] where the painting's upper left corner is in the window, px; across: [wide, high] px the painting is there; horizon: px from the
     * window's top where the sky ends; share: 0..1, how far all have looked up. The context counts in px of the window.
     */
    return function draw(ctx, { width, height }, [left, top], [wide, high], horizon, share) {
        if (share <= 0 || horizon <= 0) return;
        if (veil.width !== Math.ceil(width) || veil.height !== Math.ceil(height)) { veil.width = Math.ceil(width); veil.height = Math.ceil(height); }
        const own = veil.getContext('2d'), blue = own.createLinearGradient(0, Math.min(0, top), 0, horizon);
        blue.addColorStop(0, DEEP);
        blue.addColorStop(1, DEEP.replace(')', ' / 0)'));
        own.globalCompositeOperation = 'source-over';
        own.clearRect(0, 0, veil.width, veil.height);
        own.fillStyle = blue;
        own.fillRect(0, 0, veil.width, horizon);
        // a knot lies in the middle of its dot
        own.globalCompositeOperation = 'destination-in';
        own.drawImage(open, left - wide / columns / 2, top - high / rows / 2, (wide * open.width) / columns, (high * open.height) / rows);
        ctx.globalAlpha = share * STRONG;
        ctx.drawImage(veil, 0, 0);
        ctx.globalAlpha = 1;
    };
}
