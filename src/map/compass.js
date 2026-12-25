// Reads which way the phone points, where it can tell (Android: a magnetic sensor, no question asked). The numbers go to the
// view and nowhere else.
import { between, phoneLook } from './look.js';
import { createCalm } from './steady.js';

/** At most so many a second are passed on. */
const EVERY_MS = 50;
/** A hand trembles, and a compass more: slowly turned it follows softly, quickly turned at once (steady.js). */
const BEARING = { calm: 0.25, quick: 0.015, apart: between }, PITCH = { calm: 0.5, quick: 0.03 };

/** onLook({ bearing, pitch }) whenever the phone was moved. Only directions of the compass count: the other event starts anywhere. */
export function watchCompass(onLook) {
    const bearing = createCalm(BEARING), pitch = createCalm(PITCH);
    let last = 0;
    window.addEventListener('deviceorientationabsolute', (event) => {
        const now = performance.now();
        if (event.alpha === null || event.beta === null || document.hidden || now - last < EVERY_MS) return;
        last = now;
        const look = phoneLook(event, screen.orientation?.angle ?? 0);
        onLook({ bearing: (bearing(look.bearing, now) + 360) % 360, pitch: pitch(look.pitch, now) });
    });
}
