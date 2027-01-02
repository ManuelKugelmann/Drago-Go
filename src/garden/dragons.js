// The dragons that only live in the garden, beside the one that leads. Two of them stand side by side and play with each other now and then.
import { SCENE } from '../data/garden.js';
import { dragonImage } from '../dragons/canvas.js';
import { enliven } from '../dragons/enliven.js';
import { SQUARE } from '../dragons/painted/canvas.js';
import { pictured } from '../dragons/together/pictures.js';
import { playTogether } from '../dragons/together/play.js';

/** Scene places for them: the first two are the ones that play. */
export const DRAGON_SPOTS = [[862, 596], [1030, 590], [1190, 584], [1466, 500]];
const SIZE = 150, PX = 190; // in scene units, and painted with so many px
const PACE = 95; // scene units a second

const share = (n, whole) => `${(n / whole) * 100}%`;

/** scene, viewport, unit(): of createStage(). awake: false at night, then nobody plays; thrown: how much of its colours the meadow throws back on them. -> stop() */
export function addDragons({ scene, viewport, unit }, friends, { awake, thrown }) {
    const mates = [], stands = [];
    friends.forEach((friend, index) => {
        const node = Object.assign(document.createElement('div'), { className: 'garden-dragon' }), [x, y] = DRAGON_SPOTS[index];
        Object.assign(node.style, { left: share(x, SCENE.width), top: share(y, SCENE.height), width: share(SIZE, SCENE.width) });
        try {
            const options = { shadow: false, broad: true, growth: friend.growth, place: { name: 'meadow', much: thrown } }, picture = dragonImage(friend, PX, options);
            node.append(picture);
            scene.append(node);
            stands.push({ id: friend.id, dragon: friend, picture, size: PX, options, near: 1 - index / DRAGON_SPOTS.length });
            const has = (name) => (on) => node.classList.toggle(name, on);
            if (index < 2) mates.push({ id: friend.id, node, friend, growth: friend.growth, facing: 'right', look: 'child', still: pictured({ picture, turn: has('garden-turned'), walk: has('garden-walking') }) });
        } catch {
            // no canvas: the garden simply shows no dragons
        }
    });
    const seen = () => { const from = viewport.scrollLeft / unit(); return DRAGON_SPOTS.slice(0, 2).every(([x]) => x > from && x < from + viewport.clientWidth / unit()); };
    const alive = enliven(stands);
    /** Both of them alive, or both of them pictures where there are no others. */
    function pair() {
        const lives = mates.map(({ id }) => alive.liveOf(id));
        if (lives.every(Boolean)) return mates.map((mate, i) => ({ ...mate, live: lives[i], high: SQUARE.height * mate.node.clientWidth }));
        return mates.some(({ id }) => alive.can(id)) ? [] : mates.map(({ still, ...mate }) => ({ ...mate, live: still, pace: PACE * unit() }));
    }
    const game = playTogether(() => (awake && mates.length === 2 && seen() ? pair() : []));
    return () => { game.stop(); alive.leave(); };
}
