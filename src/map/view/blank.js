// The map on a device that cannot draw it (no WebGL 2, or the graphics fail to start): nothing is to be seen, but the
// dragons, the garden and the goals beside the map are there. It offers what solid.js describes.
export function createView(container, { on }) {
    const nothing = () => {};
    // the game may ask at once
    queueMicrotask(() => { on.missing('never'); on.ready(); });
    return {
        pad: container,
        under: () => null,
        around: () => ({ ways: [], houses: [], water: [] }),
        pois: () => null,
        stand: () => ({ set: nothing, animate: nothing, move: nothing, remove: nothing }),
        center: nothing, reach: nothing, turn: nothing, ease: nothing
    };
}
