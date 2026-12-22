// Reads which way the phone points, where it can tell (Android: a magnetic sensor, no question asked). The numbers go to the
// view and nowhere else.
import { phoneLook } from './look.js';

/** At most so many a second are passed on. */
const EVERY_MS = 50;

/** onLook({ bearing, pitch }) whenever the phone was moved. Only directions of the compass count: the other event starts anywhere. */
export function watchCompass(onLook) {
    let last = 0;
    window.addEventListener('deviceorientationabsolute', (event) => {
        const now = performance.now();
        if (event.alpha === null || event.beta === null || document.hidden || now - last < EVERY_MS) return;
        last = now;
        onLook(phoneLook(event, screen.orientation?.angle ?? 0));
    });
}
