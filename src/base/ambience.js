// The small life of the home: dripping water, the time of day, and rest while nobody looks.
import { daytime } from '../map/life.js';
import { element } from './dom.js';
import { dripSpots } from './scene.js';

/** 'day', 'dusk' or 'night', right now. */
export const timeOfDay = () => daytime(new Date().getHours());

/** Shows the time of day on the home: the sky darkens, the lanterns carry the light. */
export function showTime(screen, time) {
    screen.classList.toggle('base-dusk', time === 'dusk');
    screen.classList.toggle('base-night', time === 'night');
}

/** Hangs a drop of water under the ceiling of every open cavern (and takes the old ones away). */
export function placeDrips(world, layout, unit) {
    for (const old of world.querySelectorAll('.base-drip')) old.remove();
    for (const spot of dripSpots(layout)) {
        const drip = element('span', 'base-drip');
        drip.style.cssText = `left:${spot.x * unit}px;top:${spot.top * unit}px;--fall:${spot.fall * unit}px;animation-duration:${spot.seconds}s;animation-delay:${spot.wait}s`;
        world.append(drip);
    }
}

/** Nothing moves while the page is not looked at; `back` runs when it is looked at again. -> stop() */
export function restWhenHidden(screen, back) {
    const rest = () => {
        screen.classList.toggle('base-resting', document.hidden);
        if (!document.hidden) back();
    };
    document.addEventListener('visibilitychange', rest);
    return () => document.removeEventListener('visibilitychange', rest);
}
