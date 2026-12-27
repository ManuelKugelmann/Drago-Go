// Rules of an encounter, pure: how many right answers until the dragon joins, and what a wrong
// answer means. Wrong answers never take anything away.

/** Right answers needed until the dragon comes along. They are asked in one run: the next task comes by itself. */
export const NEEDED = 5;
/** After this many wrong tries the child gets a different task instead of being stuck. */
export const TRIES_PER_TASK = 2;

export function startProgress() {
    return { solved: 0, tries: 0 };
}

/**
 * Applies one answer. Returns the new progress and what happens next:
 * 'joined' (dragon comes along), 'next' (new task), 'again' (same task), 'swap' (new task after misses).
 */
export function applyAnswer(progress, correct) {
    if (correct) {
        const solved = progress.solved + 1;
        return { progress: { solved, tries: 0 }, step: solved >= NEEDED ? 'joined' : 'next' };
    }
    const tries = progress.tries + 1;
    if (tries >= TRIES_PER_TASK) return { progress: { solved: progress.solved, tries: 0 }, step: 'swap' };
    return { progress: { solved: progress.solved, tries }, step: 'again' };
}
