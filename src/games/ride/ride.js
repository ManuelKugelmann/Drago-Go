// "Reihen-Rutsch" screen: pick a times-table row, then your dragon slides down the hill on its belly, walks up the climbs, jumps and flies, and
// you collect only the numbers of that row. Rules in rules.js, the ride in sim.js, the picture in scene.js.
import './ride.css';
import { ROWS, NEEDED, defaultRow, isWon, advice } from './rules.js';
import { atFork } from './track.js';
import { createRun, advance } from './sim.js';
import { createPainter } from './painted.js';
import { createScene, resizeScene, drawScene, pixelsPerUnit } from './scene.js';
import { tallFor } from './rider.js';
import { createWalker } from './walker.js';
import { boxOf } from '../zoom.js';
import { attachInput } from './input.js';
import { createHints } from './hints.js';
import { hourOfPlace } from '../hour.js';
import { forQuickEyes } from '../hour-colour.js';
import { placeOf, themeFor, themeInHour } from './themes.js';
import { createSlider } from '../../dragons/slider.js';
import { kitMark } from '../../kit/kit.js';
import { lights } from '../../kit/lights.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';

const TICK = kitMark('tick', '✓'), MISS = kitMark('miss', '✗'), STAR = kitMark('star', '★');
const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const STRETCHES = 8; // lamps for the way down the hill
const LED = 0.6; // s a finger has led the dragon through the air until the child knows how
const lit = (many, done) => Array.from({ length: many }, (_, index) => (index < done ? 'lit' : ''));

export function start(stage, { friend, grade, random, fresh, say, finish, memory = {}, teach = NO_TEACH, time = 'day' }) {
    const root = document.createElement('div');
    root.className = 'ride';
    stage.append(root);
    // made ready while the child picks a row: unpacking pictures would stop the first moment of the ride
    const theme = themeFor(friend.category), hour = forQuickEyes(hourOfPlace(placeOf(friend.category), time, true), time); // one light on hill, plants and the painting behind
    const painting = createPainter(theme, hour), ratio = pixelsPerUnit(stage.closest('.game') ?? stage), slider = createSlider(friend, tallFor(friend), { ratio });
    const walker = createWalker(friend, tallFor(friend), ratio);
    const warm = () => { if (root.isConnected && (slider.next() || walker.next())) requestAnimationFrame(warm); }; // one of its pictures a frame, so nothing stops
    requestAnimationFrame(warm);
    let row = memory.row ?? defaultRow(grade, random, fresh); // "Nochmal" keeps a row the child chose itself; else it is another one every time

    function menu() {
        root.innerHTML = `
            <div class="ride-menu">
                <div class="ride-picker">
                    <button type="button" class="secondary" data-step="-1" aria-label="Kleinere Reihe">−</button>
                    <p class="ride-picked sheet"><b class="ride-row"></b><small class="ride-example"></small></p>
                    <button type="button" class="secondary" data-step="1" aria-label="Größere Reihe">+</button>
                </div>
                <button type="button" class="ride-go act">Los!</button>
            </div>`;
        const show = () => {
            root.querySelector('.ride-row').textContent = `${row}er-Reihe`;
            root.querySelector('.ride-example').textContent = `${row}, ${row * 2}, ${row * 3} … ${row * 10}`;
        };
        root.querySelector('.ride-picker').addEventListener('click', (event) => {
            const step = Number(event.target.closest('button')?.dataset.step);
            if (!step) return;
            row = memory.row = ROWS[(ROWS.indexOf(row) + step + ROWS.length) % ROWS.length];
            show();
        });
        root.querySelector('.ride-go').addEventListener('click', ride);
        show();
        say(`Sammle mindestens ${NEEDED} Zahlen aus deiner Reihe. Lass die anderen liegen!`);
    }

    function ride() {
        root.innerHTML = `
            <div class="ride-hud game-slip">
                <span class="ride-sign">${row}er</span>
                <span class="ride-count"></span>
                <span class="ride-goal">${TICK}</span>
            </div>
            <div class="ride-frame">
                <canvas class="ride-view" tabindex="0" aria-label="Rutschbahn"></canvas>
            </div>`;
        const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
        const count = root.querySelector('.ride-count');
        const goal = lights(NEEDED), way = lights(STRETCHES); // a lamp for every right number a won ride needs, and one for every stretch of the way
        way.node.classList.add('ride-way');
        root.querySelector('.ride-goal').append(goal.node);
        root.querySelector('.ride-hud').append(way.node);
        const run = createRun({ row, grade, random });
        const scene = createScene(themeInHour(theme, hour), slider, painting, walker);
        const poll = attachInput(canvas, run, (u, v) => ({ x: scene.cam.x + u * scene.vw, y: scene.cam.y + v * scene.vh }));
        const pacer = createPacer(MAX_FRAME), pace = createDevicePace('ride'); // a phone that cannot keep up gets fewer pixels
        const fit = () => resizeScene(scene, canvas, RATIOS[pace.level], boxOf(root.querySelector('.ride-frame')).top - boxOf(canvas).top);
        const sizes = new ResizeObserver(fit);
        sizes.observe(canvas);
        fit();
        canvas.focus({ preventScroll: true });
        say(`Sammle die Zahlen der ${row}er-Reihe!`);
        const hints = createHints(canvas.offsetParent ?? root, canvas); // the hand lies in what the picture is placed in
        let touched = false, led = 0; // the first ride: whether the child has touched the picture, and for how many seconds its finger has led a flight
        const touch = () => { touched = true; };
        canvas.addEventListener('pointerdown', touch, { once: true });
        canvas.addEventListener('keydown', touch, { once: true });

        const shown = { gone: -1, good: 0, score: '' };
        function frame(ms) {
            if (!canvas.isConnected) { hints.stop(); return sizes.disconnect(); } // the game was closed
            const dt = pacer.due(ms);
            if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the ride needs
            if (pace.add(pacer.gap)) fit();
            poll();
            advance(run, dt);
            for (const note of run.notes.splice(0)) say(note.text);
            // the page is only told what has changed: every word written into it is measured and painted anew
            const gone = Math.min(STRETCHES, Math.floor(STRETCHES * run.rider.x / run.length)), score = `${MISS} ${run.bad} &ensp;${STAR} ${run.points}`;
            if (gone !== shown.gone) { way.now(Math.min(gone, STRETCHES - 1)); way.all(lit(STRETCHES, shown.gone = gone)); } // the ring: where the dragon rides
            if (run.good !== shown.good) goal.all(lit(NEEDED, shown.good = run.good));
            if (score !== shown.score) count.innerHTML = shown.score = score;
            // What a hand shows on the picture: at a fork the swipe, until the child has picked a route itself; the first time also
            // the tap and then the finger that leads the dragon into the air, until it has done that for a moment.
            if (run.picked) memory.picked = true;
            if (teach.active && run.aim && !run.rider.ground && (led += dt) > LED) teach.done();
            hints.show(atFork(run.track, run.rider.x) && !memory.picked ? 'fork' : !teach.active ? null : touched ? 'fly' : 'tap');
            drawScene(ctx, scene, run, dt);
            if (!run.done) return requestAnimationFrame(frame);
            hints.stop();
            sizes.disconnect();
            const won = isWon(run);
            finish(won, won
                ? `Im Tal! ${run.good} richtige Zahlen und ${run.points} Punkte. ${friend.name} freut sich.`
                : `Im Tal! ${run.good} richtig, ${run.bad} daneben. ${advice(run, row)} Nochmal?`);
        }
        requestAnimationFrame(frame);
    }

    menu();
}
