// For the people who build the game: a dragon as a 3D form (src/dragons/form/), on trial. A finger turns it, and the page tells how smoothly it runs.
// Opened by ?form in the address. Nothing here is linked for children.
import './lineup.css';
import './form.css';
import { PerspectiveCamera, Scene, LinearSRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { DRAGON_FORMS, MATCHED_FORMS } from '../data/dragonForms.js';
import { deviceNote } from '../device.js';
import { wildLook } from '../care/wild.js';
import { mountDragon } from '../dragons/canvas.js';
import { createForm, loadForm } from '../dragons/form/form.js';
import { lidsAt } from '../dragons/form/poses.js';
import { coloursReady } from '../dragons/form/tint.js';
import { openFormPlace } from './form-place.js';
import { foldKey, make } from './menu.js';
import { paceLine, paceOf } from './pace-note.js';

const GAME = 'game', ALL = 'all', BODIES = [['wie im Spiel', GAME], ['Versuche', ALL], ...DRAGON_FORMS.map(({ file, name }) => [name, file]), ['wie bisher', null]];
const FINS = [['alle', Infinity], ['wenige', 2], ['keine', 0]]; // kinds of fins that are drawn
const IN_GAME = 1024, GROWN = 1; // px of the painting there, and how grown they are here
const PAINTINGS = [['2048', 2048], ['1024', 1024]]; // px of the side
const ACTIONS = [['steht', 'stand'], ['geht', 'walk'], ['fliegt', 'fly']], ON_THE_SPOT = [4000, 1e4], MANY = [1, 4, 8, 16], AT_ONCE = 4; // so many kinds stand side by side
const STEPS = [{ many: 1 }, { many: 4 }, { many: 8 }, { many: 16 }, { many: 16, brush: false }]; // what is measured, one after the other
const TODAY = { species: 'frostling', category: 'ice', seed: 1 };
const FACINGS = ['front', 'right', 'backRight', 'back', 'backLeft', 'left']; // of the painted one, for a turn of 0, 60 ... degrees
const SHARP = 2, LINE = 1.1; // px of the picture for one of the screen at the most; width of the contour in px of the screen
const WIDE = 1.4; // from this shape on four stand in a row
const APART = 1.75, APART_ALL = 1.95, BEHIND_ALL = 2.4, MIDDLE = 0.25, EYE_FAR = 7; // heights of a dragon: from one to the next (and to the row behind), its feet from the middle of its length, the eye from it
const HIGH = { fly: 0.75 }, MID = 0.5; // the eye looks at this height of the scene
const PACE = { stand: 1, walk: 0.9, fly: 0.9 };
const BY_FINGER = 0.011, SWAY = 0.45, SWAY_PACE = 0.5; // radians for a px; how far and how fast it sways while nobody touches it, so its face stays in sight
const LOWEST = -0.05, STEEP = 0.62, HIGHEST = 1.1; // radians the eye looks down; steep for three rows, so none hides the next
const FORGET = 200, SETTLE_MS = 700, MEASURE_MS = 4000;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export function openForm() {
    const place = new URLSearchParams(location.search).get('place');
    if (place) { openFormPlace(place); return; }
    const page = make('div', 'lineup dev-page form-page'), head = make('header', ''), stage = make('div', 'form-stage'), canvas = make('canvas', ''), today = make('div', 'form-today'), note = make('p', 'form-note', 'Lädt …');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', 'Drache in 3D');
    stage.append(canvas, today);
    const now = { body: GAME, action: 'stand', many: 1, most: 2048, fins: Infinity, skin: true, brush: true, talk: false, page: 0 }, rows = [];
    let aim = 0.65, turn = aim, pitch = 0.2, held = null, facing = null, dragons = [], shared = [], painted = null, open = true, frame = 0, last = 0, clock = 0, gaps = [], spent = [], measured = '';

    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = LinearSRGBColorSpace; // the shaders work in the colours of the painting
    const scene = new Scene(), camera = new PerspectiveCamera(20, 1, 0.1, 90), view = new Vector3();
    let width = 1, height = 1, ratio = 1;

    function look() {
        const columns = Math.min(dragons.length || 1, now.body === ALL ? (width > height ? 3 : 2) : width > height * WIDE ? 4 : 2), rowsDeep = Math.ceil((dragons.length || 1) / columns), up = Math.max(pitch, rowsDeep > 2 ? STEEP : rowsDeep > 1 || columns > 1 ? 0.45 : LOWEST), apart = now.body === ALL ? APART_ALL : APART, behind = now.body === ALL ? BEHIND_ALL : APART;
        const wide = columns * apart + 0.25, high = (rowsDeep > 1 ? 1.9 : 1.5) + (rowsDeep - 1) * behind * Math.sin(up), room = Math.max(high, (wide * height) / width), far = (EYE_FAR + rowsDeep * behind) * (rowsDeep > 1 ? 2 : 1); // several rows from further off, else the front one is much larger than the last
        dragons.forEach((dragon, i) => dragon.group.position.set(((i % columns) - (columns - 1) / 2) * apart, 0, ((rowsDeep - 1) / 2 - Math.floor(i / columns)) * behind));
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
        clock += gap / 1000;
        turn = aim + SWAY * Math.sin(clock * SWAY_PACE);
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
        for (const dragon of dragons) { dragon.skin(now.skin); dragon.brush(now.brush); }
        painted?.action(now.talk ? 'talk' : 'stand');
        painted?.setsOff(...(now.action === 'walk' ? ON_THE_SPOT : [0, 0]));
    }
    async function show(exactly = false) {
        const wanted = now.body, { most, fins, page: four } = now;
        empty();
        canvas.hidden = !wanted;
        const files = wanted === ALL ? DRAGON_FORMS.map(({ file }) => file) : wanted === GAME ? MATCHED_FORMS.slice(four * AT_ONCE, (four + 1) * AT_ONCE).map(({ file }) => file) : wanted ? [wanted] : [];
        const key = `${wanted === GAME} ${files} ${most} ${fins}`;
        if (shared.key !== key) {
            const forms = await Promise.all(files.map((file) => (wanted === GAME ? loadForm(file, IN_GAME, { coarse: true }) : loadForm(file, most, { fins }))));
            if (!open || now.body !== wanted || now.most !== most || now.fins !== fins || now.page !== four) { for (const form of forms) form.dispose(); return; }
            for (const form of shared) form.dispose();
            shared = Object.assign(forms, { key });
        }
        const many = wanted === ALL ? shared.length : exactly ? now.many : Math.max(now.many, shared.length), born = wanted === GAME ? Array.from({ length: many }, (_, i) => { const species = shared[i % shared.length].name, seed = i * 7919 + 13; return { species, seed, look: wildLook(seed, species) }; }) : [];
        for (const dragon of born) await coloursReady(dragon);
        if (!open || now.body !== wanted) return;
        empty();
        if (wanted) {
            dragons = Array.from({ length: many }, (_, i) => createForm(shared[i % shared.length], born[i] ? { dragon: born[i], growth: GROWN, fine: true } : {}));
            for (const dragon of dragons) scene.add(dragon.group);
        } else painted = mountDragon(today, TODAY, { growth: 0.5, ground: true });
        apply();
        gaps = [];
        spent = [];
    }
    /** One key for one question: every tap takes the next answer. */
    function choice(name, choices, id) {
        const button = make('button', 'secondary');
        button.type = 'button';
        button.addEventListener('click', () => {
            now[id] = choices[(choices.findIndex(([, value]) => value === now[id]) + 1) % choices.length][1];
            measured = '';
            press();
            if (['body', 'many', 'most', 'fins', 'page'].includes(id)) show().catch(fail); else apply();
        });
        rows.push(() => { button.textContent = `${name}: ${choices.find(([, value]) => value === now[id])[0]}`; });
        return button;
    }
    const press = () => rows.forEach((refresh) => refresh());
    const fail = (error) => { note.textContent = `Das ging nicht: ${error.message}`; };

    const measure = make('button', 'secondary', 'Messen'), copy = make('button', 'secondary', 'Kopieren'), leave = make('button', 'lineup-close secondary', 'Zurück');
    for (const button of [measure, copy, leave]) button.type = 'button';
    measure.addEventListener('click', async () => {
        measure.disabled = true;
        const before = { ...now }, lines = [];
        try {
            for (const step of now.body && now.body !== ALL ? STEPS : [{}]) {
                Object.assign(now, { many: before.many, brush: before.brush }, step);
                press();
                await show(step.many > 0);
                await wait(SETTLE_MS);
                gaps = [];
                spent = [];
                await wait(MEASURE_MS);
                if (!open) return;
                const found = paceOf(gaps, spent);
                if (found) lines.push(paceLine(!now.brush ? `${dragons.length} ohne Pinsel` : dragons.length > 1 ? `${dragons.length} Drachen` : '1 Drache', found));
            }
            measured = lines.join('\n');
            Object.assign(now, before);
            press();
            await show();
        } catch (error) { fail(error); } finally { measure.disabled = false; }
    });
    copy.addEventListener('click', async () => {
        const body = BODIES.find(([, file]) => file === now.body)[0];
        try { await navigator.clipboard.writeText([`DraGo ${__VERSION__} (${__BUILD__}), Drache in 3D, ${body}`, ...deviceNote(), note.textContent].join('\n')); copy.textContent = 'Kopiert'; } catch { copy.textContent = 'Bitte markieren'; }
    });
    leave.addEventListener('click', () => {
        open = false;
        cancelAnimationFrame(frame);
        clearInterval(telling);
        sizes.disconnect();
        empty();
        for (const form of shared) form.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        page.remove();
    });
    const telling = setInterval(() => { const found = pace(FORGET); if (found && !measure.disabled) note.textContent = measured || paceLine('Gerade', found); else if (measure.disabled) note.textContent = 'Misst, bitte nicht berühren …'; }, 500);

    stage.addEventListener('pointerdown', ({ pointerId, clientX: x, clientY: y }) => { if (held) return; held = { pointerId, x, y }; stage.setPointerCapture(pointerId); });
    stage.addEventListener('pointermove', ({ pointerId, clientX: x, clientY: y }) => {
        if (held?.pointerId !== pointerId) return;
        aim += (x - held.x) * BY_FINGER;
        pitch = Math.min(HIGHEST, Math.max(LOWEST, pitch + (y - held.y) * BY_FINGER));
        Object.assign(held, { x, y });
    });
    for (const end of ['pointerup', 'pointercancel']) stage.addEventListener(end, ({ pointerId }) => { if (held?.pointerId === pointerId) held = null; });

    const keys = make('div', 'form-keys'), menu = make('div', 'dev-menu'), room = make('div', 'form-room');
    head.append(measure, copy, foldKey(page, menu), leave);
    keys.append(choice('Körper', BODIES, 'body'), choice('Arten', Array.from({ length: Math.ceil(MATCHED_FORMS.length / AT_ONCE) }, (_, i) => [`${i * AT_ONCE + 1} bis ${Math.min(MATCHED_FORMS.length, (i + 1) * AT_ONCE)}`, i]), 'page'), choice('Er', ACTIONS, 'action'), choice('Haut', [['glatt', false], ['eigene', true]], 'skin'), choice('Pinsel', [['aus', false], ['an', true]], 'brush'), choice('Bild', PAINTINGS, 'most'), choice('Flossen', FINS, 'fins'), choice('Mund', [['zu', false], ['spricht', true]], 'talk'), choice('Wie viele', MANY.map((many) => [String(many), many]), 'many'));
    menu.append(keys);
    room.append(stage, note); // what it measures is read with the menu folded, too
    page.append(head, room, menu);
    document.body.append(page);
    press();
    measureStage();
    show().catch(fail);
    frame = requestAnimationFrame((at) => { last = at; picture(at); });
}
