// The frame around every mini-game: title, the dragon, the way out and the end of a round.
// A game screen exports start(stage, { friend, grade, random, say, finish, memory }):
//   it draws itself into `stage`, tells the child things with say(text) and ends the round with
//   finish(won, text?). It keeps nothing outside `stage`; the shell empties it. What must survive "Nochmal"
//   (a choice the child made) goes into `memory`, an object that lives as long as the game stays open.
import './shell.css';
import { dragonImage } from '../dragons/canvas.js';

export function openShell(game, screen, { friend, grade }) {
    return new Promise((done) => {
        const overlay = document.createElement('div');
        overlay.className = 'game';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'game-title');
        overlay.innerHTML = `
            <header class="game-head">
                <div class="game-dragon"></div>
                <h2 id="game-title"></h2>
                <button type="button" class="game-close secondary">Zurück</button>
            </header>
            <p class="game-say" role="status"></p>
            <div class="game-stage"></div>
            <div class="game-end" hidden>
                <button type="button" class="game-again secondary">Nochmal</button>
                <button type="button" class="game-done">Fertig</button>
            </div>`;
        const $ = (selector) => overlay.querySelector(selector);
        const memory = {};
        const say = (text) => { $('.game-say').textContent = text; };
        $('#game-title').textContent = game.name;
        $('.game-dragon').append(dragonImage(friend, 56, { growth: friend.growth })); // same size as .game-dragon in shell.css

        function close(won) {
            overlay.remove();
            done({ won });
        }

        function finish(won, text) {
            $('.game-stage').replaceChildren();
            say(text ?? (won ? `Geschafft! ${friend.name} freut sich.` : 'Fast! Magst du es nochmal versuchen?'));
            $('.game-end').hidden = false;
            $('.game-again').hidden = won;
            $('.game-close').hidden = true;
            $('.game-done').onclick = () => close(won);
            $('.game-done').focus();
        }

        function round() {
            $('.game-end').hidden = true;
            $('.game-close').hidden = false;
            $('.game-stage').replaceChildren();
            say('');
            screen.start($('.game-stage'), { friend, grade, random: Math.random, say, finish, memory });
        }

        $('.game-close').addEventListener('click', () => close(false));
        $('.game-again').addEventListener('click', round);
        document.body.append(overlay);
        round();
    });
}
