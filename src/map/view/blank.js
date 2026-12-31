// The map on a device that cannot draw it (no WebGL 2, or the graphics fail to start): the hill of the start screen lies
// there instead (.map-hill in style.css), and the dragons, the garden and the goals beside the map are there. It offers what solid.js describes.
export function createView(container, { on }) {
    const nothing = () => {}, hill = document.createElement('div');
    hill.className = 'map-hill';
    container.append(hill);
    // the game may ask at once
    queueMicrotask(() => { on.missing('never'); on.ready(); on.shown(); });
    return {
        pad: container,
        under: () => null,
        around: () => ({ ways: [], houses: [], water: [] }),
        rise: () => 0,
        placeAt: () => null,
        pois: () => null,
        stand: (element, place) => ({ set: nothing, animate: nothing, embody: async () => false, roam: nothing, settled: () => false, come: nothing, drop: nothing, hush: nothing, place: () => place, remove: nothing }),
        center: nothing, lookTo: nothing, camp: nothing, reach: nothing, weather: nothing, turn: nothing, ease: nothing, above: () => false, sees: () => true, free: () => true
    };
}
