// The things at the lower edge of the 3D map (src/map/view/solid/camp.js) stand upright, whatever their picture is made of.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('a picture of a thing is turned over in the shader, never by the texture: flipY does nothing for an ImageBitmap', () => {
    const code = readFileSync(new URL('../src/map/view/solid/camp.js', import.meta.url), 'utf8');
    assert.match(code, /vUv = vec2\(uv\.x, 1\.0 - uv\.y\)/);
    assert.match(code, /flipY: false/);
});
