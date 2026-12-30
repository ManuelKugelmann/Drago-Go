// The shaders of the map, ready before a picture needs them. A phone works on them for seconds the first time; then its browser keeps them, as long as not a word of them changes: what changes from
// day to day (the sun, the weather) is a uniform. So they are compiled while the child still looks at the start screen, and the map finds them there.
import { DataArrayTexture, Mesh, PerspectiveCamera, PlaneGeometry, Scene, Texture, WebGLRenderer } from 'three';
import { createRelief } from '../../three/relief.js';
import { createFliers } from './fliers.js';
import { createMarker } from './marker.js';
import { blobMaterial, figureMaterial, skyMaterial } from './materials.js';
import { doorMaterial } from './portal.js';
import { sleepMaterial } from './sleepers.js';
import { createWorld } from './world.js';

/** The graphics card works on them by itself: no picture waits for it. One after the other, so the page can answer in between; may(): whether to go on. */
export async function prepare(renderer, camera, materials, { normals = false, may = () => true } = {}) {
    const works = [], shape = new PlaneGeometry();
    if (!normals) shape.deleteAttribute('normal'); // a shape with normals gets another shader: the sample has to be like what is drawn
    for (const material of materials) {
        if (!may()) break;
        const sample = new Scene();
        sample.add(new Mesh(shape, material));
        works.push(renderer.compileAsync(sample, camera));
        await new Promise((go) => { setTimeout(go); });
    }
    return Promise.all(works);
}

/** What the map cannot begin without: [materials for shapes without normals, for shapes with]. fliers may be null. */
export const needed = ({ world, sky, marker, fliers }) => [[...world.materials(), blobMaterial(), sleepMaterial(), ...fliers?.materials ?? []], [sky, figureMaterial(null), doorMaterial(null), ...marker.materials]];

/** Before a map is opened. may(): false as soon as the child opens it, then the map goes on by itself. */
export async function warmUp(may) {
    if (!may()) return;
    const renderer = new WebGLRenderer({ canvas: document.createElement('canvas'), powerPreference: 'low-power' }), scene = new Scene(), camera = new PerspectiveCamera();
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    try {
        const skins = new DataArrayTexture(), world = createWorld(scene, { skins, sheet: new Texture(), relief: createRelief(), still: true });
        const [bare, shaped] = needed({ world, sky: skyMaterial(skins), marker: createMarker(scene, () => {}), fliers: createFliers(scene) });
        await prepare(renderer, camera, bare, { may });
        await prepare(renderer, camera, shaped, { normals: true, may });
    } finally {
        renderer.dispose();
        renderer.forceContextLoss();
    }
}
