// The hill the home is in: sky and clouds, the grass on its top and the rock below, all of it standing still behind the openings.
import { artPath } from '../art.js';
import { paintedPiece } from '../parallax/layers.js';
import { element } from './dom.js';

const TURF = [1, 2, 3], TURF_WIDE = 150, TURF_STEP = 104; // px: a painted piece of grass, and from one to the next
const TOP_PLANTS = ['sprites/grass', 'sprites/flowers', 'sprites/bush-low', 'sprites/grass', 'sprites/bush'];
const CLOUDS = [[0.12, 'base/cloud-1', 0], [0.62, 'base/cloud-2', 12]]; // where they begin, as a share of the width, and how far down
// A steady "random" number from 0 to 1 for a place, so the hill looks the same every time.
const bump = (n) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** world: the element that is moved for the camera. -> { show(width, height, top) }: top: where the rock begins, px */
export function createGround(world) {
    const node = element('div', 'base-hill');
    world.append(node);
    return {
        show(width, height, top) {
            const rock = element('span', 'base-stone'), shade = element('span', 'base-shade');
            rock.style.cssText = shade.style.cssText = `top:${top}px`;
            rock.style.backgroundImage = `url("${artPath('base-rock')}")`;
            const clouds = CLOUDS.map(([at, art, down]) => { const cloud = paintedPiece('base-cloud', art); cloud.style.cssText = `left:${at * 100}%;top:${down}px`; return cloud; });
            const turf = Array.from({ length: Math.ceil(width / TURF_STEP) + 1 }, (_, i) => {
                const piece = paintedPiece('base-turf', `base/turf-${TURF[i % TURF.length]}`);
                piece.style.cssText = `left:${i * TURF_STEP - 30}px;top:${top - 18 + bump(i) * 7}px;width:${TURF_WIDE}px`;
                return piece;
            });
            const plants = Array.from({ length: Math.ceil(width / 90) }, (_, i) => {
                const plant = paintedPiece('base-top-plant', TOP_PLANTS[i % TOP_PLANTS.length]), size = 22 + bump(i + 9) * 16;
                plant.style.cssText = `left:${(i + 0.2 + bump(i + 3) * 0.6) * 90}px;top:${top - size + 4}px;width:${size}px`;
                return plant;
            });
            node.style.height = `${height}px`;
            node.replaceChildren(...clouds, rock, ...plants, ...turf, shade);
        },
    };
}
