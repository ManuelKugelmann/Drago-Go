// Meeting a dragon in its place: it comes, hides or plays, speaks in a bubble and wishes for a task, a berry or a game.
// After enough solved tasks it comes along by its own choice. Wrong answers only mean "try again".
import '../base/world/bubbles.css';
import './encounter.css';
import { throwBerry, showHearts, middleOf } from '../base/feeding.js';
import { TEXTS } from '../data/base.js';
import { FULL_REPLY } from '../home/keeper.js';
import { loadThings } from '../base/painted.js';
import { fillWishes, fitWords } from '../base/world/bubbles.js';
import { PROPOSE } from '../data/wishes.js';
import { START_FOOD, useFood } from '../care/food.js';
import { favouriteOf, useTreat } from '../care/treats.js';
import { CATEGORIES } from '../data/dragons.js';
import { EXPLORE_TEXT, exploreLine } from '../data/explore.js';
import { LIGHTS } from '../data/light.js';
import { MEETING_LINES } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { RIGGED } from '../data/dragonArt.js';
import { mountDragon, solidOf } from '../dragons/canvas.js';
import { sightsOf } from '../motion-steps.js';
import { standOf } from '../dragons/extents.js';
import { speak } from '../dragons/speech.js';
import { emit } from '../events.js';
import { daytime } from '../map/life.js';
import { FAIR } from '../map/weather.js';
import { gamesFor, playGame } from '../games/games.js';
import { sayGameMissing } from '../games/missing.js';
import { earnStars } from '../garden/earn.js';
import { appear, drawn } from '../kit/appear.js';
import { kitMark } from '../kit/kit.js';
import { gripPicture } from '../kit/grip.js';
import { createNearer } from '../kit/nearer.js';
import { groundSigns } from '../kit/grounded.js';
import { lights } from '../kit/lights.js';
import { asSignpost } from '../signpost.js';
import { likes } from '../storage/learned.js';
import { sayTo } from '../storage/players.js';
import { load, update } from '../storage/storage.js';
import { inTurn } from '../tasks/chance.js';
import { cameraSwitch } from './cameraSwitch.js';
import { TALL, frameFor, isWide } from './frame.js';
import { TAIL, floorOf, hangBubble, standLive } from './lay.js';
import { letFall } from './falling.js';
import { lightOf, weathered } from './light.js';
import { NEEDED, applyAnswer, startProgress } from './progress.js';
import { begin, next } from './roam.js';
import { placeOf } from './place.js';
import { buildScene, standOn } from './scene.js';
import { createMeetingStage } from './stage.js';
import { wishedRow } from './wished.js';
import { createTaskPanel } from './taskPanel.js';

const PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Toll gemacht!'];
const GOES_ON = ['Und die nächste!', 'Weiter geht es!', 'Gleich noch eine!']; // the next task of the run comes by itself
const PRAISE_MS = 900; // the right answer is seen before the next task comes
const EAT_MS = 3400, WIDE = 0.9; // how far it opens its mouth for a berry
const PEEK_EVERY_MS = 4600; // a hidden dragon stretches and looks about
const MOVES = { hello: 'wave', found: 'happy', played: 'play' }; // what it does with its body when it says that
const FOUND_BY_ITSELF_MS = 14000; // a dragon that nobody finds comes by itself
const VEIL = 16; // px of the dark veil under the name on which a bubble may lie
const GLANCE_REACH = 220; // px from its eyes at which it looks fully at a thing it wishes for
const FORCED_PLACE = new URLSearchParams(location.search).get('place'); // ?place=meadow: every meeting there, for a look; hollow-meadow: in the hollow world

const one = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * Opens the encounter over the map. Resolves with { joined } when it closes.
 * first: the first friend of all – it does not hide. returning: one of the child's own dragons, met on its trip – it
 * comes home, it does not join anew. scene: of sceneAt (place.js) – the surroundings on the map; without it the
 * dragon's own home is shown.
 * treat: what the child has thrown it from the map ('berry' or an id of data/foods.js): it comes at once and eats. time, weather: as they are on the map.
 */
export async function startEncounter(dragon, { first = false, scene = dragon.category, returning = false, treat = null, time = daytime(new Date().getHours()), weather = FAIR } = {}) {
    loadThings(); // the wishes come a little later: their pictures are there by then
    const [grade, cameraWanted, basket] = await Promise.all([load('grade', 1), load('encounterCamera', false), load('food', START_FOOD)]);
    const { id, vaulted } = [FORCED_PLACE, scene].map(placeOf).find((each) => SCENES[each.id]) ?? { id: 'meadow' };
    return new Promise((done) => {
        let progress = startProgress(), state = null, stage = null, live = null, frame = null;
        let berries = basket, fed = false, busy = true, playing = false, asking = false, joined = false, closed = false, waiting = 0, peeking = 0, run = 0;
        const nextOf = inTurn(Math.random); // of lines that come again and again
        let speech = 0; // px of the bubble while it asks; it only grows, so the dragon does not jump with every word

        const sheet = document.createElement('div');
        sheet.className = 'encounter moves';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-label', dragon.name);
        sheet.innerHTML = `
            <canvas class="encounter-stage" hidden></canvas>
            <div class="encounter-picture"></div>
            <button type="button" class="encounter-tap"></button>
            <div class="encounter-top top-signs">
                <div class="hanging-sign sign-board"><h2 class="sign-name"></h2><p class="sign-row encounter-category"></p><p class="sign-row encounter-stars" role="img"></p></div>
                <button type="button" class="encounter-camera secondary" aria-pressed="false" aria-label="Kamera als Hintergrund" hidden>${kitMark('camera', '📷')}</button>
                <button type="button" class="encounter-close secondary">Später</button>
            </div>
            <div class="world-bubble encounter-bubble"><p class="world-says" role="status"></p></div>
            <div class="world-wishes"></div>
            <button type="button" class="encounter-done" hidden>Juhu!</button>`;
        const $ = (selector) => sheet.querySelector(selector);
        const light = weathered(lightOf(id, time, weather), weather);
        groundSigns(sheet, id, light);
        const place = buildScene(id, light, vaulted); // the flat picture: until the stage is there, and wherever it cannot be
        const withCamera = () => place.classList.contains('with-camera');
        const panel = createTaskPanel({ subject: dragon.subject, grade, onAnswer: answered, onClose: () => putAway() });
        sheet.append(panel.node);
        const dry = letFall($('.encounter-picture'), weather, () => playing || document.hidden);
        const holder = $('.encounter-picture'), tap = $('.encounter-tap'), bubble = $('.encounter-bubble'), row = $('.world-wishes');
        // The place comes nearer with two fingers or the wheel, and one finger then moves it about; all that stands in it goes along (kit/nearer.js).
        const near = createNearer(place, $('.encounter-stage'), holder, tap, row);
        sheet.prepend(near.node);
        let sized = [0, 0];
        // The bubble stays where it is on the page, so it is away while the place is seen from near: its tail would point at nothing. It is back with the whole place.
        const looked = () => { bubble.style.visibility = near.on() ? 'hidden' : ''; };
        const whole = () => { near.rest(); looked(); };
        bubble.append(panel.question);
        panel.question.hidden = true;

        $('h2').textContent = dragon.name;
        $('.encounter-category').textContent = `${CATEGORIES[dragon.category]?.one ?? ''}\u00a0· ${returning ? EXPLORE_TEXT.awayShort : likes(dragon.subject)}`;

        // ---------- where everything is ----------

        /** So far down the row with its name reaches; the veil under it goes on for a bit. */
        const named = () => $('.encounter-top').offsetHeight - VEIL;
        function measure() {
            const width = sheet.clientWidth, height = sheet.clientHeight;
            if (!width || !height) return;
            if (width !== sized[0] || height !== sized[1]) { sized = [width, height]; whole(); } // another window: the place as it lies at rest
            const box = asking ? { width: width - panel.node.offsetLeft, height: panel.node.offsetHeight } : null;
            speech = asking ? Math.max(speech, bubble.offsetHeight + TAIL) : 0;
            frame = frameFor({ width, height, panel: box, speech, top: named() });
            // what it wishes for stands where the place lies with nothing over it: that room is the same with a task open, and kept free from the start
            const plain = asking ? frameFor({ width, height, top: named() }) : frame;
            frame.wished = { unit: plain.unit, window: plain.window, row: wishedRow({ width, height, feet: plain.y }) };
            standLive(holder, frame);
            standOn(place, frame);
            stage?.fit(frame);
            lay();
        }
        /** The dragon on the screen: the middle of its feet and how high it is, px. */
        const standing = () => (stage && !stage.moving() ? stage.where() : { x: frame.x, y: frame.y, height: frame.unit * TALL });
        // The bubble over its head, the wishes under its feet, and something to tap where it is.
        function lay() {
            if (!frame) return;
            const { x, y, height } = standing();
            const width = sheet.clientWidth;
            hangBubble(bubble, { x, y, height, top: named(), right: asking && isWide(width, sheet.clientHeight) ? panel.node.offsetLeft : width });
            const { left, top, words, picture, letters } = frame.wished.row;
            sheet.classList.toggle('encounter-low', words > 0); // beside the dragon: the words stand over the things (encounter.css)
            row.style.left = `${left}px`;
            row.style.top = `${top}px`;
            row.style.setProperty('--wished-words', `${words}px`);
            row.style.setProperty('--wished-picture', `${picture}px`);
            row.style.setProperty('--wished-letters', letters ? `${letters}px` : '');
            fitWords(row);
            const wide = Math.max(56, height * 1.1), high = Math.max(56, height);
            stage?.lay(row.children);
            // what it wishes for lies about it: now and then it glances there (dragons/canvas.js: options.sights)
            const wished = [...row.children].map((thing) => ({ left: row.offsetLeft + thing.offsetLeft, top: row.offsetTop + thing.offsetTop, width: thing.offsetWidth, height: thing.offsetHeight }));
            live?.set({ sights: sightsOf({ left: x - wide / 2, top: y - height, width: wide, height }, wished, GLANCE_REACH) });
            tap.style.cssText = `left:${x - wide / 2}px;top:${y - high}px;width:${wide}px;height:${high}px`;
        }
        const sizes = new ResizeObserver(measure);

        // ---------- what it says and wishes ----------

        // told: these are not the dragon's own words, so its mouth stays shut
        function say(text, { told = false } = {}) {
            whole(); // its words are read with the whole place in sight
            $('.world-says').textContent = text;
            bubble.classList.remove('pop');
            void bubble.offsetWidth; // restart the animation
            bubble.classList.add('pop');
            if (!told) speak(live, text);
        }
        const line = (key) => sayTo(MEETING_LINES[key].replace('{n}', NEEDED));
        const solved = lights(NEEDED); // a lamp for every task it asks for
        $('.encounter-stars').append(solved.node);
        const showStars = () => {
            solved.all(Array.from({ length: NEEDED }, (_, index) => (index < progress.solved ? 'lit' : '')));
            $('.encounter-stars').setAttribute('aria-label', `${progress.solved} von ${NEEDED} Aufgaben gelöst`);
        };
        let game = one(gamesFor(dragon, grade));
        function showWishes() {
            const wishes = joined || asking || state.peeps ? [] : [
                { kind: 'basket', food: berries, wanted: !fed },
                { kind: 'task' },
                ...(game ? [{ kind: 'game', id: game.id, name: game.name }] : []),
            ];
            if (game && wishes.length) import('../games/in-snow.js').then(({ prepareSnow }) => prepareSnow(game, dragon)).catch(() => {}); // before the child taps on it
            fillWishes(row, wishes, wishes.length ? gamesFor(dragon, grade) : [], (wish, button, from = middleOf(button.querySelector('svg') ?? button)) => { if (!busy) ({ task: ask, basket: () => feed(from), game: () => play(wish.id) })[wish.kind](); }, { screen: sheet, dragon: tap, mouth: (open) => live?.set({ mouth: open ? WIDE : null }) }, (open) => {
                if (open) say(PROPOSE);
                lay();
            });
            tap.setAttribute('aria-label', state.peeps ? 'Da guckt jemand hervor!' : dragon.name);
            lay();
        }

        // ---------- what it does ----------

        const turn = (facing) => live?.set({ facing }), views = RIGGED.includes(dragon.species); // without pictures from the front and from behind it turns at once
        // a kind with a 3D form faces the way it goes by itself, the short way round (dragons/canvas.js: options.way); leaving ends a walk, too: nothing is told to a dragon that is gone
        const heads = solidOf(dragon) ? (way) => { if (!closed) live?.set({ way }); } : null;
        // It goes its way, says its line and wishes for something again. In a flat place it is simply there.
        async function follow({ state: then, way, line: key }) {
            const mine = ++run, over = () => closed || mine !== run; // a later turn of events takes over
            state = then;
            clearTimeout(waiting);
            clearInterval(peeking);
            busy = true;
            whole(); // where something happens the whole place is seen
            if (key && state.peeps) say(line(key), { told: true });
            sheet.classList.toggle('encounter-peeping', state.peeps);
            sheet.classList.add('encounter-moving');
            for (const [index, spot] of way.entries()) {
                if (!stage || over()) break;
                const last = index === way.length - 1;
                await stage.go(spot, { turn, views, heads, peeps: last && state.peeps });
            }
            if (over()) return;
            sheet.classList.remove('encounter-moving');
            busy = false;
            const move = key ? MOVES[key] : way.length && 'play';
            if (move) live?.action(move);
            if (key && !state.peeps) say(returning && key === 'hello' ? line('back') : line(key));
            if (state.peeps) {
                waiting = setTimeout(found, FOUND_BY_ITSELF_MS);
                peeking = setInterval(() => live?.action('peek'), PEEK_EVERY_MS);
            }
            showWishes();
            if (treat && !joined) { const thing = treat; treat = null; feed(middleOf(row.querySelector('.world-basket svg') ?? row.querySelector('.world-basket')), thing); }
        }
        const found = () => { if (!busy && state.peeps) follow(next(state, 'found')); };
        tap.addEventListener('click', () => { if (state?.peeps) found(); }); // else it feels the finger itself: live.feel()
        // Looking round: only while nothing is asked of the child. At rest one finger is what it was (it strokes the dragon, taps a wish, leans the view):
        // only two fingers, the wheel or a key bring the place nearer. Once it is near, one finger moves it about, wherever it lies.
        const fingers = new Set();
        sheet.addEventListener('pointerdown', (event) => fingers.add(event.pointerId), true);
        for (const end of ['pointerup', 'pointercancel']) sheet.addEventListener(end, (event) => fingers.delete(event.pointerId), true);
        const letGrip = gripPicture(near.node, {
            may: () => (near.on() || fingers.size !== 1) && !busy && !asking && !playing && !closed && !joined && !state?.peeps && !withCamera(),
            move(from, to, times) { near.move(from, to, times); looked(); },
        });
        /** A point of the place as it lies at rest -> where it is in the window just now. */
        const seenAt = ({ x, y, height }) => {
            if (!near.on()) return { x, y, height };
            const box = near.inside.getBoundingClientRect(), all = sheet.getBoundingClientRect(), by = box.width / (sheet.clientWidth || box.width);
            return { x: box.left - all.left + x * by, y: box.top - all.top + y * by, height: height * by };
        };
        // No depth (any longer), or the camera picture is the place: it stands with the child.
        function still() {
            if (!state) return;
            stage?.stand('front');
            turn('right');
            follow(next(state, 'still'));
        }

        function ask() {
            asking = true;
            panel.ask();
            panel.node.hidden = panel.question.hidden = false;
            panel.node.focus({ preventScroll: true });
            sheet.classList.add('encounter-asking');
            say(line('ask'));
            showWishes();
            measure();
        }
        function putAway() {
            asking = false;
            panel.node.hidden = panel.question.hidden = true;
            sheet.classList.remove('encounter-asking');
            measure();
            showWishes();
        }

        function answered(correct, input) {
            // Every right answer is worth a star for the garden.
            if (correct) {
                earnStars('task');
                emit('task:solved', { friendId: null });
            }
            const result = applyAnswer(progress, correct);
            progress = result.progress;
            showStars();
            if (result.step === 'joined') { joinIn(); return; }
            if (result.step === 'next') {
                panel.showRight();
                panel.lock(true);
                live?.action('happy');
                say(nextOf(PRAISE));
                // the next one comes by itself: the dragon stays where it is, and the answers stay open
                setTimeout(() => {
                    if (closed || !asking) return; // put away meanwhile: the run goes on when the child asks for a task again
                    say(nextOf(GOES_ON));
                    panel.ask();
                    speech = 0;
                    measure();
                }, PRAISE_MS);
                return;
            }
            if (result.step === 'swap') {
                // how it is worked out, before another task comes
                say('Die war knifflig. So geht es:');
                panel.explain(() => { say('Probier gleich noch so eine!'); panel.ask(); speech = 0; measure(); });
                speech = 0;
                measure();
            } else {
                panel.again(input);
                say('Fast! Versuch es nochmal.');
            }
        }

        async function feed(from, thing = 'berry') {
            if (fed || (thing === 'berry' && berries <= 0)) {
                say(fed ? FULL_REPLY : TEXTS.berriesOutside, { told: !fed });
                showWishes();
                return;
            }
            busy = true;
            fed = true;
            if (thing === 'berry') berries = await update('food', START_FOOD, useFood); else await update('treats', {}, (all) => useTreat(all, thing));
            const thanks = line(thing === favouriteOf(dragon.category) ? 'best' : 'fed');
            emit('dragon:fed', { friendId: null });
            await throwBerry(sheet, from, holder, thing);
            showHearts(tap);
            live?.action('eat', { food: thing });
            say(thanks, { told: true }); // its mouth is full
            showWishes();
            setTimeout(() => { busy = false; if (!closed) speak(live, thanks); }, EAT_MS);
        }

        async function play(id) {
            game = gamesFor(dragon, grade).find((each) => each.id === id) ?? game; // the one it wishes for, or what the child proposes
            busy = playing = true; // the game covers the place
            whole();
            const { won, missing } = await playGame(game.id, { friend: dragon, grade });
            busy = playing = false;
            if (missing) sayGameMissing();
            if (!won) return;
            await earnStars('game');
            emit('game:won', { friendId: null, game: game.id });
            game = one(gamesFor(dragon, grade).filter((each) => each !== game)) ?? null; // another one next time
            live?.action(MOVES.played);
            say(line('played'));
            showWishes();
        }

        function joinIn() {
            joined = true;
            panel.lock(true); // the run is over: nothing more is answered
            putAway();
            live?.action('happy');
            showHearts(tap);
            say(returning ? exploreLine('found', dragon.name) : `${dragon.name} mag dich und kommt mit!`, { told: true });
            $('.encounter-close').hidden = true;
            $('.encounter-done').hidden = false;
            $('.encounter-done').focus();
            lay();
        }

        // ---------- coming and going ----------

        const camera = cameraSwitch({ button: $('.encounter-camera'), place, wanted: cameraWanted, say: (text) => say(text, { told: true }), changed: (on) => { if (on) { whole(); still(); } } });
        function close() {
            closed = true;
            clearTimeout(waiting);
            clearInterval(peeking);
            sizes.disconnect();
            letGrip();
            dry();
            camera.leave();
            panel.leave();
            live?.destroy();
            stage?.leave();
            sheet.remove();
            done({ joined });
        }
        asSignpost($('.encounter-close')); // the way out is the wooden sign, as everywhere
        $('.encounter-close').addEventListener('click', close);
        $('.encounter-done').addEventListener('click', close);

        document.body.append(sheet);
        showStars();
        live = mountDragon(holder, dragon, { mood: 'curious', growth: dragon.growth ?? 0, ground: true, look: 'child', place: { name: id, much: light.thrown }, ...(light.sun === LIGHTS.day.sun ? {} : { sun: light.sun }), onPaint: (now, fresh) => {
            if (playing || !stage) return 0;
            const rest = stage.painted(now, live?.glows(), fresh);
            if (!stage) return 0;
            const lights = stage.lights();
            live?.set({ aside: stage.aside(), ...(lights.length ? { lights } : {}) });
            return rest; // for so many ms the place wants no new picture
        } });
        measure();
        live.feel(tap, () => seenAt(standing()), { quiet: () => busy || asking || closed || !!state?.peeps });
        for (const each of [sheet, bubble, row, panel.node]) sizes.observe(each);
        camera.start();

        const canvas = $('.encounter-stage');
        const flatNow = () => {
            stage = null;
            canvas.hidden = true;
            sheet.classList.remove('encounter-deep');
            live?.set({ shadow: true }); // no ground of the place lies under it any more
            if (!closed) still();
        };
        const deep = createMeetingStage(canvas, { id, vaulted, frame, light, bare: () => withCamera(), lost: flatNow, growth: dragon.growth ?? 0, pose: standOf(dragon.look) });
        const placed = deep.catch((error) => { console.warn(error); return null; }).then((made) => {
            if (closed) { made?.leave(); return; }
            stage = made;
            const start = begin({ calm: !stage || first || returning || treat || withCamera(), random: Math.random });
            if (stage) {
                canvas.hidden = false;
                sheet.classList.add('encounter-deep');
                stage.show(() => holder.querySelector('canvas'), floorOf(holder));
                live.set({ shadow: false }); // the place lays its shadow on its own ground, where it stays while the dragon hops
                stage.stand(start.from, start.state.peeps);
            }
            sheet.classList.add('encounter-here');
            follow(start);
        });
        appear(sheet, placed.then(drawn)); // earlier it would be seen where it does not hide yet
    });
}
