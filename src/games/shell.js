// The frame around every mini-game: the dragon, what it says, the way out and the end of a round.
// A game screen exports start(stage, { friend, grade, random, fresh, say, glad, finish, memory, time, hour }):
//   time: 'day', 'dusk' or 'night'; hour: the light of that time for a game that paints its own scenery (hour.js), null by day.
//   it draws itself into `stage`, tells the child things with say(text) and ends the round with
//   finish(won, text?). A game whose place takes a moment to be painted returns a promise that is through with its first real
//   picture: until then, and until the painting behind the game is there, the screen before stays to be seen (kit/appear.js). It keeps nothing outside `stage`; the shell empties it. What must survive "Nochmal"
//   (a choice the child made) goes into `memory`, an object that lives as long as the game stays open.
// The first time a child plays a game it gets `teach` that works: teach.point(element, line, way) puts a pulsing
//   ring on the thing to tap or drag (null takes it away), and a hand shows on it what to do (hand.js: tapOn, dragOver, goOver; without `way` it
//   taps the thing). Words only where a picture cannot say it: one short line. teach.done() at the first right
//   action ends it for good. Later teach.active is false and both do nothing, so a screen calls them freely.
// A game that shows a live dragon of its own (mountDragon) names it with speaker(live): its mouth moves with the bubble.
// watch(thing) lets the dragon in the head look at a thing the child touches; glad() makes it happy (call it before say()),
// nod() is its small yes for a right step.
// A screen may export `options`: ownDragon – the dragon stands in the scene of the game, so the bubble in the head points down to it;
//     in every other game the dragon stands in the head beside its bubble, and glad() makes it hop;
//   quiet – nothing moves in the painting behind it (data/ambient.js): it paints its own place, or needs quick eyes;
//   place – it paints its own place over the whole window: this painting of it (public/art/<name>.webp) hangs behind the end of the round, instead of the game's own;
//   homeLand – it plays in the home of the dragon's kind: the painting of that land (data/scenes.js) hangs behind it and behind the end of the round, instead of the game's own;
//   confirmLeave – a long game: "Zurück" asks once before the run is given up;
// Every game is shown larger as a whole on a larger window (zoom.js): it asks for sizes with `@container game (…)`, --vw and --vh (shell.css).
import { hangAmbient } from '../ambient/hang.js';
import { setArt } from '../art.js';
import { SCENES } from '../data/scenes.js';
import { daytime } from '../map/life.js';
import { hourOf, lightGame } from './hour.js';
import { appear, drawn, pictures } from '../kit/appear.js';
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
const LOOK_REACH = 220, LOOK_MS = 1100; // px at which the dragon looks fully at a thing, ms until it looks at the child again
const LOOK_SIDE = 0.7; // further to its back it would turn round on the spot

export function openShell(game, screen, { friend, grade, seen = true, learned, fresh = createFresh(), keepShown = () => {} }) {
    return new Promise((done) => {
        const options = screen.options ?? {};
        const frame = document.createElement('div'), overlay = frame.appendChild(document.createElement('div'));
        frame.className = 'game-window';
        overlay.className = 'game moves'; // moves: buttons give under the finger (motion.css)
        const art = options.place || (options.homeLand && SCENES[friend.category]?.art) || game.art;
        if (art) setArt(overlay, art);
        const time = daytime(new Date().getHours());
        lightGame(overlay, game, time);
        frame.setAttribute('role', 'dialog');
        frame.setAttribute('aria-modal', 'true');
        frame.setAttribute('aria-labelledby', 'game-title');
        overlay.innerHTML = `
            <header class="game-head">
                <div class="game-dragon" aria-hidden="true"></div>
                <h2 id="game-title"></h2>
                <p class="game-say" role="status"></p>
                <button type="button" class="game-close secondary">Zurück</button>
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
        const stopAmbient = options.quiet ? () => {} : hangAmbient(overlay, art);
        const memory = {};
        const stopGrowing = growWithWindow(frame);
        let asking = false, said = ''; // while the child is asked about leaving, what the game says waits in `said`
        const words = $('.game-say');
        overlay.classList.toggle('game-apart', Boolean(options.ownDragon));
        overlay.classList.toggle('game-calm', Boolean(game.calm)); // a picture that is brighter than the others (shell.css)
        overlay.classList.toggle('game-sky', Boolean(game.sky)); // a wide window shows the picture's lower band (shell.css)
        overlay.classList.toggle('game-strips', Boolean(options.strips)); // held sideways: strips at top and bottom, no column (shell.css)
        const show = (text) => {
            if (text && text !== words.textContent) speak(asking ? cheering : talker ?? inScene ?? cheering, text);
            words.textContent = text;
            words.toggleAttribute('data-few', text.length <= FEW && text.endsWith('!'));
            fitWords(words);
        };
        // The bubble has a fixed height (--head-high in shell.css), so nothing under it ever jumps.
        // its width changes with the window, with the game that moves in, and at the end of a round
        const refit = new ResizeObserver(() => fitWords(words));
        refit.observe(words);
        const say = (text) => { said = text; if (!asking) show(text); };
        const hand = createHand(frame);
        let taught = seen, pointed = null;
        const teach = {
            get active() { return !taught; },
            point(element, line, way = element ? tapOn(element) : null) {
                if (taught) return;
                if (pointed) unring(pointed);
                pointed = element ?? null;
                if (pointed) ring(pointed, 'game-point'); // once it has come in: motion.js says why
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
            talker = mountDragon($('.game-dragon'), friend, { mood: 'happy', growth: friend.growth, gap: GAP[fidelity()] });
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
        function cheer(won, asks = false) {
            cheering = mountDragon($('.game-cheer'), friend, { mood: won ? 'happy' : 'curious', growth: friend.growth });
            if (!asks) cheering.action(won ? 'happy' : 'wave');
        }
        function calmDown() {
            cheering?.destroy();
            cheering = null;
            $('.game-cheer').replaceChildren();
        }

        function close(won, ended = false) { // ended: the round was played to its end
            keepShown();
            hand.stop();
            stopGrowing();
            stopAmbient();
            refit.disconnect();
            clearTimeout(looking);
            company(false);
            calmDown();
            frame.remove();
            done({ won, ended });
        }

        /** more: { label, run() } – one thing the end of this round leads on to, a button of its own */
        function finish(won, text, more = null) {
            keepShown();
            inScene = null; // it leaves with the stage
            hand.hide();
            ask(false); // a round that ends by itself answers the question
            calmDown();
            company(false);
            overlay.classList.add('game-over');
            $('.game-stage').replaceChildren();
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
            say('');
            inScene = null;
            return screen.start($('.game-stage'), { friend, grade, random: Math.random, fresh, say, glad, nod, watch, finish, memory, teach, time, hour: hourOf(game, time), speaker: (live) => { inScene = live; } });
        }

        // Asking hides the game, so nothing is played meanwhile; "Weiterspielen" shows it again as it was.
        // The dragon asks as it stands at the end of a round: large, on the upper button, its words over it (shell.css).
        function ask(now) {
            if (now === asking) return;
            asking = now;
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

        $('.game-close').addEventListener('click', () => (options.confirmLeave ? ask(true) : close(false)));
        // who plays by keys goes on where they were: the game's part that had the focus gets it back
        let held = null;
        $('.game-stage').addEventListener('focusin', (event) => { held = event.target; });
        $('.game-stay').addEventListener('click', () => { ask(false); if (held?.isConnected) held.focus({ preventScroll: true }); });
        $('.game-go').addEventListener('click', () => close(false));
        $('.game-again').addEventListener('click', round);
        document.body.append(frame);
        appear(frame, Promise.all([pictures(art ? [art] : []), round()]).then(drawn));
    });
}
