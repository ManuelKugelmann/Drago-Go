// What a dragon would like today: two or three wishes, never the whole list of games. Pure.
// The same all day, others tomorrow; what the dragon needs always comes first.
import { hashText, seeded } from '../dragons/random.js';
import { needSigns } from './needs.js';

const MOST = 3; // bubbles beside a dragon
const ADVENTURE_EVERY = 3; // days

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
 * resident: a card of the keeper ({ friend, food, learning, mood }). games: the ids that fit it. day: a day's number.
 * -> [{ kind: 'berry' | 'task' | 'adventure' } | { kind: 'game', id }], at most three.
 * The first game walks through the dragon's order day by day, so every game comes up within as many days as there
 * are games, even for a dragon that needs a lot; the second one goes half the order ahead.
 */
export function wishes(resident, games, day) {
    const { berry, slate, resting } = needSigns(resident);
    const needs = [...(berry || resting ? [{ kind: 'berry' }] : []), ...(slate || resting ? [{ kind: 'task' }] : [])];
    const order = shuffled(games, resident.friend.id), at = (n) => order[n % order.length];
    const fun = order.length ? [...new Set([at(day), at(day + Math.floor(order.length / 2))])].map((id) => ({ kind: 'game', id })) : [];
    if ((day + hashText(resident.friend.id)) % ADVENTURE_EVERY === 0) fun[Math.min(1, fun.length)] = { kind: 'adventure' };
    // a dragon that needs nothing still likes to learn
    const extra = needs.length ? [] : [{ kind: 'task' }];
    return [...needs, ...fun, ...extra].slice(0, MOST);
}
