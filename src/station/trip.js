// To the market by train, and what is dealt there.
import { openMarket } from '../market/market.js';
import { openStation } from './station.js';

/** As openMarket(): the same options, the same answer. */
export async function goToMarket(options) {
    const { there, dealt } = await openStation(options);
    return there ? { dealt: dealt + (await openMarket(options)).dealt } : { dealt };
}
