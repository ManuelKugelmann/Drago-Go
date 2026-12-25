// For the people who build the game: a dragon as a 3D form beside the painted one, each in the real picture of the same place, in the light of the same hour.
// Opened by ?form&place=forest (a meeting place of data/scenes.js or a cavern of data/worlds.js). On trial, nothing here is linked for children.
import './lineup.css';
import './dragons.css';
import './form.css';
import { CLOSE } from '../base/world/flight.js';
import { TALL } from '../base/world/spots.js';
import { createWorldStage } from '../base/world/stage.js';
import { STAGE } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { WORLDS } from '../data/worlds.js';
import { deviceNote } from '../device.js';
import { mountDragon, tallOf } from '../dragons/canvas.js';
import { createForm, loadForm } from '../dragons/form/form.js';
import { lidsAt } from '../dragons/form/poses.js';
import { createSeen } from '../dragons/form/seen.js';
import { frameFor } from '../encounter/frame.js';
import { lightOf } from '../encounter/light.js';
import { createMeetingStage } from '../encounter/stage.js';
import { createPacer } from '../games/pace.js';
import { sceneRatio } from '../scene3d/fitted.js';
import { paceLine, paceOf } from './pace-note.js';

const FRIEND = { species: 'frostling', category: 'ice', seed: 1, name: 'Frostling' }, GROWTH = 0.5, BODY = 'long', MOST = 1024;
const LIVE = { aspect: 1.5, figure: 0.85, floor: 0.91 }; // how the stages show the canvas of a live dragon, as they do for the painted one
const FITS = 0.86, FEET = 0.82; // its form is longer than the painting: so large it fits on that canvas, with its feet at this height, as a paw nearer to the eye stands lower
const TIMES = [['Tag', 'day'], ['Abend', 'dusk'], ['Nacht', 'night']], SHOWN = [['beide', 'both'], ['gemalt', 'painted'], ['3D', 'form']], MANY = [1, 4, 8], SUN = { day: 1, dusk: 0.65, night: 0.35 };
const ASIDE = 0.85, SWAY = 0.16, SWAY_PACE = 0.35, LEAN = 0.5; // radians from the front, how far and fast it sways; world units the eye goes aside
const LINE = 1.1, MOST_PIXELS = 600; // of the canvas's height, as many as the painted one gets
const PAINTED_GAP = 28, FORM_GAP = 14; // ms from picture to picture at least
const FORGET = 200;

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

/** Where the dragon stands: a meeting place or a cavern, both with the same few words. -> { show(canvas, floor), draw(now), shadow: the dragon has to bring its own, sun, lights(), aside(), eye, high() (px), leave() } or null */
async function openPlace(canvas, id, time) {
    const { width, height } = canvas.getBoundingClientRect();
    if (WORLDS[id]) {
        const world = WORLDS[id], stage = await createWorldStage(canvas, world, null), { eye } = world.flight.close, { front } = world.flight;
        const draw = (now) => stage.draw(CLOSE, [0, 0], { sun: SUN[time], seconds: now / 1000, now });
        if (!stage) return null;
        draw(0);
        return { show: (picture, floor) => stage.follow(picture, floor, null), draw, shadow: true, sun: stage.sun, lights: stage.lights, aside: () => 0, eye: eye.map((value, i) => value - front[i]), high: () => stage.feet().height, leave: stage.leave };
    }
    const light = lightOf(id, time), frame = frameFor({ width, height, top: 8 }), stage = await createMeetingStage(canvas, { id, frame, light, bare: () => false, lost: () => {}, growth: GROWTH });
    if (!stage) return null;
    stage.stand('front');
    return { show: (picture, floor) => stage.show(() => picture, floor), draw: (now) => stage.painted(now, [], true), shadow: false, sun: light.sun, lights: stage.lights, aside: stage.aside, eye: STAGE.eye, high: () => stage.where().height, leave: stage.leave };
}

/** One of the two pictures. kind: 'painted' or 'form'. -> { line(): how smoothly it runs, leave() } */
async function openPane(node, { kind, id, time, many }) {
    const canvas = make('canvas', ''), holder = make('div', 'form-live');
    node.append(canvas, holder, make('span', 'form-sign', kind === 'form' ? (many > 1 ? `3D, ${many} Drachen` : '3D') : 'gemalt'));
    const place = await openPlace(canvas, id, time);
    if (!place) throw new Error('Der Ort lässt sich hier nicht zeichnen');
    const ratio = sceneRatio(), high = Math.min(MOST_PIXELS, Math.round((place.high() / LIVE.figure) * ratio)), pacer = createPacer();
    let gaps = [], spent = [], last = 0, frame = 0, picture = null, live = null, seen = null, form = null, gone = false;
    if (kind === 'form') {
        form = await loadForm(BODY, MOST);
        const tall = TALL / LIVE.figure;
        seen = createSeen(Array.from({ length: many }, () => createForm(form)), { room: { wide: tall * LIVE.aspect, tall }, below: 1 - FEET, size: TALL * tallOf(GROWTH) * FITS, eye: place.eye, shadow: place.shadow });
        seen.fit(high);
        picture = seen.canvas;
    } else {
        holder.style.width = `${(high / ratio) * LIVE.aspect}px`;
        live = mountDragon(holder, FRIEND, { growth: GROWTH, ground: true, shadow: place.shadow, look: 'child', facing: 'right', sun: place.sun });
        picture = holder.querySelector('canvas');
    }
    place.show(picture, live ? parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || LIVE.floor : FEET);
    function next(now) {
        if (gone) return;
        frame = requestAnimationFrame(next);
        if (document.hidden || pacer.due(now, live ? PAINTED_GAP : FORM_GAP) === null) return;
        const from = performance.now(), seconds = now / 1000, turn = ASIDE + SWAY * Math.sin(seconds * SWAY_PACE);
        if (live) live.set({ aside: place.aside(), lights: place.lights() });
        else seen.paint({ action: 'stand', time: seconds, turn, look: turn, shut: lidsAt(seconds), aside: place.aside() * LEAN, sun: place.sun, lamps: place.lights().map((lamp) => ({ ...lamp, at: lamp.at.map((value) => value * TALL) })), line: LINE * ratio });
        place.draw(now);
        spent.push(performance.now() - from);
        if (last) gaps.push(now - last);
        last = now;
        if (gaps.length > FORGET * 2) { gaps = gaps.slice(-FORGET); spent = spent.slice(-FORGET); }
    }
    frame = requestAnimationFrame(next);
    return {
        line() { const found = paceOf(gaps.slice(-FORGET), spent.slice(-FORGET)); return found ? paceLine(kind === 'form' ? '3D' : 'gemalt', found) : ''; },
        leave() { gone = true; cancelAnimationFrame(frame); live?.destroy(); seen?.dispose(); form?.dispose(); place.leave(); node.remove(); },
    };
}

export function openFormPlace(asked) {
    const id = SCENES[asked] || WORLDS[asked] ? asked : 'forest', page = make('div', 'lineup form-page'), head = make('header', ''), stage = make('div', 'form-stage form-pair'), note = make('p', 'form-note', 'Lädt …'), keys = make('div', 'form-keys');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', 'Drache in 3D an einem Ort');
    const now = { id, time: 'day', shown: 'both', many: 1 }, rows = [];
    let panes = [], turn = 0;
    async function show() {
        const mine = ++turn;
        for (const pane of panes.splice(0)) pane.leave();
        stage.replaceChildren();
        const kinds = (now.shown === 'both' ? ['painted', 'form'] : [now.shown]).map((kind) => [kind, make('div', 'form-pane')]);
        stage.append(...kinds.map(([, node]) => node)); // all of them first: a place is laid out for the size it finds
        for (const [kind, node] of kinds) {
            const pane = await openPane(node, { ...now, kind });
            if (mine !== turn) { pane.leave(); return; }
            panes.push(pane);
        }
    }
    const fail = (error) => { note.textContent = `Das ging nicht: ${error.message}`; };
    function choice(name, choices, what) {
        const button = Object.assign(make('button', 'secondary'), { type: 'button' }), refresh = () => { button.textContent = `${name}: ${choices.find(([, value]) => value === now[what])[0]}`; };
        button.addEventListener('click', () => {
            now[what] = choices[(choices.findIndex(([, value]) => value === now[what]) + 1) % choices.length][1];
            rows.forEach((row) => row());
            show().catch(fail);
        });
        rows.push(refresh);
        refresh();
        return button;
    }
    const copy = Object.assign(make('button', 'secondary', 'Kopieren'), { type: 'button' }), leave = Object.assign(make('button', 'lineup-close secondary', 'Zurück'), { type: 'button' });
    copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText([`Drago-Go ${__VERSION__} (${__BUILD__}), Drache in 3D, ${now.id}, ${now.many}`, ...deviceNote(), note.textContent].join('\n')); copy.textContent = 'Kopiert'; } catch { copy.textContent = 'Bitte markieren'; }
    });
    const telling = setInterval(() => { const lines = panes.map((pane) => pane.line()).filter(Boolean); if (lines.length) note.textContent = lines.join('\n'); }, 500);
    leave.addEventListener('click', () => { clearInterval(telling); turn++; for (const pane of panes.splice(0)) pane.leave(); page.remove(); });
    head.append(copy, leave);
    keys.append(choice('Ort', [...Object.keys(SCENES), ...Object.keys(WORLDS)].map((one) => [one, one]), 'id'), choice('Zeit', TIMES, 'time'), choice('Zu sehen', SHOWN, 'shown'), choice('Wie viele', MANY.map((many) => [String(many), many]), 'many'));
    page.append(head, stage, note, keys);
    document.body.append(page);
    show().catch(fail);
}
