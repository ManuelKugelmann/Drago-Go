// "Funkenfluss" screen: the child leads a river of sparks with a finger, against the void or into the gate with the right
// answer. Rules in rules.js, the course of a round in sim.js, the picture in scene.js with gl.js (flat.js without WebGL).
import './ember.css';
import { lights } from '../../kit/lights.js';
import { CATEGORIES } from '../../data/dragons.js';
import { EMBER_TEXT, SPARK_MAGIC } from '../../data/ember.js';
import { closed, practice } from '../../storage/learned.js';
import { dayOf } from '../../quests/rules.js';
import { emit } from '../../events.js';
import { pick } from '../../tasks/chance.js';
import { grouped } from '../../tasks/question.js';
import { SMALLEST, showFitted } from '../fit.js';
import { MOST } from '../how-many.js';
import { ASKED, advance, createRound, sluiceX, steer } from './sim.js';
import { gatesAcross, writingOn, keptOnScreen, layoutOf, rowOf, sluiceBoxes } from './layout.js';
import { piecesOf } from './rules.js';
import { attachInput } from './input.js';
import { placeDragon } from './dragon.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';
import { boxOf, sharpnessOf } from '../zoom.js';
import { createPainter } from './gl.js';
import { createPlainPainter } from './flat.js';
import { MOST_SPARKS, burst, createScene, strew, tintsFor } from './scene.js';
import { drawSprites } from './sprites.js';
import { goOver } from '../hand.js';
import { paintValley } from './valley.js';
import { artPath } from '../../art.js';
import { forQuickEyes } from '../hour-colour.js';

export const options = { ownDragon: true };

const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const SIDES = ['left', 'top', 'width', 'height'];
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const VALLEY_RATIO = 1.5, WIDE = 960; // the painted valley is soft anyway; a window wider than so many px gets its land at 1
const LONG_QUESTION = 16; // letters; longer ones are written smaller
const TURNED = 9; // px: the smallest letters of a sign whose gate became narrower while it stood (the phone was turned)
const GIFT_OVER = 20; // px over the beam the word of a right gate begins to rise
const GIFT_GROWS = 1.2; // the word over a gate swells to this (ember-rise in ember.css)
const DANCE = 2.9, SIGH = 1; // seconds the end is shown: the star rises, or the dragon looks at what they reached

export function start(stage, { friend, grade, random, fresh, say, finish, count, teach = NO_TEACH, time = 'day', hour: lit = null, around }) {
    const root = document.createElement('div');
    root.className = 'ember';
    root.innerHTML = `
        <canvas class="ember-view" tabindex="0" aria-label="Funkenfluss: Lenke die Funken"></canvas>
        <p class="ember-ask" hidden></p>
        ${Array.from({ length: MOST }, () => '<button type="button" class="ember-gate" tabindex="-1" hidden><span class="ember-board"></span><span class="ember-sign"></span></button>').join('')}
        <p class="ember-gift" aria-hidden="true"></p>
        <div class="ember-dragon"></div>
`;
    stage.append(root);
    const game = root.closest('.game');
    const $ = (selector) => root.querySelector(selector);
    const ask = $('.ember-ask'), gates = [...root.querySelectorAll('.ember-gate')], gift = $('.ember-gift');
    const way = lights(ASKED); // a lamp for every gate that asks, in the lower edge of the bubble
    way.node.classList.add('ember-lamps');
    count(way.node);

    // what was hard lately comes back: a missed gate is noted, and about every third set is of such a chapter (tasks/practice.js)
    const again = () => practice.take(friend.subject, grade, { random, closed: closed() });
    const round = createRound({ subject: friend.subject, grade, random, fresh, closed: closed(), hold: teach.active, again });
    const magic = SPARK_MAGIC[friend.category] ?? SPARK_MAGIC.sky;
    const scene = createScene(magic), pace = createDevicePace('ember');
    scene.level = pace.level;
    const sheet = drawSprites(magic.shape), tints = tintsFor(CATEGORIES[friend.category]?.color ?? '#ffcf66');
    root.style.setProperty('--ember', CATEGORIES[friend.category]?.color ?? '#ffcf66');
    const dragon = placeDragon($('.ember-dragon'), friend, around);
    let canvas = $('.ember-view'), painter = null, layout = null, hung = false, ending = 0, cloudCaught = false, clouds = 0, tiredSaid = 0;
    let hill = null, hillKnown = false; // the painted hill, and whether it has come or will not come
    const hour = forQuickEyes(lit, time) ?? [1, 1, 1, 0]; // the light of the hour on the painted hill
    const gifts = {};
    const shownFull = new Array(MOST).fill(-1); // how full each gate is painted

    function openPainter() {
        try {
            const found = createPainter(canvas, sheet, tints, MOST_SPARKS);
            if (found) {
                canvas.addEventListener('webglcontextlost', plain, { once: true });
                return found;
            }
        } catch {
            renewCanvas(); // a canvas that once had WebGL gives no other picture
        }
        return createPlainPainter(canvas, sheet, tints);
    }
    function renewCanvas() {
        const next = canvas.cloneNode(), steers = document.activeElement === canvas;
        canvas.replaceWith(next);
        if (steers) next.focus({ preventScroll: true });
        canvas = next;
    }
    function plain() { // the phone took the graphics away: go on with the simple picture
        if (!root.isConnected) return;
        renewCanvas();
        painter = createPlainPainter(canvas, sheet, tints);
        if (hung) hangValley(); // painted once more: its canvas went back when the graphics card had it
    }

    const ratio = () => sharpnessOf(root, RATIOS[pace.level]);
    const show = (valley = null) => painter.resize(layout, ratio(), valley, hill ? hour : undefined); // without a valley: the one it has; the valley drawn in code has its own evening
    function hangValley() {
        const valley = paintValley({ ...layout, width: layout.across, sunX: layout.across / 2 }, layout.across > WIDE ? 1 : VALLEY_RATIO, hill); // the land fills the window
        show(valley);
        if (painter.holds) valley.width = valley.height = 0; // 2.5 MB of a phone's memory
        hung = true;
    }
    function resize() {
        const { clientWidth: width, clientHeight: height } = root;
        const across = game.clientWidth;
        if (!width || (layout?.width === width && layout.height === height && layout.across === across)) return;
        const top = boxOf(stage).top - boxOf(root).top;
        layout = layoutOf(width, height, top, across);
        if (painter && hillKnown) hangValley();
        Object.assign(round.row, rowOf(layout)); // the sparks fly to where the gates stand
        round.most = gatesAcross(layout, MOST); // so many of them have room there
        for (const side of SIDES) ask.style[side] = `${layout.beam[side]}px`;
        const standing = (round.gates ?? round.shown)?.texts;
        if (standing) placeGates(standing.length, (round.gates ?? round.shown).lane);
        if (round.gates) round.gates.texts.forEach((text, i) => writeSign(gates[i], grouped(round.gates, text)));
    }
    /** Puts `many` gates into the row, around the opening in `lane`. */
    function placeGates(many, lane) {
        layout.boxes = sluiceBoxes(layout, many, lane);
        layout.boxes.forEach((box, i) => { for (const side of SIDES) gates[i].style[side] = `${box[side]}px`; });
    }

    /** Whether the child is reading: a task, or the right answer after a wrong gate. */
    const busy = () => round.gates || (round.shown && round.shown.picked !== round.shown.right);
    const gatePlace = (gate) => { const box = layout.boxes[gate]; return [box.left + box.width / 2, box.top + 14]; };
    /** Lets a word rise from a place: what a gate gave. */
    function call(label, text, over, high) {
        label.textContent = text;
        // the word grows to GIFT_GROWS of its size while it rises: near the edge it would leave the screen
        label.style.left = `${keptOnScreen(over, label.offsetWidth * GIFT_GROWS + 8, layout.width)}px`;
        label.style.top = `${high}px`;
        label.classList.remove('rise');
        void label.offsetWidth; // starts the movement anew
        label.classList.add('rise');
    }

    function writeSign(gate, written) {
        // what belongs together is never broken ('+ 21', '1 550 g', 'y-Achse'); the rules gave the answer a gate it has room on (round.signs).
        // Only a set that stood while the window changed its shape may meet a gate too narrow: rather smaller letters once than a word cut off
        const text = piecesOf(written).map((piece) => piece.replaceAll(' ', '\u00a0').replaceAll('-', '\u2011')).join(' ');
        if (!showFitted(gate.lastElementChild, text)) showFitted(gate.lastElementChild, text, TURNED);
    }

    // How wide a line is on a gate in the smallest writing: the rules ask before a set gets its gates.
    const pen = document.createElement('canvas').getContext('2d');
    let spacing = null; // px between two letters in that writing
    function lineWide(line) {
        if (spacing === null) {
            const { fontFamily, fontWeight, fontSize, letterSpacing } = getComputedStyle(gates[0].lastElementChild);
            pen.font = `${fontWeight} ${SMALLEST}px ${fontFamily}`;
            spacing = (parseFloat(letterSpacing) || 0) / parseFloat(fontSize) * SMALLEST;
        }
        return pen.measureText(line).width + line.length * spacing;
    }
    round.signs = { rooms: (many, lane) => writingOn(layout, many, lane), measure: lineWide };

    // What the round has to tell: words, sounds and what the gates look like.
    // The game explains itself: how the river is led, and with gates in the valley what they are for (toGates: the hand's way to them).
    function explain(toGates) {
        teach.steps(() => (round.gates && toGates ? [
            { on: ask, line: 'Über den Toren steht eine Aufgabe.' },
            { line: 'Lenk die Funken in das Tor mit der richtigen Antwort und halte sie dort.', way: toGates },
        ] : round.gates ? [] : [
            { line: 'Die Funken der Sonne fließen nach oben. Zieh den Finger zur Seite: Sie kommen mit.', way: goOver(root, [[0.5, 0.7], [0.2, 0.7], [0.8, 0.7]]) },
            { line: EMBER_TEXT.goal },
        ]));
    }
    const TELL = {
        gates() {
            const question = grouped(round.gates, round.gates.question), texts = round.gates.texts.map((text) => grouped(round.gates, text)); // as the task sheet writes them: "1 000"
            ask.hidden = false;
            ask.className = question.length > LONG_QUESTION ? 'ember-ask long' : 'ember-ask';
            showFitted(ask, question.replace('  ', ' ')); // what is asked, and the line with the gap
            // on a narrow phone a short question may still be too wide for one large line: then it is written smaller as well
            if (ask.scrollHeight > ask.clientHeight + 1 && !ask.classList.contains('long')) { ask.classList.add('long'); showFitted(ask, question.replace('  ', ' ')); }
            placeGates(texts.length, round.gates.lane);
            shownFull.fill(-1);
            gates.forEach((gate, i) => {
                gate.className = 'ember-gate';
                gate.style.setProperty('--full', 0);
                gate.hidden = i >= texts.length;
                if (!gate.hidden) writeSign(gate, texts[i]);
            });
            say(pick(random, EMBER_TEXT.ask));
            // the hand leads the river from the sun up to the row and along it: into which gate is the child's own choice
            const { row, sunY, sunX, width, height } = layout, y = (row.top + row.height / 2) / height;
            explain(goOver(root, [[sunX / width, sunY / height], [(row.left + row.width * 0.2) / width, y], [(row.left + row.width * 0.8) / width, y]]));
        },
        right({ picked, streak, gift: found, chapter, task }) {
            closeGates();
            ask.classList.add('gone'); // the beam leaves with the gate that opened
            gates[picked].classList.add('right');
            burst(scene, ...gatePlace(picked), 26, 190);
            call(gift, found.label, gatePlace(picked)[0], layout.beam.top - GIFT_OVER);
            dragon.cheer();
            gifts[found.id] = (gifts[found.id] ?? 0) + 1; // what the river does now is said the first two times
            say(gifts[found.id] <= 2 ? EMBER_TEXT.gift[found.id] : streak > 1 && streak % 2 === 0 ? EMBER_TEXT.streak(streak) : pick(random, EMBER_TEXT.right));
            emit('gate:right');
            emit('task:right', { chapter });
            if (chapter) practice.right(chapter, { first: true, day: dayOf(Date.now()), fact: task?.fact }); // fact: a sum to know by heart that was missed and has now come back right
            teach.done();
        },
        wrong({ picked, solution, why, chapter, task }) {
            practice.missed(chapter, dayOf(Date.now()), task); // the next set has the same rule behind it, or is of the same sort
            closeGates();
            gates[picked].classList.add('wrong');
            gates[round.shown.right].classList.add('answer');
            say(why ? [EMBER_TEXT.why(why), why] : EMBER_TEXT.wrong(grouped({ chapter }, solution))); // the reason alone where the bubble is small
            emit('gate:wrong');
        },
        skipped({ solution, why, chapter }) {
            closeGates();
            gates[round.shown.right].classList.add('answer');
            say(EMBER_TEXT.skipped(why ?? grouped({ chapter }, solution)));
        },
        cloud() {
            cloudCaught = false;
            clouds += 1;
            if (clouds <= 2 && !busy()) say(EMBER_TEXT.cloud);
        },
        caught() {
            if (cloudCaught) return; // a cloud is several packets
            cloudCaught = true;
            emit('cloud:light');
            if (clouds <= 2 && !busy()) say(EMBER_TEXT.caught);
        },
        dent() {},
        tired() {
            tiredSaid += 1;
            if (tiredSaid <= 3 && !busy()) say(EMBER_TEXT.tired);
        },
        rested() {
            if (tiredSaid <= 3 && !busy()) say(EMBER_TEXT.rested);
        },
        woke({ thirds }) {
            burst(scene, layout.sunX, layout.topY, 16, 150);
            if (!busy()) say(EMBER_TEXT.woke[thirds - 1]);
        },
        end({ won }) {
            closeGates();
            ask.hidden = true;
            gates.forEach((gate) => { gate.hidden = true; });
            ending = won ? DANCE : SIGH;
            if (!won) return;
            scene.won = 0.001;
            burst(scene, layout.sunX, layout.topY, 60, 320);
            dragon.cheer(2);
            say(EMBER_TEXT.star);
            emit('star:born');
        },
    };
    /** The gates shut; the beam stays with its task as long as a gate shows the answer. */
    function closeGates() {
        gates.forEach((gate) => { gate.className = 'ember-gate shut'; });
        if (round.asked <= ASKED) way.set(round.asked - 1, round.streak ? 'lit' : 'low');
    }


    // What takes long is made one after the other, so that the page never stands still for all of it.
    const making = [() => { painter = openPainter(); }, () => { if (layout && hillKnown) hangValley(); }];
    const painting = Object.assign(new Image(), { src: artPath('ember/hill') });
    painting.decode().then(() => { hill = painting; }, () => {}).then(() => { // without it the valley is drawn in code
        hillKnown = true;
        if (painter && layout && root.isConnected) hangValley();
    });
    const pacer = createPacer(MAX_FRAME);
    let fed = -1, seen = null; // seen: called with the first picture of the valley
    const there = new Promise((done) => { seen = done; });
    function frame(ms) {
        if (!root.isConnected) { // the game was closed
            sizes.disconnect();
            dragon.destroy();
            return painter?.free();
        }
        if (making.length) {
            making.shift()();
            return requestAnimationFrame(frame);
        }
        if (!hung) return requestAnimationFrame(frame); // the picture of the hill is on its way
        const dt = pacer.due(ms);
        if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the game needs
        if (pace.add(pacer.gap)) {
            scene.level = pace.level;
            show();
        }
        advance(round, dt);
        if (round.notes.length) for (const note of round.notes.splice(0)) TELL[note.type](note);
        if (round.gates) {
            if (fed !== round.feeding) {
                fed = round.feeding;
                gates.forEach((gate, i) => gate.classList.toggle('fed', i === fed));
            }
            for (let i = 0; i < round.gates.texts.length; i++) { // the one the river fills, and those that run empty again
                const full = Math.round(Math.min(1, round.gates.charge[i] / round.gates.takes) * 50) / 50;
                if (full === shownFull[i]) continue;
                shownFull[i] = full;
                gates[i].style.setProperty('--full', full);
            }
        } else fed = -1;
        strew(scene, round, layout, dt);
        painter.draw(scene, round.flow);
        if (hung) seen();
        if (round.done) {
            ending -= dt;
            if (ending <= 0) {
                return finish(round.won, EMBER_TEXT[round.ending](friend.name)), requestAnimationFrame(frame);
            }
        }
        requestAnimationFrame(frame);
    }

    attachInput(root, round, () => layout);
    // a screen reader presses the button itself: the river goes into that gate
    gates.forEach((gate, i) => gate.addEventListener('click', (event) => { if (!event.detail && round.gates) steer(round, sluiceX(round, i), true); }));
    const sizes = new ResizeObserver(resize);
    sizes.observe(root);
    sizes.observe(game); // the valley keeps its width while a wide window changes
    resize();
    canvas.focus({ preventScroll: true });
    say(EMBER_TEXT.goal);
    explain();
    requestAnimationFrame(frame);
    return there;
}
