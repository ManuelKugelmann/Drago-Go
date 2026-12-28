// The dragons that only live in the garden, beside the one that leads. Two of them stand side by side and play with each other now and then.
import { SCENE } from '../data/garden.js';
import { dragonImage } from '../dragons/canvas.js';
import { pictured } from '../dragons/together/pictures.js';
import { playTogether } from '../dragons/together/play.js';

/** Scene places for them: the first two are the ones that play. */
export const DRAGON_SPOTS = [[862, 617], [1030, 613], [1190, 605], [1466, 500]];
const SIZE = 150, PX = 190; // in scene units, and painted with so many px
const PACE = 95; // scene units a second

const share = (n, whole) => `${(n / whole) * 100}%`;

/** scene, viewport, unit(): of createStage(). awake: false at night, then nobody plays; thrown: how much of its colours the meadow throws back on them. -> stop() */
export function addDragons({ scene, viewport, unit }, friends, { awake, thrown }) {
    const mates = [];
    friends.forEach((friend, index) => {
        const node = Object.assign(document.createElement('div'), { className: 'garden-dragon' }), [x, y] = DRAGON_SPOTS[index];
        Object.assign(node.style, { left: share(x, SCENE.width), top: share(y, SCENE.height), width: share(SIZE, SCENE.width) });
        try {
            const picture = dragonImage(friend, PX, { shadow: false, growth: friend.growth, place: { name: 'meadow', much: thrown } });
            node.append(picture);
            scene.append(node);
            const has = (name) => (on) => node.classList.toggle(name, on);
            if (index < 2) mates.push({ node, growth: friend.growth, facing: 'right', live: pictured({ picture, turn: has('garden-turned'), walk: has('garden-walking') }) });
        } catch {
            // no canvas: the garden simply shows no dragons
        }
    });
    const seen = () => { const from = viewport.scrollLeft / unit(); return DRAGON_SPOTS.slice(0, 2).every(([x]) => x > from && x < from + viewport.clientWidth / unit()); };
    return playTogether(() => (awake && mates.length === 2 && seen() ? mates.map((mate) => ({ ...mate, pace: PACE * unit() })) : [])).stop;
}
