// "Wer spielt?": the players on this device, each with a shelf on a wall where their dragons stand, over a wooden sign with the name. Tap one to play with those dragons; a new player types a name or
// picks one of a few proposals, and the one who is playing can take another name. Nothing leaves the phone.
import './players.css';
import { NAME_LETTERS } from '../data/players.js';
import { canAdd, canRemove, currentName, isTaken, proposeNames, tidyName } from './players-value.js';
import { getPlayers, removeOther, renameMe, startNewPlayer, switchTo } from './players.js';
import { openAsking, wall } from './asking.js';
import { playerShelf } from './shelf.js';
import { woodenSign } from './sign.js';

const PROPOSALS = 5; // with the sign for other names they fill three rows
const FOOT = (...buttons) => `<div class="asking-foot">${buttons.map(([name, text]) => `<button type="button" class="secondary" data-go="${name}">${text}</button>`).join('')}</div>`;
const WALL = wall('<div class="name-wall"><div class="name-signs"></div></div>');

/**
 * Resolves when the player is settled (another player reloads the game).
 * onlyName: the very first start, only how the child wants to be called; scene: where it is asked (asking.js), else one of its own.
 */
export function askPlayer({ onlyName = false, scene = openAsking() } = {}) {
    return new Promise((resolve) => {
        let players = getPlayers();
        let forNew = false; // whose name is asked for: a new player's, or that of the one who is playing
        const done = () => { if (!onlyName) scene.close(); resolve(); };
        const show = (question) => {
            const world = scene.ask(question);
            world.addEventListener('click', tap);
            return { world, signs: world.querySelector('.name-signs') };
        };

        function showList() {
            const { signs } = show({
                title: 'Wer spielt?',
                hint: 'Jeder hat seine eigenen Drachen.',
                back: done,
                world: WALL + FOOT(['rename', 'Name ändern'], ...(players.list.length > 1 ? [['remove', 'Entfernen']] : [])),
            });
            for (const player of players.list) {
                const shelf = playerShelf(player.name, { player: player.id }, player.id);
                shelf.setAttribute('aria-pressed', String(player.id === players.current));
                signs.append(shelf);
            }
            if (canAdd(players)) signs.append(playerShelf('Neuer Spieler', { go: 'new' }));
            signs.classList.add('name-shelves');
            signs.style.setProperty('--rows', Math.max(2, Math.ceil(signs.children.length / 2)));
        }

        const take = (name) => {
            if (forNew) return startNewPlayer(name);
            renameMe(name);
            if (onlyName) return done();
            players = getPlayers();
            showList();
        };

        function showNames(typed = forNew ? '' : currentName(players)) {
            const { world, signs } = show({
                title: 'Wie willst du heißen?',
                hint: 'Schreib einen Namen oder nimm dir ein Schild. Er bleibt auf diesem Gerät.',
                back: onlyName ? null : showList,
                world: WALL,
            });
            const form = document.createElement('form');
            form.className = 'players-own';
            form.innerHTML = `<input type="text" aria-label="Dein Name" placeholder="Dein Name" maxlength="${NAME_LETTERS}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button type="submit">Fertig</button>`;
            signs.before(form);
            const field = form.querySelector('input'), taken = players.list.map((player) => player.name);
            field.value = typed;
            for (const name of proposeNames(Math.random, PROPOSALS, taken)) signs.append(woodenSign(name, { name }, { className: 'players-entry' }));
            signs.append(woodenSign('Andere Namen', { go: 'more' }, { quiet: true }));
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                const name = tidyName(field.value), mine = forNew ? null : players.current;
                if (name && !isTaken(players, name, mine)) return take(name);
                scene.say(name ? 'So heißt hier schon jemand. Schreib einen anderen Namen.' : 'Schreib deinen Namen in das Feld.');
                field.focus();
            });
            if (onlyName) world.querySelector('[type="submit"]').focus({ preventScroll: true });
        }

        // Taking a player off the device: pick who, then say yes once more. The one who is playing cannot go.
        function showRemovable() {
            const { signs } = show({ title: 'Wer spielt nicht mehr mit?', hint: 'Du selbst bleibst hier.', back: showList, world: WALL });
            for (const player of players.list) if (canRemove(players, player.id)) signs.append(playerShelf(player.name, { remove: player.id }, player.id));
            signs.classList.add('name-shelves');
            signs.style.setProperty('--rows', Math.max(2, Math.ceil(signs.children.length / 2)));
        }

        function askRemove(id) {
            const { signs } = show({
                title: `${players.list.find((player) => player.id === id)?.name ?? ''} entfernen?`,
                hint: 'Alle Drachen und Sterne von diesem Spieler gehen dann weg. Das kann man nicht zurückholen.',
                world: WALL,
            });
            signs.append(woodenSign('Nein, behalten', { go: 'list' }), woodenSign('Ja, entfernen', { gone: id }, { quiet: true }));
        }

        const GO = {
            list: showList,
            new: () => { forNew = true; showNames(); },
            rename: () => { forNew = false; showNames(); },
            remove: showRemovable,
            more: (world) => showNames(world.querySelector('input').value),
        };
        async function tap(event) {
            const target = event.target.closest('button'), world = event.currentTarget;
            if (!target) return;
            const { player, name, remove, gone, go } = target.dataset;
            if (go) GO[go](world);
            // the one already playing: nothing to change
            else if (player) { if (player === players.current) done(); else switchTo(player); }
            else if (name) take(name);
            else if (remove) askRemove(remove);
            else if (gone) {
                target.disabled = true;
                await removeOther(gone);
                players = getPlayers();
                showList();
            }
        }

        if (onlyName) showNames(); else showList();
    });
}
