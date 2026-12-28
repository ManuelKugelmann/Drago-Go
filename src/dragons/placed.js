// Which live pictures of dragons carry the colours of their place already (option `place` of canvas.js): a 3D form does, the painting that
// stands in for it while it is on the way does not. A scene lays them on the others (form: 'tint' of scene3d/stage.js), on none twice.
const placed = new WeakSet();

/** What was painted on this canvas just now has them, or not. */
export function notePlaced(canvas, has) { if (has) placed.add(canvas); else placed.delete(canvas); }
/** For the sheet of a scene that shows this canvas: what is left to do about the colours of the place. */
export const tintFor = (canvas) => (placed.has(canvas) ? null : 'tint');
