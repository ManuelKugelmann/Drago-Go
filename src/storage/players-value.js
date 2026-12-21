// Players on this device – the game's "accounts". Pure rules. A player is an id and a picked name; each player
// has its own save on the device (see idb.js). Nothing here is sent anywhere, and nobody types a name.
import { ADJECTIVE_ENDING, MAX_PLAYERS, PLAYER_ADJECTIVES, PLAYER_ANIMALS } from '../data/players.js';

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

/** Whether another player fits on this device. */
export function canAdd(players) {
    return players.list.length < MAX_PLAYERS;
}

/** -> the record with a new player who is now the one playing; unchanged when the device is full. */
export function addPlayer(players, name) {
    if (!canAdd(players)) return players;
    const used = new Set(players.list.map((p) => p.id));
    const id = 'abcdefghijklmnopqrstuvwxyz'.split('').find((letter) => !used.has(letter));
    return { current: id, list: [...players.list, { id, name }] };
}

/** -> the record with this player as the one playing; unchanged for an unknown id. */
export function choosePlayer(players, id) {
    return players.list.some((p) => p.id === id) ? { ...players, current: id } : players;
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

/** The name of the player who is playing. */
export function currentName(players) {
    return players.list.find((p) => p.id === players.current)?.name ?? '';
}
