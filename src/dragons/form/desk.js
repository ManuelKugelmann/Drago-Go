// One renderer for all dragons that are drawn from their 3D form into a picture (figure.js): a phone has room for few of them.
import { Color, LinearSRGBColorSpace, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { detail } from '../../fidelity.js';
import { littleRoom } from '../painted/sheets.js';
import { loadForm } from './form.js';

const PAINTING = { fine: 1024, plain: 512 }; // px of the painting of a form (with its smaller copies 5.6 MB and 1.4 MB): plain where there is little room, unless the device shows all there is
const RIM = 2; // px around a picture that are cleared with it: a copy that falls between two pixels takes some of its neighbours along, and there may still lie a larger dragon
const IDLE_MS = 4000, FIRST = 512, STEP = 256; // it clears itself when nothing was asked of it for so long; px its canvas has when something is drawn for the first time, and by which it grows: every time that holds up the page

/** Whether this device shows all there is: the finer net (finer.js). */
export const isFine = () => detail('scene') === 0;
let desk = null, forms = new Map(), guests = 0;

/** -> { renderer, scene, camera, kept: program -> the material it stays with } with a canvas of so many px or more; the picture lies at its lower left. */
export function deskOf(pixels) {
    if (desk?.cleared && desk.renderer.getContext().isContextLost()) { desk.renderer.dispose(); desk = null; } // taken away while nobody drew: a new one is ready sooner than that one is mended
    if (!desk) {
        const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
        renderer.outputColorSpace = LinearSRGBColorSpace;
        renderer.debug.checkShaderErrors = import.meta.env.DEV; // asking for them holds everything up for a quarter of a second
        renderer.setClearColor(new Color(0), 0);
        renderer.setScissorTest(true);
        desk = { renderer, scene: Object.assign(new Scene(), { matrixWorldAutoUpdate: false }), camera: new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 1, 9000), kept: new Map(), cleared: false, clears: 0 };
    }
    desk.cleared = false;
    clearTimeout(desk.clears);
    desk.clears = setTimeout(clear, IDLE_MS);
    const { renderer } = desk;
    if (Math.min(renderer.domElement.width, renderer.domElement.height) < pixels) { const side = Math.max(FIRST, Math.ceil(pixels / STEP) * STEP); renderer.setSize(side, side, false); }
    renderer.setViewport(0, 0, pixels, pixels);
    renderer.setScissor(0, 0, pixels + RIM, pixels + RIM);
    return desk;
}

/** The programs this body needs are made meanwhile: the first time that takes long, and nothing may stand still for it. Rejects where one of them does not work: the painting of a dragon is better than one without a skin. */
export async function compiled(body) {
    const { renderer, scene, camera, kept } = deskOf(1), gl = renderer.getContext();
    scene.add(body);
    const ready = renderer.compileAsync(body, camera, scene);
    scene.remove(body);
    await ready;
    if (!gl.isContextLost() && renderer.info.programs.some((one) => !kept.has(one) && one.isReady() && !gl.getProgramParameter(one.program, gl.LINK_STATUS))) throw new Error('A program for the dragons does not work here');
}

/** Programs take longest to get ready, and dragons with other wings, skins or lights have others. three.js drops one with the last material that has it: so one of each is kept, without its pictures.
 * -> whether it is this one */
function keep(material) {
    const known = desk.renderer.properties.get(material), { currentProgram: program } = known;
    if (!program || desk.kept.has(program)) return false;
    desk.kept.set(program, material);
    material.uniforms = known.uniforms = {};
    return true;
}

/** For whoever has time: the programs of these bodies are made one after the other, and stay. Only where a dragon is shown already and the graphics card makes them beside the page.
 * calm(): Promise of whether to go on, asked before each */
export async function compiledAhead(bodies, calm) {
    if (!desk?.renderer.extensions.has('KHR_parallel_shader_compile')) return;
    const done = stay();
    try {
        for (const body of bodies) {
            if (!await calm()) return;
            await compiled(body);
            if (!keep(body.material)) body.material.dispose();
        }
    } finally { done(); }
}

/** A form that is not needed any more. Its programs stay. */
export function putAway(form) {
    const spared = new Set();
    if (desk) form.group.traverse(({ material }) => { for (const one of [material ?? []].flat()) if (keep(one)) spared.add(one); });
    form.dispose(spared);
}

/** Somebody who draws now and again: the paintings stay. -> call it when that is over */
export function stay() {
    let here = true;
    guests += 1;
    return () => { if (here) { here = false; guests -= 1; } };
}

/** Nobody draws any more: the paintings and the large canvas go, they take the most room. The renderer and its programs stay: made anew they hold the page up for a second in the next place. */
function clear() {
    if (guests) { desk.clears = setTimeout(clear, IDLE_MS); return; }
    for (const asked of forms.values()) asked.then((form) => form.dispose(), () => {});
    forms = new Map();
    if (desk.renderer.domElement.width > FIRST) desk.renderer.setSize(FIRST, FIRST, false);
    desk.cleared = true;
}

/** What all dragons of this form share. */
export function filesOf(name) {
    if (!forms.has(name)) {
        const asked = loadForm(name, PAINTING[isFine() || !littleRoom() ? 'fine' : 'plain'], { coarse: true });
        forms.set(name, asked);
        asked.catch(() => forms.delete(name));
    }
    return forms.get(name);
}
