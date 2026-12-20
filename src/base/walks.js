// Lets the dragons in the home take their walks: the moving part. Who walks where is decided in wander.js.
import { walkSeconds } from './wander.js';

const STROLL_EVERY = 5000; // ms between two dragons setting off on a walk

/** Ends a walk where it is: the dragon obeys its place again at once. */
export function stopWalk(entry) {
    clearTimeout(entry.arrives);
    entry.button.style.transition = '';
    entry.button.classList.remove('base-walking', 'base-turned');
}

export const isWalking = (entry) => entry.button.classList.contains('base-walking');

/**
 * pick() -> the next walk (see nextWalk) or null when nobody should set off now. entryOf(id) -> the dragon's
 * entry ({ button, x: where it stands, in scene units }). unitOf() -> px per scene unit. went(walk): the walk began.
 * Nothing sets off while the page is hidden or with "reduce motion". -> stop()
 */
export function startWalks({ pick, entryOf, unitOf, went }) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const timer = setInterval(() => {
        if (document.hidden || calm.matches) return;
        const walk = pick();
        const entry = walk && entryOf(walk.id);
        if (!entry) return;
        const from = entry.x;
        const seconds = walkSeconds(from, walk.x);
        went(walk);
        entry.x = walk.x;
        entry.button.style.transition = `left ${seconds}s linear`;
        entry.button.style.left = `${walk.x * unitOf()}px`;
        entry.button.classList.add('base-walking');
        entry.button.classList.toggle('base-turned', walk.x < from);
        clearTimeout(entry.arrives);
        entry.arrives = setTimeout(() => {
            entry.button.style.transition = '';
            entry.button.classList.remove('base-walking');
        }, seconds * 1000);
    }, STROLL_EVERY);
    return () => clearInterval(timer);
}
