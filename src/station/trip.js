// To the market: the child chooses the way in a landscape (ways.js): on foot, with the cart or by train; and what is dealt there.
import { START_FOOD } from '../care/food.js';
import { validMaterials } from '../care/materials.js';
import { treatsOf } from '../care/treats.js';
import { GOODS } from '../data/market.js';
import { cargoOf, missing } from '../errand/list.js';
import { playGame } from '../games/games.js';
import { openMarket } from '../market/market.js';
import { dayOf } from '../quests/rules.js';
import { load } from '../storage/storage.js';
import { legOf } from './journey.js';
import { openStation } from './station.js';
import { openWays } from './ways.js';

/** One piece of a game lies in the way, always as sums: they fit every dragon. If it cannot be loaded, the way is free. */
async function leg(id, { friend, grade }, more = {}) {
    const { there = false, missing: gone = false } = await playGame(id, { friend: { ...friend, subject: 'math' }, grade, leg: true, ...more });
    return { there: there || gone, dealt: 0 };
}
/** On the cart lies what the child could sell. */
async function cargo() {
    const [berry, treats, materials] = await Promise.all([load('food', START_FOOD), load('treats', null), load('materials', null)]);
    const have = { ...treatsOf(treats), berry, ...validMaterials(materials) };
    return cargoOf(Object.fromEntries(Object.entries(have).filter(([id]) => !GOODS[id]?.home)));
}
const BY = {
    foot: (options) => leg(legOf(dayOf(Date.now()), options.grade), options),
    cart: async (options) => leg('builder', options, { crossing: 'cart', cargo: await cargo() }),
    train: (options) => openStation({ ...options, load: missing(options.list) }),
};

/** As openMarket(): the same options, the same answer. by: the way, when it is chosen already; without a friend that comes along it goes by train. */
export async function goToMarket({ by, ...options }) {
    const travel = async (way) => {
        const { there, dealt } = await BY[way](options);
        return { there, dealt: dealt + (there ? (await openMarket(options)).dealt : 0) };
    };
    const chosen = by ?? (options.friend ? null : 'train');
    return chosen ? { dealt: (await travel(chosen)).dealt } : openWays({ friend: options.friend, travel });
}
