// A graphics driver may build a program only while something is drawn with it for the first time (Vulkan does), however long ago it was linked, and the whole screen stands still for that.
// So before a new body is seen it is drawn with one new program after the other, and the screen gets a picture in between: several short stops instead of one long one.
const REST_MS = 16, LONGEST_MS = 12_000; // LONGEST_MS: so long the next picture is waited for, a place that lies under another screen draws none, and so long the graphics card
const rest = (ms = REST_MS) => new Promise((go) => { setTimeout(go, ms); });
const known = new WeakMap(); // renderer -> { drawn: programs something was drawn with, line: Promise, whoever comes next waits for it: bodies that come together have the same programs }

/** All that was asked of the graphics card so far is done. */
async function passed(gl) {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), since = performance.now();
    gl.flush();
    do await rest(); while (!gl.isContextLost() && gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - since < LONGEST_MS);
    gl.deleteSync(sync);
}

async function oneByOne(renderer, body, drawn, draw) {
    const parts = [], shown = body.visible;
    body.visible = true;
    body.traverseVisible((mesh) => { if (mesh.isMesh) for (const material of [mesh.material].flat()) if (material.visible) parts.push({ mesh, material, program: renderer.properties.get(material).currentProgram }); });
    try {
        for (const { mesh, material, program } of parts) {
            if (!program || drawn.has(program)) continue;
            for (const one of parts) one.material.visible = one.material === material;
            const done = new Promise((go) => { mesh.onAfterRender = () => go(true); });
            draw();
            if (!await Promise.race([done, rest(LONGEST_MS)])) return; // then the rest is drawn all at once, as soon as it is seen
            delete mesh.onAfterRender;
            drawn.add(program);
            await passed(renderer.getContext());
        }
    } finally {
        body.visible = shown;
        for (const { mesh, material } of parts) { material.visible = true; delete mesh.onAfterRender; }
    }
}

/** body: its programs are linked, and nothing of it can be seen yet. draw(): draws it where it will be seen, at once or with the next picture there. */
export function drawnOneByOne(renderer, body, draw) {
    const here = known.get(renderer) ?? known.set(renderer, { drawn: new WeakSet(), line: Promise.resolve() }).get(renderer);
    return (here.line = here.line.then(() => oneByOne(renderer, body, here.drawn, draw)).catch(console.warn));
}
