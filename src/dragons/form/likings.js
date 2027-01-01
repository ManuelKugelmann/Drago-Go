// What a dragon likes to do while nothing is asked of it: by its kind, its mood, and one thing more that is only its own. Pure.
import { IDLE_ALIKE, IDLE_KINDS, IDLE_MOODS, IDLE_ONLY, IDLES, LIKED } from '../../data/dragonIdles.js';

/** chance: () => 0..1 -> the names of what this one likes, the same for good */
export function likingsOf(species, chance) {
    const all = Object.keys(IDLES);
    return [...(IDLE_KINDS[species] ?? []), all[Math.floor(chance() * all.length) % all.length]];
}

/** What it may do now, each as often as it likes it. likes: of likingsOf(), mood: its name, lively: it has room and nobody waits for it, posed: it is in a posture (postured.js), sits, fours: it goes on four legs, last: what it did before, taken: what others beside it are at */
export function choicesFor(likes, { mood, lively, posed, sits, fours, last, taken = [] }) {
    const legs = fours && !sits ? 'four' : 'two', only = IDLE_ONLY[mood], liked = (name) => [...likes, ...(IDLE_MOODS[mood] ?? [])].some((one) => one === name || one === IDLE_ALIKE[name]);
    return Object.entries(IDLES).filter(([name, { far, bored, sits: also, on = legs }]) => name !== last && !taken.includes(name) && on === legs && (lively || !(far || bored)) && !(far && posed) && (!sits || also) && (!only || only.includes(name)))
        .flatMap(([name]) => Array(liked(name) ? LIKED : 1).fill(name));
}
