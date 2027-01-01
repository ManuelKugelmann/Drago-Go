// The things in a scene are drawn there; what a finger touches is a button of the page over each of them (src/scene3d/props.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { camera } from '../src/scene3d/maths.js';
import { createProps } from '../src/scene3d/props.js';

const WIDE = 400, HIGH = 800, box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
const eye = (x) => camera({ eye: [x, 2.6, 4.4], target: [x, 1, -2], fovY: 1, aspect: WIDE / HIGH });

/** A button of the page whose style sheet shifts it by `own`, and what became of that after the view has leant by `leans`. -> [across, down], as `translate` says it */
function shiftedBy(own, leans) {
    const svg = { getBoundingClientRect: () => box(150, 500, 100, 150), viewBox: { baseVal: { y: -100, height: 110 } } };
    const button = { style: { translate: '' }, classList: { add() {} }, textContent: 'Drachenbuch', isConnected: true, querySelector: () => svg, getBoundingClientRect: () => box(150, 500, 100, 150) };
    globalThis.getComputedStyle = (node) => ({ translate: node.style.translate || own });
    const props = createProps({}, { clientWidth: WIDE, clientHeight: HIGH, getBoundingClientRect: () => box(0, 0, WIDE, HIGH) }, () => null);
    for (let n = 0; n < 2; n++) { // laid again after a lean it does not go further and further
        props.lay([button], eye(0), new Map([[button, { at: [0, 0, 0] }]]));
        props.follow(eye(leans));
    }
    return button.style.translate;
}

test('a button goes along with its thing from where the page has put it: in a cavern half its width and its height lie in that', () => {
    assert.equal(shiftedBy('-50% -186.6px', 0), 'calc(-50% + 0px) calc(-186.6px + 0px)');
    const [, across] = shiftedBy('-50% -186.6px', 0.05).match(/^calc\(-50% \+ (-[\d.]+)px\) calc\(-186\.6px \+ -?[\d.]+px\)$/);
    assert.ok(across < -1 && across > -40, across);
});

test('one that is not shifted, as at a meeting, only goes along', () => {
    assert.equal(shiftedBy('none', 0), 'calc(0px + 0px) calc(0px + 0px)');
    assert.match(shiftedBy('none', 0.05), /^calc\(0px \+ -[\d.]+px\) calc\(0px \+ -?[\d.]+px\)$/);
});
