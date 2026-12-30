// Who is playing on this device. The list lives in the browser's local storage (it must be known before the
// save is opened); each player's save is its own database. Changing the player reloads the page, so no part of
// the game keeps the other player's state in memory.
import { addPlayer, addressed, canRemove, choosePlayer, forgetCurrent, playersFrom, removePlayer, renameCurrent, saveSuffix } from './players-value.js';

const KEY = `drago-go:${import.meta.env.BASE_URL}:players`;

function read() {
    let stored = null;
    try {
        stored = JSON.parse(localStorage.getItem(KEY));
    } catch {
        // no local storage (private mode) or a broken entry: one player for this visit
    }
    const players = playersFrom(stored);
    if (!stored) write(players);
    return players;
}

function write(players) {
    try {
        localStorage.setItem(KEY, JSON.stringify(players));
    } catch {
        // without local storage the choice only lasts for this visit
    }
}

let players = read();

/** { current, list: [{ id, name, named }] } */
export const getPlayers = () => players;

/** A line with '{name}' in it, said to the one who is playing. */
export const sayTo = (line) => addressed(line, players);

/** The name of a player's save; without one that of who is playing (read once when the save is opened). */
export const saveName = (id = players.current) => `drago-go:${import.meta.env.BASE_URL}${saveSuffix(id)}`;

/** Makes this player the one playing and starts the game again with their save. */
export function switchTo(id) {
    players = choosePlayer(players, id);
    write(players);
    location.reload();
}

/**
 * Takes another player off this device, with their save. The save goes first: a later player may get the same
 * letter and must start with nothing. Resolves to whether it worked; the game does not reload, since the one
 * who is playing stays.
 */
export function removeOther(id) {
    if (!canRemove(players, id)) return Promise.resolve(false);
    return new Promise((resolve) => {
        const request = indexedDB.deleteDatabase(saveName(id));
        request.onsuccess = () => {
            players = removePlayer(players, id);
            write(players);
            resolve(true);
        };
        request.onerror = () => resolve(false);
        request.onblocked = () => resolve(false);
    });
}

/** The one who is playing is called this from now on. */
export function renameMe(name) {
    players = renameCurrent(players, name);
    write(players);
}

/** The one who is playing has no name any more and is asked for one again. */
export function forgetMe() {
    players = forgetCurrent(players);
    write(players);
}

/** Adds a player with this name and starts the game with their fresh save. */
export function startNewPlayer(name) {
    players = addPlayer(players, name);
    write(players);
    location.reload();
}
