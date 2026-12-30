// The machines of the "Räderwerk" as they stand on the wall. Each kind gives back the same few things, so the round (gears.js) treats all of them alike:
//   node on the wall, tray: what lies below it to answer with, place(px per unit of the wall): paint it for this size, first(): what is shown the first time and at the "?", never the answer,
//   run(answer) -> a promise: it does what it really does with that answer; back(): as it was before, for another try;
//   chalk(): which way every wheel went, one after the other; type(entry): the number so far, where one is typed.
import { artUrl } from '../../art.js';
import { GEARS_TEXT as TEXT } from '../../data/gears.js';
import { calm } from '../../calm.js';
import { dragOver, goOver, tapOn } from '../hand.js';
import { draggable } from '../tidy/drag.js';
import { onWall, turnedByHand } from './by-hand.js';
import { gateView } from './gate-view.js';
import { leverView, sackNode } from './lever-view.js';
import { AXLE, DEEP, GAP_AT, HOOK, ROOM, ROOM_TAGS, gapUnit, hookAt } from './places.js';
import { GAP, HOOKS, alike, filled, isRight, opensTo, spinsOf, tiltOf, waysOf } from './rules.js';
import { TOOTH, inLine, layTrain } from './train.js';
import { trainView, turnArrow } from './train-view.js';

const RUN = 2400, SWING = 1000, BACK = 1400; // ms a row of wheels runs, the beam swings, the wheels go back at most
const TURN = 700, LONGEST = 5200; // ms for one turn of the crank; for all of them at most
const CRANKED = 1.4; // turns of the crank where nobody counts them

const element = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text != null) node.textContent = text; return node; };
const button = (className, label) => { const node = element('button', className); node.type = 'button'; node.setAttribute('aria-label', label); return node; };
const wait = (ms) => new Promise((done) => { setTimeout(done, calm() ? Math.min(ms, 250) : ms); });
const faceOf = (wheel) => wheel.querySelector('canvas');
/** Neighbours never have the same tone. */
const tonesOf = (random, many) => { const tones = []; while (tones.length < many) { const one = Math.floor(random() * 5); if (one !== tones.at(-1)) tones.push(one); } return tones; };

function wayMachine(machine, { random, wood, behind, may, answer }) {
    const { wheels, turns } = machine, laid = layTrain(wheels, ROOM, random), tones = tonesOf(random, wheels.length), node = element('div', 'gears-machine');
    const train = trainView({ wheels, laid, tones, wood, crank: true, arrow: [turns] }), gate = gateView(behind, laid.at.at(-1)), last = train.wheels.at(-1), tray = element('div', 'gears-tray gears-arrows');
    last.classList.add('asked');
    last.append(element('b', 'gears-ask', '?'));
    for (const way of [-1, 1]) {
        const arrow = button(`gears-arrow${way < 0 ? ' left' : ''}`, way < 0 ? TEXT.turnLeft : TEXT.turnRight);
        if (wood) arrow.style.backgroundImage = artUrl('gears/arrow'); else arrow.innerHTML = turnArrow(1); // without pictures it is drawn; the left one is mirrored
        arrow.addEventListener('click', () => { if (may()) { arrow.classList.add('chosen'); answer(way); } });
        tray.append(arrow);
    }
    turnedByHand(last, may, answer);
    node.append(train.node, gate.node);
    return {
        node, tray, gate, place: train.place, keys: { ArrowLeft: -1, ArrowRight: 1 },
        run() { last.classList.remove('asked'); gate.open(1); return train.turn(spinsOf(wheels, turns * CRANKED), RUN); }, // it shows how it is, whatever was said
        chalk: () => train.arrows(waysOf(wheels, turns)),
        first: () => [{ on: faceOf(train.wheels[0]), line: TEXT.first.crank }, { on: faceOf(last), line: TEXT.way(), way: goOver(faceOf(last), [[0.5, 0.05], [0.9, 0.25], [0.5, 0.05], [0.1, 0.25]]) }],
    };
}

function gapMachine(machine, { random, wood, behind, may, answer, wall, unit }) {
    const { first, last, sets, turns, needs } = machine, node = element('div', 'gears-machine'), tones = tonesOf(random, 6), all = (set) => [first, ...set, last], size = gapUnit(first + GAP + last);
    const row = (set) => trainView({ wheels: all(set), laid: inLine(all(set), size, GAP_AT), tones, wood, crank: true, arrow: all(set).map((_, i, { length }) => (!i ? turns : i === length - 1 ? needs : 0)) });
    // the wheels at both ends, and nothing between them but a line of chalk
    const laid = inLine([first, GAP, last], size, GAP_AT), ends = trainView({ wheels: [first, last], laid: { ...laid, at: [laid.at[0], laid.at[2]], turned: [laid.turned[0], laid.turned[2]] }, tones: [tones[0], tones.at(-1)], wood, crank: true, arrow: [turns, needs] });
    const gate = gateView(behind, laid.at[2]), tray = element('div', 'gears-tray gears-sets'), hole = element('i', 'gears-hole');
    let shown = ends, unitNow = 0;
    hole.style.cssText = `--x:${laid.at[1][0]};--y:${GAP_AT[1]};--wide:${(GAP * size).toFixed(2)}`;
    node.append(hole, ends.node, gate.node);
    const sorts = sets.map((set, i) => {
        const choice = button('gears-set', TEXT.set(set.length)), half = GAP / 2 + TOOTH.out, own = trainView({ wheels: set, laid: inLine(set, 1, [half, half]), tones: tones.slice(1), wood });
        choice.style.setProperty('--wide', 2 * half);
        const plate = element('i', 'gears-plate');
        plate.style.backgroundImage = artUrl('gears/plate');
        choice.append(plate, own.node);
        draggable(choice, wall.parentElement, {
            may, tap: () => answer(i), over: () => hole.classList.add('lit'),
            drop: () => { hole.classList.remove('lit'); if (near(choice)) answer(i); },
        });
        tray.append(choice);
        return own;
    });
    /** The set was let go over the row. */
    const near = (choice) => { const { left, top, width, height } = choice.getBoundingClientRect(), [x, y] = onWall(wall, { clientX: left + width / 2, clientY: top + height / 2 }, unit()); return Math.abs(x - laid.at[1][0]) < 26 && Math.abs(y - GAP_AT[1]) < 26; };
    const show = (train) => { shown.node.replaceWith(train.node); shown = train; if (unitNow) train.place(unitNow); };
    return {
        node, tray, gate,
        place(px) { unitNow = px; for (const one of [shown, ...sorts]) one.place(px); },
        async run(set) {
            tray.children[set].classList.add('away');
            hole.hidden = true;
            show(row(sets[set]));
            gate.open(Math.max(0, opensTo(machine, set)));
            await shown.turn(spinsOf(all(sets[set]), turns * CRANKED), RUN);
        },
        back() { for (const one of tray.children) one.classList.remove('away'); hole.hidden = false; show(ends); ends.arrows([turns, needs]); },
        chalk() { const wheels = all(sets.find((_, i) => tray.children[i].classList.contains('away'))); shown.arrows(waysOf(wheels, turns)); },
        first: () => [{ on: faceOf(ends.wheels[1]), line: TEXT.first.arrow }, { on: null, line: TEXT.gap(), way: tapOn(...tray.children) }],
    };
}

function turnsMachine(machine, { random, wood, behind, pad }) {
    const { wheels, turns, ask, given } = machine, laid = layTrain(wheels, ROOM_TAGS, random, true), end = wheels.length - 1, node = element('div', 'gears-machine');
    const train = trainView({ wheels, laid, tones: tonesOf(random, wheels.length), wood, crank: true, arrow: [turns], tag: wheels.map((teeth) => [teeth, TEXT.teeth]), marked: wheels.map((_, i) => i === end) }), gate = gateView(behind, laid.at[end]);
    /** The slip that says how often a wheel turns: over a small one, on the upper half of a large one. */
    const slip = (i) => {
        const [x, y] = laid.at[i], reach = (wheels[i] / 2 + TOOTH.out) * laid.unit, paper = element('b', 'gears-slip');
        paper.style.cssText = `--x:${x};--y:${reach > 15 ? y - reach * 0.52 : y - Math.max(reach, i ? 0 : 14) - 5.4}`;
        node.append(paper);
        return paper;
    };
    node.append(train.node, gate.node);
    const cranks = slip(0), rounds = slip(end), typed = ask === 'crank' ? cranks : rounds, told = typed === cranks ? rounds : cranks;
    const type = (entry) => { typed.textContent = TEXT.times(entry || '?'); };
    let gone = 0, counting = [];
    told.textContent = TEXT.times(given);
    typed.classList.add('typed');
    type('');
    return {
        node, tray: pad, gate, place: train.place, type,
        async run(answer) {
            const right = isRight(machine, answer), turned = ask === 'crank' ? answer : given;
            if (ask === 'big' && !right) return; // it would show the number that is looked for
            const ms = Math.min(LONGEST, TURN * turned), over = turned * wheels[0] > given * wheels[end] && ask === 'crank';
            gone = Math.min(turned, 40); // whoever types 99 sees it go on for a while, that is enough
            gate.node.style.setProperty('--slow', `${ms}ms`);
            gate.open(right || over ? 1 : opensTo(machine, answer));
            for (let n = 1; n <= gone && ask === 'crank' && !calm(); n++) counting.push(setTimeout(() => { cranks.textContent = TEXT.times(n); }, (ms * n) / gone));
            await train.turn(spinsOf(wheels, turns * gone), ms, 'linear');
            gate.node.style.removeProperty('--slow');
            if (over) gate.open(0); // turned too far: it comes down again
            if (!right) type(String(answer));
        },
        async back() { for (const one of counting) clearTimeout(one); counting = []; gate.open(0); type(''); const from = gone; gone = 0; await train.turn(spinsOf(wheels, -turns * from), Math.min(BACK, 160 * from)); },
        chalk() {},
        first: () => [{ on: train.tags[end], line: TEXT.first.teeth }, { on: faceOf(train.wheels[0]), line: TEXT.first.push(wheels[0]) }, { on: typed, line: TEXT.turns(machine) }],
    };
}

/** All that hangs on a beam. */
const heaviest = ({ left, right, sack = 0, kind, answer }) => Math.max(sack, kind === 'hang' ? 0 : answer, ...[...left, ...right].map(({ weight }) => weight));

function weighMachine(machine, { behind, pad }) {
    const { left, right, hole, empty = { left: [], right: [hole] } } = machine, twins = machine.kind === 'twins', most = heaviest(machine), lever = leverView(machine, { most, numbers: machine.kind !== 'sum' }), gate = gateView(behind, AXLE), node = element('div', 'gears-machine');
    const unknown = twins ? 'x' : '?', sacks = [[-1, empty.left], [1, empty.right]].flatMap(([side, hooks]) => hooks.map((at) => lever.hang(at, sackNode(0, most, { empty: true, unknown }), side)));
    lever.tilt(left, right);
    node.append(gate.node, lever.node);
    const type = (entry) => { for (const sack of sacks) sack.querySelector('b').textContent = entry || unknown; };
    type('');
    return {
        node, tray: pad, gate, place() {}, type,
        async run(answer) { for (const sack of sacks) sack.classList.remove('empty'); const beam = filled(machine, answer); lever.tilt(beam.left, beam.right); await wait(SWING); if (isRight(machine, answer)) gate.open(1); },
        back() { for (const sack of sacks) sack.classList.add('empty'); type(''); lever.tilt(left, right); },
        chalk() {},
        first: () => [{ on: lever.beam.querySelector('.gears-sack:not(.empty)'), line: TEXT.first.sack }, ...(machine.kind === 'sum' ? [] : [{ on: lever.beam.querySelector('.gears-far:last-of-type'), line: TEXT.first.hooks }]), { on: sacks[0], line: twins ? TEXT.first.twins : TEXT[machine.kind]() }],
    };
}

function hangMachine(machine, { behind, may, answer, wall, unit }) {
    const { left, right, sack: weight } = machine, most = heaviest(machine);
    const lever = leverView(machine, { most, numbers: true }), gate = gateView(behind, AXLE), node = element('div', 'gears-machine'), tray = element('div', 'gears-tray'), hooks = element('div', 'gears-hooks');
    const free = Array.from({ length: HOOKS }, (_, i) => i + 1).filter((at) => !right.some((sack) => sack.at === at)), loose = button('gears-pick', TEXT.sackOf(weight));
    loose.append(sackNode(weight, most));
    let hung = null;
    const light = (at) => { for (const one of hooks.children) one.classList.toggle('lit', Number(one.dataset.at) === at); };
    for (const at of free) {
        const spot = button('gears-hook', TEXT.hook(at));
        spot.dataset.at = at;
        spot.style.cssText = `--x:${AXLE[0] + at * HOOK};--lean:${(at * HOOK * Math.sin((tiltOf(left, right) * DEEP * Math.PI) / 180)).toFixed(2)}`; // its ring is as far under the hook, however the beam leans
        spot.addEventListener('click', () => { if (may()) answer(at); });
        hooks.append(spot);
    }
    // a finger can feel its way along the hooks, which are close together: the one it would take lights up, letting go hangs the sack there
    let feeling = false;
    const under = (event) => hookAt(...onWall(wall, event, unit()), free);
    hooks.addEventListener('pointerdown', (event) => { if (!may() || event.button) return; feeling = true; hooks.setPointerCapture(event.pointerId); light(under(event)); });
    hooks.addEventListener('pointermove', (event) => { if (feeling) light(under(event)); });
    for (const end of ['pointerup', 'pointercancel']) hooks.addEventListener(end, (event) => { if (!feeling) return; feeling = false; light(null); const at = under(event); if (end === 'pointerup' && at && may()) answer(at); });
    const over = () => { const { left: x, top: y, width, height } = loose.getBoundingClientRect(); return hookAt(...onWall(wall, { clientX: x + width / 2, clientY: y + height * 0.2 }, unit()), free); };
    draggable(loose, wall.parentElement, { may, tap: () => light(null), over: () => light(over()), drop: () => { const at = over(); light(null); if (at) answer(at); } });
    tray.append(loose);
    lever.tilt(left, right);
    node.append(gate.node, lever.node, hooks);
    return {
        node, tray, gate, place() {},
        async run(at) {
            loose.classList.add('away');
            hung = [at, lever.hang(at, sackNode(weight, most))];
            const beam = filled(machine, at);
            requestAnimationFrame(() => lever.tilt(beam.left, beam.right));
            await wait(SWING);
            if (isRight(machine, at)) gate.open(1);
        },
        back() { if (hung) lever.take(...hung); hung = null; loose.classList.remove('away'); lever.tilt(left, right); },
        chalk() {},
        first: () => [{ on: lever.beam.querySelector('.gears-sack'), line: alike(machine) ? TEXT.first.same : TEXT.first.hooks }, { on: null, line: TEXT.hang(), way: dragOver(loose, hooks.firstChild, hooks.lastChild) }],
    };
}

const BUILD = { way: wayMachine, gap: gapMachine, turns: turnsMachine, sum: weighMachine, far: weighMachine, twins: weighMachine, hang: hangMachine };

/**
 * with: { random, wood: picture or null, behind: a line of GEARS_BEHIND, pad: where numbers are typed, wall: the node it hangs on, unit(): px of its hundredth part,
 * may(): is an answer taken now?, answer(what the child has chosen) }
 */
export const build = (machine, tools) => BUILD[machine.kind](machine, tools);
