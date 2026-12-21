// "Wer spielt?": the players on this device. Tap a player to play with their dragons; a new player picks a
// name from a few proposals. Nothing is typed and nothing leaves the phone.
import './grade.css';
import './players.css';
import { canAdd, canRemove, proposeNames } from './players-value.js';
import { getPlayers, removeOther, startNewPlayer, switchTo } from './players.js';

const PROPOSALS = 5; // with the two buttons below they fit a 640 px high phone without scrolling

/** Opens the panel; resolves when it is closed without a change (a change reloads the game). */
export function askPlayer() {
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
            if (canAdd(players)) panel.append(button('players-new secondary', 'Neuer Spieler'));
            if (players.list.length > 1) panel.append(button('players-remove secondary', 'Spieler entfernen'));
            panel.append(button('players-back secondary', 'Zurück'));
        }

        function showNames() {
            panel.innerHTML = '<h2 id="players-title">Such dir einen Namen aus</h2><p>So heißt du im Spiel.</p><div class="players-list"></div>';
            const list = panel.querySelector('.players-list');
            const taken = players.list.map((player) => player.name);
            for (const name of proposeNames(Math.random, PROPOSALS, taken)) list.append(button('players-entry', name, { name }));
            panel.append(button('players-more secondary', 'Andere Namen'), button('players-list-back secondary', 'Zurück'));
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

        panel.addEventListener('click', (event) => {
            const target = event.target.closest('button');
            if (!target) return;
            if (target.dataset.player) {
                // the one already playing: nothing to change
                if (target.dataset.player === players.current) { panel.remove(); resolve(); } else switchTo(target.dataset.player);
            } else if (target.dataset.name) startNewPlayer(target.dataset.name);
            else if (target.dataset.remove) askRemove(target.dataset.remove);
            else if (target.dataset.gone) {
                target.disabled = true;
                removeOther(target.dataset.gone).then(() => {
                    players = getPlayers();
                    showList();
                });
            } else if (target.matches('.players-remove')) showRemovable();
            else if (target.matches('.players-keep')) showList();
            else if (target.matches('.players-new, .players-more')) showNames();
            else if (target.matches('.players-list-back')) showList();
            else if (target.matches('.players-back')) { panel.remove(); resolve(); }
        });

        showList();
        document.body.append(panel);
    });
}
