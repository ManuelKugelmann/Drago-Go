// Clearing up in a cavern: the rubble that lies there (rubble.js), the dragon that helps (helper.js), its questions (clear/ask.js) and the purse (clear/purse.js).
// What a right answer changes is up to the caller (base.js).
import { stateOf } from '../../clear/heap.js';
import { createAsk } from '../../clear/ask.js';
import { createPurse } from '../../clear/purse.js';
import { createHelper } from './helper.js';
import { createRubble } from './rubble.js';

const HITS_AFTER = 240, LEAPS = 0.5; // ms from the leap until the piece is struck; where on its height it bursts

/**
 * node, stage, homes, front (where a dragon stops before the child): of the cavern. name: the sign with its name. head(): so far down hang its signs, px.
 * who: { friend, look } the dragon that helps; before: it stands before the child already; grade: the child's. pieces, hits: as in clear/heap.js. colours: theirs in this cavern (COATS in data/rubble.js). materials: what the purse holds.
 * strike(id) -> { hits, gives (null: only a crack), materials }: the child was right. onClean(): nothing lies there any more.
 * -> { show(pieces, hits): others lie there now, place(), paint(now, came) (rubble.js), follow(), rest(called): the dragon goes back to its place and asks nothing (called: who is wanted next; if that is the same one it resolves when it is there), meant(event): that click was on the dragon, waits(): it comes before the child while something else is asked, asks(): it does or is about to, come(): it comes in at once, solids(), first(), pause(on), drop() }
 */
export function createClearing({ node, stage, homes, front, name, head, who, before = false, grade, pieces, hits, colours, materials, strike, onClean }) {
    let now = { pieces, hits }, there = before, wanted = null, over = false;
    const purse = createPurse({ host: node, sign: name });
    purse.show(materials);
    const helper = createHelper({ node, stage, homes, who }), rubble = createRubble({ node, stage, colours, onPick: (id) => pick(id) });
    const ask = createAsk({ host: node, subject: who.friend.subject, grade, onAnswer: (id, right) => { if (right) hit(id); else helper.now()?.think(); }, done: (id) => again(id) });
    rubble.show(pieces, hits);

    function come() {
        const from = there ? { at: front } : null;
        there = false;
        return helper.come(from);
    }
    const boxBy = (id) => helper.now()?.box() ?? rubble.boxOf(id);
    const inTheWay = (id) => [...rubble.solids(id), ...homes.solidsBut(who.friend.id)];
    async function pick(id) {
        const spot = rubble.spotOf(id);
        if (!spot || ask.at() === id) return;
        wanted = id;
        ask.close();
        await come()?.goTo(spot, inTheWay(id), homes.matesOf(who.friend.id));
        if (wanted !== id || over) return;
        ask.open(id);
        ask.place(boxBy(id), head());
    }
    async function hit(id) {
        helper.now()?.leap();
        const [result] = await Promise.all([strike(id), new Promise((then) => { setTimeout(then, HITS_AFTER); })]);
        if (over) return;
        now.hits = result.hits;
        const box = rubble.boxOf(id);
        rubble.strike(id, result.hits);
        if (!result.gives) return;
        await purse.gain(result.gives, { x: box.x, y: box.y - box.height * LEAPS }, result.materials);
        if (!over && now.pieces.every((piece) => stateOf(piece, now.hits) === 'gone')) { helper.now()?.cheer(); onClean(); }
    }
    /** A piece that only has a crack is struck again at once. */
    function again(id) {
        const piece = now.pieces.find((one) => one.id === id);
        if (piece && wanted === id && stateOf(piece, now.hits) !== 'gone') { ask.open(id); ask.place(boxBy(id), head()); }
        else if (wanted === id) wanted = null;
    }
    function rest(called) {
        wanted = null;
        ask.close();
        const home = helper.rest();
        return called === who.friend.id ? home : undefined;
    }

    return {
        show(next, done) { now = { pieces: next, hits: done }; rubble.show(next, done); },
        place() { rubble.place(); if (ask.at() !== null) ask.place(boxBy(ask.at()), head()); },
        paint(time, came) { rubble.paint(time, came); helper.paint(time); },
        follow: rubble.follow,
        rest,
        meant: helper.meant,
        waits() { wanted = null; ask.close(); come()?.goAt(front, 1); },
        asks: () => wanted !== null,
        /** The dragon comes in and goes to the first piece: so one sees what there is to do. */
        come() { const first = now.pieces.find((piece) => stateOf(piece, now.hits) !== 'gone'), spot = first && rubble.spotOf(first.id); if (spot && wanted === null) come()?.goTo(spot, inTheWay(first.id), homes.matesOf(who.friend.id)); },
        solids: () => rubble.solids(),
        /** The button of a piece that can be tapped; null while the dragon works at one. */
        first: () => (wanted === null ? rubble.first() : null),
        pause: helper.pause,
        drop() { over = true; wanted = null; ask.close(); helper.drop(); ask.drop(); purse.drop(); rubble.drop(); },
    };
}
