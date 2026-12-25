// The small things that move in a level, hung into its world: a leaf that falls stands upright at its own place, so trees cover it and
// it passes what is behind it; a glint and the ring a drop leaves lie on the water. Where they are: drift.js.
import { picturesOf } from '../../ambient/deep.js';
import { AMBIENT_LEVELS } from '../../data/ambientLevels.js';
import { driftAt, placeIn, placesOf } from './drift.js';

const LIES = { under: 0.2, over: 0.02 }; // tiles: what is on water and no higher over it lies on it, so far over it
const RING_DEEP = 2; // a drop's ring is drawn as seen at a slant already: lying, it is so much deeper than its picture

const lying = (half, deep, show) => {
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, -1], [1, 1], [-1, 1]];
    return { positions: corners.flatMap(([x, z]) => [x * half, 0, z * half * deep]), uvs: corners.flatMap(([x, z]) => [(x + 1) / 2, (z + 1) / 2]), colors: corners.flatMap(() => [show, show, show, show]) };
};

/**
 * stage: scene3d/stage.js. island: the level. spot(x, y, z): where a point of it is drawn. wet(x, y): that tile is water; groundAt(x, z): how high the ground is there;
 * tallAt(foot, tall): how tall an upright picture has to be there to keep its shape; sees([x, z]): that spot of the ground is in the picture;
 * middle(): [x, z], the middle of what is seen. -> draw(seconds); null: none of them is seen
 */
export function hangDrift(stage, island, { spot, wet, groundAt, tallAt, sees, middle }) {
    const things = (AMBIENT_LEVELS[island.theme] ?? []).map((line, i) => ({ line, key: `drift${i}`, places: placesOf(line, island, wet), came: { round: null, place: null }, ...picturesOf(line) }));
    return (seconds) => {
        for (const one of things) {
            const { line, key, places, shines, cells } = one, coming = seconds === null ? null : driftAt(line, seconds);
            // where it is this time is settled when it comes, among what the eye sees then: so it does not jump while the child walks on
            if (coming && coming.round !== one.came.round) one.came = { round: coming.round, place: placeIn(line, places, coming.round, sees, middle()) };
            const now = coming && one.came.place ? coming : null, lies = Boolean(now && line.on && now.up < LIES.under);
            if (!now || lies) stage.remove(key);
            if (!lies) stage.move(`${key}-lying`, null);
            if (!now) continue;
            const [x, z] = one.came.place, ground = groundAt(x, z), size = now.size * (shines ? 1 : Math.min(1, now.show * 1.2));
            if (lies) {
                stage.mesh(`${key}-lying`, lying(size / 2, line.kind === 'drop' ? RING_DEEP : 1, now.show), cells[now.cell], { soft: true, glow: true });
                stage.move(`${key}-lying`, spot(x + now.aside, ground + LIES.over, z));
                continue;
            }
            const at = spot(x + now.aside, ground + now.up, z);
            stage.sheet(key, { at, width: size, height: tallAt(at, size), below: 0.5, picture: cells[now.cell], shared: true, glow: shines ? 1 : 0, haze: [0, 0, 0, shines ? 1 - now.show : 0] });
        }
    };
}