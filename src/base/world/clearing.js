// Clearing up in a cavern: the rubble that lies there (rubble.js), the dragon that helps (digger.js), its questions (clear/ask.js) and the purse (clear/purse.js).
// What a right answer changes is up to the caller (base.js).
import { stateOf } from '../../clear/heap.js';
import { createAsk } from '../../clear/ask.js';
import { createPurse } from '../../clear/purse.js';
import { createDigger } from './digger.js';
import { createRubble } from './rubble.js';

const HITS_AFTER = 240, LEAPS = 0.5; // ms from the leap until the piece is struck; where on its height it bursts

/**
 * node, stage, homes, front (where a dragon stops before the child): of the cavern. name: the sign with its name. head(): so far down hang its signs, px.
 * who: { friend, look } the dragon that helps; before: it stands before the child already; grade: the child's. pieces, hits: as in clear/heap.js. colours: theirs in this cavern (COATS in data/rubble.js). materials: what the purse holds.
 * strike(id) -> { hits, gives (null: only a crack), materials }: the child was right. onClean(): nothing lies there any more.
 * -> { show(pieces, hits): others lie there now, place(), paint(now, came) (rubble.js), follow(), rest(): the dragon goes back to its place and asks nothing, waits(): it comes before the child while something else is asked, asks(): it does or is about to, come(): it comes in at once, solids(), first(), pause(on), drop() }
 */
export function createClearing({ node, stage, homes, front, name, head, who, before = false, grade, pieces, hits, colours, materials, strike, onClean }) {
    let now = { pieces, hits }, there = before, digger = null, wanted = null, over = false;
    const purse = createPurse({ host: node, sign: name });
    purse.show(materials);
    const rubble = createRubble({ node, stage, colours, onPick: (id) => pick(id) });
    const ask = createAsk({ host: node, subject: who.friend.subject, grade, onAnswer: (id, right) => { if (right) hit(id); else digger?.think(); }, done: (id) => again(id) });
    rubble.show(pieces, hits);

    function come() {
        if (digger) return digger;
        const home = homes.placeOf(who.friend.id);
        digger = createDigger({ node, stage, friend: who.friend, look: who.look, from: there ? { at: front } : home });
        there = false;
        if (digger && home) stage.hide(who.friend.id);
        return digger;
    }
    const inTheWay = (id) => [...rubble.solids(id), ...homes.solidsBut(who.friend.id)];
    async function pick(id) {
        const spot = rubble.spotOf(id);
        if (!spot || ask.at() === id) return;
        wanted = id;
        ask.close();
        await come()?.goTo(spot, inTheWay(id), homes.matesOf(who.friend.id));
        if (wanted !== id || over) return;
        ask.open(id);
        ask.place(digger?.box() ?? rubble.boxOf(id), head());
    }
    async function hit(id) {
        digger?.leap();
        const [result] = await Promise.all([strike(id), new Promise((then) => { setTimeout(then, HITS_AFTER); })]);
        if (over) return;
        now.hits = result.hits;
        const box = rubble.boxOf(id);
        rubble.strike(id, result.hits);
        if (!result.gives) return;
        await purse.gain(result.gives, { x: box.x, y: box.y - box.height * LEAPS }, result.materials);
        if (!over && now.pieces.every((piece) => stateOf(piece, now.hits) === 'gone')) { digger?.cheer(); onClean(); }
    }
    /** A piece that only has a crack is struck again at once. */
    function again(id) {
        const piece = now.pieces.find((one) => one.id === id);
        if (piece && wanted === id && stateOf(piece, now.hits) !== 'gone') { ask.open(id); ask.place(digger?.box() ?? rubble.boxOf(id), head()); }
        else if (wanted === id) wanted = null;
    }
    function rest() {
        wanted = null;
        ask.close();
        if (!digger) return;
        digger.drop();
        digger = null;
        stage.hide(null);
    }

    return {
        show(next, done) { now = { pieces: next, hits: done }; rubble.show(next, done); },
        place() { rubble.place(); if (ask.at() !== null) ask.place(digger?.box() ?? rubble.boxOf(ask.at()), head()); },
        paint(time, came) { rubble.paint(time, came); digger?.paint(time); },
        follow: rubble.follow,
        rest,
        waits() { wanted = null; ask.close(); come()?.goAt(front, 1); },
        asks: () => wanted !== null,
        /** The dragon comes in and goes to the first piece: so one sees what there is to do. */
        come() { const first = now.pieces.find((piece) => stateOf(piece, now.hits) !== 'gone'), spot = first && rubble.spotOf(first.id); if (spot && wanted === null) come()?.goTo(spot, inTheWay(first.id), homes.matesOf(who.friend.id)); },
        solids: () => rubble.solids(),
        /** The button of a piece that can be tapped; null while the dragon works at one. */
        first: () => (wanted === null ? rubble.first() : null),
        pause(on) { digger?.pause(on); },
        drop() { over = true; rest(); ask.drop(); purse.drop(); rubble.drop(); },
    };
}
