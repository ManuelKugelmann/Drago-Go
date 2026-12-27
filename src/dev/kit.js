// For the people who build the game: a dragon is put together out of its parts, as a 3D form that a finger turns. Opened by ?kit, from the page of all games
// and from every live dragon of the page of all dragons. Nothing here is linked for children.
import './lineup.css';
import './kit.css';
import { LinearSRGBColorSpace, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { wildLook } from '../care/wild.js';
import { CATEGORIES, SPECIES } from '../data/dragons.js';
import { asPainted } from '../dragons/kinds.js';
import { createForm, loadForm } from '../dragons/form/form.js';
import { formFor } from '../dragons/form/which.js';
import { PARTS, seedOf } from './dragon-axes.js';
import { anyLook, noteOf, without } from './kit-look.js';

const PAINTING = 1024, SHARP = 2, LINE = 1.3; // px of its painting; px of the picture for one of the screen at the most; how thick its contour is
const ROUND = 6; // seconds, as in painted/motion.js
const BY_FINGER = 0.011, NEAREST = 5, LOW = -0.35, HIGH = 1.2, HEAD = [0.08, 0.8], MIDDLE = [-0.12, 0.52], TALL = 1.32, WIDE = 1.45; // radians for a px; how much nearer than the whole dragon the eye comes; radians it looks down; heights: where its head is, its middle, how much is seen of it
const POSES = [['steht', 'stand', 0.3], ['geht', 'walk', 0.9], ['fliegt', 'fly', 0.9], ['sitzt', 'sit', 0.3], ['liegt', 'lie', 0.3]]; // rounds in a second
const SLIDES = [['Alter', 'growth', 0, 1], ['Futter', 'fed', 0, 1], ['Mund auf', 'talk', 0, 1], ['Atem', 'blows', 0, 1], ['Lächeln', 'smile', -0.01, 0.02], ['Lider zu', 'shut', 0, 1]], BUILDS = ['growth', 'fed']; // for these it is made anew

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
function key(text, run, pressed) {
    const button = Object.assign(make('button', 'secondary', text), { type: 'button' });
    if (pressed !== undefined) button.setAttribute('aria-pressed', String(pressed));
    button.addEventListener('click', run);
    return button;
}

/** choices: [[name, value]], run: gets the value that is chosen */
function list(name, choices, chosen, run) {
    const box = make('select', 'kit-list');
    box.setAttribute('aria-label', name);
    for (const [text, value] of choices) box.append(Object.assign(document.createElement('option'), { value, textContent: text, selected: value === chosen }));
    box.addEventListener('change', () => run(box.value));
    return box;
}

/** first: { species, look, seed }, the dragon it begins with */
export function openKit(first = {}) {
    const now = { species: first.species ?? 'frostling', look: { ...first.look }, seed: first.seed ?? seedOf(0), growth: 0.6, fed: 0.65, talk: 0, blows: 0, smile: 0, shut: 0, pose: POSES[0], part: PARTS[0].key };
    const page = make('div', 'lineup kit'), head = make('header', ''), stage = make('div', 'kit-stage'), canvas = make('canvas', ''), note = make('p', 'kit-note'), tools = make('div', 'kit-tools');
    for (const [name, value] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', 'Drachen-Baukasten']]) page.setAttribute(name, value);
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }), scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20), back = new Vector3(), middle = new Vector3();
    renderer.outputColorSpace = LinearSRGBColorSpace; // the shaders work in the colours of the painting
    let open = true, frame = 0, clock = 0, last = 0, turn = 0.6, down = 0.1, near = 1, form = null, shared = null, asked = 0, width = 1, height = 1;
    const held = new Map(); // fingers on the stage

    async function build() {
        const mine = ++asked, dragon = asPainted({ species: now.species, look: now.look, seed: now.seed }), name = formFor(dragon);
        if (!name) { note.textContent = 'Diesen Schmuck gibt es nur gemalt, nicht als Körper.'; return; }
        try {
            if (shared?.name !== `${name}-coarse`) {
                const next = await loadForm(name, PAINTING, { coarse: true });
                if (mine !== asked || !open) { next.dispose(); return; }
                drop();
                shared?.dispose();
                shared = next;
            }
            drop();
            form = createForm(shared, { dragon, growth: now.growth, fed: now.fed, fine: true });
            scene.add(form.group);
        } catch (error) { note.textContent = `Das ging nicht: ${error.message}`; }
    }
    function drop() {
        if (!form) return;
        scene.remove(form.group);
        form.dispose();
        form = null;
    }

    function draw(at) {
        if (!open) return;
        frame = requestAnimationFrame(draw);
        clock += Math.min(0.1, (at - last) / 1000);
        last = at;
        if (!form || document.hidden) return;
        const [, action, pace] = now.pose, closer = (near - 1) / (NEAREST - 1), half = Math.max(TALL, (WIDE * height) / width) / 2 / near;
        back.set(Math.cos(turn) * Math.cos(down), Math.sin(down), Math.sin(turn) * Math.cos(down));
        middle.set(...MIDDLE.map((value, i) => value + (HEAD[i] - value) * Math.min(1, closer * 2.5)), 0);
        if (action === 'fly') middle.y += 0.25;
        Object.assign(camera, { left: (-half * width) / height, right: (half * width) / height, top: half, bottom: -half });
        camera.position.copy(middle).addScaledVector(back, 8);
        camera.lookAt(middle);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        form.pose({ action, time: clock * pace, look: 0, talk: Math.max(now.talk, now.blows * 0.6), shut: now.shut, smile: now.smile });
        form.light({ width: width * renderer.getPixelRatio(), height: height * renderer.getPixelRatio(), line: LINE * renderer.getPixelRatio() * Math.min(1.8, Math.sqrt(near)), view: back });
        form.floats((clock / ROUND) % 1, { blows: now.blows, wind: action === 'fly' ? 0.7 : 0 });
        renderer.render(scene, camera);
        note.textContent = noteOf(now, renderer.info.render.triangles / 2);
    }
    const sizes = new ResizeObserver(() => {
        [width, height] = [Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight)];
        renderer.setPixelRatio(Math.min(SHARP, window.devicePixelRatio || 1));
        renderer.setSize(width, height, false);
    });

    const zoom = (much) => { near = Math.min(NEAREST, Math.max(1, near * much)); };
    const apart = () => { const [a, b] = [...held.values()]; return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
    stage.addEventListener('pointerdown', ({ pointerId, clientX: x, clientY: y }) => { held.set(pointerId, { x, y }); stage.setPointerCapture(pointerId); });
    stage.addEventListener('pointermove', ({ pointerId, clientX: x, clientY: y }) => {
        const finger = held.get(pointerId), was = apart();
        if (!finger) return;
        if (held.size < 2) { turn += (x - finger.x) * BY_FINGER; down = Math.min(HIGH, Math.max(LOW, down + (y - finger.y) * BY_FINGER)); }
        Object.assign(finger, { x, y });
        if (was) zoom(apart() / was);
    });
    for (const end of ['pointerup', 'pointercancel']) stage.addEventListener(end, ({ pointerId }) => held.delete(pointerId));
    stage.addEventListener('wheel', (event) => { event.preventDefault(); zoom(Math.exp(-event.deltaY * 0.0012)); }, { passive: false });

    function change(look) { now.look = look; build(); show(); }
    function show() {
        const kinds = list('Drachenart', SPECIES.map(({ id, name, category }) => [`${name} · ${CATEGORIES[category].name}`, id]), now.species, (value) => { now.species = value; build(); });
        const parts = list('Teil', PARTS.map(({ key: value, name }) => [now.look[value] ? `${name} •` : name, value]), now.part, (value) => { now.part = value; show(); });
        const copy = key('Kopieren', async () => { try { await navigator.clipboard.writeText(JSON.stringify({ species: now.species, look: now.look, growth: now.growth, fed: now.fed })); copy.textContent = 'Kopiert'; } catch { copy.textContent = 'Geht hier nicht'; } });
        const lists = make('div', 'kit-lists'), whole = make('div', 'dragons-row'), choices = make('div', 'dragons-row kit-choices'), poses = make('div', 'dragons-row'), slides = make('div', 'kit-slides');
        lists.append(kinds, parts);
        whole.append(key('Zufall', () => change(anyLook(PARTS))), key('Wie auf der Karte', () => { now.seed = Math.floor(Math.random() * 2 ** 32); change(wildLook(now.seed, now.species)); }), key('Wie gemalt', () => change({})), copy);
        const part = PARTS.find((one) => one.key === now.part);
        choices.append(key('eigene', () => change(without(now.look, part.key)), !now.look[part.key]), ...part.choices.map(([name, value]) => key(name, () => change({ ...now.look, [part.key]: value }), now.look[part.key] === value)));
        poses.append(...POSES.map((pose) => key(pose[0], () => { now.pose = pose; show(); }, now.pose === pose)), key('Kopf', () => { near = near > 1.5 ? 1 : 2.6; }));
        for (const [name, id, least, most] of SLIDES) {
            const label = make('label', 'kit-slide', name), slide = Object.assign(document.createElement('input'), { type: 'range', min: least, max: most, step: (most - least) / 50 });
            slide.value = now[id];
            slide.addEventListener('input', () => { now[id] = Number(slide.value); if (BUILDS.includes(id)) build(); });
            label.append(slide);
            slides.append(label);
        }
        tools.replaceChildren(lists, choices, poses, slides, whole);
    }

    const leave = key('Zurück', () => {
        open = false;
        cancelAnimationFrame(frame);
        sizes.disconnect();
        drop();
        shared?.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        page.remove();
    });
    leave.classList.add('lineup-close');
    head.append(make('h2', '', 'Drachen-Baukasten'), leave);
    stage.append(canvas, note);
    page.append(head, stage, tools);
    document.body.append(page);
    sizes.observe(stage);
    show();
    build();
    frame = requestAnimationFrame((at) => { last = at; draw(at); });
}
