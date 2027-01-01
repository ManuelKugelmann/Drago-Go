// Where the time goes when a 3D dragon is drawn for the first time: in the making of its programs or in the first drawing with them, and whether that hangs on the smoothed edges of its canvas.
// One dragon, five ways, every time with programs that have never been made before. Nothing of the game runs, nothing is stored or sent.
import './tempo.css';
import { Color, LinearSRGBColorSpace, OrthographicCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
import { SPECIES } from '../data/dragons.js';
import { deviceNote } from '../device.js';
import { formFor } from '../dragons/form/which.js';
import { asPainted } from '../dragons/kinds.js';
import { filesOf } from '../dragons/form/desk.js';
import { airOf, forgetPrograms } from '../dragons/form/figure.js';
import { createForm } from '../dragons/form/form.js';
import { netReady } from '../dragons/form/nets.js';
import { coloursReady } from '../dragons/form/tint.js';
import { takePlace } from '../dragons/form/turns.js';

const SIDE = 512, REST_MS = 8000, GROWTH = 0.5;
const WAYS = [
    { name: 'A weich, sofort', smooth: true, rest: 0 },
    { name: 'B weich, nach 8 s', smooth: true, rest: REST_MS },
    { name: 'C hart, sofort', smooth: false, rest: 0 },
    { name: 'D hart, nach 8 s', smooth: false, rest: REST_MS },
    { name: 'E Ziel mit 4 Punkten, nach 8 s', smooth: false, target: true, rest: REST_MS },
];
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const whole = (ms) => Math.round(ms);

/** The longest that one picture of the screen stood, from now until it is asked. */
function watch() {
    let last = null, most = 0, on = true;
    requestAnimationFrame(function picture(at) { if (last !== null) most = Math.max(most, at - last); last = at; if (on) requestAnimationFrame(picture); });
    return async () => { await new Promise((go) => { requestAnimationFrame(() => requestAnimationFrame(go)); }); on = false; return most; };
}

async function measure({ smooth, target, rest }, { dragon, shared, net }) {
    forgetPrograms(Math.random());
    const renderer = new WebGLRenderer({ antialias: smooth, alpha: true, powerPreference: 'low-power' }), scene = new Scene(), camera = new OrthographicCamera(-SIDE / 2, SIDE / 2, SIDE / 2, -SIDE / 2, 1, 9000);
    Object.assign(renderer, { outputColorSpace: LinearSRGBColorSpace });
    renderer.debug.checkShaderErrors = false;
    renderer.setClearColor(new Color(0), 0);
    renderer.setSize(SIDE, SIDE, false);
    const form = createForm(shared, { dragon, growth: GROWTH, fed: 1, air: airOf(), net }), paper = target ? new WebGLRenderTarget(SIDE, SIDE, { samples: 4 }) : null, point = new Uint8Array(4), gl = renderer.getContext();
    form.group.scale.setScalar(SIDE * 0.4);
    form.group.position.y = -SIDE * 0.3;
    camera.position.set(0, 0, 4000);
    form.pose({});
    form.light({ width: SIDE, height: SIDE, line: 1, view: new Vector3(0, 0, 1) });
    scene.add(form.group);
    const begun = performance.now(), before = watch();
    await renderer.compileAsync(form.group, camera, scene);
    const ready = performance.now() - begun;
    await wait(rest);
    const stoodBefore = await before(), stood = watch(), programs = renderer.info.programs.length;
    await wait(50);
    const meshes = [], all = [];
    form.group.traverse((one) => { if (one.isMesh) { meshes.push(one); all.push(...[one.material].flat()); } });
    const drawn = (only) => {
        for (const one of all) one.visible = one === only;
        const from = performance.now();
        renderer.setRenderTarget(paper);
        renderer.render(scene, camera);
        if (paper) renderer.readRenderTargetPixels(paper, 0, 0, 1, 1, point); else gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, point);
        return performance.now() - from;
    };
    const first = all.map(drawn), again = all.map(drawn), longest = await stood();
    form.dispose();
    paper?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    return { ready, first, again: again.reduce((sum, one) => sum + one, 0), longest, stoodBefore, programs };
}

const line = ({ name }, { ready, first, again, longest, stoodBefore, programs }) => `${name}: ${programs} Programme, fertig gemeldet nach ${whole(ready)} ms (Bild stand ${whole(stoodBefore)}); erstes Zeichnen ${first.map(whole).join(' + ')} = ${whole(first.reduce((sum, one) => sum + one, 0))} ms (Bild stand ${whole(longest)}), zweites ${whole(again)} ms`;

const shield = make('div', 'tempo'), sheet = make('div', 'tempo-sheet'), go = make('button', '', 'Messen'), note = make('p', 'tempo-note', 'Misst eine Minute lang, woran der erste 3D-Drache hängt. Der Bildschirm kann dabei stehen bleiben. Bitte nicht berühren.');
sheet.append(make('h2', '', 'Der erste Drache'), note, go);
shield.append(sheet);
document.body.append(shield);
go.type = 'button';
go.addEventListener('click', async () => {
    go.hidden = true;
    const lines = [`Erster Drache (${__BUILD__})`, ...deviceNote()];
    try {
        const { id: species, category, subject } = SPECIES.find(({ id }) => id === 'frostling'), dragon = asPainted({ id: 'first', species, name: '', category, subject, seed: 20261229, growth: GROWTH }), place = takePlace();
        note.textContent = 'Lädt ...';
        const shared = await filesOf(formFor(dragon));
        await coloursReady(dragon, place);
        const net = await netReady(shared, dragon, { growth: GROWTH, fed: 1, fine: false });
        for (const [i, way] of WAYS.entries()) {
            note.textContent = `Misst ${i + 1} von ${WAYS.length}. Bitte nicht berühren.`;
            await wait(600);
            lines.push(line(way, await measure(way, { dragon, shared, net })));
        }
    } catch (error) { lines.push(`Ging nicht: ${error.stack ?? error}`); }
    note.textContent = lines.join('\n');
    const pass = make('button', '', navigator.share ? 'Teilen' : 'Kopieren');
    pass.type = 'button';
    pass.addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ text: lines.join('\n') }); else { await navigator.clipboard.writeText(lines.join('\n')); pass.textContent = 'Kopiert'; } } catch (error) { if (error.name !== 'AbortError') pass.textContent = 'Bitte markieren'; } });
    sheet.append(pass);
});
