// The first right answer of a day is seen at once: the ember crystal grows by a day, or its ice cracks, for a moment where nothing is written; and once more when it
// is charged to its tip. Nobody waits for it.
import { topScreen } from '../back.js';
import { createCrystal } from './crystal-view.js';
import { freeSpot } from './free-spot.js';

const WIDE = 84, SHARE = 0.23, TURN = 520, STAYS = 2400; // px, and at most so much of the window: on the narrowest one there is no free place for more; ms until it changes, and until it is gone (crystal.css)
const SHARDS = [[-52, 34, -140], [-34, 58, 90], [-8, 66, 200], [22, 60, -90], [44, 40, 160], [58, 22, -200]];
const READ = 'button, input, h1, h2, h3, p, canvas, .balloon, .errand-sheet, [role="status"]', LARGE = 0.4, APART = 14; // what must stay in sight; share of the window from which on something is the ground itself, if it is no balloon; px round words, for the next ones may take more room
const TALK = '.adventure-talk', TALK_HIGH = 150; // where a place of the adventure speaks next, also while it says nothing: in this lower corner or in the other one; px its words take at most
const NEXT = '.clear-ask[hidden]'; // between two questions: where the next one comes
let now = null;

/** What is read or tapped on the screen on top. */
function taken() {
    const screen = topScreen() ?? document.body, all = [...screen.querySelectorAll(READ)].filter((node) => node.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    const spoken = [...screen.querySelectorAll(TALK)].map((node) => node.getBoundingClientRect()).flatMap(({ left, right, bottom, width }) => [[left, right], [window.innerWidth - right, window.innerWidth - left]].map(([from, to]) => ({ left: from, right: to, bottom, width, top: bottom - TALK_HIGH, height: TALK_HIGH })));
    const next = [...screen.querySelectorAll(NEXT)].map((node) => { node.hidden = false; const box = node.getBoundingClientRect(); node.hidden = true; return box; });
    return [...all.map((node) => [node.getBoundingClientRect(), node.matches('.balloon')]), ...spoken.map((box) => [box]), ...next.map((box) => [box, true])].filter(([{ width, height }, words]) => width && height && (words || width * height < LARGE * window.innerWidth * window.innerHeight))
        .map(([{ left, top, right, bottom }]) => ({ left: left - APART, top: top - APART, right: right + APART, bottom: bottom + APART }));
}

/** before, after: crystalNow() of crystal.js. */
export function popCrystal(before, after) {
    now?.();
    if (document.querySelector('.quests-hearth')) return; // the crystal itself is in sight
    const wide = Math.min(WIDE, window.innerWidth * SHARE), crystal = createCrystal(wide), node = crystal.node;
    node.classList.add('learn-pop');
    crystal.show(before);
    const { left, top } = freeSpot({ width: wide, height: wide * 1.3 }, { width: window.innerWidth, height: window.innerHeight }, taken());
    Object.assign(node.style, { left: `${left}px`, top: `${top}px` });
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
