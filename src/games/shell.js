// The frame around every mini-game: the dragon, what it says, the way out and the end of a round.
// A game screen exports start(stage, { friend, grade, random, say, glad, finish, memory }):
//   it draws itself into `stage`, tells the child things with say(text) and ends the round with
//   finish(won, text?). It keeps nothing outside `stage`; the shell empties it. What must survive "Nochmal"
//   (a choice the child made) goes into `memory`, an object that lives as long as the game stays open.
// The first time a child plays a game it gets `teach` that works: teach.point(element, line) puts a pulsing
//   ring on the thing to tap or drag (null takes it away) and shows one line; teach.done() at the first right
//   action ends it for good. Later teach.active is false and both do nothing, so a screen calls them freely.
// A screen may export `options`: ownDragon – the dragon stands in the scene of the game, so the bubble in the head points down to it;
//     in every other game the dragon stands in the head beside its bubble, and glad() makes it hop;
//   confirmLeave – a long game: "Zurück" asks once before the run is given up;
//   grows – on a wide and high window (tablet, desktop) the whole game is shown larger (zoom.js).
import { setArt } from '../art.js';
import { asSignpost } from '../signpost.js';
import './shell.css';
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { fidelity } from '../fidelity.js';
import { growWithWindow } from './zoom.js';

const END_WAIT_MS = 900; // the buttons at the end take no tap for so long
const GAP = { full: 50, light: 120 }; // ms between two pictures of the dragon in the head: it is small, and the game needs the device more
const FEW = 12; // letters: a word of praise as short as this is written large
const SMALLEST = 14, TIGHT = 12; // px of the writing in the bubble at least; TIGHT: where the phone's own writing is set large, a px is 1.3 times larger

export function openShell(game, screen, { friend, grade, seen = true, learned }) {
    return new Promise((done) => {
        const overlay = document.createElement('div');
        overlay.className = 'game';
        if (game.art) setArt(overlay, game.art);
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'game-title');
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
                <button type="button" class="game-done">Fertig</button>
            </div>`;
        const $ = (selector) => overlay.querySelector(selector);
        const memory = {};
        const options = screen.options ?? {};
        const stopGrowing = options.grows ? growWithWindow(overlay) : () => {};
        let asking = false, said = ''; // while the child is asked about leaving, what the game says waits in `said`
        const words = $('.game-say');
        overlay.classList.toggle('game-apart', Boolean(options.ownDragon));
        const show = (text) => {
            if (text && text !== words.textContent) speak(talker ?? cheering, text);
            words.textContent = text;
            words.toggleAttribute('data-few', text.length > 0 && text.length <= FEW);
            fitWords();
        };
        // The bubble has a fixed height (--head-high in shell.css), so nothing under it ever jumps: words that are too
        // high or too wide for it are written smaller. Measured is the writing itself against the room inside the bubble's edge.
        // A phone may show all writing larger than the page asks for (its setting for large writing): then the smallest
        // size is counted in what is seen, not in what the page asked for.
        let grown = 0;
        function writingGrows() {
            const probe = overlay.appendChild(document.createElement('span'));
            probe.textContent = 'x';
            probe.style.cssText = 'position:absolute;visibility:hidden;display:inline-block;font-size:100px;line-height:1';
            const share = probe.offsetHeight / 100;
            probe.remove();
            return share >= 1 ? share : 1;
        }
        function fitWords() {
            words.style.fontSize = '';
            if (!words.textContent || !words.offsetHeight) return;
            grown ||= writingGrows();
            const ink = document.createRange();
            ink.selectNodeContents(words);
            const style = getComputedStyle(words), least = (window.innerWidth > 300 ? SMALLEST : TIGHT) / grown;
            const high = () => (words.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / words.offsetHeight;
            const wide = () => (words.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) / words.offsetWidth;
            const fits = () => {
                const written = ink.getBoundingClientRect(), bubble = words.getBoundingClientRect();
                return written.height <= bubble.height * high() + 0.5 && written.width <= bubble.width * wide() + 0.5;
            };
            for (let size = parseFloat(style.fontSize); !fits() && size > least;) {
                size = Math.max(least, size - 0.5);
                words.style.fontSize = `${size}px`;
            }
        }
        // its width changes with the window, with the game that moves in, and at the end of a round
        const refit = new ResizeObserver(fitWords);
        refit.observe(words);
        const say = (text) => { said = text; words.classList.remove('game-tip'); if (!asking) show(text); };
        let taught = seen, pointed = null;
        const teach = {
            get active() { return !taught; },
            point(element, line) {
                if (taught) return;
                pointed?.classList.remove('game-point');
                pointed = element ?? null;
                pointed?.classList.add('game-point');
                if (line) { say(line); words.classList.add('game-tip'); }
            },
            done() {
                if (taught) return;
                teach.point(null);
                words.classList.remove('game-tip');
                taught = true;
                learned?.();
            },
        };
        $('#game-title').textContent = (game.parts ?? game.name).replaceAll('|', '\u00ad'); // may break at the joints of the word
        asSignpost($('.game-close'));

        // The dragon in the head.
        let talker = null;
        function company(here) {
            talker?.destroy();
            talker = null;
            $('.game-dragon').hidden = !here;
            if (!here) return;
            talker = mountDragon($('.game-dragon'), friend, { mood: 'happy', growth: friend.growth, gap: GAP[fidelity()] });
        }
        const glad = () => talker?.action('happy');


        // At the end of a round the dragon stands there large: glad, or curious about another try.
        let cheering = null;
        function cheer(won) {
            cheering = mountDragon($('.game-cheer'), friend, { mood: won ? 'happy' : 'curious', growth: friend.growth });
            cheering.action(won ? 'happy' : 'wave');
        }
        function calmDown() {
            cheering?.destroy();
            cheering = null;
            $('.game-cheer').replaceChildren();
        }

        function close(won) {
            stopGrowing();
            refit.disconnect();
            company(false);
            calmDown();
            overlay.remove();
            done({ won });
        }

        function finish(won, text) {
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
            $('.game-close').hidden = true;
            $('.game-done').onclick = () => close(won);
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
            screen.start($('.game-stage'), { friend, grade, random: Math.random, say, glad, finish, memory, teach });
        }

        // Asking hides the game, so nothing is played meanwhile; "Weiterspielen" shows it again as it was.
        function ask(now) {
            asking = now;
            $('.game-leave').hidden = !asking;
            $('.game-stage').hidden = asking;
            $('.game-close').hidden = asking;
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
        document.body.append(overlay);
        round();
    });
}
