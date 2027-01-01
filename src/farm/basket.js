// What lies in the basket in the field, as the dragon tells it when somebody touches it, and as it is seen. Pure.
import { treatsOf } from '../care/treats.js';
import { FARM } from '../data/farmWords.js';
import { counted } from '../market/deals.js';
import { GOODS } from '../data/market.js';

const TOLD = 3; // kinds that are named, those there are most of

/** stored: { [food]: how many } (care/treats.js). -> ids of what lies there, what there is most of first */
export function mostFirst(stored) {
    const treats = treatsOf(stored);
    return Object.keys(treats).sort((a, b) => treats[b] - treats[a]);
}

/** berries: how many; treats: { [food]: how many } (care/treats.js); what cannot be counted in words (salt, ice) is only "noch mehr". */
export function basketLine(berries, treats = {}) {
    const all = Object.entries({ berry: berries, ...treats }).filter(([, many]) => many > 0).sort(([, a], [, b]) => b - a);
    const named = all.filter(([id]) => GOODS[id]?.one).slice(0, TOLD).map(([id, many]) => counted(id, many));
    if (!named.length) return all.length ? FARM.basket.some : FARM.basket.empty;
    const last = all.length > named.length ? FARM.basket.more : named.length > 1 ? named.pop() : null;
    return `${FARM.basket.holds} ${named.join(', ')}${last ? ` und ${last}` : ''}.`;
}
