// "Funkenfluss" screen: the child bends a river of sparks with a finger, against the grey or into the gate with the right
// answer. Rules in rules.js, the course of a round in sim.js, the picture in scene.js with gl.js (flat.js without WebGL).
import './ember.css';
import { CATEGORIES } from '../../data/dragons.js';
import { EMBER_TEXT, SPARK_SHAPES } from '../../data/ember.js';
import { closed } from '../../storage/learned.js';
import { emit } from '../../events.js';
import { pick } from '../../tasks/chance.js';
import { showFitted } from '../fit.js';
import { ASKED, GATE_PLACES, advance, createRound, feed } from './sim.js';
import { keptOnScreen, layoutOf, screenY, valleyY } from './layout.js';
import { attachInput } from './input.js';
import { placeDragon } from './dragon.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';
import { createPainter } from './gl.js';
import { createPlainPainter } from './flat.js';
import { MOST_SPARKS, burst, createScene, strew, tintsFor } from './scene.js';
import { drawSprites } from './sprites.js';
import { paintValley } from './valley.js';

export const options = { ownDragon: true };

const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const VALLEY_RATIO = 1.5; // the painted valley is soft anyway
const ASK_HIGH = 66; // px kept free for the task, see ember.css
const FADED = 44; // px at both sides where the picture fades out on a wide window, see ember.css
const LONG_QUESTION = 16; // letters; longer ones are written smaller
const GIFT_GROWS = 1.2; // the word over a gate swells to this (ember-rise in ember.css)
const DANCE = 2.9, SIGH = 1; // seconds the end is shown: the star rises, or the dragon looks at what they reached

export function start(stage, { friend, grade, random, say, finish, memory = {}, teach = NO_TEACH }) {
    const root = document.createElement('div');
    root.className = 'ember';
    root.innerHTML = `
        <canvas class="ember-view" tabindex="0" aria-label="Funkenfluss: Lenke die Funken"></canvas>
        <p class="ember-ask" hidden></p>
        ${GATE_PLACES.map(() => '<button type="button" class="ember-gate" tabindex="-1" hidden><span class="ember-ring"></span><span class="ember-sign"></span></button>').join('')}
        <p class="ember-gift" aria-hidden="true"></p>
        <div class="ember-dragon"></div>
        <span class="ember-hand" aria-hidden="true" hidden></span>
        <p class="ember-lamps" aria-hidden="true">${'<i></i>'.repeat(ASKED)}</p>`;
    stage.append(root);
    const $ = (selector) => root.querySelector(selector);
    const ask = $('.ember-ask'), gates = [...root.querySelectorAll('.ember-gate')], lamps = [...root.querySelectorAll('.ember-lamps i')], gift = $('.ember-gift'), hand = $('.ember-hand');

    const round = createRound({ subject: friend.subject, grade, random, closed: closed(), hold: teach.active });
    const scene = createScene(), pace = createDevicePace('ember');
    scene.level = pace.level;
    const sheet = drawSprites(SPARK_SHAPES[friend.category] ?? 'star'), tints = tintsFor(CATEGORIES[friend.category]?.color ?? '#ffcf66');
    root.style.setProperty('--ember', CATEGORIES[friend.category]?.color ?? '#ffcf66');
    const dragon = placeDragon($('.ember-dragon'), friend);
    let canvas = $('.ember-view'), painter = openPainter(), layout = null, valley = null, ending = 0, cloudCaught = false, clouds = 0, tiredSaid = 0;
    const gifts = {};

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
        const next = canvas.cloneNode();
        canvas.replaceWith(next);
        canvas = next;
    }
    function plain() { // the phone took the graphics away: go on with the simple picture
        if (!root.isConnected) return;
        renewCanvas();
        painter = createPlainPainter(canvas, sheet, tints);
        painter.resize(layout, ratio(), valley);
    }

    const ratio = () => Math.min(window.devicePixelRatio || 1, RATIOS[pace.level]);
    function resize() {
        const { clientWidth: width, clientHeight: height } = root;
        if (!width || (layout?.width === width && layout.height === height)) return;
        const top = stage.getBoundingClientRect().top - root.getBoundingClientRect().top;
        layout = layoutOf(width, height, top + ASK_HIGH, getComputedStyle(root).maskImage === 'none' ? 0 : FADED);
        valley = paintValley(layout, VALLEY_RATIO);
        painter.resize(layout, ratio(), valley);
        root.style.setProperty('--ask-top', `${top}px`);
        layout.boxes.forEach((box, i) => {
            for (const side of ['left', 'top', 'width', 'height']) gates[i].style[side] = `${box[side]}px`;
            Object.assign(round.places[i], { x: (box.left + box.width / 2) / width, y: valleyY(layout, box.top + box.height / 2) }); // the sparks fly to where it hangs
        });
        hand.style.top = `${(layout.lowY + screenY(layout, 0.7)) / 2}px`;
        if (round.gates) round.gates.texts.forEach((text, i) => writeSign(gates[i], text));
    }

    /** Whether the child is reading: a task, or the right answer after a wrong gate. */
    const busy = () => round.gates || (round.shown && round.shown.picked !== round.shown.right);
    const gatePlace = (gate) => { const box = layout.boxes[gate]; return [box.left + box.width / 2, box.top + 14]; };

    function writeSign(gate, text) {
        const sign = gate.lastElementChild;
        sign.classList.remove('two');
        showFitted(sign, text);
        if (sign.scrollHeight <= sign.clientHeight) return;
        sign.classList.add('two'); // two lines need smaller letters
        showFitted(sign, text);
    }

    // What the round has to tell: words, sounds and what the gates look like.
    const TELL = {
        gates() {
            const { question, texts } = round.gates;
            ask.textContent = question.replace('  ', '\n'); // what is asked, and the line with the gap
            ask.classList.toggle('long', question.length > LONG_QUESTION);
            ask.classList.remove('tight');
            ask.hidden = false;
            ask.classList.toggle('tight', ask.offsetHeight > ASK_HIGH);
            gates.forEach((gate, i) => {
                gate.className = 'ember-gate';
                gate.style.setProperty('--full', 0);
                gate.hidden = false;
                writeSign(gate, texts[i]);
            });
            say(pick(random, EMBER_TEXT.ask));
            teach.point(ask, EMBER_TEXT.feed);
        },
        right({ picked, streak, gift: found }) {
            closeGates();
            gates[picked].classList.add('right');
            burst(scene, ...gatePlace(picked), 26, 190);
            gift.textContent = found.label;
            const [over, high] = gatePlace(picked);
            // the word grows to GIFT_GROWS of its size while it rises: over an outer gate it would leave the screen
            gift.style.left = `${keptOnScreen(over, gift.offsetWidth * GIFT_GROWS + 8, layout.width)}px`;
            gift.style.top = `${high}px`;
            gift.classList.remove('rise');
            void gift.offsetWidth; // starts the movement anew
            gift.classList.add('rise');
            dragon.cheer();
            gifts[found.id] = (gifts[found.id] ?? 0) + 1; // what the river does now is said the first two times
            say(gifts[found.id] <= 2 ? EMBER_TEXT.gift[found.id] : streak > 1 && streak % 2 === 0 ? EMBER_TEXT.streak(streak) : pick(random, EMBER_TEXT.right));
            emit('gate:right');
            teach.done();
        },
        wrong({ picked, solution }) {
            closeGates();
            gates[picked].classList.add('wrong');
            gates[round.shown.right].classList.add('answer');
            say(EMBER_TEXT.wrong(solution));
            emit('gate:wrong');
        },
        skipped({ solution }) {
            closeGates();
            gates[round.shown.right].classList.add('answer');
            say(EMBER_TEXT.skipped(solution));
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
    function closeGates() {
        ask.hidden = true;
        gates.forEach((gate) => { gate.className = 'ember-gate shut'; });
        lamps[round.asked - 1]?.classList.add(round.streak ? 'lit' : 'dim');
    }

    const pacer = createPacer(MAX_FRAME);
    let fed = -1;
    function frame(ms) {
        if (!root.isConnected) { // the game was closed
            sizes.disconnect();
            dragon.destroy();
            return painter.free();
        }
        const dt = pacer.due(ms);
        if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the game needs
        if (pace.add(pacer.gap)) {
            scene.level = pace.level;
            painter.resize(layout, ratio(), valley);
        }
        advance(round, dt);
        if (round.notes.length) for (const note of round.notes.splice(0)) TELL[note.type](note);
        if (round.gates) {
            if (fed !== round.feeding) {
                fed = round.feeding;
                gates.forEach((gate, i) => gate.classList.toggle('fed', i === fed));
            }
            if (fed >= 0) gates[fed].style.setProperty('--full', Math.min(1, round.gates.charge[fed] / round.gates.takes).toFixed(3));
        } else fed = -1;
        strew(scene, round, layout, dt);
        painter.draw(scene, round.flow);
        if (round.done) {
            ending -= dt;
            if (ending <= 0) {
                memory.played = true;
                return finish(round.won, EMBER_TEXT[round.ending](friend.name)), requestAnimationFrame(frame);
            }
        }
        requestAnimationFrame(frame);
    }

    attachInput(root, round, () => { const { left, top } = root.getBoundingClientRect(); return { layout, left, top }; }, () => { hand.hidden = true; });
    gates.forEach((gate, i) => gate.addEventListener('click', () => feed(round, i))); // a screen reader presses the button itself
    const sizes = new ResizeObserver(resize);
    sizes.observe(root);
    resize();
    canvas.focus({ preventScroll: true });
    say(memory.played ? EMBER_TEXT.goal : EMBER_TEXT.start);
    if (teach.active) {
        hand.hidden = false;
        teach.point(null, EMBER_TEXT.steer);
    }
    requestAnimationFrame(frame);
}
