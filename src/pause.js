// The pause between an answer and what comes next. After a miss the game shows what was right and why; the
// child gets time to read it, and a tap goes on at once for those who have.

export const READ_RIGHT = 1200; // ms to see a right answer
export const READ_MISSED = 3200; // ms to read what was right after a miss

/** ms to read a line about it, for a child that has not read for long */
export const toRead = (text) => Math.max(READ_MISSED, 1500 + 85 * text.length);

const TAP_FROM = 350; // ms before a tap counts, so the tap that gave the answer does not skip the pause

/**
 * Calls `next` after `ms`, or as soon as the child taps `root`; never once `root` has left the page.
 * The tap is taken as a whole click: on a touch screen the click lands where the finger is lifted, and a tap
 * taken at finger-down would change the board under it, so the lifted finger would answer the next task.
 */
export function pause(root, ms, next) {
    let over = false;
    const go = () => {
        if (over) return;
        over = true;
        clearTimeout(timer);
        clearTimeout(listening);
        root.removeEventListener('click', go);
        if (root.isConnected) next();
    };
    const timer = setTimeout(go, ms);
    const listening = setTimeout(() => root.addEventListener('click', go), TAP_FROM);
}
