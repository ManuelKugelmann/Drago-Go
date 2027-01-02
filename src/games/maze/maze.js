// "Rechenhöhle" screen: a cave with signs along a trail and two to five openings in the rock, each with another cavern behind it. The child reckons sign by sign and
// taps the opening with the number that comes out; the dragon walks the trail, its number changes at every sign, and it goes in.
// At a wrong opening the trail is walked slowly, every step is named, and the child goes on through the right one.
import './maze.css';
import { artPath, artUrl } from '../../art.js';
import { emit } from '../../events.js';
import { answered } from '../counted.js';
import { glanceAt } from '../../kit/glances.js';
import { lights } from '../../kit/lights.js';
import { fidelity } from '../../fidelity.js';
import { fly } from '../../motion.js';
import { letGo, unpacked } from '../../unpacked.js';
import { heightsIn, mountDragon } from '../../dragons/canvas.js';
import { CAVES, MAZE_TEXT as TEXT, SHINE, seenBehind } from '../../data/maze.js';
import { WALL, WAYS_IN } from '../../data/mazeWalls.js';
import { closed } from '../../storage/learned.js';
import { chapterOf as chapterIn } from '../../tasks/chapters.js';
import { pick } from '../../tasks/chance.js';
import { boxOf } from '../zoom.js';
import { whole } from '../../tasks/notation.js';
import { EYE, GROUND, ROCK, SHEET, START, doorRoom, doorsAt, farOver, lampsAt, onGround, rocksAt, seenFrom, signsAt, sizeAt, stopsAt, trail, waysIn } from './layout.js';
import { seeded } from '../../dragons/random.js';
import { dragOver, tapOn } from '../hand.js';
import { drawMoss, drawShine } from './draw-ground.js';
import { drawTrail } from './draw-trail.js';
import { NEEDED, TUNNELS, chapterOf, isWon, newRound, reckoned, signText, sumOf } from './rules.js';

const WIDE = 190; // of the dragon's picture where it starts, in the measure of the sheet (.maze-dragon): seen from above it is less high than what is drawn upright beside it
const LEG = { right: 520, wrong: 1250 }; // ms from sign to sign; slowly where the child has to see why
const READ = 550; // ms more at every sign after a miss
const IN = 620; // ms through the opening
const DARK = 420; // ms until the next cave is there (maze.css: .maze-veil)
const GAP = { stands: 50, moves: 14 }; // ms between two pictures of the dragon at least
const SHARP = fidelity() === 'full' ? 2 : 1; // px of the trail for each unit of the ground: near the eye it is seen large
const TURNS = 4; // units of the sheet to the side from which on it turns round
const PACE = 6; // ms for every unit up the sheet on that way, where it is a long one
const BEND = 3; // every so many points of a way in the dragon goes for, in between it walks straight
const NO_TEACH = { active: false, point() {}, done() {} };

export const options = { ownDragon: true };

const at = ([x, y]) => `--at-x:${x - SHEET.wide / 2};--at-y:${y}`;

export function start(stage, { friend, grade, random, say, finish, count, teach = NO_TEACH, speaker, around: hall }) {
    const round = newRound({ grade, random, closed: closed() }), has = (id) => chapterIn(id, grade);
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const taught = teach.active; // the child plays this for the first time
    let current = 0, found = 0, state = 'asks'; // asks -> walks -> (missed: only the right opening goes on) -> leaves

    const root = document.createElement('div');
    root.className = 'maze';
    for (const [name, art] of Object.entries({ behind: 'maze/behind', left: 'maze/side-left', right: 'maze/side-right', floor: 'adventure/ground-cave-floor' })) {
        root.style.setProperty(`--${name}`, artUrl(art));
    }
    root.innerHTML = `
        <div class="maze-scene">
            <div class="maze-field"><div class="maze-behind"></div>
                <div class="maze-ground"><div class="maze-floor"><canvas class="maze-trail" width="${2 * GROUND.reach * SHARP}" height="${GROUND.deep * SHARP}" aria-hidden="true"></canvas></div></div>
                <div class="maze-sheet">
                <div class="maze-seen" aria-hidden="true"></div><div class="maze-wall"></div><i class="maze-side left"></i><i class="maze-side right"></i>
                <div class="maze-things" aria-hidden="true"></div>
                <div class="maze-doors"></div>
                <ol class="maze-signs"></ol>
                <div class="maze-walker"><div class="maze-dragon"></div><output class="maze-number"></output></div>
            </div></div>
        </div>
        <div class="maze-veil"></div>`;
    const $ = (selector) => root.querySelector(selector);
    let gravel = null, paintTrail = () => {};
    unpacked(artPath('adventure/ground-cave-low'), 256).then((picture) => {
        gravel = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
        gravel.getContext('2d').drawImage(picture, 0, 0, 256, 256);
        letGo(picture);
        paintTrail();
    }).catch(() => {}); // it stays plain earth
    const walker = $('.maze-walker'), seen = $('.maze-seen'), number = $('.maze-number'), doors = $('.maze-doors'), signs = $('.maze-signs');
    const lamps = lights(TUNNELS); // a lamp for every cave; it burns when the first opening was the right one
    count(lamps.node); // in the bubble's lower edge

    const live = mountDragon($('.maze-dragon'), friend, { mood: 'curious', growth: friend.growth, gap: GAP.stands, look: 'child', place: hall, above: () => seenFrom(heightNow()) });
    speaker?.(live); // what the bubble says, this dragon says
    // The shell throws the stage away when the game is left or the round ends; the dragon has to be told.
    const watch = new MutationObserver(() => { if (!root.isConnected) { live.destroy(); watch.disconnect(); fit.disconnect(); } });
    // The words above the cave take one line or two, on every screen another height: the cave begins below them.
    const words = stage.parentElement.querySelector('.game-say');
    const fit = new ResizeObserver(() => {
        if (words && root.clientHeight) root.style.setProperty('--top', `${Math.round(boxOf(words).bottom - boxOf(root).top)}px`);
    });

    const after = (ms, work) => setTimeout(() => { if (root.isConnected) work(); }, ms); // the game may be closed meanwhile
    let place = START, facing = 'right', leg = { from: START[1], since: 0, ms: 0 }; // leg: where on the sheet it set out, when, and how long that takes
    /** Where on the sheet it is just now: the page moves it at an even pace (.maze-walker). */
    const heightNow = () => (leg.ms ? leg.from + (place[1] - leg.from) * Math.min(1, (performance.now() - leg.since) / leg.ms) : place[1]);

    /** The dragon goes to a point of the sheet within ms; there `then` happens. */
    function go(to, ms, then) {
        const time = still ? 0 : ms;
        if (Math.abs(to[0] - place[0]) > TURNS) facing = to[0] < place[0] ? 'left' : 'right';
        const [from, goal] = [place, to].map(onGround), way = { x: goal[0] - from[0], z: goal[1] - from[1] };
        live.set({ gap: GAP.moves, facing, ...(way.x || way.z ? { way } : {}) }); // it goes up the trail with its back to the child
        live.setsOff(heightsIn(farOver(place, to), WIDE), time / 1000);
        leg = { from: heightNow(), since: performance.now(), ms: time };
        place = to;
        walker.style.cssText = `${at(to)};--size:${sizeAt(to[1])};transition-duration:${time}ms`;
        after(Math.max(time, still ? 250 : 0), then);
    }
    /** Along points of the sheet within ms, at an even pace. */
    function follow(points, ms, then) {
        if (still) return go(points.at(-1), ms, then);
        const far = points.map((point, index) => farOver(points[index - 1] ?? place, point)), whole = far.reduce((sum, one) => sum + one, 0);
        const step = (index) => go(points[index], ms * far[index] / whole, index + 1 < points.length ? () => step(index + 1) : then);
        step(0);
    }
    function stand() {
        live.set({ gap: GAP.stands, way: null });
    }

    function show() {
        const { from, signs: chain, chambers } = round[current], places = signsAt(chain.length), many = chambers.length;
        const cave = CAVES[current % CAVES.length];
        root.style.setProperty('--glow', cave.glow);
        const kinds = seenBehind(current, many), rocks = rocksAt(many);
        const foot = rocks.map(([middle, half], index) => ({ art: cave.foot[index], at: [Math.round(middle), ROCK + 7], size: Math.round(Math.min(46, 16 + half * 1.1)) }));
        $('.maze-things').innerHTML = [...foot, ...cave.things].map(({ art, at: [x, y], size, flip, lit }) => `<i class="maze-${lit ? 'light' : 'shade'}" style="${at([x, y])};--wide:${size}"></i><i style="${at([x, y])};--wide:${size};background-image:${artUrl(art).replaceAll('"', "'")}${flip ? ';scale:-1 1' : ''}"></i>`).join('');
        paintTrail = () => {
            const canvas = $('.maze-trail'), random = seeded(current + 1), wide = (half) => onGround([SHEET.wide / 2 + half, ROCK + 4])[0];
            drawTrail(canvas, trail(chain.length, many), random, gravel);
            const along = rocks.map(([middle, half]) => [onGround([middle, ROCK + 6]), wide(half + 10), 70]);
            const around = cave.things.map(({ at: [x, y], size }) => [onGround([x, y]), size * 1.1, size * 0.8]);
            drawMoss(canvas, [...along, ...around], random);
            drawShine(canvas, doorsAt(many).map((door, index) => [onGround(door), wide(WAYS_IN[many][index].half), SHINE[kinds[index]]]));
        };
        paintTrail();
        root.style.setProperty('--wall', artUrl(`maze/wall-${many}`));
        const size = (doorRoom(many) / 112).toFixed(2);
        seen.innerHTML = WAYS_IN[many].map(({ at: x, half, high }, index) => `<i style="${at([x, ROCK])};--half:${half};--high:${high}"><b></b></i>`).join('');
        kinds.forEach((kind, index) => { seen.children[index].style.setProperty('--view', artUrl(`base/view-cave-${kind}`)); seen.children[index].style.setProperty('--heap', artUrl(`base/heap-${kind}`)); });
        signs.innerHTML = chain.map((sign, index) => `<li style="${at(places[index])};--size:${(0.6 + 0.4 * sizeAt(places[index][1])).toFixed(2)}"><b>${signText(sign).replace(/^[+−·:√]/, '<em>$&</em>')}</b><span></span></li>`).join('');
        doors.replaceChildren(...chambers.map((value, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'maze-door';
            button.style.cssText = `${at(doorsAt(many)[index])};--door:${size};--high:${WAYS_IN[many][index].high}`;
            button.dataset.door = index;
            button.setAttribute('aria-label', `Höhle ${whole(value)}`);
            button.innerHTML = `<b>${whole(value)}</b>`;
            return button;
        }));
        number.textContent = whole(from);
        lamps.now(current);
        [place, leg] = [START, { ms: 0 }];
        walker.style.cssText = `${at(START)};--size:1;transition-duration:0ms`;
        hang([false, 0]);
        walker.classList.remove('gone');
        live.set({ facing: facing = 'right' });
        stand();
        glanceAt(live, $('.maze-dragon'), [...signs.children, ...doors.children]);
        state = 'asks';
        root.classList.remove('dark');
        const goal = TEXT.goal(NEEDED, TUNNELS);
        // the first time the teaching line covers the goal, so it is said in the second cave
        say(current === 0 ? `${goal} ${TEXT.start}` : current === 1 && taught ? `${TEXT.count(2, TUNNELS)}. ${goal}` : TEXT.count(current + 1, TUNNELS));
        teach.steps(() => [
            { on: number, line: 'Mit dieser Zahl läuft dein Drache los.' },
            { on: signs.querySelector('b'), line: 'Rechne an jedem Schild weiter.', way: dragOver(number, ...signs.querySelectorAll('b')) }, // along the trail, sign by sign
            { on: doors, line: 'Tippe die Höhle an, auf der dein Ergebnis steht.', way: tapOn(...doors.children) }, // one of them
        ]);
    }

    /** The lamp floats to its place beside the dragon (lampsAt). */
    const hang = ([left, lower]) => { number.classList.toggle('left', left); number.style.setProperty('--lower', lower); };

    // Along the trail, sign by sign: what comes out stands on the sign and on what the dragon carries.
    function walk(pace, then) {
        const { signs: chain } = round[current], stops = stopsAt(chain.length), steps = reckoned(round[current]);
        const lamps = lampsAt(chain.length);
        const pass = (index) => {
            if (index === chain.length) return go(stops[index], pace, then);
            hang(lamps[index]); // as it sets out for the sign: the lamp is in its place when it gets there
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

    /** The right opening is bright: one sees into the cavern behind it. */
    function light(door) {
        seen.children[door].classList.add('open');
        doors.children[door].classList.add('open');
        return doors.children[door];
    }

    function enter(door) {
        state = 'leaves';
        const { signs: chain, chambers } = round[current], way = waysIn(chain.length, chambers.length)[door], [x, y] = way.at(-1);
        light(door);
        follow([...way.filter((_, index) => index % BEND === 0).slice(1, -1), [x, y - 14]], Math.max(IN, PACE * (way[0][1] - y)), () => { // it keeps to its way, in a few straight pieces
            walker.classList.add('gone');
            root.style.setProperty('--in-x', x - SHEET.wide / 2);
            root.classList.add('dark');
            current += 1;
            after(DARK, current < TUNNELS ? show : end);
        });
    }

    function end() {
        const won = isWon(found);
        finish(won, won ? TEXT.won(found, TUNNELS) : [TEXT.lost(found, TUNNELS, friend.name, NEEDED), TEXT.lostShort(found, TUNNELS, NEEDED)]);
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
                answered(chapterOf(round[lamp], has), true);
                live.action('happy');
                enter(right);
            });
        }
        teach.point(null);
        lamps.set(lamp, 'low');
        button.classList.add('blocked');
        seen.children[door].classList.add('blocked');
        emit('maze:dead');
        answered(chapterOf(round[lamp], has), false, sumOf(round[lamp]));
        say(pick(random, TEXT.dead));
        after(READ * 2, () => walk(LEG.wrong, () => {
            stand();
            light(right).classList.add('next');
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
    for (const [name, value] of Object.entries({ rock: ROCK, eye: EYE + ROCK, deep: GROUND.deep, away: GROUND.away, reach: WALL.reach, tall: WALL.tall, foot: WALL.foot, rise: WALL.rise })) root.style.setProperty(`--${name}`, value);
    show();
}
