// Lets live dragons that stand side by side play with each other now and then (games.js): the moving part.
import { walkOf } from '../canvas.js';
import { beatsOf, longOf, nextGame, pauseOf } from './games.js';

const SEEN = 0.8; // the painted dragon stands so high in its box, share of it (LIVE in painted/canvas.js)
const TURNING = 250; // ms it takes to face the other way before it walks
const AT_EACH_OTHER = 0.6; // how far to the side the other one is, for its eyes

/** px a second it walks, as its feet go. */
const paceOf = ({ friend, growth, node }) => { const { seconds, stride } = walkOf(friend, { mood: 'happy', growth }); return (stride * SEEN * node.clientHeight) / seconds; };

/**
 * row() -> those who could play now: [{ live: of mountDragon or like it, node: its box, facing, pose, and friend, growth or pace: px a second }] from left to right, those that are well.
 * They stand up for a game and are as before when it is over. Nothing happens with "reduce motion" or while the page is hidden.
 * -> { breakOff(): they stop at once and play again later, stop() }
 */
export function playTogether(row, chance = Math.random) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timers = [], before = null, going = [], pair = [];
    const later = (seconds, work) => timers.push(setTimeout(work, seconds * 1000));
    const middleOf = ({ node }) => { const { left, width } = node.getBoundingClientRect(); return left + width / 2; };

    function move(mate, to, seconds) {
        const from = mate.at ?? 0, way = to - from;
        mate.at = to;
        if (Math.abs(way) < 1) return;
        const facing = way > 0 ? 'right' : 'left', turns = facing !== mate.faces;
        mate.faces = facing;
        mate.live.set({ facing });
        mate.live.action('walk');
        const motion = mate.node.animate([{ translate: `${from}px 0` }, { translate: `${to}px 0` }], { delay: turns ? TURNING : 0, duration: seconds * 1000, fill: 'both' });
        going.push(motion);
        motion.onfinish = () => { mate.live.action('stand'); face(mate); };
    }
    /** It turns to the other one again. */
    function face(mate) {
        const facing = mate.other > 0 ? 'right' : 'left';
        mate.faces = facing;
        mate.live.set({ facing, pose: 'stand', look: { x: AT_EACH_OTHER * mate.other, y: 0 } });
    }
    function rest() {
        for (const motion of going.splice(0)) motion.cancel();
        for (const mate of pair.splice(0)) {
            mate.other = mate.at = 0;
            mate.live.action('stand');
            mate.live.set({ facing: mate.facing, pose: mate.pose, look: null });
        }
    }

    function begin() {
        timers = [];
        const mates = calm.matches || document.hidden ? [] : row(), next = nextGame(mates.length, before, chance);
        if (!next) return later(pauseOf(chance), begin);
        before = next;
        pair = next.pair.map((i) => mates[i]);
        const far = middleOf(pair[1]) - middleOf(pair[0]);
        pair.forEach((mate, who) => { mate.other = Math.sign(who ? -far : far); mate.at = 0; face(mate); });
        const beats = beatsOf(next.game, Math.abs(far) / Math.min(...pair.map((mate) => mate.pace ?? paceOf(mate))));
        for (const { at, who, does } of beats) later(at, () => {
            const mate = pair[who];
            if (!mate) return;
            if (does.act) mate.live.action(does.act); else move(mate, does.to * (who ? -far : far), does.seconds);
        });
        later(longOf(beats) + 0.5, rest);
        return later(longOf(beats) + pauseOf(chance), begin);
    }
    later(pauseOf(chance) / 3, begin);
    const stop = () => { timers.forEach(clearTimeout); rest(); };
    return { stop, breakOff() { if (!pair.length) return; stop(); timers = []; later(pauseOf(chance), begin); } };
}
