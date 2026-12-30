// What a dragon would like today: the child's basket of berries and its tasks, always, and one more wish, never the whole list of games. Pure.
// The same all day, another one tomorrow.
import { QUIET_GAMES } from '../data/wishes.js';
import { hashText, seeded } from '../dragons/random.js';
import { needSigns } from './needs.js';

const ROUND = ['adventure', 'game', 'game', 'adventure', 'game', 'photo', 'adventure', 'game', 'game', 'adventure', 'photo', 'game', 'adventure', 'game', 'game']; // what it would like from day to day, then again from the start
const PLAYS = ROUND.filter((kind) => kind === 'game').length;

// The games in an order of the dragon's own.
function shuffled(ids, friendId) {
    const random = seeded(hashText(friendId)), order = [...ids];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}

/**
 * resident: a card of the keeper ({ friend, food, learning, mood }). games: the ids that fit it. day: a day's number. here: ids of games that suit the cavern it is in. first: a kind of wish that comes today, whatever else would be its turn: 'errand' where something has to be bought (errand/errand.js); that comes before every other wish.
 * -> [{ kind: 'basket' }, { kind: 'task' }, then { kind: 'errand' | 'adventure' | 'photo' } or { kind: 'game', id }].
 * The game belongs to the place, another one from day to day (the other games are in the chest beside the wishes, proposals). Where only one does, the others come up in between, where none does always,
 * in the dragon's own order. One that rests wishes for something quiet.
 */
export function wishes(resident, games, day, here = [], { first = null, shut = [] } = {}) {
    const { resting } = needSigns(resident), quiet = resting ? games.filter((id) => QUIET_GAMES.includes(id)) : [], order = shuffled(quiet.length ? quiet : games, resident.friend.id), suits = order.filter((id) => here.includes(id));
    const own = day + hashText(resident.friend.id), at = own % ROUND.length, turnOf = resting ? 'game' : ROUND[at], kind = shut.includes(turnOf) ? 'game' : turnOf;
    const nth = resting || kind !== turnOf ? day : Math.floor(own / ROUND.length) * PLAYS + ROUND.slice(0, at).filter((one) => one === 'game').length; // so many games it has wished for: every one has its turn
    const [from, turn] = suits.length === 1 ? (nth % 2 ? [order, (nth - 1) / 2] : [suits, 0]) : [suits.length ? suits : order, nth];
    const more = first ? [{ kind: first }] : kind !== 'game' ? [{ kind }] : order.length ? [{ kind, id: from[turn % from.length] }] : [];
    return [{ kind: 'basket' }, { kind: 'task' }, ...more];
}

const ON_PAGE = 3; // things beside the chest

/**
 * The child can propose something else: a chest stands beside the wishes, and what it holds comes page by page: a camera (poses: its photo can be taken here), the other games, last the dragon's own wishes again.
 * own: what the dragon would like; games: [{ id, name }] all that fit it, none when it wants no more than its bed. -> [own, …], each a list of wishes that ends with the chest. No game: only its own.
 */
export function proposals(own, games, poses = false) {
    const photo = poses && games.length && !own.some(({ kind }) => kind === 'photo') ? [{ kind: 'photo' }] : [], pages = [own];
    const others = [...photo, ...games.filter(({ id }) => !own.some((wish) => wish.kind === 'game' && wish.id === id)).map(({ id, name }) => ({ kind: 'game', id, name }))];
    for (let i = 0; i < others.length; i += ON_PAGE) pages.push(others.slice(i, i + ON_PAGE));
    return pages.length > 1 ? pages.map((page) => [...page, { kind: 'other' }]) : pages;
}
