// For the people who build the game: a dragon as a 3D form beside the painted one, each in the real picture of the same place, in the light of the same hour.
// Opened by ?form&place=forest (a meeting place of data/scenes.js or a cavern of data/worlds.js). On trial, nothing here is linked for children.
import './lineup.css';
import './form.css';
import { CLOSE, INSIDE } from '../base/world/flight.js';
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
import { foldKey, make } from './menu.js';
import { paceLine, paceOf } from './pace-note.js';

const FRIEND = { species: 'frostling', category: 'ice', seed: 1, name: 'Frostling' }, GROWTH = 0.5, BODY = 'long', MOST = 1024;
const LIVE = { aspect: 1.5, figure: 0.85, floor: 0.91 }; // how the stages show the canvas of a live dragon, as they do for the painted one
const FITS = 0.86, FEET = 0.82; // its form is longer than the painting: so large it fits on that canvas, with its feet at this height, as a paw nearer to the eye stands lower
const TIMES = [['Tag', 'day'], ['Abend', 'dusk'], ['Nacht', 'night']], SHOWN = [['beide', 'both'], ['gemalt', 'painted'], ['3D', 'form']], MANY = [1, 4, 8], SUN = { day: 1, dusk: 0.65, night: 0.35 };
const ASIDE = 0.95, HEAD = 0.5, SWAY = 0.1, SWAY_PACE = 0.5, LEAN = 0.5; // radians its body is turned from the front, so much of that its head turns back, how far and fast that sways; world units the eye goes aside
const GAZE = 0.8; // its eyes go the rest of the way to the child
const LINE = 1.6, MOST_PIXELS = 600; // of the canvas's height, as many as the painted one gets
const PAINTED_GAP = 28, FORM_GAP = 14; // ms from picture to picture at least
const FORGET = 200, AT_ONCE = 2; // of several residents so many are painted anew in one picture, the others in the next


/** Where the dragon stands: a meeting place or a cavern, both with the same few words. In a cavern several are at home there: homes ({ side: 1 or -1, the way its dragon looks, high() }), settle(i, floor, { canvas, across, up }: its picture is the middle of the lower edge of a canvas so many times larger). -> { show(canvas, floor), draw(now), shadow: the dragon has to bring its own, sun, lights(), aside(), eye, high() (px), leave() } or null */
async function openPlace(canvas, id, time, many) {
    const { width, height } = canvas.getBoundingClientRect();
    if (WORLDS[id]) {
        const world = WORLDS[id], stage = await createWorldStage(canvas, world, null), { eye } = world.flight.close, { front } = world.flight;
        const draw = (now) => stage.draw(many > 1 ? INSIDE : CLOSE, [0, 0], { sun: SUN[time], seconds: now / 1000, now });
        if (!stage) return null;
        draw(0);
        /** One for each of its homes, as large as who lives there. */
        const settle = (i, floor, { canvas: picture, across = 1, up = 1 }) => {
            const { at, tall: own, nest } = stage.homes[i], tall = own / LIVE.figure;
            stage.put(`form${i}`, { at, width: tall * LIVE.aspect * across, height: tall * up, below: (1 - floor) / up, picture, onTop: false, lies: !nest, form: 'tint' });
        };
        return { homes: stage.homes.map((home) => ({ side: home.at[0] > 0 ? -1 : 1, high: () => stage.seen(home, INSIDE).height })), settle, show: (picture, floor) => stage.follow(picture, floor, null), draw, shadow: true, sun: stage.sun, lights: stage.lights, aside: () => 0, eye: eye.map((value, i) => value - front[i]), high: () => stage.feet().height, leave: stage.leave };
    }
    const light = lightOf(id, time), frame = frameFor({ width, height, top: 8 }), stage = await createMeetingStage(canvas, { id, frame, light, bare: () => false, lost: () => {}, growth: GROWTH });
    if (!stage) return null;
    stage.stand('front');
    return { show: (picture, floor) => stage.show(() => picture, floor), draw: (now) => stage.painted(now, [], true), shadow: false, sun: light.sun, lights: stage.lights, aside: stage.aside, eye: STAGE.eye, high: () => stage.where().height, leave: stage.leave };
}

/** One of the two pictures. kind: 'painted' or 'form'. -> { line(): how smoothly it runs, leave() } */
async function openPane(node, { kind, id, time, many }) {
    const canvas = make('canvas', '');
    node.append(canvas, make('span', 'form-sign', kind === 'form' ? '3D' : 'gemalt'));
    const place = await openPlace(canvas, id, time, many);
    if (!place) throw new Error('Der Ort lässt sich hier nicht zeichnen');
    const ratio = sceneRatio(), pacer = createPacer();
    let gaps = [], spent = [], last = 0, frame = 0, floor = FEET, seen = null, form = null, gone = false;
    const residents = Boolean(place.homes) && many > 1, homes = residents ? place.homes.slice(0, many) : [{ side: 1, high: place.high }], sides = homes.map(({ side }) => side), lives = [], pictures = [], highs = homes.map(({ high }) => Math.min(MOST_PIXELS, Math.round((high() / LIVE.figure) * ratio)));
    if (kind === 'form') {
        form = await loadForm(BODY, MOST);
        const tall = TALL / LIVE.figure;
        seen = createSeen(Array.from({ length: residents ? sides.length : many }, () => createForm(form)), { room: { wide: tall * LIVE.aspect, tall }, below: 1 - FEET, size: TALL * tallOf(GROWTH) * FITS, eye: place.eye, shadow: place.shadow, apart: residents, sides });
        seen.fit(...highs);
        pictures.push(seen.canvas);
    } else {
        for (const [i, side] of sides.entries()) {
            const holder = make('div', 'form-live');
            holder.style.width = `${(highs[i] / ratio) * LIVE.aspect}px`;
            node.append(holder);
            lives.push(mountDragon(holder, FRIEND, { growth: GROWTH, ground: true, shadow: place.shadow, look: 'child', facing: side > 0 ? 'right' : 'left', sun: place.sun }));
            pictures.push(holder.querySelector('canvas'));
            floor = parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || LIVE.floor;
        }
    }
    if (!residents) place.show(pictures[0], floor);
    function next(now) {
        if (gone) return;
        frame = requestAnimationFrame(next);
        if (document.hidden || pacer.due(now, seen ? FORM_GAP : PAINTED_GAP) === null) return;
        const from = performance.now(), seconds = now / 1000;
        for (const live of lives) live.set({ aside: place.aside(), lights: place.lights() });
        seen?.paint({ action: 'stand', time: seconds, turn: ASIDE, look: HEAD + SWAY * Math.sin(seconds * SWAY_PACE), gaze: [-GAZE, 0], shut: lidsAt(seconds), aside: place.aside() * LEAN, sun: place.sun, lamps: place.lights().map((lamp) => ({ ...lamp, at: lamp.at.map((value) => value * TALL) })), line: LINE * ratio, atOnce: AT_ONCE, handOver: (i, picture) => place.settle(i, floor, picture) });
        if (residents && !seen) pictures.forEach((canvas, i) => place.settle(i, floor, { canvas }));
        place.draw(now);
        spent.push(performance.now() - from);
        if (last) gaps.push(now - last);
        last = now;
        if (gaps.length > FORGET * 2) { gaps = gaps.slice(-FORGET); spent = spent.slice(-FORGET); }
    }
    frame = requestAnimationFrame(next);
    return {
        line() { const found = paceOf(gaps.slice(-FORGET), spent.slice(-FORGET)); return found ? paceLine(kind === 'form' ? '3D' : 'gemalt', found) : ''; },
        leave() { gone = true; cancelAnimationFrame(frame); for (const live of lives) live.destroy(); seen?.dispose(); form?.dispose(); place.leave(); node.remove(); },
    };
}

export function openFormPlace(asked) {
    const id = SCENES[asked] || WORLDS[asked] ? asked : 'forest', page = make('div', 'lineup dev-page form-page'), head = make('header', ''), stage = make('div', 'form-stage form-pair'), note = make('p', 'form-note', 'Lädt …'), keys = make('div', 'form-keys');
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
        try { await navigator.clipboard.writeText([`DraGo ${__VERSION__} (${__BUILD__}), Drache in 3D, ${now.id}, ${now.many}`, ...deviceNote(), note.textContent].join('\n')); copy.textContent = 'Kopiert'; } catch { copy.textContent = 'Bitte markieren'; }
    });
    const telling = setInterval(() => { const lines = panes.map((pane) => pane.line()).filter(Boolean); if (lines.length) note.textContent = lines.join('\n'); }, 500);
    leave.addEventListener('click', () => { clearInterval(telling); turn++; for (const pane of panes.splice(0)) pane.leave(); page.remove(); });
    const menu = make('div', 'dev-menu'), room = make('div', 'form-room');
    head.append(copy, foldKey(page, menu), leave);
    keys.append(choice('Ort', [...Object.keys(SCENES), ...Object.keys(WORLDS)].map((one) => [one, one]), 'id'), choice('Zeit', TIMES, 'time'), choice('Zu sehen', SHOWN, 'shown'), choice('Wie viele', MANY.map((many) => [String(many), many]), 'many'));
    menu.append(keys);
    room.append(stage, note);
    page.append(head, room, menu);
    document.body.append(page);
    show().catch(fail);
}
