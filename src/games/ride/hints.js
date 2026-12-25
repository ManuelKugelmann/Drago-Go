// What a hand shows on the ride's picture instead of words: a tap, a finger that goes up into the air and stays, a swipe at a fork.
import { createHand, goOver } from '../hand.js';
import { boxOf } from '../zoom.js';

const SWIPE = { x: 0.72, from: 0.6, to: 0.36 }; // shares of the picture a swipe at a fork runs over

/** host: what the hand lies in, the thing the picture is placed in. picture: the canvas. -> { show(name | null), stop() }; names: 'tap' | 'fly' | 'fork' */
export function createHints(host, picture) {
    const hand = createHand(host);
    let upward = false, shown = null;
    const ways = {
        tap: goOver(picture, [[0.5, 0.72]], true),
        fly: goOver(picture, [[0.36, 0.66], [0.66, 0.42]]), // under the head of a wide window too
        // once up, once down: both routes are open
        fork() {
            if (!picture.isConnected) return null;
            const { left, top, width, height } = boxOf(picture), x = left + SWIPE.x * width, ends = [top + SWIPE.from * height, top + SWIPE.to * height];
            upward = !upward;
            return { points: (upward ? ends : ends.reverse()).map((y) => [x, y]) };
        },
    };
    return {
        show(name) {
            if (name === shown) return;
            shown = name;
            if (name) hand.show(ways[name]); else hand.hide();
        },
        stop: () => hand.stop(),
    };
}
