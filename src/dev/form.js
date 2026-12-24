// For the people who build the game: a dragon as a 3D form (src/dragons/form/), on trial. A finger turns it, and the page tells how smoothly it runs.
// Opened by ?form in the address. Nothing here is linked for children.
import './lineup.css';
import './dragons.css';
import './form.css';
import { PerspectiveCamera, Scene, LinearSRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { deviceNote } from '../device.js';
import { mountDragon } from '../dragons/canvas.js';
import { createForm, loadForm } from '../dragons/form/form.js';
import { lidsAt } from '../dragons/form/poses.js';
import { paceLine, paceOf } from './pace-note.js';

const BODIES = [['lang', 'frostling-long'], ['aufrecht', 'frostling-upright'], ['wie bisher', null]];
const PAINTINGS = [['2048', 2048], ['1024', 1024]]; // px of the side
const ACTIONS = [['steht', 'stand'], ['geht', 'walk'], ['fliegt', 'fly']], MANY = [1, 4, 8];
const TODAY = { species: 'frostling', category: 'ice', seed: 1 };
const FACINGS = ['front', 'right', 'backRight', 'back', 'backLeft', 'left']; // of the painted one, for a turn of 0, 60 ... degrees
const SHARP = 2, LINE = 1.1; // px of the picture for one of the screen at the most; width of the contour in px of the screen
const APART = 1.75, MIDDLE = 0.25, EYE_FAR = 7; // heights of a dragon: from one to the next, its feet from the middle of its length, the eye from it
const HIGH = { fly: 0.75 }, MID = 0.5; // the eye looks at this height of the scene
const PACE = { stand: 1, walk: 0.9, fly: 0.9 };
const BY_FINGER = 0.011, SLOW = 0.4; // radians for a px, and a second while nobody touches it
const LOWEST = -0.05, HIGHEST = 1.1;
const FORGET = 200, SETTLE_MS = 700, MEASURE_MS = 4000;

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export function openForm() {
    const page = make('div', 'lineup form-page'), head = make('header', ''), stage = make('div', 'form-stage'), canvas = make('canvas', ''), today = make('div', 'form-today'), note = make('p', 'form-note', 'Lädt …');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', 'Drache in 3D');
    stage.append(canvas, today);
    const now = { body: BODIES[0][1], action: 'walk', many: 1, most: 2048, skin: false, talk: false }, rows = [];
    let turn = 0.8, pitch = 0.2, held = null, facing = null, dragons = [], shared = null, painted = null, open = true, frame = 0, last = 0, clock = 0, gaps = [], spent = [], measured = '';

    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = LinearSRGBColorSpace; // the shaders work in the colours of the painting
    const scene = new Scene(), camera = new PerspectiveCamera(20, 1, 0.1, 60), view = new Vector3();
    let width = 1, height = 1, ratio = 1;

    function look() {
        const columns = Math.min(now.many, width > height ? 4 : 2), rowsDeep = Math.ceil(now.many / columns), up = Math.max(pitch, now.many > 1 ? 0.45 : LOWEST);
        const wide = columns * APART + 0.25, high = 1.5 + (rowsDeep - 1) * APART * Math.sin(up), room = Math.max(high, (wide * height) / width), far = EYE_FAR + rowsDeep * APART;
        dragons.forEach((dragon, i) => dragon.group.position.set(((i % columns) - (columns - 1) / 2) * APART, 0, ((rowsDeep - 1) / 2 - Math.floor(i / columns)) * APART));
        view.set(0, Math.sin(up), Math.cos(up));
        camera.fov = (2 * Math.atan(room / 2 / far) * 180) / Math.PI;
        camera.aspect = width / height;
        camera.position.copy(view).multiplyScalar(far);
        camera.position.y += HIGH[now.action] ?? MID;
        camera.lookAt(0, HIGH[now.action] ?? MID, 0);
        camera.updateProjectionMatrix();
    }
    function measureStage() {
        [width, height] = [Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight)];
        ratio = Math.min(SHARP, window.devicePixelRatio || 1);
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
    }
    const sizes = new ResizeObserver(measureStage);
    sizes.observe(stage);

    function draw() {
        const towards = Math.atan2(Math.sin(turn), Math.cos(turn)), gaze = Math.abs(towards) < 2 ? Math.max(-0.9, Math.min(0.9, towards)) : 0; // it looks at who looks at it, if it can
        look();
        dragons.forEach((dragon, i) => {
            const own = clock * PACE[now.action] + i * 0.37;
            dragon.group.rotation.y = turn - Math.PI / 2;
            dragon.group.translateX(MIDDLE);
            dragon.pose({ action: now.action, time: own, look: gaze, talk: now.talk ? Math.max(0, Math.sin(clock * 11 + i)) * 0.8 : 0, shut: lidsAt(clock + i) });
            dragon.light({ width: width * ratio, height: height * ratio, line: LINE * ratio, view });
        });
        renderer.render(scene, camera);
    }
    function picture(at) {
        if (!open) return;
        frame = requestAnimationFrame(picture);
        const gap = at - last;
        last = at;
        if (document.hidden || gap > 1000) return;
        if (!held) turn += (SLOW * gap) / 1000;
        clock += gap / 1000;
        gaps.push(gap);
        if (painted) {
            const seen = FACINGS[((Math.round((turn / Math.PI) * 3) % 6) + 6) % 6];
            if (seen !== facing) painted.set({ facing: facing = seen });
        }
        else if (dragons.length) {
            const from = performance.now();
            draw();
            spent.push(performance.now() - from);
        }
        if (gaps.length > FORGET * 4) { gaps = gaps.slice(-FORGET); spent = spent.slice(-FORGET); }
    }
    const pace = (count) => paceOf(gaps.slice(-count), spent.slice(-count));

    function empty() {
        for (const dragon of dragons.splice(0)) { scene.remove(dragon.group); dragon.dispose(); }
        painted?.destroy();
        painted = facing = null;
        today.replaceChildren();
    }
    /** What the keys say, for the dragons that are there. */
    function apply() {
        for (const dragon of dragons) dragon.skin(now.skin);
        painted?.action(now.talk ? 'talk' : now.action === 'walk' ? 'walk' : 'stand');
    }
    async function show() {
        const wanted = now.body, { most } = now;
        empty();
        canvas.hidden = !wanted;
        if (wanted && (shared?.name !== wanted || shared.most !== most)) {
            const form = await loadForm(wanted, most);
            if (!open || now.body !== wanted || now.most !== most) { form.dispose(); return; }
            shared?.form.dispose();
            shared = { name: wanted, most, form };
        }
        empty();
        if (wanted) {
            dragons = Array.from({ length: now.many }, () => createForm(shared.form));
            for (const dragon of dragons) scene.add(dragon.group);
        } else painted = mountDragon(today, TODAY, { growth: 0.5, ground: true });
        apply();
        gaps = [];
        spent = [];
    }
    function row(name, choices, id) {
        const line = make('div', 'dragons-row'), keys = choices.map(([text, value]) => {
            const button = make('button', 'secondary', text);
            button.type = 'button';
            button.addEventListener('click', () => { now[id] = value; measured = ''; press(); if (['body', 'many', 'most'].includes(id)) show().catch(fail); else apply(); });
            return [button, value];
        });
        line.append(make('strong', '', name), ...keys.map(([button]) => button));
        rows.push(() => keys.forEach(([button, value]) => button.setAttribute('aria-pressed', String(now[id] === value))));
        return line;
    }
    const press = () => rows.forEach((refresh) => refresh());
    const fail = (error) => { note.textContent = `Das ging nicht: ${error.message}`; };

    const measure = make('button', 'secondary', 'Messen'), copy = make('button', 'secondary', 'Kopieren'), leave = make('button', 'lineup-close secondary', 'Zurück');
    for (const button of [measure, copy, leave]) button.type = 'button';
    measure.addEventListener('click', async () => {
        measure.disabled = true;
        const before = { ...now }, lines = [];
        try {
            for (const many of now.body ? MANY : [1]) {
                now.many = many;
                press();
                await show();
                await wait(SETTLE_MS);
                gaps = [];
                spent = [];
                await wait(MEASURE_MS);
                if (!open) return;
                const found = paceOf(gaps, spent);
                if (found) lines.push(paceLine(many === 1 ? '1 Drache' : `${many} Drachen`, found));
            }
            measured = lines.join('\n');
            now.many = before.many;
            press();
            await show();
        } catch (error) { fail(error); } finally { measure.disabled = false; }
    });
    copy.addEventListener('click', async () => {
        const body = BODIES.find(([, file]) => file === now.body)[0];
        try { await navigator.clipboard.writeText([`Drago-Go ${__VERSION__} (${__BUILD__}), Drache in 3D, ${body}`, ...deviceNote(), note.textContent].join('\n')); copy.textContent = 'Kopiert'; } catch { copy.textContent = 'Bitte markieren'; }
    });
    leave.addEventListener('click', () => {
        open = false;
        cancelAnimationFrame(frame);
        clearInterval(telling);
        sizes.disconnect();
        empty();
        shared?.form.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        page.remove();
    });
    const telling = setInterval(() => { const found = pace(FORGET); if (found && !measure.disabled) note.textContent = measured || paceLine('Gerade', found); else if (measure.disabled) note.textContent = 'Misst, bitte nicht berühren …'; }, 500);

    stage.addEventListener('pointerdown', ({ pointerId, clientX: x, clientY: y }) => { if (held) return; held = { pointerId, x, y }; stage.setPointerCapture(pointerId); });
    stage.addEventListener('pointermove', ({ pointerId, clientX: x, clientY: y }) => {
        if (held?.pointerId !== pointerId) return;
        turn += (x - held.x) * BY_FINGER;
        pitch = Math.min(HIGHEST, Math.max(LOWEST, pitch + (y - held.y) * BY_FINGER));
        Object.assign(held, { x, y });
    });
    for (const end of ['pointerup', 'pointercancel']) stage.addEventListener(end, ({ pointerId }) => { if (held?.pointerId === pointerId) held = null; });

    head.append(measure, copy, leave);
    const keys = make('div', 'form-keys');
    keys.append(row('Körper', BODIES, 'body'), row('Er', ACTIONS, 'action'), row('Haut', [['glatt', false], ['Schuppen', true]], 'skin'), row('Bild', PAINTINGS, 'most'), row('Mund', [['zu', false], ['spricht', true]], 'talk'), row('Wie viele', MANY.map((many) => [String(many), many]), 'many'));
    page.append(head, stage, note, keys);
    document.body.append(page);
    press();
    measureStage();
    show().catch(fail);
    frame = requestAnimationFrame((at) => { last = at; picture(at); });
}
