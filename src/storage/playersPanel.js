// "Wer spielt?": the players on this device, each with a shelf on a wall where their dragons stand, over a wooden sign with the name. Tap one to play with those dragons; a new player types a name or
// goes on without one, and the one who is playing can take another name. Nothing leaves the phone.
import './players.css';
import { NAME_LETTERS } from '../data/players.js';
import { enliven } from '../dragons/enliven.js';
import { detail, PLAIN_FROM } from '../fidelity.js';
import { canAdd, canRemove, currentName, isTaken, tidyName } from './players-value.js';
import { getPlayers, removeOther, renameMe, startNewPlayer, switchTo } from './players.js';
import { openAsking, wall } from './asking.js';
import { pageOn } from './page.js';
import { playerShelf } from './shelf.js';
import { woodenSign } from './sign.js';

const FOOT = (...buttons) => `<div class="asking-foot">${buttons.map(([name, text]) => `<button type="button" class="secondary" data-go="${name}">${text}</button>`).join('')}</div>`;
const wakened = () => enliven([], { drawn: detail('scene') < PLAIN_FROM }); // six players have up to eighteen dragons here
const WALL = wall('<div class="name-wall"><div class="name-signs"></div></div>');

/**
 * Resolves when the player is settled (another player reloads the game).
 * onlyName: only how the child wants to be called, as at the very first start; back: whether there is a way out without an answer to that; given: where it is asked (asking.js), else a scene of its own.
 */
export function askPlayer({ onlyName = false, back = false, scene: given = null } = {}) {
    const scene = given ?? openAsking();
    return new Promise((resolve) => {
        let players = getPlayers();
        let forNew = false; // whose name is asked for: a new player's, or that of the one who is playing
        const done = () => { if (!given) scene.close(); resolve(); };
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
            const alive = wakened();
            for (const player of players.list) {
                const shelf = playerShelf(player.name, { player: player.id }, player.id, alive);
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

        function showName() {
            const { world } = show({
                title: 'Wie willst du heißen?',
                hint: 'Schreib deinen Namen oder geh ohne weiter. Er bleibt auf diesem Gerät.',
                back: !onlyName ? showList : back ? done : null,
                world: pageOn('Mein Name'),
            });
            const lines = world.querySelector('.page-lines'), next = world.querySelector('.subjects-done');
            lines.classList.add('name-line');
            lines.innerHTML = `<form><input type="text" aria-label="Dein Name" placeholder="Dein Name" maxlength="${NAME_LETTERS}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></form>`;
            const form = lines.querySelector('form'), field = form.querySelector('input');
            field.value = forNew ? '' : currentName(players);
            field.addEventListener('focus', () => field.select()); // what is written next takes its place
            next.addEventListener('click', () => form.requestSubmit());
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                const name = tidyName(field.value), mine = forNew ? null : players.current;
                if (!isTaken(players, name, mine)) return take(name);
                scene.say('So heißt hier schon jemand. Schreib einen anderen Namen.');
                field.focus();
            });
            if (onlyName) next.focus({ preventScroll: true });
        }

        // Taking a player off the device: pick who, then say yes once more. The one who is playing cannot go.
        function showRemovable() {
            const { signs } = show({ title: 'Wer spielt nicht mehr mit?', hint: 'Du selbst bleibst hier.', back: showList, world: WALL });
            const alive = wakened();
            for (const player of players.list) if (canRemove(players, player.id)) signs.append(playerShelf(player.name, { remove: player.id }, player.id, alive));
            signs.classList.add('name-shelves');
            signs.style.setProperty('--rows', Math.max(2, Math.ceil(signs.children.length / 2)));
        }

        function askRemove(id) {
            const { signs } = show({
                title: `${players.list.find((player) => player.id === id)?.name || 'Spieler ohne Namen'} entfernen?`,
                hint: 'Alle Drachen und Sterne von diesem Spieler gehen dann weg. Das kann man nicht zurückholen.',
                world: WALL,
            });
            signs.append(woodenSign('Nein, behalten', { go: 'list' }), woodenSign('Ja, entfernen', { gone: id }, { quiet: true }));
        }

        const GO = {
            list: showList,
            new: () => { forNew = true; showName(); },
            rename: () => { forNew = false; showName(); },
            remove: showRemovable,
        };
        async function tap(event) {
            const target = event.target.closest('button');
            if (!target) return;
            const { player, remove, gone, go } = target.dataset;
            if (go) GO[go]();
            // the one already playing: nothing to change
            else if (player) { if (player === players.current) done(); else switchTo(player); }
            else if (remove) askRemove(remove);
            else if (gone) {
                target.disabled = true;
                await removeOther(gone);
                players = getPlayers();
                showList();
            }
        }

        if (onlyName) showName(); else showList();
    });
}
