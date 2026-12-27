// The evening sky over a level, seen when the eye looks up at the end of the story.
import { ADVENTURE_LIGHTS } from '../../data/light.js';
import { speck } from '../look.js';

const NIGHT = [43, 56, 85], STARS = 70; // the sky as it is seen by night, the colour of the painted nights
// the night's dark is laid over the whole picture afterwards (light.js), over the sky too: so much brighter it is painted
const DEEP = `rgb(${NIGHT.map((part, n) => Math.round(part / ADVENTURE_LIGHTS.night.dark[n])).join(' ')})`;

/** Behind everything: from the night's blue at the top to the air of the level at the horizon, CSS px from the top. up: 0..1, how far the eye has looked up. */
export function drawSky(ctx, { width, height }, horizon, air, up) {
    ctx.fillStyle = air;
    ctx.fillRect(0, 0, width, height);
    if (!up || horizon <= 0) return;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, DEEP);
    sky.addColorStop(1, air);
    ctx.globalAlpha = up;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon);
    ctx.globalAlpha = 1;
}

/** Over the light of the evening: they shine by themselves. They come with the dark. open(x, y): is the sky open there? A star stands before no peak. */
export function drawStars(ctx, { width }, horizon, up, open = null) {
    if (horizon <= 0) return;
    for (let n = 0; n < STARS; n++) {
        const down = speck(n, 1, 3), y = down * horizon * 0.95;
        if (open && !open(speck(n, 4, 7) * width, y)) continue;
        ctx.fillStyle = `rgb(255 250 225 / ${up * up * (1 - down * 0.7) * (0.5 + 0.5 * speck(n, 2, 5))})`;
        ctx.beginPath();
        ctx.arc(speck(n, 4, 7) * width, y, 0.7 + 1.2 * speck(n, 3, 1) ** 2, 0, Math.PI * 2);
        ctx.fill();
    }
}
