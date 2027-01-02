// The frame around every mini-game: the dragon, what it says, the way out and the end of a round.
// A game screen exports start(stage, { friend, grade, random, fresh, say, glad, finish, memory, time, hour }):
//   time: how dark it is, 0 day .. 1 dusk .. 2 night (sunset.js); hour: the light of that time for a game that paints its own scenery (hour.js), null by day;
//   onDragon: the same for a dragon that stands in it (placeDragon in standing.js).
//   it draws itself into `stage`, tells the child things with say(text) (or say([long, shorter, …]): the first wording that fits the bubble in readable writing) and ends the round with
//   finish(won, text?). A game whose place takes a moment to be painted returns a promise that is through with its first real
//   picture: until then, and until the painting behind the game is there, the screen before stays to be seen (kit/appear.js). It keeps nothing outside `stage`; the shell empties it. What must survive "Nochmal"
//   (a choice the child made) goes into `memory`, an object that lives as long as the game stays open.
// The first time a child plays a game it gets `teach` that works: teach.point(element, line, way) puts a pulsing
//   ring on the thing to tap or drag (null takes it away), and a hand shows on it what to do (hand.js: tapOn, dragOver, goOver; without `way` it
//   taps the thing). Words only where a picture cannot say it: one short line. teach.done() at the first right
//   action ends it for good. Later teach.active is false and both do nothing, so a screen calls them freely.
// A game explains itself with teach.steps(() => [{ on, line, way }, …]): two or three steps on its real things, one short sentence each. The thing is ringed, the hand
//   shows `way` on it (none: the thing is only looked at), the bubble says the line. At the first game they go round until the child touches the game, and come again while
//   nothing happens; the "?" under the way out shows them once more at any time. What the game says meanwhile waits in the bubble.
// A game that shows a live dragon of its own (mountDragon) names it with speaker(live): its mouth moves with the bubble;
// `around` is what the picture throws back on it, for options.place of mountDragon.
// count(...things) lays what the game counts (the lamps of its rounds, a place) into the lower edge of the bubble: one thing to look at, not signs of their own.
// watch(thing) lets the dragon look at a thing the child touches; glad() makes it happy (call it before say()),
// nod() is its small yes for a right step.
// A screen may export `options`: ownDragon – the game shows the dragon itself in its scene, and the bubble in the head points down to it; the selector of its box (placeDragon in standing.js) instead of true: the bubble comes down to it where it can;
//   stands – [{ on, x, y, high }]: the dragon stands there in the game's picture (company.js, stand.js); a game with neither, as its board is seen from above, shows it at the end of the round only;
//   flies – things to be read fly through its whole picture: the bubble stays at the top, where none of them is hidden behind it;
//   quiet – nothing moves in the painting behind it (data/ambient.js): it paints its own place, or needs quick eyes;
//   homeLand – it plays in the home of the dragon's kind, behind a portal in the land of the valley there (map/outdoors.js): the painting of that land (data/scenes.js) hangs behind it and behind the end of the round, instead of the game's own;
//   water – its painting is water where the dragon stands at the end of the round: it gets a flat stone there (shell.css); in a homeLand the land says so itself (`stone`);
//   confirmLeave – a long game: "Zurück" asks once before the run is given up;
// As a leg of a way (data/legs.js) a game gets `leg: true` and plays one short piece. finish(true) then shows no end page: the dragon says where the way goes on, and the
//   shell closes by itself with { there: true }; finish(false) starts the piece again, as often as the child likes; the way out closes with { there: false }.
//   `world` goes to the game as it was given: what the world lays into it (games.js: crossing, cargo). finish(won, text, more, made): `made` is what the round has made;
//   the shell answers with the one of the last round that was played to its end.
// Every game is shown larger as a whole on a larger window (zoom.js): it asks for sizes with `@container game (…)`, --vw and --vh (shell.css).
import { LEG } from '../data/legs.js';
import { SCENES } from '../data/scenes.js';
import { landInside } from '../map/outdoors.js';
import { darkNow } from '../sunset.js';
import { artPath } from '../art.js';
import { hourOf, hourOnDragon, lightGame, magicAt, placeOfGame } from './hour.js';
import { snowLies } from './in-snow.js';
import { hangPainting, paintingFor } from './place.js';
import { appear, drawn, pictures } from '../kit/appear.js';
import { reply } from '../kit/reply.js';
import { speaks } from '../kit/speaks.js';
import { asSignpost } from '../signpost.js';
import './shell.css';
import { mountDragon, tallOf } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { fitWords, writingIn } from '../fit-words.js';
import { heldNumbers } from '../tasks/question.js';
import { arrive, gather, ring, unring } from '../motion.js';
import { hangLights } from '../parallax/light.js';
import { createCompany } from './company.js';
import { createFresh } from './fresh.js';
import { createHand, tapOn } from './hand.js';
import { downTo } from './come-down.js';
import { boxOf, growWithWindow } from './zoom.js';

const END_WAIT_MS = 900; // the buttons at the end take no tap for so long
const FEW = 12; // letters: a call as short as this ("Super!") is written large
const READABLE = 14; // px: where a game gives shorter wordings, one of them is taken before the writing gets smaller than this
const STEP_MS = 3800, STEP_HAND_MS = 400; // a step of the game's explanation: its line can be read and the hand shows its way once; the hand comes a moment after the ring
const OWN_HEAD = { top: 0.2, size: 0.3 }; // of the square picture of a dragon that stands in a game's own scene (standing.js): where its head begins and how large it is, by eye, for every view
const STILL = 2; // px the speaker's head may lie elsewhere without the words going after it
const READ = 'button, input, [role="button"], .task-picture'; // what is tapped in a game, and the picture a task asks about; what is read is every thing with writing of its own
const IDLE_MS = 6000; // a first game is explained again when nothing has happened for so long

// The frames an answer gets when it is right or wrong: fetched beforehand, or on the first visit the first answer stands without its edge.
const ANSWERED = ['key-pick', 'key-good', 'key-dim'].map((name) => `kit/${name}`);

export function openShell(game, screen, { friend, grade, seen = true, learned, fresh = createFresh(), keepShown = () => {}, leg = false, world = {} }) {
    return new Promise((done) => {
        const options = screen.options ?? {};
        const frame = document.createElement('div'), overlay = frame.appendChild(document.createElement('div'));
        frame.className = 'game-window';
        frame.dataset.game = game.id; // how much of it are tasks (src/between.js)
        overlay.className = 'game moves'; // moves: buttons give under the finger (motion.css)
        const land = options.homeLand ? SCENES[landInside(friend.category)] : null, water = land?.art ? land.stone === 'always' : Boolean(options.water), time = darkNow();
        const board = seenIn(land?.art || game.art), stands = game.end ? seenIn(game.end) : board; // where it is played, and where the dragon stands large: a board seen from above is no ground for one seen from the side
        const { art, white, around, onDragon } = board;
        frame.setAttribute('role', 'dialog');
        frame.setAttribute('aria-modal', 'true');
        frame.setAttribute('aria-labelledby', 'game-title');
        overlay.innerHTML = `
            <div class="game-dragon" aria-hidden="true" hidden></div>
            <header class="game-head">
                <h2 id="game-title"></h2>
                <p class="game-say" role="status"></p>
                <div class="game-count"></div>
                <button type="button" class="game-close secondary">Zurück</button>
                <button type="button" class="game-help" aria-label="Wie geht das Spiel?" hidden>?</button>
            </header>
            <div class="game-stage"></div>
            <div class="game-leave" hidden>
                <button type="button" class="game-stay">Weiterspielen</button>
                <button type="button" class="game-go secondary">Aufhören</button>
            </div>
            <div class="game-cheer" aria-hidden="true" hidden></div>
            <div class="game-end" hidden>
                <button type="button" class="game-again">Nochmal</button>
                <button type="button" class="game-more secondary" hidden></button>
                <button type="button" class="game-done">Fertig</button>
            </div>`;
        const $ = (selector) => overlay.querySelector(selector);
        const answers = [...overlay.querySelectorAll('.game-leave button, .game-end button')].map((button) => reply(button));
        let painting = null, before = null, wanted = null, gone = false; // what hangs behind the game, and which of the two that is and is to be
        hang(board);
        const memory = {};
        const stopGrowing = growWithWindow(frame);
        let asking = false, explaining = false, said = ''; // while the child is asked about leaving, or the game explains itself, what the game says waits in `said`
        const words = $('.game-say');
        overlay.classList.toggle('game-sky', Boolean(game.sky)); // a wide window shows the picture's lower band (shell.css)
        overlay.classList.toggle('game-water', water);
        overlay.style.setProperty('--grown', tallOf(friend.growth).toFixed(2));
        overlay.classList.toggle('game-strips', Boolean(options.strips)); // held sideways: strips at top and bottom, no column (shell.css)
        const write = (text) => {
            words.textContent = text;
            words.toggleAttribute('data-few', text.length <= FEW && text.endsWith('!'));
            fitWords(words);
        };
        /** Whether what stands in the bubble lies within its edge in readable writing. Measured is the writing itself: the bubble's tip hangs out of it. */
        const reads = () => {
            const style = getComputedStyle(words), seen = words.getBoundingClientRect().height / (words.offsetHeight || 1);
            const room = words.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
            return writingIn(words).getBoundingClientRect().height <= room * seen + 0.5 && parseFloat(style.fontSize) >= READABLE - 0.05;
        };
        const show = (wordings) => {
            const before = words.textContent, tries = [wordings].flat().map(heldNumbers);
            const text = tries.find((each, at) => { write(each); return at === tries.length - 1 || reads(); });
            if (text && text !== before) speak(asking ? cheering : company.live() ?? inScene ?? cheering, text);
        };
        // The bubble has a fixed height (--head-high in shell.css), so nothing under it ever jumps.
        // its width changes with the window, with the game that moves in, and at the end of a round
        const refit = new ResizeObserver(() => fitWords(words));
        refit.observe(words);
        const resized = new ResizeObserver(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone) comeDown(true); }))); // after the game and its dragon have found their places anew
        resized.observe(overlay);
        // The words come down to whoever speaks in the picture, as far as nothing that is read or tapped lies between (come-down.js; --say-down in shell.css). That goes by the place of the
        // speaker and the size of the window, and stays so while the speaker stands where it stood. A game that gives it another place with every task (the shelf of the Aufräumhöhle is as
        // high as what stands in it) takes the words along then; else they would lie on its head where the new shelf is higher.
        let down = 0, downFor = null; // downFor: the size of the window and the place of the speaker's head it was found for
        const speaker = () => {
            if (options.flies || asking || overlay.classList.contains('game-over')) return null;
            if (!options.ownDragon) return company.head();
            const box = typeof options.ownDragon === 'string' ? $(options.ownDragon) : null, at = box && boxOf(box);
            return at?.width ? { x: at.left + at.width / 2, top: at.top + at.height * OWN_HEAD.top, size: at.width * OWN_HEAD.size } : null;
        };
        const comeDown = (anew = false) => { // anew: the round or the window is another one
            const head = speaker(), found = head && [overlay.clientWidth, overlay.clientHeight, head.x, head.top];
            if (!anew && (!head || downFor?.every((value, at) => Math.abs(value - found[at]) <= STILL))) return;
            downFor = found;
            const row = boxOf($('.game-head')), wide = boxOf(words), written = (each) => [...each.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.data.trim());
            const things = head ? [...$('.game-stage').querySelectorAll('*')].filter((each) => each.matches(READ) || written(each)).map(boxOf).filter((box) => box.width && box.height) : [];
            down = head ? downTo([wide.left, row.top, wide.right, row.bottom], head, things.map(({ left, top, right, bottom }) => [left, top, right, bottom])) : 0;
            overlay.style.setProperty('--say-down', `${down}px`);
            balloon.again();
        };
        const mouth = () => { // a game that shows the dragon itself says where in its style (--tail), until the words have come down to it
            const head = company.mouth() === undefined && down ? speaker() : null, from = head && boxOf(words);
            return head ? [head.x - from.left, head.top + head.size / 2 - from.top] : company.mouth();
        };
        const balloon = speaks(words, mouth);
        const say = (text) => { said = text; if (!asking && !explaining) show(text); };
        const count = (...things) => { $('.game-count').replaceChildren(...things); overlay.classList.toggle('game-counts', things.length > 0); fitWords(words); };
        const hand = createHand(frame);
        let taught = seen, pointed = null;
        let explain = null, telling = 0, idle = 0; // explain(): the game's steps; telling: the wait for the next step; idle: the wait until they come again
        const help = $('.game-help');
        function mark(element) {
            if (pointed) unring(pointed);
            pointed = element ?? null;
            if (pointed) ring(pointed, 'game-point'); // once it has come in: motion.js says why
        }
        /** The game explains itself, step by step from this one. A first game goes round until the child does something. */
        function tell(index = 0) {
            clearTimeout(telling);
            clearTimeout(idle);
            const steps = (!asking && explain?.()) || [], step = steps[index];
            if (!step) return hush();
            explaining = true;
            mark(step.on);
            if (step.way) hand.show(step.way, STEP_HAND_MS); else hand.hide();
            show(step.line);
            telling = setTimeout(() => (index + 1 < steps.length ? tell(index + 1) : taught ? hush() : tell(0)), STEP_MS);
        }
        /** The explanation is over: what the game said last stands in the bubble again. */
        function hush() {
            clearTimeout(telling);
            clearTimeout(idle);
            if (!explaining) return;
            explaining = false;
            mark(null);
            hand.hide();
            if (!asking) show(said);
        }
        const teach = {
            get active() { return !taught; },
            steps(make) {
                explain = make;
                help.hidden = false;
                if (!taught) tell();
            },
            point(element, line, way = element ? tapOn(element) : null) {
                if (taught) return;
                hush();
                mark(element);
                if (way) hand.show(way); else hand.hide();
                if (line) say(line);
            },
            done() {
                if (taught) return;
                teach.point(null);
                taught = true;
                learned?.();
            },
        };
        // who does it needs no explanation; who stops at the first game is shown it again
        $('.game-stage').addEventListener('pointerdown', () => { if (!explaining) return; hush(); if (!taught) idle = setTimeout(tell, IDLE_MS); }, true);
        help.addEventListener('click', () => (explaining && taught ? hush() : tell()));
        $('#game-title').textContent = (game.parts ?? game.name).replaceAll('|', '\u00ad'); // may break at the joints of the word
        asSignpost($('.game-close'));

        let inScene = null; // the live dragon of a game that shows its own (speaker): its mouth moves with the bubble
        const company = createCompany(overlay, friend, options.stands, around, () => { comeDown(); balloon.again(); }), { watch } = company;
        const glad = () => (company.live() ?? inScene)?.action('happy'); // before say(): any other action shuts a talking mouth
        const nod = () => (company.live() ?? inScene)?.action('nod'); // a small yes; it runs beside talking and cheering


        // At the end of a round the dragon stands there large: glad, or curious about another try. So it does when it asks about leaving.
        let cheering = null;
        let made = null; // what the last round that was played to its end has made (finish)
        function cheer(won, asks = false) {
            hang(stands);
            cheering = mountDragon($('.game-cheer'), friend, { mood: won ? 'happy' : 'curious', growth: friend.growth, look: 'child', place: stands.around });
            if (!asks) cheering.action(won ? 'happy' : 'wave');
            const skin = document.createElement('div'); // it feels the child's finger, down to the board it stands on
            skin.className = 'game-skin';
            $('.game-cheer').append(skin);
            cheering.feel(skin);
        }
        function calmDown() {
            cheering?.destroy();
            cheering = null;
            $('.game-cheer').replaceChildren();
        }

        function close(won, ended = false, there = false) { // ended: the round was played to its end; there: a leg was done
            gone = true;
            keepShown();
            hush();
            hand.stop();
            stopGrowing();
            painting.stop();
            refit.disconnect();
            resized.disconnect();
            balloon.stop();
            for (const answer of answers) answer.stop();
            company.go();
            calmDown();
            frame.remove();
            done({ won, ended, there, ...(made ? { made } : {}) });
        }

        /** more: { label, run() } – one thing the end of this round leads on to, a button of its own */
        // A leg ends without a page: not done, it is played again; done, the game stays as it stands, the dragon says where the way goes on, and it goes on by itself or at a tap.
        function onward(won) {
            keepShown();
            if (!won) return round();
            hush();
            explain = null;
            help.hidden = true;
            hand.hide();
            $('.game-close').hidden = true;
            $('.game-stage').inert = true;
            glad();
            say(LEG.there);
            const go = () => { if (frame.isConnected) close(true, true, true); };
            const waits = setTimeout(go, LEG.stays);
            setTimeout(() => overlay.addEventListener('pointerdown', () => { clearTimeout(waits); go(); }, { once: true }), END_WAIT_MS);
        }

        function finish(won, text, more = null, has = null) {
            made = has;
            if (leg) return onward(won);
            keepShown();
            inScene = null; // it leaves with the stage
            hush();
            explain = null; // its things leave with the stage, too
            help.hidden = true;
            hand.hide();
            ask(false); // a round that ends by itself answers the question
            calmDown();
            company.go();
            overlay.classList.add('game-over');
            overlay.classList.remove('game-apart'); // the dragon stands large beside its words now, as in every game
            $('.game-stage').replaceChildren();
            count();
            $('.game-cheer').hidden = false;
            cheer(won);
            say(text ?? (won ? `Geschafft! ${friend.name} freut sich.` : 'Fast! Magst du es nochmal versuchen?'));
            const end = $('.game-end');
            end.hidden = false;
            end.inert = true; // who is still tapping (a jump at the finish) does not close the result unread
            setTimeout(() => { end.inert = false; $('.game-done').focus(); }, END_WAIT_MS);
            $('.game-again').hidden = won;
            $('.game-done').classList.toggle('secondary', !won); // the dragon asks for another try: that answer is the warm one then
            $('.game-more').hidden = !more;
            $('.game-more').textContent = more?.label ?? '';
            $('.game-more').onclick = () => more?.run();
            // A small scene, once everything has its place: stars fly to the dragon one after the other, it jumps, then
            // the buttons come. Nothing waits for it: the buttons take taps as soon as END_WAIT_MS is over, as before.
            const starsIn = won ? gather($('.game-cheer')) : 0;
            if (starsIn) setTimeout(() => cheering?.action('happy'), starsIn);
            arrive([...end.querySelectorAll('button:not([hidden])')], 1, { after: Math.min(starsIn, END_WAIT_MS) });
            $('.game-close').hidden = true;
            $('.game-done').onclick = () => close(won, true);
        }

        function round() {
            $('.game-end').hidden = true;
            $('.game-cheer').hidden = true;
            calmDown();
            overlay.classList.remove('game-over');
            overlay.classList.toggle('game-apart', Boolean(options.ownDragon));
            hang(board);
            company.come();
            $('.game-close').hidden = false;
            $('.game-stage').replaceChildren();
            count();
            say('');
            inScene = null;
            $('.game-stage').inert = false;
            const started = screen.start($('.game-stage'), { ...world, friend, grade, leg, random: Math.random, fresh, say, glad, nod, watch, finish, memory, teach, time, hour: hourOf({ ...game, white }, time), onDragon, around, speaker: (live) => { inScene = live; }, count });
            Promise.resolve(started).then(() => comeDown(true)); // the round lies there now; a dragon of company.js comes a moment later and says so
            return started;
        }

        // Asking hides the game, so nothing is played meanwhile; "Weiterspielen" shows it again as it was.
        // The dragon asks as it stands at the end of a round: large, on the ground of the painting, its words over it and the child's answers under it (shell.css).
        function ask(now) {
            if (now === asking) return;
            if (now) hush();
            asking = now;
            help.hidden = asking || !explain;
            overlay.classList.toggle('game-asked', asking);
            $('.game-leave').hidden = !asking;
            $('.game-stage').hidden = asking;
            $('.game-close').hidden = asking;
            $('.game-cheer').hidden = !asking;
            calmDown();
            if (asking) company.go(); else { hang(board); company.come(); }
            if (asking) { cheer(false, true); arrive([...$('.game-leave').children], 1); }
            show(asking ? 'Willst du aufhören? Dann fängt das Spiel beim nächsten Mal von vorn an.' : said);
            if (asking) $('.game-stay').focus();
        }

        $('.game-close').addEventListener('click', () => (options.confirmLeave && !leg ? ask(true) : close(false))); // a leg is short: nothing is lost by leaving it
        // who plays by keys goes on where they were: the game's part that had the focus gets it back
        let held = null;
        $('.game-stage').addEventListener('focusin', (event) => { held = event.target; });
        $('.game-stay').addEventListener('click', () => { ask(false); if (held?.isConnected) held.focus({ preventScroll: true }); });
        $('.game-go').addEventListener('click', () => close(false));
        $('.game-again').addEventListener('click', round);
        document.body.append(frame);
        appear(frame, Promise.all([painting.ready, round()]).then(drawn)).then(() => {
            pictures(ANSWERED);
            if (stands !== board) for (const name of layersOf(stands)) Object.assign(new Image(), { src: artPath(name) }); // only fetched: unpacked, two paintings of one game take too much room on a small phone
        });

        function layersOf({ art }) { const { art: far, near } = paintingFor(art, window.innerWidth, window.innerHeight); return [far, near].filter(Boolean); }
        /** What a painting does with the game before it. -> { art, white: snow lies on it, around: the colours it throws back on the dragons, onDragon: the light of the hour on them } */
        function seenIn(art) {
            const white = snowLies({ ...game, art });
            return { art, white, around: placeOfGame({ ...game, art }, time), onDragon: hourOnDragon({ ...game, art, white }, time) };
        }
        /** Hangs one of the two behind the game, in the light of the hour. Until it can be seen, the other one stays. */
        async function hang(next) {
            wanted = next;
            if (next === before) return;
            if (before) await pictures(layersOf(next));
            if (next !== wanted || next === before || gone) return;
            painting?.stop();
            before = next;
            painting = hangPainting(overlay, next.art, options.quiet, magicAt(time));
            lightGame(overlay, { ...game, ...next }, time);
            if (next.onDragon) hangLights(overlay, { dragon: next.onDragon });
        }
    });
}
