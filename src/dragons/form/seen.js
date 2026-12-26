// Dragons as 3D forms on a canvas of their own, seen as a scene sees the place where they stand: a stage (scene3d/stage.js) shows it as the picture of its live dragon.
import { LinearSRGBColorSpace, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';

const NEAR = 0.5, FAR = 60;
const MIDDLE = 0.25, FORE = 0.2; // its feet from the middle of its length, and its forepaws from there, heights
const BEHIND = 1.3, CLOSER = 1.15; // several in one picture: the second row is so far behind, and all are a little smaller than their share

/**
 * forms: of form.js, createForm. room: { wide, tall } what the canvas shows, world units, below: how much of that lies under the feet, a share. size: how large a dragon is there. shadow: it brings its own, the place lays none.
 * apart: every one is a picture of its own, for a place of its own. sides: 1 or -1 for each, the way it is turned.
 * eye: where the scene's eye is, from the feet. -> { canvas, fit(px of its height, or of each one's), paint({ turn, aside, sun, lamps, line, ...what pose() wants; for those that are apart atOnce: so many, the others wait for their turn, handOver(i, { canvas, across, up }): take this one's picture now, the canvas is so many times wider and higher than it }), dispose() }
 */
export function createSeen(forms, { room: { wide, tall }, below, size, eye, shadow = false, apart = false, sides = [] }) {
    const canvas = document.createElement('canvas'), renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: true }); // the stage takes the picture when it wants
    renderer.outputColorSpace = LinearSRGBColorSpace;
    renderer.debug.checkShaderErrors = import.meta.env.DEV; // see desk.js
    const scene = Object.assign(new Scene(), { matrixWorldAutoUpdate: false }), camera = new PerspectiveCamera(), view = new Vector3(), rows = forms.length > 1 && !apart ? 2 : 1, columns = apart ? 1 : Math.ceil(forms.length / rows), share = rows > 1 ? CLOSER / columns : 1;
    forms.forEach((form, i) => {
        form.shadow(shadow);
        form.group.scale.setScalar(size * share);
        form.spot = apart ? [0, 0, 0] : [((i % columns) - (columns - 1) / 2) * (wide / columns), 0, -Math.floor(i / columns) * BEHIND];
        scene.add(form.group);
    });

    let sizes = [], first = 0; // apart: how large each one's picture is, px; whose turn it is
    /** One canvas for all of them: each is drawn alone at the middle of its lower edge, as large as it is seen, and handed over before the next one comes. */
    function drawApart(i, handOver) {
        const { width, height } = sizes[i];
        forms.forEach((other, k) => { other.group.visible = k === i; });
        renderer.setViewport((canvas.width - width) / 2, 0, width, height);
        renderer.render(scene, camera);
        handOver(i, { canvas, across: canvas.width / width, up: canvas.height / height });
    }

    return {
        canvas,
        fit(...highs) {
            const across = (high) => Math.round((high * wide) / tall), most = Math.max(...highs);
            if (canvas.width !== across(most) || canvas.height !== most) renderer.setSize(across(most), most, false);
            sizes = highs.map((high) => ({ width: across(high), height: high }));
        },
        paint({ turn, look = 0, gaze = [0, 0], aside = 0, sun, lamps = [], line, atOnce = forms.length, handOver, time, ...pose }) {
            const [x, y, z] = [eye[0] + aside, eye[1], eye[2]], near = NEAR / z;
            camera.position.set(x, y, z);
            // the canvas is a window upright through the feet, the eye looks straight ahead at it: so the paws stand on the ground of the place
            camera.projectionMatrix.makePerspective((-wide / 2 - x) * near, (wide / 2 - x) * near, (tall * (1 - below) - y) * near, (-tall * below - y) * near, NEAR, FAR);
            camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
            view.set(x, y - size * 0.7, z).normalize();
            const now = apart ? Array.from({ length: Math.min(atOnce, forms.length) }, (_, k) => (first + k) % forms.length) : forms.map((_, i) => i);
            first = (first + now.length) % forms.length;
            for (const i of now) {
                const form = forms[i], { width, height } = apart ? sizes[i] : canvas;
                const side = sides[i] ?? 1;
                form.group.position.set(form.spot[0], 0, form.spot[2] - (MIDDLE + FORE) * size * share * Math.cos(turn)); // its forepaws stand where the painted one has its feet, the rest is behind them
                form.group.rotation.y = turn * side - Math.PI / 2;
                form.group.translateX(MIDDLE * size * share);
                form.pose({ ...pose, look: look * side, gaze: [gaze[0] * side, gaze[1]], time: time + i * 0.37 });
                form.light({ width, height, line: line * (height / canvas.height), view, sun, lamps });
                if (apart) drawApart(i, handOver);
            }
            if (!apart) renderer.render(scene, camera);
        },
        dispose() { for (const form of forms) { scene.remove(form.group); form.dispose(); } renderer.dispose(); renderer.forceContextLoss(); },
    };
}
