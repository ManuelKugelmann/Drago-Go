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
import { calm } from '../calm.js';
import { CATEGORIES } from '../data/dragons.js';
import { EXPLORE_TEXT, exploreLine } from '../data/explore.js';
import { LIGHTS } from '../data/light.js';
import { MEETING_LINES } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { TASK_TEXT } from '../data/taskWords.js';
import { RIGGED } from '../data/dragonArt.js';
import { mountDragon, solidOf } from '../dragons/canvas.js';
import { LIVE, LIVE_ASPECT } from '../dragons/painted/canvas.js';
import { boxAt } from '../dragons/painted/seen.js';
import { littleRoom } from '../dragons/painted/sheets.js';
import { touched } from '../dragons/touched.js';
import { sightsOf } from '../motion-steps.js';
import { extentsOf, standOf } from '../dragons/extents.js';
import { speak } from '../dragons/speech.js';
import { emit } from '../events.js';
import { LAST_DETAIL, detail } from '../fidelity.js';
import { blendLight } from '../map/three/sunlit.js';
import { darkNow } from '../sunset.js';
import { SUMMER } from '../map/three/seasons.js';
import { FAIR } from '../map/weather.js';
import { gamesFor, playGame } from '../games/games.js';
import { sayGameMissing } from '../games/missing.js';
import { earnStars } from '../garden/earn.js';
import { appear, drawn } from '../kit/appear.js';
import { groundSigns } from '../kit/grounded.js';
import { lights } from '../kit/lights.js';
import { reply } from '../kit/reply.js';
import { speaks } from '../kit/speaks.js';
import { asSignpost, signLine } from '../signpost.js';
import { likes } from '../storage/learned.js';
import { sayTo } from '../storage/players.js';
import { load, update } from '../storage/storage.js';
import { inTurn } from '../tasks/chance.js';
import { cameraSwitch } from './cameraSwitch.js';
import { TALL, closeFrame, frameFor, isWide, overFace } from './frame.js';
import { TAIL, TO_HEAD, faceOf, floorOf, hangBeside, hangBubble, standLive } from './lay.js';
import { letFall } from './falling.js';
import { lightOf, weathered } from './light.js';
import { meansBush } from './bush.js';
import { nearPlace } from './near.js';
import { NEEDED, applyAnswer, startProgress } from './progress.js';
import { begin, next } from './roam.js';
import { placeOf } from './place.js';
import { buildScene, dress, standOn } from './scene.js';
import { createMeetingStage } from './stage.js';
import { wishedRow } from './wished.js';
import { whatIsOpen } from '../unlock/unlock.js';
import { createTaskPanel } from './taskPanel.js';

const PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Toll gemacht!'];
const GOES_ON = ['Und die nächste!', 'Weiter geht es!', 'Gleich noch eine!']; // the next task of the run comes by itself
const PRAISE_MS = 900; // the right answer is seen before the next task comes
// it hops for joy before the eye comes near, ms; how long that takes; sharp: so many times the points it has at rest are painted of it then, by step of detail (fidelity.js), scarce: from this step on where there is little memory; off: world units its head may be from where it was looked for, looks: ms from one look to the next; patient: ms it waits at most for a quiet moment to find its head
const CLOSE_UP = { after: 1100, seconds: 1, sharp: [1.8, 1.5, 1.2, 1], scarce: 2, off: 0.15, looks: 300, patient: 1500 };
const MISSES = 6; // px a finger may miss the picture of a bush
const EAT_MS = 3400, WIDE = 0.9; // how far it opens its mouth for a berry
const PEEK_EVERY_MS = 4600; // a hidden dragon stretches and looks about
const MOVES = { hello: 'wave', found: 'happy', played: 'play' }; // what it does with its body when it says that
const FOUND_BY_ITSELF_MS = 14000; // a dragon that nobody finds comes by itself
const VEIL = 16; // px of the dark veil under the name on which a bubble may lie
const FORCED_PLACE = new URLSearchParams(location.search).get('place'); // ?place=meadow: every meeting there, for a look; hollow-meadow: in the hollow world

/** Where little movement is wanted, and on a device that is hard put to it, the last picture of the glide is simply there. */
const glideSeconds = () => (calm() || detail('scene') >= LAST_DETAIL ? 0.01 : CLOSE_UP.seconds);
const pause = (ms) => new Promise((go) => { setTimeout(go, ms); });
const one = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * Opens the encounter over the map. Resolves with { joined } when it closes.
 * first: the first friend of all – it does not hide. returning: one of the child's own dragons, met on its trip – it
 * comes home, it does not join anew. scene: of sceneAt (place.js) – the surroundings on the map; without it the
 * dragon's own home is shown.
 * treat: what the child has thrown it from the map ('berry' or an id of data/foods.js): it comes at once and eats. time: how dark it is, of darkNow() in sunset.js, or 'day', 'dusk', 'night'; weather, season: as they are on the map (seasonIn in season.js).
 */
export async function startEncounter(dragon, { first = false, scene = dragon.category, returning = false, treat = null, time = darkNow(), weather = FAIR, season = SUMMER } = {}) {
    loadThings(); // the wishes come a little later: their pictures are there by then
    const [grade, cameraWanted, basket, open] = await Promise.all([load('grade', 1), load('encounterCamera', false), load('food', START_FOOD), whatIsOpen()]);
    const { id, vaulted } = [FORCED_PLACE, scene].map(placeOf).find((each) => SCENES[each.id]) ?? { id: 'meadow' };
    return new Promise((done) => {
        let progress = startProgress(), state = null, stage = null, live = null, frame = null;
        let berries = basket, fed = false, busy = true, playing = false, asking = false, joined = false, face = null, closed = false, waiting = 0, peeking = 0, run = 0;
        const nextOf = inTurn(Math.random); // of lines that come again and again
        const tall = Math.min(1, extentsOf(dragon.growth ?? 0).tall); // also one on four legs gets up when it is happy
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
                <button type="button" class="encounter-camera secondary" aria-pressed="false" aria-label="Kamera als Hintergrund" hidden></button>
                <button type="button" class="encounter-close secondary">Später</button>
            </div>
            <div class="world-bubble encounter-bubble"><p class="world-says" role="status"></p></div>
            <div class="world-wishes"></div>
            <button type="button" class="encounter-done" hidden>Juhu!</button>`;
        const $ = (selector) => sheet.querySelector(selector);
        const light = weathered(blendLight(time, (name) => lightOf(id, name, weather)), weather); // the light glides from day to dusk to night (sunset.js); a name of the three is taken as it is
        groundSigns(sheet, id, light);
        const place = buildScene(id, light, vaulted); // the flat picture: until the stage is there, and wherever it cannot be
        const withCamera = () => place.classList.contains('with-camera');
        const panel = createTaskPanel({ subject: dragon.subject, grade, onAnswer: answered });
        sheet.append(panel.node);
        const dry = letFall($('.encounter-picture'), weather, () => playing || document.hidden);
        const holder = $('.encounter-picture'), tap = $('.encounter-tap'), bubble = $('.encounter-bubble'), row = $('.world-wishes');
        // The place comes nearer by hand (near.js), but only while nothing is asked of the child.
        const near = nearPlace(sheet, [place, $('.encounter-stage'), holder, tap, row], bubble, () => !busy && !asking && !playing && !closed && !joined && !state?.peeps && !withCamera());
        let sized = [0, 0];
        bubble.append(panel.question);
        panel.question.hidden = true;

        $('h2').textContent = dragon.name;
        signLine($('.encounter-category'), CATEGORIES[dragon.category]?.one ?? '', returning ? EXPLORE_TEXT.awayShort : likes(dragon.subject));

        // ---------- where everything is ----------

        /** So far down the row with its name reaches; the veil under it goes on for a bit. */
        const named = () => $('.encounter-top').offsetHeight - VEIL;
        function measure() {
            const width = sheet.clientWidth, height = sheet.clientHeight;
            if (!width || !height) return;
            const turned = width !== sized[0] || height !== sized[1];
            if (turned) { sized = [width, height]; near.whole(); } // another window: the place as it lies at rest
            const box = asking ? { width: width - panel.node.offsetLeft, height: panel.node.offsetHeight } : null;
            speech = asking ? Math.max(speech, bubble.offsetHeight + TAIL) : 0;
            sheet.classList.toggle('encounter-facing', Boolean(face));
            frame = face ? closeFrame({ width, height, top: named(), face }) : frameFor({ width, height, panel: box, speech, top: named() });
            // what it wishes for stands where the place lies with nothing over it: that room is the same with a task open, and kept free from the start
            const plain = asking || face ? frameFor({ width, height, top: named() }) : frame;
            frame.wished = { unit: plain.unit, window: plain.window, row: wishedRow({ width, height, feet: plain.y }) };
            const large = face || (joined && stage && !withCamera()); // painted larger as soon as it comes along: when the eye sets off nothing may stop it
            standLive(holder, large ? { ...frame, unit: Math.min(face ? frame.unit : Infinity, plain.unit * CLOSE_UP.sharp[Math.max(detail('scene'), littleRoom() ? CLOSE_UP.scarce : 0)]) } : frame);
            if (stage && face && turned) stage.fit({ ...plain, wished: frame.wished }); // first the place as it lies at rest in this window, then near again
            if (stage) stage.fit(frame, face ? { stays: true, seconds: glideSeconds() } : {}); else standOn(place, frame); // the flat place only while it is the one that is seen: each window has a painting of its own to fetch
            lay();
        }
        /** The dragon on the screen: the middle of its feet and how high it is, px. */
        const standing = () => (stage && !stage.moving() ? stage.where() : { x: frame.x, y: frame.y, height: frame.unit * TALL });
        // The bubble over its head, the wishes under its feet, and something to tap where it is.
        function lay() {
            if (!frame) return;
            const { x, y, height } = standing();
            const width = sheet.clientWidth;
            if (face && frame.beside) hangBeside(bubble, { ...frame, right: width, foot: $('.encounter-done').offsetTop - 12 });
            else hangBubble(bubble, { x: face ? x + (face.x / TALL - TO_HEAD) * height : x, y, height, tall: face ? overFace(face) / TALL : tall, top: named(), right: asking && isWide(width, sheet.clientHeight) ? panel.node.offsetLeft : width });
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
            live?.set({ sights: sightsOf({ left: x - wide / 2, top: y - height, width: wide, height }, wished) });
            tap.style.cssText = `left:${x - wide / 2}px;top:${y - high}px;width:${wide}px;height:${high}px`;
        }
        const sizes = new ResizeObserver(measure);

        // ---------- what it says and wishes ----------

        // told: these are not the dragon's own words, so its mouth stays shut
        function say(text, { told = false } = {}) {
            near.whole(); // its words are read with the whole place in sight
            $('.world-says').textContent = text;
            bubble.classList.remove('pop');
            void bubble.offsetWidth; // restart the animation
            bubble.classList.add('pop');
            balloon.again(); // while it hides nobody is seen to say it
            if (!told) speak(live, text);
        }
        const line = (key) => sayTo(MEETING_LINES[key].replace('{n}', NEEDED));
        const balloon = speaks(bubble, () => (face && frame.beside ? [frame.mouth[0] - bubble.offsetLeft + bubble.offsetWidth / 2, frame.mouth[1] - bubble.offsetTop] : undefined));
        const solved = lights(NEEDED); // a lamp for every task it asks for
        $('.encounter-stars').append(solved.node);
        const showStars = () => {
            solved.all(Array.from({ length: NEEDED }, (_, index) => (index < progress.solved ? 'lit' : '')));
            $('.encounter-stars').setAttribute('aria-label', `${progress.solved} von ${NEEDED} Aufgaben gelöst`);
        };
        let game = one(gamesFor(dragon, grade));
        function showWishes() {
            const wishes = joined || asking || state.peeps ? [] : [
                { kind: 'basket', food: berries },
                { kind: 'task' },
                ...(game ? [{ kind: 'game', id: game.id, name: game.name }] : []),
            ];
            if (game && wishes.length) import('../games/in-snow.js').then(({ prepareSnow }) => prepareSnow(game, dragon)).catch(() => {}); // before the child taps on it
            fillWishes(row, wishes, wishes.length && open('chest') ? gamesFor(dragon, grade) : [], (wish, button, from = middleOf(button.querySelector('svg') ?? button)) => { if (!busy) ({ task: ask, basket: () => feed(from), game: () => play(wish.id) })[wish.kind](); }, { screen: sheet, dragon: tap, mouth: (open) => live?.set({ mouth: open ? WIDE : null }) }, (open) => {
                if (open) say(PROPOSE);
                lay();
            });
            tap.setAttribute('aria-label', state.peeps ? 'Da guckt jemand hervor!' : dragon.name);
            lay();
        }

        // ---------- what it does ----------

        const turn = (facing) => live?.set({ facing }), views = RIGGED.includes(dragon.species); // without pictures from the front and from behind it turns at once
        // a kind with a 3D form faces the way it goes by itself, the short way round (dragons/canvas.js: options.way); leaving ends a walk, too: nothing is told to a dragon that is gone
        const heads = solidOf(dragon) ? (way) => { if (!closed) live?.set({ way }); } : null, went = (far, leaps) => { if (!closed) live?.went(far, leaps); };
        // It goes its way, says its line and wishes for something again. In a flat place it is simply there.
        async function follow({ state: then, way, line: key }) {
            const mine = ++run, over = () => closed || mine !== run; // a later turn of events takes over
            state = then;
            clearTimeout(waiting);
            clearInterval(peeking);
            busy = true;
            near.whole(); // where something happens the whole place is seen
            if (key && state.peeps) say(line(key), { told: true });
            sheet.classList.toggle('encounter-peeping', state.peeps);
            sheet.classList.add('encounter-moving');
            for (const [index, spot] of way.entries()) {
                if (!stage || over()) break;
                const last = index === way.length - 1;
                await stage.go(spot, { turn, views, heads, went, peeps: last && state.peeps });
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
        // A berry bush of the place is the basket, where berries are on offer and the dragon does not stand in front of it: the pictures themselves say what lies under the finger.
        // (A finger that has stroked the dragon or moved the place ends in a click, too: that is none.)
        const picksBerry = (event) => {
            const basket = row.querySelector('.world-basket');
            if (!basket || busy || asking || joined || closed || state?.peeps || !stage || !event.detail || !live?.tapped()) return;
            const all = sheet.getBoundingClientRect(), x = event.clientX - all.left, y = event.clientY - all.top, stands = standing(), picture = holder.querySelector('canvas');
            const now = (box) => { const at = near.seenAt({ x: box.left, y: box.top, height: box.height }); return { left: at.x, top: at.y, height: at.height, width: (box.width * at.height) / box.height }; }; // brought nearer, all is larger
            const dragon = { z: stands.z, hit: Boolean(picture?.width) && touched(picture, boxAt(near.seenAt(stands), LIVE, LIVE_ASPECT), x, y) };
            if (meansBush(stage.bushes().map((bush) => ({ z: bush.z, hit: touched(bush.picture, now(bush), x, y, MISSES) })), dragon)) feed(middleOf(basket.querySelector('svg') ?? basket));
        };
        tap.addEventListener('click', () => { if (state?.peeps) found(); }); // else it feels the finger itself: live.feel()
        sheet.addEventListener('click', (event) => { const over = event.target.closest?.('button, a, input, .world-bubble'); if (!over || over === tap) picksBerry(event); }); // a bush reaches farther than the dragon's own area; what lies over it is left to itself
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
            if (!joined) say(line('later'));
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
                const anew = () => { speech = 0; measure(); };
                panel.explain((another) => { say(another ? TASK_TEXT.another : TASK_TEXT.other); panel.ask(); anew(); }, (tip) => { say('', { told: true }); speak(live, tip); anew(); });
                anew();
            } else {
                panel.again(input);
                say('Fast! Versuch es nochmal.');
                measure();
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
            near.whole();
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
            const told = () => { if (returning) say(exploreLine('found', dragon.name), { told: true }); else say('Ich mag dich und komme mit!'); };
            if (stage && !withCamera()) comeNear().then(() => { if (!closed) told(); }); else told();
            live?.action('happy');
            showHearts(tap);
            $('.encounter-close').hidden = true;
            $('.encounter-done').hidden = false;
            $('.encounter-done').focus();
            lay();
        }

        /** It has hopped for joy: the eye comes near, and what it says then it says with its face large in the picture. */
        async function comeNear() {
            const aim = () => faceOf(holder, live?.standingHead(), tall); // one on four legs rears up for joy: its face is where it holds it when it stands quietly again
            // the eye goes after its head: where its 3D form comes only now, that holds it elsewhere
            const goAfter = async () => {
                for (await pause(CLOSE_UP.looks); face && !closed; await pause(CLOSE_UP.looks)) {
                    const now = aim();
                    if (live?.standingHead() && Math.hypot(now.x - face.x, now.y - face.y) > CLOSE_UP.off) { face = now; measure(); }
                }
            };
            sheet.classList.add('encounter-moving'); // until then nothing is said
            live?.set({ way: null, facing: 'frontRight', lively: false, posed: false }); // half to the child, not as it likes; no sniffing at the ground, that needs room, and no posture: one that leans takes its face out of the picture
            await pause(CLOSE_UP.after);
            const before = live?.standingHead(); // it still hops
            for (let more = CLOSE_UP.patient; more > 0 && !closed && live?.standingHead() === before; more -= 50) await pause(50);
            if (stage && !closed) {
                face = aim();
                live?.set({ mood: 'happy' });
                measure();
                goAfter();
                await pause(glideSeconds() * 1000);
            }
            sheet.classList.remove('encounter-moving');
        }

        // ---------- coming and going ----------

        const camera = cameraSwitch({ button: $('.encounter-camera'), place, wanted: cameraWanted, say: (text) => say(text, { told: true }), changed: (on) => { if (on) { near.whole(); still(); } } });
        function close() {
            closed = true;
            clearTimeout(waiting);
            clearInterval(peeking);
            sizes.disconnect();
            balloon.stop();
            near.leave();
            dry();
            camera.leave();
            panel.leave();
            live?.destroy();
            stage?.leave();
            sheet.remove();
            done({ joined });
        }
        asSignpost($('.encounter-close')); // the way out is the wooden sign, as everywhere
        $('.encounter-close').addEventListener('click', () => (asking ? putAway() : close())); // a task is put away first
        reply($('.encounter-done'));
        $('.encounter-done').addEventListener('click', close);

        document.body.append(sheet);
        showStars();
        live = mountDragon(holder, dragon, { mood: 'curious', growth: dragon.growth ?? 0, ground: true, look: 'child', place: { name: id, much: light.thrown }, ...(light.sun === LIGHTS.day.sun ? {} : { sun: light.sun }), onPaint: (now, fresh) => {
            if (playing || !stage) return 0;
            const rest = stage.painted(now, live?.glows(), fresh);
            if (!stage) return 0;
            const lamps = stage.lights();
            live?.set({ aside: stage.aside(), ...(lamps.length ? { lights: lamps } : {}) });
            return rest; // for so many ms the place wants no new picture
        } });
        measure();
        live.feel(tap, () => near.seenAt(standing()), { quiet: () => busy || asking || closed || !!state?.peeps });
        for (const each of [sheet, bubble, row, panel.node]) sizes.observe(each);
        camera.start();

        const canvas = $('.encounter-stage');
        const flatNow = () => {
            stage = null;
            dress(place, { light, season });
            canvas.hidden = true;
            sheet.classList.remove('encounter-deep');
            live?.set({ shadow: true }); // no ground of the place lies under it any more
            face = null; // the flat place is only seen as a whole
            if (!closed) { measure(); still(); }
        };
        const deep = createMeetingStage(canvas, { id, vaulted, frame, light, season, wind: weather.wind, bare: () => withCamera(), lost: flatNow, growth: dragon.growth ?? 0, pose: standOf(dragon.look) });
        const placed = deep.catch((error) => { console.warn(error); return null; }).then((made) => {
            if (closed) { made?.leave(); return; }
            stage = made;
            if (!stage) dress(place, { light, season });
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
