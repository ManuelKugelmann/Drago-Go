// The first right answer of a day is seen at once: the ember crystal grows by a day, or its ice cracks, for a moment at the top of the screen; and once more when it
// is charged to its tip. Nobody waits for it.
import { createCrystal } from './crystal-view.js';

const WIDE = 84, TURN = 520, STAYS = 2400; // px; ms until it changes, and until it is gone (crystal.css)
const SHARDS = [[-52, 34, -140], [-34, 58, 90], [-8, 66, 200], [22, 60, -90], [44, 40, 160], [58, 22, -200]];
let now = null;

/** before, after: crystalNow() of crystal.js. */
export function popCrystal(before, after) {
    now?.();
    if (document.querySelector('.quests-hearth')) return; // the crystal itself is in sight
    const crystal = createCrystal(WIDE), node = crystal.node;
    node.classList.add('learn-pop');
    crystal.show(before);
    document.body.append(node);
    crystal.start();
    if (before.ice) {
        node.append(...SHARDS.map(([x, y, turn]) => {
            const shard = document.createElement('i');
            shard.style.cssText = `--x:${x}px;--y:${y}px;--turn:${turn}deg`;
            return shard;
        }));
    }
    const timers = [setTimeout(() => crystal.show(after), TURN), setTimeout(() => now?.(), STAYS)];
    now = () => { timers.forEach(clearTimeout); crystal.stop(); node.remove(); now = null; };
}
