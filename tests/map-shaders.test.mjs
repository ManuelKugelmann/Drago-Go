// The browser keeps a compiled shader only as long as its words stay the same: what changes from day to day must be a uniform.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DataArrayTexture, Texture } from 'three';
import { LIGHT, aimLight } from '../src/map/three/light.js';

/** What is made for a body or a flat picture: every function of the file that needs no more than a texture. */
const bodies = ({ figureMaterial, bodyShadowMaterial }) => [figureMaterial(new Texture()), bodyShadowMaterial({})];
globalThis.window ??= { devicePixelRatio: 2, innerWidth: 390, innerHeight: 780, addEventListener() {}, matchMedia: () => ({ matches: false }) };

const [solid, plants] = await Promise.all([import('../src/map/view/solid/materials.js'), import('../src/map/view/solid/plant-materials.js')]);
const skins = new DataArrayTexture(), sheet = new Texture();
const shaders = () => [solid.groundMaterial(skins), solid.groundMaterial(skins, true), solid.houseMaterial(skins), solid.houseMaterial(skins, true), solid.edgingMaterial(skins), solid.skyMaterial(skins), solid.houseShadowMaterial(), solid.blobMaterial(), ...bodies(solid), plants.plantMaterial(sheet, 8), plants.crownMaterial(sheet, 8), plants.shadowMaterial(sheet, 8)];

test('no shader of the map has the place of the sun written into it', () => {
    const was = [...LIGHT], words = () => shaders().map(({ vertexShader, fragmentShader }) => vertexShader + fragmentShader);
    aimLight([0.6, 0.3, 0.74]);
    const morning = words();
    aimLight([-0.2, 0.7, 0.68]);
    assert.deepEqual(words(), morning);
    aimLight(was);
});

test('no shader of the map names anything twice: then it would not be compiled, and what it draws would be gone without a word', () => {
    for (const [n, shader] of shaders().entries()) for (const part of ['vertexShader', 'fragmentShader']) {
        const names = [...shader[part].replace(/\/\/.*/g, '').matchAll(/\b(?:uniform|varying|attribute)\s+(?:lowp\s+|mediump\s+|highp\s+)?\w+\s+([^;]+);/g)].flatMap(([, all]) => all.split(',').map((one) => one.trim().replace(/\[.*/, '')));
        assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), [], `${part} ${n}`);
        if (part === 'fragmentShader') assert.ok(names.length, `${part} ${n}`);
    }
});
