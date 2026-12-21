import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENE } from '../src/data/base.js';
import { homeCamera, worldPoint } from '../src/base/view3d.js';
import { project } from '../src/scene3d/maths.js';

const near = (a, b, slack = 1e-6) => Math.abs(a - b) < slack;
/** Where a projected point lies in the world, in px from the world's left and upper edge: the picture's place plus the place in it. */
const px = (view, point, viewWidth, unit) => {
    const seen = project(view, point);
    return { x: view.left + ((seen.x + 1) / 2) * view.width, y: ((1 - seen.y) / 2) * SCENE.height * unit };
};

test('what stands in the plane of the dragons is drawn where the page puts its button, at every scroll position', () => {
    for (const [viewWidth, unit, worldWidth] of [[360, 0.9, 1400], [412, 1.2, 1400], [1200, 0.9, 1000]]) {
        for (const scrollLeft of [0, 137, 600]) {
            const view = homeCamera({ scrollLeft, viewWidth, unit, worldWidth });
            for (const [x, y] of [[545, SCENE.upperFloor], [940, SCENE.lowerFloor], [96, 40]]) {
                const seen = px(view, worldPoint(x, y), viewWidth, unit);
                assert.ok(near(seen.x, x * unit, 1e-6), `x ${viewWidth} ${scrollLeft} ${x}`);
                assert.ok(near(seen.y, y * unit, 1e-6), `y ${viewWidth} ${scrollLeft} ${y}`);
            }
        }
    }
});

test('a cavern wall behind the plane moves less than the plane when the child pans, the rock face in front moves more', () => {
    const at = (scrollLeft, z) => px(homeCamera({ scrollLeft, viewWidth: 360, unit: 0.9, worldWidth: 1400 }), worldPoint(500, SCENE.upperFloor, z), 360, 0.9).x;
    // on the screen a point is seen at its place in the world less what the page was panned by
    const moved = (z) => at(0, z) - (at(200, z) - 200);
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

test('a picture drawn wider than the view lies in the page so that the plane of the dragons still fits', () => {
    const viewWidth = 360, unit = 0.9, worldWidth = 1400, overscan = 120;
    for (const scrollLeft of [0, 300, worldWidth * unit - viewWidth]) {
        const view = homeCamera({ scrollLeft, viewWidth, unit, worldWidth, overscan });
        assert.ok(near(px(view, worldPoint(545, SCENE.upperFloor), viewWidth, unit).x, 545 * unit, 1e-6));
        assert.ok(view.left + view.width <= worldWidth * unit + 1e-9, 'never past the right end of the world');
        assert.ok(view.left <= scrollLeft && view.left + view.width >= scrollLeft + viewWidth, 'covers the view');
    }
});
