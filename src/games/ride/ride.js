// "Reihen-Rutsch" screen: the dragon waits at the top of its hill beside a signpost, on which the child picks a times-table row; then it
// slides down on its belly, walks up the climbs, jumps and flies, and the child collects only the numbers of that row. Rules in rules.js, the ride in sim.js, the picture in scene.js.
import './ride.css';
import { LEG } from '../../data/legs.js';
import { tapOn } from '../hand.js';
import { answered as counted } from '../counted.js';
import { closed } from '../../storage/learned.js';
import { NEEDED, rowsFor, defaultRow, chapterOf, wordsOf, isWon, advice } from './rules.js';
import { atFork, FIRST_SLOT, groundAt, slopeAt } from './track.js';
import { createRun, advance } from './sim.js';
import { createPainter } from './painted.js';
import { createScene, resizeScene, drawScene, onScreen, pixelsPerUnit } from './scene.js';
import { retelling } from './same-hill.js';
import { tallFor } from './rider.js';
import { createWalker } from './walker.js';
import { boxOf } from '../zoom.js';
import { attachInput } from './input.js';
import { createHints } from './hints.js';
import { landInside } from '../../map/outdoors.js';
import { hourOfPlace, placeOfLand } from '../hour.js';
import { forQuickEyes } from '../hour-colour.js';
import { placeOf, themeFor, themeInHour } from './themes.js';
import { createSlider } from '../../dragons/slider.js';
import { brushArrow } from '../../kit/brush-arrow.js';
import { kitMark } from '../../kit/kit.js';
import { lights } from '../../kit/lights.js';
import { reply } from '../../kit/reply.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';

export const options = { homeLand: true };
const TICK = kitMark('tick', '✓'), MISS = kitMark('miss', '✗');
const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const FEW_FROM = 2; // from this step of createPace on the ground has fewer layers of light: fewer pixels alone did not make the pictures quick enough
const STRETCHES = 8; // lamps for the way down the hill
const LED = 0.6; // s a finger has led the dragon through the air until the child knows how
// the signpost stands this share of the view ahead of the waiting dragon, at most so many world units: in the window; its boards keep
// `ring` units clear of the first numbers on the hill and `dragon` units of the dragon's middle (the dragon comes first where both cannot be)
const POST = { share: 0.45, most: 340, ring: 40, dragon: 55 };
const POST_GONE = -220; // px left of the window at which it is out of sight
const lit = (many, done) => Array.from({ length: many }, (_, index) => (index < done ? 'lit' : ''));

const HILL_MS = 3000; // so long a leg waits for its painted hill, as the screen does (kit/appear.js): then the dragon sets off on the drawn one
const LONG = 10; // letters of "10er-Reihe": a longer name is written smaller on the signpost (ride.css)

export function start(stage, { friend, grade, random, fresh, say, finish, memory = {}, teach = NO_TEACH, time = 'day', leg = false }) {
    const root = document.createElement('div');
    root.className = 'ride';
    stage.append(root);
    const land = landInside(friend.category), theme = themeFor(land), hour = forQuickEyes(hourOfPlace(placeOf(land), time, true), time); // one light on hill, plants and the painting behind
    const painting = createPainter(theme, hour).catch((error) => { console.warn(error); return null; }), ratio = pixelsPerUnit(stage.closest('.game') ?? stage), around = placeOfLand(placeOf(land), time), slider = createSlider(friend, tallFor(friend), { ratio, place: around });
    const walker = createWalker(friend, tallFor(friend), ratio, around);
    const warm = () => { if (root.isConnected && (slider.next() || walker.next())) requestAnimationFrame(warm); }; // one of its pictures a frame, so nothing stops
    requestAnimationFrame(warm);
    const shut = closed(), rows = rowsFor(grade, shut); // what the signpost offers
    let row = memory.row ?? defaultRow(grade, random, fresh, shut); // "Nochmal" keeps a row the child chose itself; else it is another one every time

    // The hill is there from the first moment. The signpost stands in its snow: the row between two boards that change it, and "Los!".
    root.innerHTML = `
        <div class="ride-hud game-slip">
            <span class="ride-sign"></span>
            <span class="ride-count"></span>
            <span class="ride-goal">${TICK}</span>
        </div>
        <div class="ride-frame">
            <canvas class="ride-view" tabindex="0" aria-label="Rutschbahn"></canvas>
        </div>
        <div class="ride-post"><div class="ride-boards">
            <div class="ride-picker">
                <button type="button" class="brush-step painted" data-step="-1" aria-label="Kleinere Reihe">${brushArrow('left')}</button>
                <p class="ride-picked"><b class="ride-row"></b><small class="ride-example"></small></p>
                <button type="button" class="brush-step painted" data-step="1" aria-label="Größere Reihe">${brushArrow('right')}</button>
            </div>
            <button type="button" class="ride-go act">Los!</button>
        </div></div>`;
    const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), post = root.querySelector('.ride-post');
    const count = root.querySelector('.ride-count');
    const needed = leg ? LEG.ride.needed : NEEDED; // as a leg of a way it is one slope: no signpost, the grade's row, and off it goes
    const goal = lights(needed), way = lights(STRETCHES); // a lamp for every right number a won ride needs, and one for every stretch of the way
    way.node.classList.add('ride-way');
    root.querySelector('.ride-goal').append(goal.node);
    if (leg) post.remove(); else root.querySelector('.ride-hud').append(way.node); // what stands on the post is asked of the post: it may be away

    const chance = retelling(random); // the same hill for every row the child looks at
    let run = null, going = false, poll = () => {};
    function choose() {
        chance.rewind();
        run = createRun({ row, grade, random: chance, share: leg ? LEG.ride.share : 1 });
        const words = wordsOf(row);
        root.querySelector('.ride-sign').textContent = words.sign;
        post.querySelector('.ride-row').textContent = words.name;
        post.querySelector('.ride-row').classList.toggle('long', words.name.length > LONG);
        post.querySelector('.ride-example').textContent = words.example;
    }
    choose();
    function change(step) {
        if (going) return;
        row = memory.row = rows[(rows.indexOf(row) + step + rows.length) % rows.length];
        choose();
    }
    post.querySelector('.ride-picker').addEventListener('click', (event) => {
        const step = Number(event.target.closest('button')?.dataset.step);
        if (step) change(step);
    });

    const scene = createScene(themeInHour(theme, hour), slider, painting, walker);
    const pacer = createPacer(MAX_FRAME), pace = createDevicePace('ride'); // a phone that cannot keep up gets fewer pixels
    let postAt = 0;
    const fit = () => {
        resizeScene(scene, canvas, RATIOS[pace.level], boxOf(root.querySelector('.ride-frame')).top - boxOf(canvas).top, pace.level >= FEW_FROM);
        if (going) return; // once the ride has begun the signpost stays where it stood
        const half = post.querySelector('.ride-boards').offsetWidth / 2 / scene.scale; // of the boards, in units of the hill
        postAt = Math.max(half + POST.dragon, Math.min(scene.vw * POST.share, POST.most, FIRST_SLOT - POST.ring - half)); // a wide, low window: nearer to the dragon
        post.style.setProperty('--slope', slopeAt(run.track, postAt).toFixed(3)); // its foot is cut along the hill
    };
    const sizes = new ResizeObserver(fit);
    sizes.observe(canvas);
    fit();
    const hints = createHints(canvas.offsetParent ?? root, canvas); // the hand lies in what the picture is placed in
    let touched = false, led = 0; // the first ride: whether the child has touched the picture, and for how many seconds its finger has led a flight
    const touch = () => { touched = true; };

    function begin() {
        if (going) return;
        going = true;
        post.classList.add('left'); // it stays where it stands; the dragon rides away from it
        post.inert = true;
        poll = attachInput(canvas, run, (u, v) => ({ x: scene.cam.x + u * scene.vw, y: scene.cam.y + v * scene.vh }));
        canvas.addEventListener('pointerdown', touch, { once: true });
        canvas.addEventListener('keydown', touch, { once: true });
        canvas.focus({ preventScroll: true });
        say(`Sammle ${wordsOf(row).all}!`);
        explain();
    }
    // The game explains itself: at the signpost how a row is picked, on the way what is collected and how the dragon is led
    // (the hand on the picture is the ride's own: hints.js).
    function explain() {
        teach.steps(() => (going ? [
            { on: root.querySelector('.ride-sign'), line: `Sammle nur ${wordsOf(row).all}. Lass die anderen liegen!` },
            { line: 'Tippe: Dein Drache springt. Halte den Finger in die Luft: Er fliegt dorthin.' },
        ] : [
            { on: post.querySelector('.ride-picked'), line: 'Such dir am Wegweiser eine Reihe aus.', way: tapOn(post.querySelector('.ride-picker').lastElementChild) },
            { on: post.querySelector('.ride-go'), line: 'Dann tippe auf „Los!“', way: tapOn(post.querySelector('.ride-go')) },
        ]));
    }
    reply(post.querySelector('.ride-go'));
    post.querySelector('.ride-go').addEventListener('click', begin);
    // a desk: the slope has the keys from the first moment (no ring round a board on a phone) – arrows change the row, Enter or Space starts
    canvas.addEventListener('keydown', (event) => {
        if (going) return;
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (step) change(step);
        else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); begin(); }
    });

    /** The signpost keeps its place in the snow of the hill, whatever the eye does. */
    let stood = '';
    function stand() {
        if (!post.isConnected) return;
        const [x, y] = onScreen(scene, postAt, groundAt(run.track, postAt));
        if (x < POST_GONE) return post.remove();
        const at = `${Math.round(x)}px ${Math.round(y)}px`;
        if (at !== stood) post.style.translate = stood = at;
    }

    const shown = { gone: -1, good: 0, bad: false, score: '' };
    function frame(ms) {
        if (!canvas.isConnected) { hints.stop(); return sizes.disconnect(); } // the game was closed
        const dt = pacer.due(ms);
        if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the ride needs
        if (pace.add(pacer.gap)) fit();
        if (going) {
            poll();
            advance(run, dt);
            for (const note of run.notes.splice(0)) say(note.text);
        }
        // the page is only told what has changed: every word written into it is measured and painted anew
        const gone = Math.min(STRETCHES, Math.floor(STRETCHES * run.rider.x / run.length)), score = `${MISS} ${run.bad}`;
        if (gone !== shown.gone) { way.now(Math.min(gone, STRETCHES - 1)); way.all(lit(STRETCHES, shown.gone = gone)); } // the ring: where the dragon rides
        if (run.good !== shown.good) {
            for (let more = run.good - shown.good; more > 0; more--) counted(chapterOf(row), true); // every number of the row the child took is an answer in the exercise book
            goal.all(lit(needed, shown.good = run.good));
        }
        if (run.bad && !shown.bad) { shown.bad = true; counted(chapterOf(row), false); } // the first number of a ride that is not of the row: the dragons ask that chapter next (once: a slip of the finger is no sum)
        if (score !== shown.score) count.innerHTML = shown.score = score;
        if (going) {
            // What a hand shows on the picture: at a fork the swipe, until the child has picked a route itself; the first time also
            // the tap and then the finger that leads the dragon into the air, until it has done that for a moment.
            if (run.picked) memory.picked = true;
            if (teach.active && run.aim && !run.rider.ground && (led += dt) > LED) teach.done();
            hints.show(atFork(run.track, run.rider.x) && !memory.picked ? 'fork' : !teach.active ? null : touched ? 'fly' : 'tap');
        }
        drawScene(ctx, scene, run, dt);
        stand();
        if (!run.done) return requestAnimationFrame(frame);
        hints.stop();
        sizes.disconnect();
        const won = isWon(run, needed);
        finish(won, won
            ? `Im Tal! ${run.good} richtige Zahlen. ${friend.name} freut sich.`
            : `Im Tal! ${run.good} richtig, ${run.bad} daneben. ${advice(run, row)} Nochmal?`);
    }
    requestAnimationFrame(frame);
    canvas.focus({ preventScroll: true });
    if (leg) { // the dragon says which row it is, waits a moment at the top, and off it goes
        say(`Sammle ${wordsOf(row).all}!`);
        Promise.race([painting, new Promise((go) => { setTimeout(go, HILL_MS); })]).then(() => setTimeout(() => { if (root.isConnected) begin(); }, LEG.ride.waits));
        return painting;
    }
    say(`Sammle mindestens ${NEEDED} Zahlen aus deiner Reihe. Lass die anderen liegen!`);
    explain();
    return painting; // the game comes into sight with its painted hill
}
