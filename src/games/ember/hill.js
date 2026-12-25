// Where the painted hill of "Funkenfluss" (public/art/ember/hill.webp) lies behind the game. Pure.
// The picture is laid so that its river bed passes under the sluice: the height the artist marked for it lies where the
// row of gates stands, the bed's middle in the middle of the window. It is as large as it has to be to fill the window
// from there, never stretched.
import { EMBER_HILL } from '../../data/emberHill.js';

export const BANKS = 1.2; // the sluice may be so much wider than the bed: its outer posts stand on the banks

/** share: a height of the picture (0 top .. 1 bottom). -> [middle, half width] of the bed there, as shares of the picture's width */
export function bedAt(share) {
    const { bed } = EMBER_HILL;
    if (share <= bed[0][0]) return bed[0].slice(1);
    for (let i = 1; i < bed.length; i++) {
        const [from, to] = [bed[i - 1], bed[i]];
        if (share > to[0]) continue;
        const along = (share - from[0]) / (to[0] - from[0]);
        return [from[1] + (to[1] - from[1]) * along, from[2] + (to[2] - from[2]) * along];
    }
    return bed.at(-1).slice(1);
}

/**
 * across, height: the window. rowY: px from its top where the middle of the sluice stands.
 * -> { left, top, width, height }: the picture in px of the window; bed: px the river bed is wide under the sluice
 */
export function fitHill(across, height, rowY) {
    const { wide, high, row } = EMBER_HILL, [middle, half] = bedAt(row);
    const tall = Math.max(height, rowY / row, (height - rowY) / (1 - row)); // sky over the window's top, grass under its bottom
    const broad = across / (2 * Math.min(middle, 1 - middle));
    const scale = Math.max(tall / high, broad / wide), width = wide * scale;
    return { left: across / 2 - middle * width, top: rowY - row * high * scale, width, height: high * scale, bed: 2 * half * width };
}
