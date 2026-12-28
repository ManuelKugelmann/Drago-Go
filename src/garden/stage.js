// The garden over the whole screen: painted layers that move at their own speed, the lawn that is panned, and the sky above.
import { SCENE } from '../data/garden.js';
import { followPan, paintedLayer, paintedPiece } from '../parallax/layers.js';
import { layerShift, layerWidth } from '../parallax/maths.js';
import { BEHIND, FRONT_SPEED, PLANTS, PLANT_SUNK, WINTER_PLANTS, drawnLayers } from './landscape.js';
import { leanLayers, roomFor } from './lean.js';
import { landHeight } from './view.js';
import { winterArt } from './winter.js';

const make = (className) => Object.assign(document.createElement('div'), { className });
const FRONT_HIGH = SCENE.height * 0.3; // the layer in front is only as high as its plants

/**
 * onSize(): the garden has another size. winter: snow lies there. -> { stage, viewport, scene, unit(): px of a scene unit, leave() }
 * What stands in the garden goes into scene, placed in shares of it or with calc(var(--unit) * n).
 */
export function createStage(onSize, winter = false) {
    const stage = make('garden-stage'), viewport = make('garden-viewport'), scene = make('garden-scene'), lawn = make('garden-lawn');
    const drawn = drawnLayers(winter), artOf = (art) => (winter ? winterArt(art) : art);
    scene.style.aspectRatio = `${SCENE.width} / ${SCENE.height}`;
    scene.append(lawn);
    viewport.append(scene);
    paintedLayer(lawn, artOf('garden/lawn'), drawn.lawn);
    const behind = BEHIND.map((layer) => {
        const node = make(`garden-layer garden-${layer.id}`);
        if (layer.art) paintedLayer(node, artOf(layer.art), drawn[layer.id]);
        else node.append(...layer.ends.map((art) => paintedPiece('garden-end', art)));
        return { ...layer, node };
    });
    const front = make('garden-layer garden-front');
    const plants = (winter ? WINTER_PLANTS : PLANTS).map((plant) => {
        const node = paintedPiece('garden-plant', plant.art), whole = plant.height / (1 - PLANT_SUNK);
        node.style.height = `${(whole / FRONT_HIGH) * 100}%`;
        node.style.bottom = `${((plant.height - whole) / FRONT_HIGH) * 100}%`;
        node.style.transform = `translateX(-50%)${plant.turned ? ' scaleX(-1)' : ''}`;
        front.append(node);
        return { node, x: plant.x };
    });
    stage.append(...behind.map((layer) => layer.node), viewport, front);
    const moving = [...behind.map((layer) => ({ ...layer, still: layer.id === 'sky' })), { node: front, speed: FRONT_SPEED, still: true }], pan = followPan(viewport);
    let unit = 1;
    const watcher = new ResizeObserver(() => {
        const width = stage.parentElement?.clientWidth ?? 0, height = stage.clientHeight, land = landHeight(width, height), sky = height - land;
        if (!land) return;
        unit = land / SCENE.height;
        const wide = SCENE.width * unit, view = Math.min(width, wide);
        stage.style.setProperty('--unit', `${unit}px`);
        scene.style.height = `${land}px`;
        scene.style.marginTop = `${sky}px`;
        for (const { id, node, top, height: high } of behind) {
            const from = id === 'sky' ? 0 : sky + top * unit; // the sky fills all that is above
            node.style.top = `${from}px`;
            node.style.height = `${sky + (top + high) * unit - from}px`;
        }
        front.style.height = `${FRONT_HIGH * unit}px`;
        for (const { node, speed } of moving) {
            const room = roomFor(speed) * unit;
            node.style.left = `${-room}px`;
            node.style.width = `${layerWidth(view, wide, speed) + 2 * room}px`;
        }
        for (const { node, x } of plants) node.style.left = `${(x + roomFor(FRONT_SPEED)) * unit}px`;
        pan.set(moving.map(({ node, speed }) => ({ node, ...layerShift(view, wide, speed) })));
        onSize();
    });
    watcher.observe(stage);
    const stopLeaning = leanLayers(stage, moving, () => unit);
    return { stage, viewport, scene, unit: () => unit, leave() { watcher.disconnect(); pan.stop(); stopLeaning(); } };
}
