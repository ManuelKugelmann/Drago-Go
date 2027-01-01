// "Zimmer aufräumen": the child's own room, tidied together with a dragon. The child takes a picture from the door, taps on what lies about, plans its ways
// with a few sums, puts the phone down and does it; what is away is tapped off. A second picture shows before and after.
// Nobody judges the room, and no crystals hang on it. Privacy: the camera runs only after an adult was asked and only until the picture is taken;
// the pictures live in memory (picture.js). Everything works without a picture, too.
import '../../base/world/bubbles.css';
import '../../encounter/answers.css';
import './room.css';
import { artPath } from '../../art.js';
import { LEAST, MOST, ROOM_KINDS, ROOM_TEXT as TEXT } from '../../data/room.js';
import { mountDragon } from '../../dragons/canvas.js';
import { speak } from '../../dragons/speech.js';
import { emit } from '../../events.js';
import { fitWords } from '../../fit-words.js';
import { hangPainting } from '../../games/place.js';
import { zoomOf } from '../../games/zoom.js';
import { kitMark } from '../../kit/kit.js';
import { reply } from '../../kit/reply.js';
import { speaks } from '../../kit/speaks.js';
import { again, arrive, fly, hop, right } from '../../motion.js';
import { asSignpost } from '../../signpost.js';
import { asked } from '../../storage/learned.js';
import { load } from '../../storage/storage.js';
import { pick } from '../../tasks/chance.js';
import { cameraBackdrop, hasCamera } from '../camera.js';
import { compare, forget, freeze } from './picture.js';
import { goodGuess, guesses, newPlan, onPicture, onScreen, scattered, tripsOf } from './rules.js';

const PAUSE = 1100; // ms a right answer is seen
const GROUND = { high: { top: 0.45, deep: 0.22 }, wide: { top: 0.24, deep: 0.36 } }, SIDE = 0.06, FAR = 0.62, OVER = 34; // where things lie when there is no picture, shares of a high and a wide window; so large are the ones at the back; px from the nearest ones to the dragon's words
const element = (tag, className = '', text) => { const node = document.createElement(tag); node.className = className; if (text != null) node.textContent = text; return node; };
const button = (className, text) => Object.assign(element('button', className, text), { type: 'button' });

/** Opens the screen with this dragon. -> resolves when it is closed */
export async function openRoom(friend, { growth = 1 } = {}) {
    const grade = await load('grade', 1);
    return new Promise((closed) => {
        const screen = element('div', 'room'), place = element('div', 'room-place'), marks = element('div', 'room-marks'), front = element('div', 'room-front');
        const stand = element('div', 'room-dragon'), bubble = element('p', 'room-says'), row = element('div', 'room-row'), header = element('header', 'room-head top-signs'), back = button('room-close secondary', 'Zurück');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', `${TEXT.title} ${TEXT.open}`);
        bubble.setAttribute('role', 'status');
        const cave = hangPainting(screen, 'game-tidy', true);
        header.append(element('h2', 'hanging-sign', TEXT.title), back);
        front.append(stand, bubble, row);
        screen.append(place, marks, front, header);
        asSignpost(back);
        document.body.append(screen);
        speaks(bubble);
        const live = mountDragon(stand, friend, { growth, mood: 'happy', ground: true, lively: true });

        let camera = null, first = null, second = null; // the camera while it runs; the two pictures
        let things = [], kind = null, step = 0; // things: [{ u, v: shares of the picture (without one: u, y on the ground), node, trip }]; step: counts the steps, so that what was waited for in an earlier one does nothing any more

        // ---------- words and what can be tapped ----------
        function say(text) {
            bubble.textContent = text;
            fitWords(bubble);
            speak(live, text);
        }
        /** The next step: its words, and what lies before the dragon. nodes: buttons */
        function lay(text, nodes = [], className = '') {
            step += 1;
            row.className = `room-row ${className}`;
            row.replaceChildren(...nodes);
            arrive(nodes);
            if (text) say(text);
        }
        function thing(picture, word, onTap) {
            const node = button('world-wish room-thing');
            if (picture.startsWith('things/')) node.append(painted(picture, () => element('span', '', word.shown ? '' : word.said))); else node.innerHTML = kitMark(picture, '');
            if (word.shown) node.append(element('span', '', word.shown)); else node.setAttribute('aria-label', word.said);
            node.addEventListener('click', onTap);
            return node;
        }
        /** A picture, or without its file what `instead` makes. */
        function painted(name, instead) {
            const image = Object.assign(new Image(), { alt: '' });
            image.onerror = () => image.replaceWith(instead());
            image.src = artPath(name);
            return image;
        }
        const saying = (text, onTap) => { const node = button('', text); reply(node); node.addEventListener('click', () => onTap(node)); return node; };
        const sayings = (text, nodes) => lay(text, nodes, 'encounter-choices room-answers');
        const later = (then) => { const now = step; setTimeout(() => { if (now === step && screen.isConnected) then(); }, PAUSE); };

        // ---------- the picture ----------
        const size = () => [marks.clientWidth, marks.clientHeight];
        const shape = () => (first ? [first.width, first.height] : size());
        function put() {
            for (const one of things) {
                const [width, height] = size(), { top, deep } = GROUND[width > height ? 'wide' : 'high'], near = Math.min(deep * height, bubble.getBoundingClientRect().top - marks.getBoundingClientRect().top - OVER * zoomOf(front) - top * height);
                const { x, y } = first ? onScreen(one, shape(), size()) : { x: one.u * width, y: top * height + one.y * near };
                one.node.style.left = `${x}px`;
                one.node.style.top = `${y}px`;
            }
        }
        function cameraOff() {
            camera?.stop();
            camera = null;
            screen.classList.remove('room-live');
            screen.classList.toggle('room-shot', Boolean(first));
        }
        async function aim() {
            lay(null);
            const now = step;
            try {
                const next = await cameraBackdrop(place);
                if (!screen.isConnected || document.hidden || now !== step) { next.stop(); return; }
                camera = next;
                screen.classList.add('room-live', 'room-shot');
                lay(first ? TEXT.aimAgain : TEXT.aim, [thing('camera', { shown: TEXT.shoot }, shoot)]);
            } catch (error) {
                if (now !== step) return;
                if (first) { praise(); return; }
                begin();
                say(error?.name === 'NotAllowedError' ? TEXT.denied : TEXT.missing);
            }
        }
        function shoot() {
            const picture = freeze(camera.video);
            if (!picture) return;
            cameraOff();
            emit('room:photo');
            if (!first) { first = picture; screen.classList.add('room-shot'); place.append(first); choose(); return; }
            second = picture;
            place.append(compare(first, second, TEXT));
            sayings(TEXT.wipe, [saying(TEXT.more, another), saying(TEXT.stop, close)]);
        }
        function another() { // what is in the later picture is what the child goes on with
            place.querySelector('.room-compare')?.remove();
            forget(first);
            first = second;
            second = null;
            first.classList.remove('room-first');
            place.append(first);
            choose();
        }

        // ---------- the steps ----------
        const begin = () => lay(TEXT.hello, [...(hasCamera() ? [thing('camera', { shown: TEXT.camera }, ask)] : []), thing('things/toy-tidy', { shown: hasCamera() ? TEXT.bare : TEXT.open }, () => choose())]);
        const ask = () => sayings(TEXT.ask, [saying(TEXT.asked, aim)]);

        function choose() {
            for (const { node } of things) node.remove();
            things = [];
            screen.classList.remove('room-floor');
            lay(TEXT.first, ROOM_KINDS.map((one) => thing(one.picture, { said: one.many }, () => { kind = one; if (first) guess(); else count(); })), 'room-kinds');
        }
        function guess() {
            sayings(TEXT.guess(kind.many), guesses.map((number) => saying(TEXT.about(number), () => mark(number))));
        }
        /** The child taps on the things in its picture; a second tap takes a mark away. */
        function mark(guessed) {
            const all = saying(TEXT.all, () => {
                screen.classList.remove('room-marking');
                lay(TEXT.counted(things.length, kind.many, goodGuess(guessed, things.length)));
                later(plan);
            });
            sayings(TEXT.mark(kind.many), [all]);
            screen.classList.add('room-marking');
            const enough = () => { all.disabled = things.length < LEAST; };
            enough();
            marks.onclick = (event) => {
                if (!screen.classList.contains('room-marking')) return;
                const old = things.find(({ node }) => node.contains(event.target));
                if (old) { old.node.remove(); things = things.filter((one) => one !== old); enough(); return; }
                if (things.length >= MOST) { say(TEXT.most); return; }
                const box = marks.getBoundingClientRect(), node = markNode();
                things.push({ ...onPicture({ x: event.clientX - box.left, y: event.clientY - box.top }, shape(), size()), node });
                put();
                hop(node);
                enough();
            };
        }
        /** Without a picture the child counts in its room; as many things lie down before the dragon. */
        function count() {
            screen.classList.add('room-floor'); // they lie on it, so it is seen from near
            sayings(TEXT.count(kind.many), Array.from({ length: MOST - LEAST + 1 }, (_, i) => saying(String(LEAST + i), () => {
                things = scattered(LEAST + i, Math.random).map(({ x, y }) => {
                    const node = markNode();
                    node.style.scale = FAR + (1 - FAR) * y;
                    node.style.zIndex = Math.round(100 * y);
                    return { u: SIDE + x * (1 - 2 * SIDE), y, node };
                });
                put();
                arrive(things.map(({ node }) => node));
                plan();
            })));
            row.classList.add('room-numbers');
        }
        function markNode() {
            const node = button('room-mark');
            node.append(first ? element('i') : painted(kind.picture, () => element('i')));
            node.setAttribute('aria-label', kind.noun[1]);
            marks.append(node);
            return node;
        }

        function plan() {
            const { each, trips, questions } = newPlan({ kind: kind.id, count: things.length, grade, subject: asked(friend.subject), random: Math.random });
            const [across, down] = shape(), numbers = tripsOf(things.map(({ u, v, y }) => ({ x: u * across, y: (v ?? y) * down })), each);
            things.forEach((one, i) => { one.trip = numbers[i]; });
            const next = () => { if (questions.length) question(questions.shift(), next); else go(trips); };
            next();
        }
        function question({ id, text, answer, choices, gone }, next) {
            things.forEach(({ node }, i) => node.classList.toggle('room-pale', id === 'left' && i < gone));
            sayings(text, choices.map((choice) => saying(choice, (node) => {
                if (choice !== answer) {
                    node.disabled = true;
                    again(node);
                    say(TEXT.again);
                    if (id === 'trips') number(); // the ways, written on the things: the answer can be seen
                    setTimeout(() => { if (row.contains(node)) say(text); }, PAUSE);
                    return;
                }
                for (const each of row.children) each.disabled = each !== node;
                node.classList.add('right');
                right(node);
                live.action('happy');
                emit('room:right');
                say(pick(Math.random, TEXT.yes));
                if (id === 'trips') number();
                later(() => { for (const { node: one } of things) one.classList.remove('room-pale'); next(); });
            })));
            if (choices.every((choice) => choice.length < 5)) row.classList.add('room-numbers');
        }
        const number = () => { for (const { node, trip } of things) node.dataset.trip = trip + 1; };

        /** The child tidies; what is away is tapped off, one after the other or a whole way at once, in any order. */
        function go(trips) {
            number();
            lay(TEXT.go({ trips }), [], '');
            const total = things.length;
            let left = [...things];
            marks.onclick = (event) => {
                const one = left.find(({ node }) => node.contains(event.target));
                if (!one) return;
                left = left.filter((each) => each !== one);
                one.node.classList.add('room-away');
                one.node.disabled = true;
                fly(one.node, stand);
                live.action(left.length ? 'nod' : 'happy');
                emit('room:away');
                if (!left.length) { marks.onclick = null; praise(total); return; }
                const over = trips - new Set(left.map(({ trip }) => trip)).size;
                say(left.some(({ trip }) => trip === one.trip) ? TEXT.rest(left.length) : TEXT.trip(over, trips));
            };
        }
        let tidied = 0;
        function praise(total = tidied) {
            tidied = total;
            emit('room:done');
            sayings(TEXT.done(total, kind.many), [...(first ? [saying(TEXT.after, aim)] : [saying(TEXT.more, choose)]), saying(TEXT.stop, close)]);
        }

        // ---------- the way out ----------
        const hidden = () => { if (document.hidden && camera) { cameraOff(); if (first) praise(); else ask(); } };
        document.addEventListener('visibilitychange', hidden);
        const sizes = new ResizeObserver(() => { put(); fitWords(bubble); });
        sizes.observe(screen);
        function close() {
            step += 1;
            document.removeEventListener('visibilitychange', hidden);
            sizes.disconnect();
            cave.stop();
            cameraOff();
            forget(first);
            forget(second);
            live.destroy();
            screen.remove();
            closed();
        }
        back.addEventListener('click', close);
        begin();
        back.focus({ preventScroll: true });
    });
}
