// A hand shows how a berry is thrown from the basket onto the ground to lure dragons: when the child taps its basket before it has a friend, and once by
// itself while no dragon is near. Who has done it needs no hand any more.
import { boxOf } from '../games/zoom.js';
import { createHand } from '../games/hand.js';
import { load, save } from '../storage/storage.js';

/** It is shown for so long, and by itself after so many looks (every 15 seconds) at a map without a dragon near the child. */
const SHOWN_MS = 9000, LONELY = 2;
/** With fewer berries the child keeps them. */
const SPARE = 3;
/** Where it throws to, as shares of the screen: the ground before the child. */
const TO = [0.44, 0.66];

/** screen: the map's screen. basket: its button. -> { show(), look(near, food), done() } */
export function createThrowHint(screen, basket) {
    const hand = createHand(screen);
    let known = true, lonely = 0, timer = 0;
    load('baited', false).then((yes) => { known = yes; });
    const way = () => {
        const { left, top, width } = boxOf(basket), all = boxOf(screen);
        return { points: [[left + width / 2, top + 24], [all.left + all.width * TO[0], all.top + all.height * TO[1]]] };
    };
    function show() {
        clearTimeout(timer);
        hand.show(way, 0);
        timer = setTimeout(hand.hide, SHOWN_MS);
    }
    return {
        show,
        /** near: a dragon is within the child's reach; food: berries in the basket */
        look(near, food) {
            lonely = near || food < SPARE ? 0 : lonely + 1;
            if (known || lonely < LONELY) return;
            known = true; // once in a visit
            show();
        },
        done() {
            clearTimeout(timer);
            hand.hide();
            known = true;
            save('baited', true);
        }
    };
}
