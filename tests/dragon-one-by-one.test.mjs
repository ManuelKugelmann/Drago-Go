// A new body is drawn with one new program after the other before it is seen (src/dragons/form/one-by-one.js): the screen must not stand still for all of them in one go.
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { BufferGeometry, Group, Mesh, Scene, ShaderMaterial } from 'three';
import { drawnOneByOne } from '../src/dragons/form/one-by-one.js';

/** A graphics card that is done with what it was asked after so many looks at it. */
function rendererWith(programs, looks = 2) {
    const log = [], gl = { TIMEOUT_EXPIRED: 1, CONDITION_SATISFIED: 2, left: 0, fenceSync() { this.left = looks; return {}; }, flush() {}, deleteSync() {}, isContextLost: () => false, clientWaitSync() { return (this.left -= 1) > 0 ? 1 : 2; } };
    return { log, gl, getContext: () => gl, properties: { get: (material) => ({ currentProgram: programs.get(material) }) }, render(scene) {
        assert.ok(gl.left <= 0, 'the one before is done');
        log.push([]);
        scene.traverseVisible((mesh) => { if (mesh.isMesh) for (const material of [mesh.material].flat()) if (material.visible) { log.at(-1).push(material.name); mesh.onAfterRender(); } });
    } };
}
const bodyOf = (...names) => { const body = new Group(), materials = names.map((name) => new ShaderMaterial({ name })); body.add(new Mesh(new BufferGeometry(), materials.slice(1)), new Mesh(new BufferGeometry(), materials[0])); body.visible = false; return { body, materials }; };

test('each new program is drawn with by itself, those that are known are not; afterwards all of it is there and as hidden as before', async () => {
    const programs = new Map(), renderer = rendererWith(programs), scene = new Scene(), first = bodyOf('skin', 'inner', 'worn', 'worn too'), second = bodyOf('skin', 'inner', 'winged');
    for (const { materials } of [first, second]) for (const material of materials) programs.set(material, [...programs].find(([{ name }]) => name === material.name.replace(' too', ''))?.[1] ?? {});
    const draw = (body) => () => { scene.add(body); renderer.render(scene); scene.remove(body); };
    await Promise.all([first, second].map(({ body }) => drawnOneByOne(renderer, body, draw(body))));
    assert.deepEqual(renderer.log, [['inner'], ['worn'], ['skin'], ['winged']]);
    for (const { body, materials } of [first, second]) {
        assert.ok(!body.visible && materials.every(({ visible }) => visible));
        body.traverse((each) => assert.ok(!Object.hasOwn(each, 'onAfterRender')));
    }
});

test('where no picture is drawn for a long time it is given up, and the next one is not held up by it', async () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    try {
        const programs = new Map(), renderer = rendererWith(programs), { body, materials } = bodyOf('skin', 'inner');
        for (const material of materials) programs.set(material, {});
        let over = false, asked = 0;
        const done = drawnOneByOne(renderer, body, () => { asked += 1; }).then(() => { over = true; });
        for (let i = 0; i < 20 && !over; i++) { await new Promise((go) => setImmediate(go)); mock.timers.tick(1000); }
        await done;
        assert.ok(asked === 1 && !body.visible && materials.every(({ visible }) => visible));
    } finally { mock.timers.reset(); }
});
