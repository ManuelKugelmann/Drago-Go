// What a dragon would like today: the child's basket of berries, always, and two wishes, never the whole list of games. Pure.
// The same all day, others tomorrow; what the dragon needs always comes first.
import { hashText, seeded } from '../dragons/random.js';
import { needSigns } from './needs.js';

const MOST = 2; // wishes beside the basket
const ADVENTURE_EVERY = 3, PHOTO_EVERY = 5; // days

const once = (wish, i, all) => all.findIndex((one) => one.kind === wish.kind && one.id === wish.id) === i;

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
 * resident: a card of the keeper ({ friend, food, learning, mood }). games: the ids that fit it. day: a day's number. here: ids of games that suit the cavern it is in.
 * -> [{ kind: 'basket', wanted: it waits for a berry }, then { kind: 'task' | 'adventure' | 'photo' } | { kind: 'game', id }, at most two].
 * The first game walks through the dragon's order day by day, so every game comes up within as many days as there
 * are games, even for a dragon that needs a lot; the second one is one that suits the place, or goes half the order ahead.
 */
export function wishes(resident, games, day, here = []) {
    const { berry, slate, resting } = needSigns(resident);
    const needs = slate || resting ? [{ kind: 'task' }] : [];
    const order = shuffled(games, resident.friend.id), at = (n) => order[n % order.length];
    const suits = order.filter((id) => here.includes(id) && id !== at(day)), second = suits.length ? suits[day % suits.length] : at(day + Math.floor(order.length / 2));
    const fun = order.length ? [...new Set([at(day), second])].map((id) => ({ kind: 'game', id })) : [];
    // a dragon that needs nothing still likes to learn, every other day
    if (!needs.length && day % 2) fun.splice(1, 0, { kind: 'task' });
    const own = day + hashText(resident.friend.id);
    if (own % PHOTO_EVERY === 0) fun.splice(1, 0, { kind: 'photo' });
    if (own % ADVENTURE_EVERY === 0) fun.splice(1, 0, { kind: 'adventure' });
    return [{ kind: 'basket', wanted: berry || resting }, ...needs, ...fun, ...(needs.length ? [] : [{ kind: 'task' }])].filter(once).slice(0, 1 + MOST);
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
