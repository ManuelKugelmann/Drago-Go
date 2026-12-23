// "Schneeball-Doppel" screen: snowballs with numbers lie on a field. The child rolls them all one way (a swipe over the
// field, an arrow button, an arrow key); two equal ones that meet become one of twice the number. The first times a new
// number is made the dragon asks for it, and the child names it with one of three buttons that then stand in the arrows'
// place (or the keys 1, 2, 3).
// Sliding cannot be lost: where nothing rolls any more the dragon melts the small balls. The answers decide the round.
import './double.css';
import { emit } from '../../events.js';
import { pause, READ_MISSED, READ_RIGHT } from '../../pause.js';
import { pick as oneOf } from '../../tasks/chance.js';
import { closed } from '../../storage/learned.js';
import { DOUBLE_TEXT as TEXT } from '../../data/double.js';
import { DIRECTIONS, drop, melted, roll, stuck } from './board.js';
import { DROPS, SIZE, added, isWon, joinedTo, newRound, question, shown } from './rules.js';

const ROLL = 130; // ms a ball takes to roll
const MELT = 1400; // ms to read why the small balls go
const ARMED = 900; // ms before the answers take a tap: they stand where the arrows stood, and a finger may be on its way there
const QUIET = 700; // ms without a tap after one that came too early: who taps on and on answers nothing unread
const SWIPE = 22; // px a finger moves at least
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
const ARROWS = { left: 'M15 5L7 12l8 7', up: 'M5 15l7-8 7 8', down: 'M5 9l7 8 7-8', right: 'M9 5l8 7-8 7' };
const NO_TEACH = { active: false, point() {}, done() {} };

export const options = { grows: true, confirmLeave: true }; // a swipe from the edge is the phone's "back": it asks before the round is gone

export function start(stage, { friend, grade, random, say, finish, teach = NO_TEACH }) {
    const round = newRound({ grade, random, closed: closed() });
    let field = round.field, made = [], missed = 0, busy = false, asking = null, rolled = false, armed = null;
    const known = new Set([0]); // steps whose number the child has seen
    let hidden = null; // the step that is asked right now: its number stands nowhere meanwhile

    const screen = document.createElement('div');
    screen.className = 'double';
    screen.innerHTML = `
        <ol class="double-row" aria-hidden="true">${round.values.map(() => '<li></li>').join('')}</ol>
        <div class="double-field" tabindex="0"><div class="double-board">${'<i></i>'.repeat(SIZE * SIZE)}<div class="double-balls"></div></div></div>
        <div class="double-arrows">${Object.keys(ARROWS).map((way) => `<button type="button" class="secondary" data-way="${way}" aria-label="${TEXT.arrows[way]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROWS[way]}"/></svg></button>`).join('')}</div>
        <div class="double-answers" hidden></div>`;
    const $ = (selector) => screen.querySelector(selector);
    const [row, area, board, balls, arrows, answers] = [$('.double-row'), $('.double-field'), $('.double-board'), $('.double-balls'), $('.double-arrows'), $('.double-answers')];
    screen.style.setProperty('--size', SIZE);
    row.style.setProperty('--across', round.values.length > 5 ? Math.ceil(round.values.length / 2) : round.values.length);
    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms); // the game may be closed meanwhile
    const lying = Array(SIZE * SIZE).fill(null); // the ball of each place

    const open = (step) => !known.has(step) || step === hidden;
    const label = (step) => (open(step) ? '?' : shown(round, round.values[step]).replace('\u00a0', '\u202f'));
    /** Writes a ball's number, or "?" while the child has not named it yet or is asked for it. */
    function write(one) {
        const step = Number(one.dataset.step);
        one.textContent = label(step);
        one.dataset.len = Math.min(5, one.textContent.length);
        one.classList.toggle('open', open(step));
    }
    function ball(at, step, how) {
        const one = document.createElement('b');
        one.className = `double-ball ${how}`;
        Object.assign(one.dataset, { step, tone: Math.round((step / (round.values.length - 1)) * 5) });
        write(one);
        one.style.setProperty('--x', at % SIZE);
        one.style.setProperty('--y', Math.floor(at / SIZE));
        balls.append(one);
        lying[at] = one;
    }
    const relabel = () => {
        for (const one of lying) if (one) write(one);
        [...row.children].forEach((chip, step) => { chip.textContent = label(step); chip.classList.toggle('known', !open(step)); });
    };
    const lock = (ms) => {
        answers.classList.add('waiting');
        clearTimeout(armed);
        armed = setTimeout(() => answers.classList.remove('waiting'), ms);
    };

    function move(way) {
        if (busy || asking) return;
        const result = roll(field, SIZE, way);
        if (result.rolled.length === 0) return;
        busy = true;
        field = result.field;
        if (!rolled) { rolled = true; teach.point(board, TEXT.teachJoin); }
        const leaving = [];
        const next = Array(lying.length).fill(null);
        for (const { from, to } of result.rolled) {
            const one = lying[from];
            one.classList.remove('new', 'grown');
            one.style.setProperty('--x', to % SIZE);
            one.style.setProperty('--y', Math.floor(to / SIZE));
            if (result.joined.some(({ at }) => at === to)) leaving.push(one);
            else next[to] = one;
        }
        lying.splice(0, lying.length, ...next);
        after(ROLL, () => settle(result, leaving));
    }

    function settle(result, leaving) {
        for (const one of leaving) one.remove();
        const then = joinedTo(round, made, result.joined);
        for (const { at, step } of result.joined) ball(at, step, 'grown');
        if (result.joined.length) emit('double:join');
        made = then.made;
        for (const { step } of result.joined) if (!then.asks.includes(step)) known.add(step);
        relabel();
        ask(then.asks, () => {
            if (then.over) return finish(isWon(round, missed), isWon(round, missed) ? undefined : TEXT.lost(missed, friend.name));
            for (let n = 0; n < DROPS; n++) {
                const fallen = drop(random, field);
                if (!fallen) break;
                field = fallen.field;
                ball(fallen.at, 0, 'new');
            }
            if (!stuck(field, SIZE)) { busy = false; return; }
            say(TEXT.melt(friend.name));
            const kept = melted(field, SIZE);
            lying.forEach((one, at) => { if (one && kept[at] === null) one.classList.add('melting'); });
            after(MELT, () => {
                lying.forEach((one, at) => { if (one && kept[at] === null) { one.remove(); lying[at] = null; } });
                field = kept;
                busy = false;
            });
        });
    }

    /** The child names each new number, the smaller first; then `go`. */
    function ask(steps, go) {
        if (steps.length === 0) return go();
        const [step, ...rest] = steps, asked = question(random, round, step);
        asking = asked;
        [arrows.hidden, answers.hidden] = [true, false];
        area.focus({ preventScroll: true }); // an arrow that had the keys is gone
        lock(ARMED);
        hidden = step;
        relabel();
        answers.replaceChildren(...asked.choices.map((choice) => {
            const button = Object.assign(document.createElement('button'), { type: 'button', textContent: shown(round, choice.value) });
            button.addEventListener('click', () => answer(choice, button));
            return button;
        }));
        const a = added(round, asked.a);
        say(TEXT.ask(a));
        screen.dataset.sum = 'asked'; // the dragon's line shows it large
        teach.point(answers); // without a line of its own: the sum keeps the dragon's line

        function answer(choice) {
            if (asking !== asked || answers.classList.contains('waiting')) return;
            asking = null;
            const right = choice.kind === 'right';
            if (right) teach.done();
            else { missed += 1; teach.point(null); }
            [...answers.children].forEach((button, index) => {
                button.disabled = true;
                button.className = asked.choices[index].kind === 'right' ? 'right' : asked.choices[index] === choice ? 'wrong' : '';
            });
            known.add(step);
            hidden = null;
            relabel();
            emit(right ? 'double:right' : 'double:off');
            if (right) delete screen.dataset.sum;
            say(TEXT.told(right ? oneOf(random, TEXT.right) : TEXT.wrong, a, shown(round, asked.sum)));
            pause(screen, right ? READ_RIGHT : READ_MISSED, () => {
                [arrows.hidden, answers.hidden] = [false, true];
                area.focus({ preventScroll: true });
                delete screen.dataset.sum;
                say(TEXT.onward);
                ask(rest, go);
            });
        }
    }

    arrows.addEventListener('click', ({ target }) => { const way = target.closest('button')?.dataset.way; if (way) move(way); });
    screen.addEventListener('keydown', (event) => {
        screen.classList.add('keys'); // from now on the field shows that it has the keys
        if (asking && answers.classList.contains('waiting')) return void lock(QUIET);
        if (asking) return void answers.children[Number(event.key) - 1]?.click(); // the keys 1, 2, 3
        if (!KEYS[event.key]) return;
        event.preventDefault();
        move(KEYS[event.key]);
    });
    answers.addEventListener('pointerdown', () => { if (answers.classList.contains('waiting')) lock(QUIET); }); // too early: wait until the finger rests
    let from = null;
    area.addEventListener('pointerdown', (event) => { from = { x: event.clientX, y: event.clientY }; area.setPointerCapture?.(event.pointerId); });
    area.addEventListener('pointercancel', () => { from = null; });
    area.addEventListener('pointerup', (event) => {
        if (!from) return;
        const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
        from = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
        move(Object.keys(DIRECTIONS).find((way) => (Math.abs(dx) > Math.abs(dy) ? DIRECTIONS[way][0] === Math.sign(dx) : DIRECTIONS[way][1] === Math.sign(dy))));
    });

    stage.append(screen);
    field.forEach((step, at) => { if (step !== null) ball(at, step, 'new'); });
    relabel();
    say(TEXT.first);
    area.focus({ preventScroll: true }); // the arrow keys work at once
    teach.point(board, TEXT.teach);
}
