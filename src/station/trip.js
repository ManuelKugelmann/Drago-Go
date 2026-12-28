// To the market by train or on foot, and what is dealt there.
import { playGame } from '../games/games.js';
import { missing } from '../errand/list.js';
import { openMarket } from '../market/market.js';
import { dayOf } from '../quests/rules.js';
import { legOf } from './journey.js';
import { openStation } from './station.js';

/** One piece of a game lies in the way, always as sums: they fit every dragon. If it cannot be loaded, the way is free. */
async function walk({ friend, grade }) {
    const { there = false, missing = false } = await playGame(legOf(dayOf(Date.now()), grade), { friend: { ...friend, subject: 'math' }, grade, leg: true });
    return { there: there || missing, dealt: 0 };
}

/** As openMarket(): the same options, the same answer. onFoot: the way there is walked; it needs a friend that comes along. */
export async function goToMarket({ onFoot = false, ...options }) {
    const { there, dealt } = await (onFoot ? walk : openStation)({ ...options, load: missing(options.list) });
    return there ? { dealt: dealt + (await openMarket(options)).dealt } : { dealt };
}
