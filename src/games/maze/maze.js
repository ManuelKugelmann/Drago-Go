// "Rechenhöhle" screen: a cave with signs along a trail and three openings in the rock. The child reckons sign by sign and
// taps the opening with the number that comes out; the dragon walks the trail, its number changes at every sign, and it goes in.
// At a wrong opening the trail is walked slowly, every step is named, and the child goes on through the right one.
import './maze.css';
import { artUrl } from '../../art.js';
import { emit } from '../../events.js';
import { lights } from '../../kit/lights.js';
import { fly } from '../../motion.js';
import { mountDragon } from '../../dragons/canvas.js';
import { CAVES, MAZE_TEXT as TEXT } from '../../data/maze.js';
import { closed } from '../../storage/learned.js';
import { pick } from '../../tasks/chance.js';
import { boxOf } from '../zoom.js';
import { whole } from '../../tasks/notation.js';
import { ROCK, SHEET, START, besideDoors, doorSize, doorsAt, signsAt, sizeAt, stopsAt, trail } from './layout.js';
import { dragOver } from '../hand.js';
import { NEEDED, TUNNELS, isWon, newRound, reckoned, signText } from './rules.js';

const LEG = { right: 520, wrong: 1250 }; // ms from sign to sign; slowly where the child has to see why
const READ = 550; // ms more at every sign after a miss
const IN = 620; // ms through the opening
const DARK = 420; // ms until the next cave is there (maze.css: .maze-veil)
const GAP = { stands: 50, moves: 14 }; // ms between two pictures of the dragon at least
const TURNS = 4; // units of the sheet to the side from which on it turns round
const NO_TEACH = { active: false, point() {}, done() {} };

export const options = { ownDragon: true };

const at = ([x, y]) => `--at-x:${x - SHEET.wide / 2};--at-y:${y}`;

export function start(stage, { friend, grade, random, say, finish, teach = NO_TEACH, speaker }) {
    const round = newRound({ grade, random, closed: closed() });
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const taught = teach.active; // the child plays this for the first time
    let current = 0, found = 0, state = 'asks'; // asks -> walks -> (missed: only the right opening goes on) -> leaves

    const root = document.createElement('div');
    root.className = 'maze';
    for (const [name, art] of Object.entries({ wall: 'adventure/ground-cave-wall', floor: 'adventure/ground-cave-floor', dark: 'adventure/cave-exit-closed', open: 'adventure/cave-exit-open', stone: 'adventure/boulder' })) {
        root.style.setProperty(`--${name}`, artUrl(art));
    }
    root.innerHTML = `
        <div class="maze-scene">
            <div class="maze-rock"></div>
            <div class="maze-field"><div class="maze-floor"></div><div class="maze-sheet">
                <svg class="maze-trail" viewBox="0 0 ${SHEET.wide} ${SHEET.high}" preserveAspectRatio="none" aria-hidden="true"></svg>
                <div class="maze-things" aria-hidden="true"></div>
                <div class="maze-doors"></div>
                <ol class="maze-signs"></ol>
                <div class="maze-walker"><div class="maze-dragon"></div><output class="maze-number"></output></div>
            </div></div>
        </div>
        <div class="maze-veil"></div>`;
    const $ = (selector) => root.querySelector(selector);
    const walker = $('.maze-walker'), number = $('.maze-number'), doors = $('.maze-doors'), signs = $('.maze-signs');
    const lamps = lights(TUNNELS); // a lamp for every cave; it burns when the first opening was the right one
    root.append(lamps.node);

    const live = mountDragon($('.maze-dragon'), friend, { mood: 'curious', growth: friend.growth, gap: GAP.stands });
    speaker?.(live); // what the bubble says, this dragon says
    // The shell throws the stage away when the game is left or the round ends; the dragon has to be told.
    const watch = new MutationObserver(() => { if (!root.isConnected) { live.destroy(); watch.disconnect(); fit.disconnect(); } });
    // The words above the cave take one line or two, on every screen another height: the cave begins below them.
    const words = stage.parentElement.querySelector('.game-say');
    const fit = new ResizeObserver(() => {
        if (words && root.clientHeight) root.style.setProperty('--top', `${Math.round(boxOf(words).bottom - boxOf(root).top)}px`);
    });

    const after = (ms, work) => setTimeout(() => { if (root.isConnected) work(); }, ms); // the game may be closed meanwhile
    let place = START, facing = 'right';

    /** The dragon goes to a point of the sheet within ms; there `then` happens. */
    function go(to, ms, then) {
        const time = still ? 0 : ms;
        if (Math.abs(to[0] - place[0]) > TURNS) facing = to[0] < place[0] ? 'left' : 'right';
        live.set({ gap: GAP.moves, facing });
        live.action('walk');
        place = to;
        walker.style.cssText = `${at(to)};--size:${sizeAt(to[1])};transition-duration:${time}ms`;
        after(Math.max(time, still ? 250 : 0), then);
    }
    function stand() {
        live.action('stand');
        live.set({ gap: GAP.stands });
    }

    function show() {
        const { from, signs: chain, chambers } = round[current], places = signsAt(chain.length), many = chambers.length, way = trail(chain.length, many);
        const cave = CAVES[current % CAVES.length];
        root.style.setProperty('--glow', cave.glow);
        $('.maze-things').innerHTML = cave.things.filter(({ at: [x, y], size }) => y > ROCK + 40 || besideDoors(many, x, size)).map(({ art, at: [x, y], size, flip, lit }) => `${lit ? `<i class="maze-light" style="${at([x, y])};--wide:${size}"></i>` : ''}<i style="${at([x, y])};--wide:${size};background-image:${artUrl(art).replaceAll('"', "'")}${flip ? ';scale:-1 1' : ''}"></i>`).join('');
        $('.maze-trail').innerHTML = [way.line, ...way.forks].map((line) => `<path class="under" d="${line}"/><path d="${line}"/>`).join('');
        signs.innerHTML = chain.map((sign, index) => `<li style="${at(places[index])};--size:${(0.6 + 0.4 * sizeAt(places[index][1])).toFixed(2)}"><b>${signText(sign).replace(/^[^h]/, '<em>$&</em>')}</b><span></span></li>`).join('');
        doors.replaceChildren(...chambers.map((value, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'maze-door';
            button.style.cssText = `${at(doorsAt(many)[index])};--door:${doorSize(many)}`;
            button.dataset.door = index;
            button.setAttribute('aria-label', `Höhle ${whole(value)}`);
            button.innerHTML = `<i></i><b>${whole(value)}</b>`;
            return button;
        }));
        number.textContent = whole(from);
        lamps.now(current);
        place = START;
        walker.style.cssText = `${at(START)};--size:1;transition-duration:0ms`;
        walker.classList.remove('gone');
        live.set({ facing: facing = 'right' });
        stand();
        state = 'asks';
        root.classList.remove('dark');
        const goal = TEXT.goal(NEEDED, TUNNELS);
        // the first time the teaching line covers the goal, so it is said in the second cave
        say(current === 0 ? `${goal} ${TEXT.start}` : current === 1 && taught ? `${TEXT.count(2, TUNNELS)}. ${goal}` : TEXT.count(current + 1, TUNNELS));
        if (current === 0) teach.point(doors, undefined, dragOver(number, ...signs.querySelectorAll('b'), doors.children[chambers.length >> 1])); // along the trail, sign by sign
    }

    // Along the trail, sign by sign: what comes out stands on the sign and on what the dragon carries.
    function walk(pace, then) {
        const { signs: chain } = round[current], stops = stopsAt(chain.length), steps = reckoned(round[current]);
        const pass = (index) => {
            if (index === chain.length) return go(stops[index], pace, then);
            go(stops[index], pace, () => {
                const sign = signs.children[index];
                sign.classList.add('done');
                sign.querySelector('span').textContent = `= ${whole(chain[index].to)}`;
                number.textContent = whole(chain[index].to);
                emit('maze:sign');
                if (pace === LEG.right) return pass(index + 1);
                say(steps[index]);
                stand();
                after(READ, () => pass(index + 1));
            });
        };
        pass(0);
    }

    function enter(door) {
        state = 'leaves';
        const [x, y] = doorsAt(round[current].chambers.length)[door];
        doors.children[door].classList.add('open');
        go([x, y - 14], IN, () => {
            walker.classList.add('gone');
            root.style.setProperty('--in-x', x - SHEET.wide / 2);
            root.classList.add('dark');
            current += 1;
            after(DARK, current < TUNNELS ? show : end);
        });
    }

    function end() {
        const won = isWon(found);
        finish(won, won ? TEXT.won(found, TUNNELS) : TEXT.lost(found, TUNNELS, friend.name, NEEDED));
    }

    function choose(door) {
        if (state !== 'asks' && state !== 'missed') return; // after the last cave there is no next one to ask for
        const { right } = round[current], button = doors.children[door], lamp = current;
        if (state === 'missed') {
            if (door === right) enter(right);
            return;
        }
        state = 'walks';
        button.classList.add('picked');
        if (door === right) {
            teach.done();
            say(pick(random, TEXT.right));
            return walk(LEG.right, () => {
                found += 1;
                lamps.set(lamp, 'lit');
                fly(button, lamps.lamp(lamp));
                emit('maze:lamp');
                live.action('happy');
                enter(right);
            });
        }
        teach.point(null);
        lamps.set(lamp, 'low');
        button.classList.add('blocked');
        emit('maze:dead');
        say(pick(random, TEXT.dead));
        after(READ * 2, () => walk(LEG.wrong, () => {
            stand();
            doors.children[right].classList.add('open', 'next');
            state = 'missed';
            say(TEXT.then(whole(round[current].chambers[right])));
        }));
    }

    doors.addEventListener('click', (event) => {
        const button = event.target.closest('.maze-door');
        if (button) choose(Number(button.dataset.door));
    });

    stage.append(root);
    watch.observe(stage, { childList: true });
    watch.observe(document.body, { childList: true });
    if (words) fit.observe(words);
    fit.observe(root);
    root.style.setProperty('--rock', ROCK);
    show();
}
