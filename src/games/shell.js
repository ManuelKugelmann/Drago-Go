// The frame around every mini-game: the dragon, what it says, the way out and the end of a round.
// A game screen exports start(stage, { friend, grade, random, fresh, say, glad, finish, memory, time, hour }):
//   time: 'day', 'dusk' or 'night'; hour: the light of that time for a game that paints its own scenery (hour.js), null by day;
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
// watch(thing) lets the dragon in the head look at a thing the child touches; glad() makes it happy (call it before say()),
// nod() is its small yes for a right step.
// A screen may export `options`: ownDragon – the dragon stands in the scene of the game, so the bubble in the head points down to it;
//     in every other game the dragon stands in the head beside its bubble, and glad() makes it hop;
//   quiet – nothing moves in the painting behind it (data/ambient.js): it paints its own place, or needs quick eyes;
//   homeLand – it plays in the home of the dragon's kind: the painting of that land (data/scenes.js) hangs behind it and behind the end of the round, instead of the game's own;
//   confirmLeave – a long game: "Zurück" asks once before the run is given up;
// As a leg of a way (data/legs.js) a game gets `leg: true` and plays one short piece. finish(true) then shows no end page: the dragon says where the way goes on, and the
//   shell closes by itself with { there: true }; finish(false) starts the piece again, as often as the child likes; the way out closes with { there: false }.
//   `world` goes to the game as it was given: what the world lays into it (games.js: crossing, cargo). finish(won, text, more, made): `made` is what the round has made;
//   the shell answers with the one of the last round that was played to its end.
// Every game is shown larger as a whole on a larger window (zoom.js): it asks for sizes with `@container game (…)`, --vw and --vh (shell.css).
import { LEG } from '../data/legs.js';
import { SCENES } from '../data/scenes.js';
import { daytime } from '../map/life.js';
import { hourOf, hourOnDragon, lightGame, placeOfGame } from './hour.js';
import { snowLies } from './in-snow.js';
import { hangPainting } from './place.js';
import { appear, drawn } from '../kit/appear.js';
import { asSignpost } from '../signpost.js';
import './shell.css';
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { fidelity } from '../fidelity.js';
import { fitWords } from '../fit-words.js';
import { arrive, gather, ring, unring } from '../motion.js';
import { lookAt } from '../motion-steps.js';
import { createFresh } from './fresh.js';
import { createHand, tapOn } from './hand.js';
import { growWithWindow } from './zoom.js';

const END_WAIT_MS = 900; // the buttons at the end take no tap for so long
const GAP = { full: 50, light: 120 }; // ms between two pictures of the dragon in the head: it is small, and the game needs the device more
const FEW = 12; // letters: a call as short as this ("Super!") is written large
const READABLE = 14; // px: where a game gives shorter wordings, one of them is taken before the writing gets smaller than this
const LOOK_REACH = 220, LOOK_MS = 1100; // px at which the dragon looks fully at a thing, ms until it looks at the child again
const STEP_MS = 3800, STEP_HAND_MS = 400; // a step of the game's explanation: its line can be read and the hand shows its way once; the hand comes a moment after the ring
const IDLE_MS = 6000; // a first game is explained again when nothing has happened for so long
const LOOK_SIDE = 0.7; // further to its back it would turn round on the spot

export function openShell(game, screen, { friend, grade, seen = true, learned, fresh = createFresh(), keepShown = () => {}, leg = false, world = {} }) {
    return new Promise((done) => {
        const options = screen.options ?? {};
        const frame = document.createElement('div'), overlay = frame.appendChild(document.createElement('div'));
        frame.className = 'game-window';
        frame.dataset.game = game.id; // how much of it are tasks (src/between.js)
        overlay.className = 'game moves'; // moves: buttons give under the finger (motion.css)
        const art = (options.homeLand && SCENES[friend.category]?.art) || game.art;
        const time = daytime(new Date().getHours()), white = snowLies({ ...game, art });
        const around = placeOfGame({ ...game, art }, time); // the colours the picture throws back on the dragons before it
        lightGame(overlay, { ...game, art, white }, time);
        frame.setAttribute('role', 'dialog');
        frame.setAttribute('aria-modal', 'true');
        frame.setAttribute('aria-labelledby', 'game-title');
        overlay.innerHTML = `
            <header class="game-head">
                <div class="game-dragon" aria-hidden="true"></div>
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
                <button type="button" class="game-again secondary">Nochmal</button>
                <button type="button" class="game-more secondary" hidden></button>
                <button type="button" class="game-done">Fertig</button>
            </div>`;
        const $ = (selector) => overlay.querySelector(selector);
        const painting = hangPainting(overlay, art, options.quiet);
        const memory = {};
        const stopGrowing = growWithWindow(frame);
        let asking = false, explaining = false, said = ''; // while the child is asked about leaving, or the game explains itself, what the game says waits in `said`
        const words = $('.game-say');
        overlay.classList.toggle('game-apart', Boolean(options.ownDragon));
        overlay.classList.toggle('game-calm', Boolean(game.calm)); // a picture that is brighter than the others (shell.css)
        overlay.classList.toggle('game-sky', Boolean(game.sky)); // a wide window shows the picture's lower band (shell.css)
        overlay.classList.toggle('game-strips', Boolean(options.strips)); // held sideways: strips at top and bottom, no column (shell.css)
        const write = (text) => {
            words.textContent = text;
            words.toggleAttribute('data-few', text.length <= FEW && text.endsWith('!'));
            fitWords(words);
        };
        /** Whether what stands in the bubble lies within its edge in readable writing. Measured is the writing itself: the bubble's tip hangs out of it. */
        const reads = () => {
            const ink = document.createRange(), style = getComputedStyle(words), seen = words.getBoundingClientRect().height / (words.offsetHeight || 1);
            ink.selectNodeContents(words);
            const room = words.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
            return ink.getBoundingClientRect().height <= room * seen + 0.5 && parseFloat(style.fontSize) >= READABLE - 0.05;
        };
        const show = (wordings) => {
            const before = words.textContent, tries = [wordings].flat();
            const text = tries.find((each, at) => { write(each); return at === tries.length - 1 || reads(); });
            if (text && text !== before) speak(asking ? cheering : talker ?? inScene ?? cheering, text);
        };
        // The bubble has a fixed height (--head-high in shell.css), so nothing under it ever jumps.
        // its width changes with the window, with the game that moves in, and at the end of a round
        const refit = new ResizeObserver(() => fitWords(words));
        refit.observe(words);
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

        // The dragon in the head.
        let talker = null;
        let inScene = null; // the live dragon of a game that shows its own (speaker): its mouth moves with the bubble
        function company(here) {
            talker?.destroy();
            talker = null;
            $('.game-dragon').hidden = !here;
            if (!here) return;
            talker = mountDragon($('.game-dragon'), friend, { mood: 'happy', growth: friend.growth, gap: GAP[fidelity()], place: around });
        }
        const glad = () => (talker ?? inScene)?.action('happy'); // before say(): any other action shuts a talking mouth
        const nod = () => (talker ?? inScene)?.action('nod'); // a small yes; it runs beside talking and cheering
        // The dragon in the head looks at the thing the child touches, then at the child again.
        let looking = 0;
        function watch(thing) {
            const canvas = $('.game-dragon canvas')?.getBoundingClientRect(), to = thing?.getBoundingClientRect();
            if (!talker || !canvas?.width || !to) return;
            const head = talker.head?.() ?? { x: 0.5, y: 0.35 };
            clearTimeout(looking);
            const look = lookAt({ x: canvas.left + head.x * canvas.width, y: canvas.top + head.y * canvas.height }, { x: to.left + to.width / 2, y: to.top + to.height / 2 }, LOOK_REACH);
            talker.set({ look: { x: Math.max(-LOOK_SIDE, Math.min(LOOK_SIDE, look.x)), y: look.y } });
            looking = setTimeout(() => talker?.set({ look: 'child' }), LOOK_MS);
        }


        // At the end of a round the dragon stands there large: glad, or curious about another try. So it does when it asks about leaving.
        let cheering = null;
        let made = null; // what the last round that was played to its end has made (finish)
        function cheer(won, asks = false) {
            cheering = mountDragon($('.game-cheer'), friend, { mood: won ? 'happy' : 'curious', growth: friend.growth, place: around });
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
            keepShown();
            hush();
            hand.stop();
            stopGrowing();
            painting.stop();
            refit.disconnect();
            clearTimeout(looking);
            company(false);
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
            company(false);
            overlay.classList.add('game-over');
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
            company(!options.ownDragon);
            $('.game-close').hidden = false;
            $('.game-stage').replaceChildren();
            count();
            say('');
            inScene = null;
            $('.game-stage').inert = false;
            return screen.start($('.game-stage'), { ...world, friend, grade, leg, random: Math.random, fresh, say, glad, nod, watch, finish, memory, teach, time, hour: hourOf({ ...game, white }, time), onDragon: hourOnDragon({ ...game, white }, time), around, speaker: (live) => { inScene = live; }, count });
        }

        // Asking hides the game, so nothing is played meanwhile; "Weiterspielen" shows it again as it was.
        // The dragon asks as it stands at the end of a round: large, on the upper button, its words over it (shell.css).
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
            company(!asking && !options.ownDragon);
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
        appear(frame, Promise.all([painting.ready, round()]).then(drawn));
    });
}
