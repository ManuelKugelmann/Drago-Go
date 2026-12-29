// Players on this device – the game's "accounts". Pure rules. A player is an id and a name, picked or typed
// (named: true; the very first one gets a proposal until then); each player has its own save on the device (see idb.js).
// Nothing here is sent anywhere.
import { ADJECTIVE_ENDING, MAX_PLAYERS, NAME_LETTERS, PLAYER_ADJECTIVES, PLAYER_ANIMALS } from '../data/players.js';

/** The first player keeps the save that existed before there were players. */
export const FIRST_PLAYER = 'a';

const isPlayer = (p) => p && typeof p.id === 'string' && /^[a-z]$/.test(p.id) && typeof p.name === 'string' && p.name.length > 0;

/** -> a valid record { current, list } from whatever was stored; with nothing stored: one player with this name. */
export function playersFrom(stored, firstName) {
    const list = Array.isArray(stored?.list) ? stored.list.filter(isPlayer).slice(0, MAX_PLAYERS) : [];
    const unique = list.filter((p, i) => list.findIndex((q) => q.id === p.id) === i);
    if (unique.length === 0) return { current: FIRST_PLAYER, list: [{ id: FIRST_PLAYER, name: firstName }] };
    const current = unique.some((p) => p.id === stored.current) ? stored.current : unique[0].id;
    return { current, list: unique };
}

/** -> count different names made with random() (0..1); names already taken on this device are left out. */
export function proposeNames(random, count, taken = []) {
    const names = [];
    for (let tries = 0; names.length < count && tries < 200; tries++) {
        const animal = PLAYER_ANIMALS[Math.floor(random() * PLAYER_ANIMALS.length)];
        const adjective = PLAYER_ADJECTIVES[Math.floor(random() * PLAYER_ADJECTIVES.length)];
        const name = `${adjective}${ADJECTIVE_ENDING[animal.g]} ${animal.name}`;
        if (!names.includes(name) && !taken.includes(name)) names.push(name);
    }
    return names;
}

/** What the child has typed, as a name: single spaces, no line breaks or hidden characters, not too long. '' when there is no letter, number or picture in it. */
export function tidyName(text) {
    const plain = String(text).normalize('NFC').replace(/[\p{Cc}\u200b\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim();
    const name = [...plain].slice(0, NAME_LETTERS).join('').trim();
    return /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(name) ? name : '';
}

/** Whether somebody else on this device is called that, however it is written. id: who asks, left out for a new player. */
export function isTaken(players, name, id = null) {
    const plain = (one) => one.toLocaleLowerCase('de');
    return players.list.some((p) => p.id !== id && plain(p.name) === plain(name));
}

/** -> the record with a new name for the one who is playing. Their save is found by the id, so it stays theirs. */
export function renameCurrent(players, name) {
    return { ...players, list: players.list.map((p) => (p.id === players.current ? { ...p, name, named: true } : p)) };
}

/** Whether another player fits on this device. */
export function canAdd(players) {
    return players.list.length < MAX_PLAYERS;
}

/** -> the record with a new player who is now the one playing; unchanged when the device is full. */
export function addPlayer(players, name) {
    if (!canAdd(players)) return players;
    const used = new Set(players.list.map((p) => p.id));
    const id = 'abcdefghijklmnopqrstuvwxyz'.split('').find((letter) => !used.has(letter));
    return { current: id, list: [...players.list, { id, name, named: true }] };
}

/** -> the record with this player as the one playing; unchanged for an unknown id. */
export function choosePlayer(players, id) {
    return players.list.some((p) => p.id === id) ? { ...players, current: id } : players;
}

/** Which dragons of a player stand on their shelf: the most grown ones, who came first before who came later, the greatest in the middle. sizes: { [id]: 0..1 } */
export function onShelf(friends, sizes, most = 3) {
    const [first, second, ...others] = [...friends].sort((a, b) => (sizes[b.id] ?? 0) - (sizes[a.id] ?? 0) || (a.since ?? 0) - (b.since ?? 0)).slice(0, most);
    return [second, first, ...others].filter(Boolean);
}

/** Whether this player can be taken off the device: somebody else, never the one who is playing. */
export function canRemove(players, id) {
    return id !== players.current && players.list.some((p) => p.id === id);
}

/** -> the record without this player; unchanged when they cannot be removed. */
export function removePlayer(players, id) {
    return canRemove(players, id) ? { ...players, list: players.list.filter((p) => p.id !== id) } : players;
}

/** -> what is added to the name of the save for this player: nothing for the first, so the old save stays theirs. */
export function saveSuffix(playerId) {
    return playerId === FIRST_PLAYER ? '' : `#${playerId}`;
}

/** Whether the one who is playing has chosen the name, not the game. */
export function hasChosenName(players) {
    return Boolean(players.list.find((p) => p.id === players.current)?.named);
}

/** A line with the child's name in it: '{name}' becomes ', Mia', or nothing as long as the child has not chosen one. */
export function addressed(line, players) {
    return line.replace('{name}', () => (hasChosenName(players) ? `, ${currentName(players)}` : ''));
}

/** The name of the player who is playing. */
export function currentName(players) {
    return players.list.find((p) => p.id === players.current)?.name ?? '';
}
