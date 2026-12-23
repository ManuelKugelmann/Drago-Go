// "Wer spielt?": the players on this device. Tap a player to play with their dragons; a new player types a name or
// picks one of a few proposals, and the one who is playing can take another name. Nothing leaves the phone.
import './grade.css';
import './players.css';
import { NAME_LETTERS } from '../data/players.js';
import { canAdd, canRemove, currentName, isTaken, proposeNames, tidyName } from './players-value.js';
import { getPlayers, removeOther, renameMe, startNewPlayer, switchTo } from './players.js';

const PROPOSALS = 3; // with the field above and the two buttons below they fit a 640 px high phone without scrolling

/** The very first start: how the child wants to be called. Resolves when it has a name. */
export const askName = () => askPlayer({ onlyName: true });

/** Opens the panel; resolves when it is closed (another player reloads the game). */
export function askPlayer({ onlyName = false } = {}) {
    return new Promise((resolve) => {
        let players = getPlayers();
        const panel = document.createElement('div');
        panel.className = 'grade-panel players-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-labelledby', 'players-title');

        const button = (className, text, data = {}) => {
            const element = document.createElement('button');
            element.type = 'button';
            element.className = className;
            element.textContent = text;
            Object.assign(element.dataset, data);
            return element;
        };

        function showList() {
            panel.innerHTML = '<h2 id="players-title">Wer spielt?</h2><p>Jeder hat seine eigenen Drachen.</p><div class="players-list"></div>';
            const list = panel.querySelector('.players-list');
            for (const player of players.list) {
                const entry = button('players-entry', player.name, { player: player.id });
                entry.setAttribute('aria-pressed', String(player.id === players.current));
                list.append(entry);
            }
            panel.append(button('players-rename secondary', 'Meinen Namen ändern'));
            if (canAdd(players)) panel.append(button('players-new secondary', 'Neuer Spieler'));
            if (players.list.length > 1) panel.append(button('players-remove secondary', 'Spieler entfernen'));
            panel.append(button('players-back secondary', 'Zurück'));
        }

        let forNew = false; // whose name is asked for: a new player's, or that of the one who is playing
        const take = (name) => {
            if (forNew) return startNewPlayer(name);
            renameMe(name);
            if (onlyName) { panel.remove(); return resolve(); }
            players = getPlayers();
            showList();
        };

        function showNames(typed = forNew ? '' : currentName(players)) {
            panel.innerHTML = `<h2 id="players-title">Wie willst du heißen?</h2><p role="status">Schreib einen Namen oder such dir einen aus. Er bleibt auf diesem Gerät.</p>
                <form class="players-own"><input type="text" aria-label="Dein Name" placeholder="Dein Name" maxlength="${NAME_LETTERS}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button type="submit">Fertig</button></form>
                <div class="players-list"></div>`;
            const list = panel.querySelector('.players-list');
            const taken = players.list.map((player) => player.name);
            panel.querySelector('input').value = typed;
            for (const name of proposeNames(Math.random, PROPOSALS, taken)) list.append(button('players-entry', name, { name }));
            panel.append(button('players-more secondary', 'Andere Namen'));
            if (!onlyName) panel.append(button('players-list-back secondary', 'Zurück'));
        }

        // Taking a player off the device: pick who, then say yes once more. The one who is playing cannot go.
        function showRemovable() {
            panel.innerHTML = '<h2 id="players-title">Wer spielt nicht mehr mit?</h2><p>Du selbst bleibst hier.</p><div class="players-list"></div>';
            const list = panel.querySelector('.players-list');
            for (const player of players.list) if (canRemove(players, player.id)) list.append(button('players-entry', player.name, { remove: player.id }));
            panel.append(button('players-list-back secondary', 'Zurück'));
        }

        function askRemove(id) {
            const name = players.list.find((player) => player.id === id)?.name ?? '';
            panel.innerHTML = '<h2 id="players-title"></h2><p>Alle Drachen und Sterne von diesem Spieler gehen dann weg. Das kann man nicht zurückholen.</p>';
            panel.querySelector('h2').textContent = `${name} entfernen?`;
            panel.append(button('players-keep', 'Nein, behalten'), button('players-gone secondary', 'Ja, entfernen', { gone: id }));
        }

        panel.addEventListener('submit', (event) => {
            event.preventDefault();
            const field = panel.querySelector('input'), name = tidyName(field.value), mine = forNew ? null : players.current;
            if (name && !isTaken(players, name, mine)) return take(name);
            panel.querySelector('[role="status"]').textContent = name ? 'So heißt hier schon jemand. Schreib einen anderen Namen.' : 'Schreib deinen Namen in das Feld.';
            field.focus();
        });

        panel.addEventListener('click', (event) => {
            const target = event.target.closest('button');
            if (!target) return;
            if (target.dataset.player) {
                // the one already playing: nothing to change
                if (target.dataset.player === players.current) { panel.remove(); resolve(); } else switchTo(target.dataset.player);
            } else if (target.dataset.name) take(target.dataset.name);
            else if (target.dataset.remove) askRemove(target.dataset.remove);
            else if (target.dataset.gone) {
                target.disabled = true;
                removeOther(target.dataset.gone).then(() => {
                    players = getPlayers();
                    showList();
                });
            } else if (target.matches('.players-remove')) showRemovable();
            else if (target.matches('.players-keep')) showList();
            else if (target.matches('.players-new, .players-rename')) { forNew = target.matches('.players-new'); showNames(); }
            else if (target.matches('.players-more')) showNames(panel.querySelector('input').value);
            else if (target.matches('.players-list-back')) showList();
            else if (target.matches('.players-back')) { panel.remove(); resolve(); }
        });

        if (onlyName) showNames(); else showList();
        document.body.append(panel);
        if (onlyName) panel.querySelector('[type="submit"]').focus();
    });
}
