// The magic sun over the valley behind the garden, as it shines by night (parallax/valleySun.js): a layer just before the sky, which goes along with it.
import { coverOf } from '../ambient/timing.js';
import { artPath } from '../art.js';
import { pieceOf, sunlight } from '../parallax/valleySun.js';
import { BACKDROP } from './landscape.js';

const SIDE = 0.475, LOW = 1; // where the sky's painting lies in its layer, as in garden.css

/** much: how much it shines; layer: its empty layer, as large as the sky's. -> lay(): the layer has another size */
export function hangSun(layer, much) {
    let place = () => {};
    if (much) {
        const painting = new Image();
        painting.onload = () => {
            const light = sunlight(painting, BACKDROP.sun, much), piece = pieceOf(BACKDROP.sun), { width, height } = painting;
            place = () => {
                const { scale, left, top } = coverOf([width, height], layer.clientWidth, layer.clientHeight, LOW, SIDE);
                light.style.cssText = `left:${left + piece.left * width * scale}px;top:${top + piece.top * height * scale}px;width:${piece.width * width * scale}px;height:${piece.height * height * scale}px`;
            };
            layer.append(light);
            place();
        };
        painting.src = artPath(BACKDROP.far);
    }
    return () => place();
}
