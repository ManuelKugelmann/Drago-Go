// Dragons as 3D forms on a canvas of their own, seen as a scene sees the place where they stand: a stage (scene3d/stage.js) shows it as the picture of its live dragon.
import { LinearSRGBColorSpace, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';

const NEAR = 0.5, FAR = 60;
const MIDDLE = 0.25; // its feet from the middle of its length, heights
const BEHIND = 1.3, CLOSER = 1.15; // several: the second row is so far behind, and all are a little smaller than their share

/**
 * forms: of form.js, createForm. room: { wide, tall } what the canvas shows, world units, below: how much of that lies under the feet, a share. size: how large a dragon is there. shadow: it brings its own, the place lays none.
 * eye: where the scene's eye is, from the feet. -> { canvas, fit(px of its height), paint({ turn, aside, sun, lamps, line, ...what pose() wants }), dispose() }
 */
export function createSeen(forms, { room: { wide, tall }, below, size, eye, shadow = false }) {
    const canvas = document.createElement('canvas'), renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: true }); // the stage takes the picture when it wants
    renderer.outputColorSpace = LinearSRGBColorSpace;
    const scene = new Scene(), camera = new PerspectiveCamera(), view = new Vector3(), rows = forms.length > 1 ? 2 : 1, columns = Math.ceil(forms.length / rows), share = rows > 1 ? CLOSER / columns : 1;
    forms.forEach((form, i) => {
        form.shadow(shadow);
        form.group.scale.setScalar(size * share);
        form.spot = [((i % columns) - (columns - 1) / 2) * (wide / columns), 0, -Math.floor(i / columns) * BEHIND];
        scene.add(form.group);
    });

    return {
        canvas,
        fit(high) { const across = Math.round((high * wide) / tall); if (canvas.width !== across || canvas.height !== high) renderer.setSize(across, high, false); },
        paint({ turn, aside = 0, sun, lamps = [], line, time, ...pose }) {
            const [x, y, z] = [eye[0] + aside, eye[1], eye[2]], near = NEAR / z;
            camera.position.set(x, y, z);
            // the canvas is a window upright through the feet, the eye looks straight ahead at it: so the paws stand on the ground of the place
            camera.projectionMatrix.makePerspective((-wide / 2 - x) * near, (wide / 2 - x) * near, (tall * (1 - below) - y) * near, (-tall * below - y) * near, NEAR, FAR);
            camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
            view.set(x, y - size * 0.7, z).normalize();
            forms.forEach((form, i) => {
                form.group.position.set(...form.spot);
                form.group.rotation.y = turn - Math.PI / 2;
                form.group.translateX(MIDDLE * size * share);
                form.pose({ ...pose, time: time + i * 0.37 });
                form.light({ width: canvas.width, height: canvas.height, line, view, sun, lamps });
            });
            renderer.render(scene, camera);
        },
        dispose() { for (const form of forms) { scene.remove(form.group); form.dispose(); } renderer.dispose(); renderer.forceContextLoss(); },
    };
}
