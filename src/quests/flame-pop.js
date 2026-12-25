// The first right answer of a day is seen at once: the flame grows by a day, or its ice cracks, for a moment at the top of the screen. Nobody waits for it.
import { createFlame } from './flame-view.js';

const WIDE = 84, TURN = 520, STAYS = 2400; // px; ms until it changes, and until it is gone (flame.css)
const SHARDS = [[-52, 34, -140], [-34, 58, 90], [-8, 66, 200], [22, 60, -90], [44, 40, 160], [58, 22, -200]];
let now = null;

/** before, after: flameNow() of flame.js. */
export function popFlame(before, after) {
    now?.();
    if (document.querySelector('.quests-hearth')) return; // the fire itself is in sight
    const flame = createFlame(WIDE), node = flame.node;
    node.classList.add('flame-pop');
    flame.show(before);
    document.body.append(node);
    flame.start();
    if (before.ice) {
        node.append(...SHARDS.map(([x, y, turn]) => {
            const shard = document.createElement('i');
            shard.style.cssText = `--x:${x}px;--y:${y}px;--turn:${turn}deg`;
            return shard;
        }));
    }
    const timers = [setTimeout(() => flame.show(after), TURN), setTimeout(() => now?.(), STAYS)];
    now = () => { timers.forEach(clearTimeout); flame.stop(); node.remove(); now = null; };
}
