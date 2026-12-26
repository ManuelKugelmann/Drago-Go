// The pictures of a moving dragon taken from its 3D form, side by side on one canvas, as paintedStripSteps() makes them from its painting.
import { Color, LinearSRGBColorSpace, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { createForm, loadForm } from './form.js';
import { lidsAt } from './poses.js';

const TURNS = { side: -0.32, front: -Math.PI / 2 + 0.3, halfBack: 0.85, back: Math.PI / 2 }; // where it looks: 0 straight to the right, a little towards the eye so that both eyes are seen
const EYE = 0.16; // so far from above it is seen, radians
const SIZE = 0.86, FLYING = { size: 0.84, lower: 0.3 }; // how large it is against a painted one; in flight its wings need room above
const SUN = [0.3, 0.75, 0.75]; // from above, a little from in front of it: its face is in the light
const PAINTING = 512, INK = 1 / 190, LEAST = 0.55; // px of its painting; how thick its contour is, a share of the picture, and at least so many px
const IDLE_MS = 4000; // the renderer goes when nothing was asked of it for so long

// Small as it is here, the scales and hollows make it duller than its painting: so much brighter and more colourful it is shown.
const AIR = { uniforms: {}, code: 'vec3 airOver(vec3 c) { return mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.14) * 1.14; }' };

let desk = null, forms = new Map();
/** One renderer for all strips: a phone has room for few of them. */
function deskOf(pixels) {
    if (!desk) {
        const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
        renderer.outputColorSpace = LinearSRGBColorSpace;
        renderer.setClearColor(new Color(0), 0);
        desk = { renderer, scene: Object.assign(new Scene(), { matrixWorldAutoUpdate: false }), camera: new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 40), kept: null, leaves: 0 };
    }
    clearTimeout(desk.leaves);
    desk.leaves = setTimeout(leave, IDLE_MS);
    const { renderer } = desk;
    if (renderer.domElement.width !== pixels) renderer.setSize(pixels, pixels, false);
    return desk;
}
function leave() {
    for (const asked of forms.values()) asked.then((form) => form.dispose(), () => {});
    forms = new Map();
    desk.kept?.dispose();
    desk.renderer.dispose();
    desk.renderer.forceContextLoss();
    desk = null;
}
function filesOf(name) {
    if (!forms.has(name)) forms.set(name, loadForm(name, PAINTING, { coarse: true }));
    return forms.get(name);
}

/**
 * place: { floor, height } as shares of the picture, tall: how tall this one is beside a grown one, seconds: of one round, for its lids
 * -> { next(): paints one picture, whether more are to come; stride: of the picture's side, in one round of steps }; rejects when it cannot be shown
 */
export async function takeStrip(canvas, dragon, name, { frames, action = 'stand', view = 'side', growth, place, tall, seconds }) {
    const pixels = canvas.height, size = place.height * tall * SIZE, shared = await filesOf(name), form = createForm(shared, { dragon, growth, air: AIR }), towards = new Vector3(0, Math.sin(EYE), Math.cos(EYE)), fly = action === 'fly', scale = size * form.drawn * (fly ? FLYING.size : 1);
    let at = 0;
    form.shadow(false);
    form.group.scale.setScalar(scale);
    form.group.rotation.y = TURNS[view];
    const { renderer, scene, camera } = deskOf(pixels);
    scene.add(form.group);
    const ready = renderer.compileAsync(form.group, camera, scene);
    scene.remove(form.group);
    await ready;
    return {
        stride: action === 'walk' ? form.stride * scale : 0,
        next() {
            const { renderer, scene, camera } = deskOf(pixels), share = at / frames;
            form.group.position.set(0, fly ? -FLYING.lower * scale : 0, 0);
            camera.position.set(0, place.floor - 0.5, 0).addScaledVector(towards, 20);
            camera.lookAt(0, place.floor - 0.5, 0);
            camera.updateMatrixWorld();
            scene.add(form.group);
            form.pose({ action, time: action === 'stand' ? share * seconds : share, shut: action === 'stand' ? lidsAt(share * seconds) : 0 });
            form.light({ width: pixels, height: pixels, line: Math.max(LEAST, pixels * INK), view: towards, sun: SUN });
            renderer.render(scene, camera);
            scene.remove(form.group);
            canvas.getContext('2d').drawImage(renderer.domElement, at * pixels, 0);
            at += 1;
            if (at === frames) { desk.kept?.dispose(); desk.kept = form; } // one stays: with it its shaders, which take longest
            return at < frames;
        },
    };
}
