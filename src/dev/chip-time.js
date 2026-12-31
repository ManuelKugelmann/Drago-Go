// How long the graphics chip draws at the 3D canvases of one picture, for ?tempo: a screen shows 60 pictures a second at the most, however much time the chip has left. What it takes on a stronger phone tells
// how a weaker one will do. After every drawing it is waited for, so the game runs less smoothly meanwhile. What is drawn flat
// (Drachenflug, Obstsalat, the book) and how the page is put together cannot be asked for and is not in it.
const DRAWS = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'];

/** watch: () -> a promise of how many pictures the screen showed; it is measured until then. -> { each: ms of drawing for each of them, all canvases together, share: of the time, 0..1: a place that is drawn 30 times a second keeps the chip less busy than one that is with every picture } */
export async function chipTime(watch) {
    const all = WebGL2RenderingContext.prototype, own = DRAWS.map((name) => all[name]), begun = new Map(), point = new Uint8Array(4);
    let spent = 0;
    const ask = (gl) => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, point); return performance.now(); }; // one point of the canvas comes only when everything is drawn
    function finish(gl) {
        const target = gl.getParameter(gl.FRAMEBUFFER_BINDING);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const drawn = ask(gl), asked = ask(gl) - drawn; // the second time nothing is left to draw: so long takes the asking itself
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        spent += Math.max(0, drawn - begun.get(gl) - asked);
        begun.delete(gl);
    }
    DRAWS.forEach((name, i) => {
        all[name] = function draw(...how) {
            if (!begun.has(this)) { begun.set(this, performance.now()); queueMicrotask(() => finish(this)); } // when all of this picture has been asked for
            own[i].apply(this, how);
        };
    });
    try {
        const from = performance.now(), pictures = await watch();
        return { each: spent / Math.max(1, pictures), share: spent / (performance.now() - from) };
    } finally { DRAWS.forEach((name, i) => { all[name] = own[i]; }); }
}
