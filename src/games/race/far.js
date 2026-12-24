// The far land behind the course as a painting: one picture a little wider than the screen. In a bend it slides aside and slowly comes back to its middle.
import { sheet } from './art.js';
import { swing } from './swing.js';

const WIDER = 1.3, WIDEST = 1.6; // so many times as wide as the screen is the piece of the painting, at least and at most
const SPARE = 40; // css px of it over the screen and under the horizon: the ground dips below the horizon
const FADES = 90, VEIL = 0.16; // css px over the horizon in which the land fades into the haze of the ground; the haze over all of it
const SLIDES = 0.32; // of a turn: it is very far away

/** image: the painting, that is `painting` (of raceLands.js). haze: the colour far things fade into. width, horizon: css px of the picture. -> what drawFar needs */
export function prepareFar(image, painting, haze, width, horizon, ratio) {
    const { horizon: line, from = 0, veil = VEIL } = painting, tall = image.naturalHeight, left = from * image.naturalWidth, wide = image.naturalWidth - left, scale = Math.max((width * WIDER) / wide, (horizon + SPARE) / (line * tall));
    const across = Math.min(wide * scale, width * WIDEST), high = horizon + 2 * SPARE;
    const canvas = sheet(across * ratio, high * ratio), ctx = canvas.getContext('2d', { alpha: false });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, left + (wide - across / scale) / 2, line * tall - (horizon + SPARE) / scale, across / scale, high / scale, 0, 0, canvas.width, canvas.height);
    const clear = (share) => haze + Math.round(share * 255).toString(16).padStart(2, '0'), foot = SPARE + horizon;
    const air = ctx.createLinearGradient(0, (foot - FADES) * ratio, 0, foot * ratio);
    air.addColorStop(0, clear(veil));
    air.addColorStop(0.6, clear(Math.max(veil, 0.4)));
    air.addColorStop(1, clear(0.92));
    ctx.fillStyle = air;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return { canvas, across, high, room: (across - width) / 2, aside: 0, turned: 0, seconds: 0 };
}

/** turned, drop, seconds: as for drawBackdrop. */
export function drawFar(ctx, far, turned, drop, seconds) {
    far.aside = swing(far.aside, (turned - far.turned) * SLIDES, Math.max(0, seconds - far.seconds), far.room);
    Object.assign(far, { turned, seconds });
    ctx.drawImage(far.canvas, -far.room - far.aside, drop - SPARE, far.across, far.high);
}
