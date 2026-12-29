// The browser keeps a compiled shader only as long as its words stay the same: what changes from day to day must be a uniform.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DataArrayTexture, Texture } from 'three';
import { LIGHT, aimLight } from '../src/map/three/light.js';

/** What is made for a body or a flat picture: every function of the file that needs no more than a texture. */
const bodies = ({ figureMaterial, bodyShadowMaterial }) => [figureMaterial(new Texture()), bodyShadowMaterial({})];
globalThis.window ??= { devicePixelRatio: 2, innerWidth: 390, innerHeight: 780, addEventListener() {}, matchMedia: () => ({ matches: false }) };

test('no shader of the map has the place of the sun written into it', async () => {
    const [solid, plants] = await Promise.all([import('../src/map/view/solid/materials.js'), import('../src/map/view/solid/plant-materials.js')]);
    const skins = new DataArrayTexture(), sheet = new Texture(), was = [...LIGHT];
    const words = () => [solid.groundMaterial(skins), solid.groundMaterial(skins, true), solid.houseMaterial(skins), solid.edgingMaterial(skins), solid.skyMaterial(skins), solid.houseShadowMaterial(), solid.blobMaterial(), ...bodies(solid), plants.plantMaterial(sheet, 8), plants.crownMaterial(sheet, 8), plants.shadowMaterial(sheet, 8)]
        .map(({ vertexShader, fragmentShader }) => vertexShader + fragmentShader);
    aimLight([0.6, 0.3, 0.74]);
    const morning = words();
    aimLight([-0.2, 0.7, 0.68]);
    assert.deepEqual(words(), morning);
    aimLight(was);
});
