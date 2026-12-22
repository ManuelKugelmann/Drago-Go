// Lets the dragons in the home take their walks: the moving part. Who walks where is decided in wander.js.
import { walkSeconds } from './wander.js';

const STROLL_EVERY = 5000; // ms between two dragons setting off on a walk

/** Ends a walk where it is: the dragon obeys its place again at once, and glides there from where it is. */
export function stopWalk(entry) {
    const { walk, button } = entry;
    if (walk) {
        const passed = walk.motion.effect.getComputedTiming().progress ?? 1;
        walk.motion.cancel();
        entry.walk = null;
        button.style.left = `${walk.to + walk.offset * (1 - passed)}px`;
        button.getBoundingClientRect(); // it is there now, before it may glide again
    }
    button.style.transition = '';
    button.classList.remove('base-walking', 'base-turned');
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
        stopWalk(entry);
        entry.x = walk.x;
        // It stands where it goes from the start and is only shown on its way: so the graphics card moves it alone.
        const to = walk.x * unitOf(), offset = from * unitOf() - to, { button } = entry;
        button.style.transition = 'none';
        button.style.left = `${to}px`;
        const motion = button.animate([{ translate: `${offset}px 0` }, { translate: '0 0' }], { duration: seconds * 1000 });
        entry.walk = { motion, to, offset };
        button.classList.add('base-walking');
        button.classList.toggle('base-turned', walk.x < from);
        motion.onfinish = () => {
            entry.walk = null;
            button.style.transition = '';
            button.classList.remove('base-walking');
        };
    }, STROLL_EVERY);
    return () => clearInterval(timer);
}
