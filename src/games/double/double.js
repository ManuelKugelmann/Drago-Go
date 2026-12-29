// "Schneeball-Doppel" screen: snowballs with numbers stand on a field of snow that lies on the cave's floor. The child rolls them all
// one way: a swipe over the field, a tap on the side of the field they shall roll to, or an arrow key (up is away from the child). Two equal ones that meet become one of twice
// the number. The first times a new number is made the dragon asks for it, and the child names it with one of three buttons
// in the row below the field (or the keys 1, 2, 3). That row is for answers only, and empty otherwise: no tap that rolls balls ever lands there.
// Sliding cannot be lost: where nothing rolls any more the dragon melts the small balls. The answers decide the round.
import { spotAt } from '../spot.js';
import './double.css';
import { again, arrive, hop, right as cheer } from '../../motion.js';
import { emit } from '../../events.js';
import { pause, READ_MISSED, READ_RIGHT } from '../../pause.js';
import { pick as oneOf } from '../../tasks/chance.js';
import { closed } from '../../storage/learned.js';
import { DOUBLE_TEXT as TEXT } from '../../data/double.js';
import { DIRECTIONS, drop, melted, roll, stuck } from './board.js';
import { planeMap, sideOf } from './plane.js';
import { goOver } from '../hand.js';
import { DROPS, PER_LAMP, SIZE, added, isWon, joinedTo, newRound, question, shown } from './rules.js';

const ROLL = 130; // ms a ball takes to roll
const MELT = 1400; // ms to read why the small balls go
const ARMED = 400; // ms before the answers take a tap: the tap that went on from the sum before may come twice
const SWIPE = 22; // px a finger moves at least; less is a tap
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };

const NO_TEACH = { active: false, point() {}, done() {} };

// Upright the dragon's feet are behind the rim of the field, or it floats before the mountains on a small phone; sideways it stands on the slope.
const STANDS = [{ on: '.double-board', x: 0.24, y: 0.03, high: 190, sideways: false }, { on: '.double-board', x: 0.24, y: -0.06, high: 190, sideways: true }];
export const options = { confirmLeave: true, stands: STANDS }; // a swipe from the edge is the phone's "back": it asks before the round is gone

export function start(stage, { friend, grade, random, fresh, say, nod, watch = () => {}, finish, teach = NO_TEACH }) {
    const round = newRound({ grade, random, fresh, closed: closed() });
    let field = round.field, made = [], missed = 0, asked = 0, busy = false, asking = null, rolled = false;
    const known = new Set([0]); // steps whose number the child has seen
    let reckoned = 0; // sums answered right in this round
    let hidden = null; // the step that is asked right now: its number stands nowhere meanwhile

    const screen = document.createElement('div');
    screen.className = 'double';
    screen.innerHTML = `
        <div class="double-field" tabindex="0"><div class="double-board">${Object.keys(DIRECTIONS).map((way) => `<span class="double-way" data-way="${way}"></span>`).join('')}<div class="double-balls"></div></div></div>
        <div class="double-foot"><div class="double-answers" hidden></div></div>`;
    const $ = (selector) => screen.querySelector(selector);
    const [area, board, balls, answers] = [$('.double-field'), $('.double-board'), $('.double-balls'), $('.double-answers')];
    screen.style.setProperty('--size', SIZE);
    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms); // the game may be closed meanwhile
    const lying = Array(SIZE * SIZE).fill(null); // the ball of each place
    const arrows = [...board.querySelectorAll('.double-way')];
    /** A point of the window as a place on the lying field, counted from its middle; the four arrows on its rim say how it lies. */
    function onField(x, y) {
        const seen = arrows.map((arrow) => { const box = arrow.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; });
        return planeMap(seen, arrows.map((arrow) => DIRECTIONS[arrow.dataset.way]))?.(x, y) ?? DIRECTIONS.up; // above where the field ends: away
    }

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
    const relabel = () => { for (const one of lying) if (one) write(one); };

    function move(way) {
        if (busy || asking) return;
        const result = roll(field, SIZE, way);
        if (result.rolled.length === 0) return;
        busy = true;
        field = result.field;
        if (!rolled) { rolled = true; teach.point(board, undefined, goOver(board, [[0.8, 0.5], [0.2, 0.5]])); }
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
            if (then.over) return finish(isWon(asked, missed), isWon(asked, missed) ? undefined : TEXT.lost(missed, friend.name));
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
        const [step, ...rest] = steps, sum = question(random, round, step);
        asked += 1;
        asking = sum;
        answers.hidden = false;
        answers.classList.add('waiting');
        after(ARMED, () => answers.classList.remove('waiting'));
        hidden = step;
        relabel();
        answers.replaceChildren(...sum.choices.map((choice) => {
            const button = Object.assign(document.createElement('button'), { type: 'button', textContent: shown(round, choice.value) });
            button.addEventListener('click', () => { watch(button); answer(choice, button); });
            return button;
        }));
        arrive([...answers.children]);
        answers.toggleAttribute('data-long', sum.choices.some((choice) => shown(round, choice.value).length > 5)); // smaller writing
        const a = added(round, sum.a);
        screen.dataset.sum = 'asked'; // the dragon's bubble shows it large
        say(TEXT.ask(a));
        teach.point(answers); // without a line of its own: the sum keeps the dragon's line

        function answer(choice, touched) {
            if (asking !== sum || answers.classList.contains('waiting')) return;
            asking = null;
            const right = choice.kind === 'right';
            if (right) teach.done();
            else { missed += 1; teach.point(null); }
            [...answers.children].forEach((button, index) => {
                button.disabled = true;
                button.className = sum.choices[index].kind === 'right' ? 'right' : sum.choices[index] === choice ? 'wrong' : '';
            });
            // right: the answer hops with sparks; wrong: it shakes its head and the right one shows itself
            if (right) { cheer(touched); nod(); } else { again(touched); hop(answers.children[sum.choices.findIndex(({ kind }) => kind === 'right')], { delay: 250 }); }
            known.add(step);
            hidden = null;
            relabel();
            emit(right ? 'double:right' : 'double:off');
            if (right && (reckoned += 1) % PER_LAMP === 0) emit('task:right', { chapter: round.band.chapter }); // doublings reckoned right at the first go; a round asks many of them
            if (!right) emit('task:missed', { chapter: round.band.chapter }); // the dragons ask that chapter next (storage/chapters.js)
            if (right) delete screen.dataset.sum;
            say(TEXT.told(right ? oneOf(random, TEXT.right) : TEXT.wrong, a, shown(round, sum.sum)));
            pause(screen, right ? READ_RIGHT : READ_MISSED, () => {
                answers.hidden = true;
                area.focus({ preventScroll: true }); // the button that had the keys is gone
                delete screen.dataset.sum;
                say(TEXT.onward);
                ask(rest, go);
            });
        }
    }


    screen.addEventListener('keydown', (event) => {
        screen.classList.add('keys'); // from now on the field shows that it has the keys

        if (asking) return void answers.children[Number(event.key) - 1]?.click(); // the keys 1, 2, 3
        if (!KEYS[event.key]) return;
        event.preventDefault();
        move(KEYS[event.key]);
    });

    let from = null;
    area.addEventListener('pointerdown', (event) => { from = { x: event.clientX, y: event.clientY }; area.setPointerCapture?.(event.pointerId); watch(spotAt(event)); }); // the dragon looks where the finger is
    area.addEventListener('pointercancel', () => { from = null; });
    area.addEventListener('pointerup', (event) => {
        if (!from) return;
        // a swipe rolls its own way; a tap rolls to the side of the field it is nearest to
        const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
        const way = sideOf(Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE ? onField(from.x, from.y) : [dx, dy]);
        from = null;
        move(way);
    });

    stage.append(screen);
    field.forEach((step, at) => { if (step !== null) ball(at, step, 'new'); });
    relabel();
    say(TEXT.first);
    area.focus({ preventScroll: true }); // the arrow keys work at once
    // while a sum is asked, the dragon's bubble belongs to the sum
    teach.steps(() => (asking ? [] : [
        { on: board, line: 'Wisch über den Schnee: Alle Schneebälle rollen dorthin.', way: goOver(board, [[0.2, 0.5], [0.8, 0.5]]) },
        { on: board, line: 'Zwei gleiche, die sich treffen, werden ein Ball mit dem Doppelten.', way: goOver(board, [[0.8, 0.5], [0.2, 0.5]]) },
    ]));
}
