// What is built on the farm, in the scene; and pale, at its place, what could be built there (data/farmBuilds.js). A hive has its bees: bees.js.
import { BUILDS } from '../data/farmBuilds.js';
import { onBuilt } from '../scene3d/hillside.js';
import { sizeOf } from '../unpacked.js';
import { layGrass } from './turf.js';

const PALE = 0.5, SHINE = 'rgb(255 243 196 / 0.4)', SHADE = [1.15, 0.24]; // how much of a pale thing is there; the light on it; the soft shade under a thing: shares of its width and height
const pale = new Map(); // pictures: how it could be
const paleOf = (picture) => pale.get(picture) ?? pale.set(picture, (() => {
    const [width, height] = sizeOf(picture), canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d');
    ctx.globalAlpha = PALE;
    ctx.drawImage(picture, 0, 0, width, height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = SHINE;
    ctx.fillRect(0, 0, width, height);
    return canvas;
})()).get(picture);

/** land: of the hill; at: { x, z, size } of layout.js; state: 'open' | 'built'; come: how much of its height is there, 1 when it stands; turf: the row of turf.js. */
export function layBuilding(land, id, { x, z, size }, state, come, light, turf) {
    const { art, high } = BUILDS[id], picture = land.picture(art), [w, h] = sizeOf(picture), height = high * size, width = (height * w) / h, y = land.height(x, z), built = state === 'built';
    if (built) land.stage.sheet(`build-${id}-shade`, { at: [x, y, z - 0.02], width: width * SHADE[0], height: height * SHADE[1], below: 0.5, picture: land.shadow, onTop: true, shared: true });
    land.stage.sheet(`build-${id}`, { at: [x, y, z], width: width * (2 - come), height: height * come, below: 0.02, picture: built ? picture : paleOf(picture), foot: built ? 0.06 : 0, tufts: built, onTop: true, shared: true, light: onBuilt(light) });
    if (built) layGrass(land, `build-${id}`, { at: [x, z], wide: width * 1.06, seed: high }, turf, light);
}
