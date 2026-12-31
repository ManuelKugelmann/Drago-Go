// The garden over the whole screen: painted layers that move at their own speed, the lawn that is panned, and the sky above.
import { SCENE } from '../data/garden.js';
import { followPan, paintedLayer, paintedPiece } from '../parallax/layers.js';
import { layerShift, layerWidth } from '../parallax/maths.js';
import { BEHIND, FRONT_SPEED, PLANTS, PLANT_SUNK, drawnLayers } from './landscape.js';
import { leanLayers, roomFor, upperEdge } from './lean.js';
import { hangSun } from './sun.js';
import { landHeight } from './view.js';

const make = (className) => Object.assign(document.createElement('div'), { className });
const FRONT_HIGH = SCENE.height * 0.3; // the layer in front is only as high as its plants

/**
 * onSize(): the garden has another size; magic: how much the sun of the valley shines by itself (data/light.js). -> { stage, viewport, scene, unit(): px of a scene unit, leave() }
 * What stands in the garden goes into scene, placed in shares of it or with calc(var(--unit) * n).
 */
export function createStage(onSize, { magic = 0 } = {}) {
    const stage = make('garden-stage'), viewport = make('garden-viewport'), scene = make('garden-scene'), lawn = make('garden-lawn');
    const drawn = drawnLayers();
    scene.style.aspectRatio = `${SCENE.width} / ${SCENE.height}`;
    scene.append(lawn);
    viewport.append(scene);
    paintedLayer(lawn, 'garden/lawn', drawn.lawn);
    const behind = BEHIND.map((layer) => {
        const node = make(`garden-layer garden-${layer.id}`);
        if (layer.art) paintedLayer(node, layer.art, drawn[layer.id]);
        else node.append(...layer.ends.map((art) => paintedPiece('garden-end', art)));
        return { ...layer, node };
    });
    const sun = { ...behind[0], node: make('garden-layer garden-sun') }, laySun = hangSun(sun.node, magic);
    behind.splice(1, 0, sun);
    const front = make('garden-layer garden-front');
    const plants = PLANTS.map((plant) => {
        const node = paintedPiece('garden-plant', plant.art), whole = plant.height / (1 - PLANT_SUNK);
        node.style.height = `${(whole / FRONT_HIGH) * 100}%`;
        node.style.bottom = `${((plant.height - whole) / FRONT_HIGH) * 100}%`;
        node.style.transform = `translateX(-50%)${plant.turned ? ' scaleX(-1)' : ''}`;
        front.append(node);
        return { node, x: plant.x };
    });
    stage.append(...behind.map((layer) => layer.node), viewport, front);
    const moving = [...behind, { node: front, speed: FRONT_SPEED, still: true }], pan = followPan(viewport);
    let unit = 1;
    const watcher = new ResizeObserver(() => {
        const width = stage.parentElement?.clientWidth ?? 0, height = stage.clientHeight, land = landHeight(width, height), sky = height - land;
        if (!land) return;
        unit = land / SCENE.height;
        const wide = SCENE.width * unit, view = Math.min(width, wide);
        stage.style.setProperty('--unit', `${unit}px`);
        scene.style.height = `${land}px`;
        scene.style.marginTop = `${sky}px`;
        for (const layer of behind) {
            const { node, top, height: high } = layer, from = upperEdge(layer, sky, unit);
            node.style.top = `${from}px`;
            node.style.height = `${sky + (top + high) * unit - from}px`;
        }
        front.style.height = `${FRONT_HIGH * unit}px`;
        for (const { node, speed } of moving) {
            const room = roomFor(speed) * unit;
            node.style.left = `${-room}px`;
            node.style.width = `${layerWidth(view, wide, speed) + 2 * room}px`;
        }
        laySun();
        for (const { node, x } of plants) node.style.left = `${(x + roomFor(FRONT_SPEED)) * unit}px`;
        pan.set(moving.map(({ node, speed }) => ({ node, ...layerShift(view, wide, speed) })));
        onSize();
    });
    watcher.observe(stage);
    const stopLeaning = leanLayers(stage, moving, () => unit);
    return { stage, viewport, scene, unit: () => unit, leave() { watcher.disconnect(); pan.stop(); stopLeaning(); } };
}
