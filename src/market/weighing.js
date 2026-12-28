// At the stall with the scales: what is tapped on its counter is weighed. Either it lies there and weights are laid until the beam is level, then they are counted together; or so much of it is wanted, and the
// weights for that are laid first; or whoever sells there has a question about it. What is asked: weights.js.
import { MARKET, WEIGHED } from '../data/market.js';
import { emit } from '../events.js';
import { READ_MISSED, READ_RIGHT, pause } from '../pause.js';
import { pick } from '../tasks/chance.js';
import { laidWith } from '../tasks/money.js';
import { createBalance } from './balance.js';
import { ASKED, drawn, drawnKind, laidText, muchOf, scalesOf, sumOf, together } from './weights.js';

const TRIES = 3, SETTLES = 1100, LAY_MS = 420; // tries until the weights are shown; ms until the beam lies still; from weight to weight then

/** say(text), rest(line): nothing is being dealt; put(make): a question is asked; earn(chapter): an order was done; action(name): of the dragons; gone(): whether the child has left.
 *  -> { node, start(id), show(laid): the weights a question is about, rest(), busy() } */
export function createWeighing({ screen, random, grade, closed, say, rest, put, earn, action, gone }) {
    const level = scalesOf(grade, closed), later = (ms, next) => setTimeout(() => { if (!gone()) next(); }, ms);
    let order = null, goods = null, last = null; // order: { kind, all, tried } while weights are laid
    const balance = createBalance({ level, onLay: laid, onDone: weighed });

    function start(id) {
        if (order?.locked) return;
        const kind = drawnKind(random, level);
        goods = id;
        if (ASKED[kind]) { order = null; return put(() => ASKED[kind](random, level, id)); }
        let all = drawn(random, level);
        for (let i = 0; i < 6 && all === last; i++) all = drawn(random, level);
        last = all;
        order = { kind, all, tried: 0 };
        const { loose, heavy } = WEIGHED[id];
        balance.set({ goods: id, much: kind === 'weigh' ? all : null, laid: [], open: true, asks: kind === 'pour' });
        say(kind === 'weigh' ? `${heavy} ${MARKET.level}` : level.said ? MARKET.wanted(muchOf(all, level), loose) : MARKET.wantedPlain(loose, all));
    }
    /** The beam is level: now the weights are counted together. */
    function laid(weights) {
        if (order?.kind !== 'weigh' || sumOf(weights) !== order.all) return;
        let own = weights;
        lock(true);
        action('happy');
        later(SETTLES, () => { order = null; put(() => { const first = own; own = undefined; return together(random, level, first); }); });
    }
    function weighed(weights) {
        const { all } = order, have = sumOf(weights), much = muchOf(have, level);
        order.tried += 1;
        lock(true);
        if (have === all) {
            emit('kitchen:right');
            if (order.tried < TRIES) earn(level.chapter);
            balance.set({ much: all, open: false });
            action('happy');
            say(`${pick(random, MARKET.paid)} ${laidText(weights, level)}${weights.length > 1 ? ` = ${much}` : ''}`);
            return pause(screen, READ_RIGHT * 1.8, () => { if (!gone()) rest(); });
        }
        emit('kitchen:off');
        say((have < all ? MARKET.light : MARKET.heavy)(much));
        if (order.tried < TRIES) return lock(false);
        pause(screen, READ_MISSED, showWay);
    }
    /** The third time it is shown which weights do it; then it only has to be weighed. */
    function showWay() {
        if (gone()) return;
        const way = laidWith(level.kindsOf, order.all);
        say(`${MARKET.shown} ${laidText(way, level)} = ${muchOf(order.all, level)}`);
        balance.set({ laid: [] });
        way.forEach((_, i) => later((i + 1) * LAY_MS, () => balance.set({ laid: way.slice(0, i + 1) })));
        later((way.length + 1) * LAY_MS, () => lock(false));
    }
    function lock(on) { order.locked = on; balance.set({ open: !on }); }

    return {
        node: balance.node, start,
        busy: () => Boolean(order),
        show(weights) { balance.set({ goods, much: sumOf(weights), laid: weights, open: false, asks: false }); },
        rest() { order = goods = null; balance.set({ goods: null, much: null, laid: [], open: false, asks: false }); },
    };
}
