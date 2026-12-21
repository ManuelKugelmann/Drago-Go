import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENE } from '../src/data/base.js';
import { homeCamera, worldPoint } from '../src/base/view3d.js';
import { project } from '../src/scene3d/maths.js';

const near = (a, b, slack = 1e-6) => Math.abs(a - b) < slack;
/** Screen px of a projected point, in a view of viewWidth x (640 * unit). */
const px = (view, point, viewWidth, unit) => {
    const seen = project(view, point);
    return { x: ((seen.x + 1) / 2) * viewWidth, y: ((1 - seen.y) / 2) * SCENE.height * unit };
};

test('what stands in the plane of the dragons is drawn where the page puts its button, at every scroll position', () => {
    for (const [viewWidth, unit, worldWidth] of [[360, 0.9, 1400], [412, 1.2, 1400], [1200, 0.9, 1000]]) {
        const margin = Math.max(0, (viewWidth - worldWidth * unit) / 2);
        for (const scrollLeft of [0, 137, 600]) {
            const view = homeCamera({ scrollLeft, viewWidth, unit, worldWidth });
            for (const [x, y] of [[545, SCENE.upperFloor], [940, SCENE.lowerFloor], [96, 40]]) {
                const seen = px(view, worldPoint(x, y), viewWidth, unit);
                assert.ok(near(seen.x, margin + x * unit - scrollLeft, 1e-6), `x ${viewWidth} ${scrollLeft} ${x}`);
                assert.ok(near(seen.y, y * unit, 1e-6), `y ${viewWidth} ${scrollLeft} ${y}`);
            }
        }
    }
});

test('a cavern wall behind the plane moves less than the plane when the child pans, the rock face in front moves more', () => {
    const at = (scrollLeft, z) => px(homeCamera({ scrollLeft, viewWidth: 360, unit: 0.9, worldWidth: 1400 }), worldPoint(500, SCENE.upperFloor, z), 360, 0.9).x;
    const moved = (z) => at(0, z) - at(200, z);
    assert.ok(near(moved(0), 200));
    assert.ok(moved(-150) < moved(0) && moved(-150) > 0);
    assert.ok(moved(60) > moved(0));
});

test('both floors are seen from above: a point further back on a floor is drawn higher', () => {
    const view = homeCamera({ scrollLeft: 0, viewWidth: 360, unit: 0.9, worldWidth: 1400 });
    for (const floor of [SCENE.upperFloor, SCENE.lowerFloor]) {
        assert.ok(px(view, worldPoint(300, floor, -150), 360, 0.9).y < px(view, worldPoint(300, floor, 0), 360, 0.9).y, `floor ${floor}`);
    }
});
