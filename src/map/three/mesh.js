// The meshes the 3D map is built from, worked out without a renderer. Pure: no three.js, no DOM.
//
// Places are metres from an anchor: x = east, y = north, z = up.
// A mesh is { positions: Float32Array (x, y, z per vertex), uvs: Float32Array (u, v per vertex),
// colors?: Float32Array (r, g, b per vertex, 0–1), indices: Uint32Array (three per triangle) }.
// Triangles run anticlockwise seen from their front: from above for the ground, from outside for a house.
//
// Every kind comes twice: xMesh(…) gives one mesh; addX(builder, …) pours many into one builder
// (createBuilder), which is the way to make a whole map tile without waste.
export { addArea, areaMesh } from './area.js';
export { createBuilder } from './builder.js';
export { SLOPED, addHouse, houseMesh, roofChoice } from './house.js';
export { shade, shadeOf } from './light.js';
export { addWay, wayMesh } from './way.js';

/** Several meshes as one. A part without colours is white, one without uvs has them at 0. */
export function merge(list) {
    const parts = list.filter((mesh) => mesh?.indices.length);
    let vertices = 0, corners = 0, tinted = false;
    for (const part of parts) {
        vertices += part.positions.length / 3;
        corners += part.indices.length;
        tinted ||= Boolean(part.colors);
    }
    const mesh = { positions: new Float32Array(vertices * 3), uvs: new Float32Array(vertices * 2), indices: new Uint32Array(corners) };
    if (tinted) mesh.colors = new Float32Array(vertices * 3).fill(1);
    let at = 0, corner = 0;
    for (const part of parts) {
        mesh.positions.set(part.positions, at * 3);
        if (part.uvs) mesh.uvs.set(part.uvs, at * 2);
        if (part.colors) mesh.colors.set(part.colors, at * 3);
        for (let i = 0; i < part.indices.length; i++) mesh.indices[corner++] = part.indices[i] + at;
        at += part.positions.length / 3;
    }
    return mesh;
}
