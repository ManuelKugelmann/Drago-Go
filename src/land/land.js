// "Drachenland": the endless land behind the garden, the earth cut open and seen from the side. The child digs and builds freely with what it holds.
// Earth and clay come away at a tap; rock, roots and crystal in lumps by right answers (clear/ask.js), all of a lump at once; a wall is a sum.
// The garden's things stand in it wherever the child likes, in their true size (garden.js, data/landThings.js). Beams run from point to point and lie where they hold (beams.js).
// Rules: ground.js, cells.js, build.js. The picture: paint.js. What it costs comes out of the one purse (care/materials.js) and comes back whole.
import './land.css';
import { topScreenLately } from '../back.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { MATERIALS, enough, gather, spend, validMaterials } from '../care/materials.js';
import { createAsk } from '../clear/ask.js';
import { createPurse } from '../clear/purse.js';
import { BEAM_WORDS, CELL_PX as CELL, FAR, HELD, LAND, LAND_WORDS, PIECES, SEEN_IN, SUM_GRADE } from '../data/land.js';
import { CANNOT, LAND_THINGS } from '../data/landThings.js';
import { LIGHTS } from '../data/light.js';
import { emit } from '../events.js';
import { createHand } from '../games/hand.js';
import { earnStars } from '../garden/earn.js';
import { createKeeper } from '../home/keeper.js';
import { appear } from '../kit/appear.js';
import { speaks } from '../kit/speaks.js';
import { createLoop } from '../loop.js';
import { blendLight, nameOf } from '../map/three/sunlit.js';
import { darkNow } from '../sunset.js';
import { hangLights } from '../parallax/light.js';
import { asSignpost, lightSigns, titleSign } from '../signpost.js';
import { load, update } from '../storage/storage.js';
import { beamQuestion } from './beam-sums.js';
import { beamPlan, beamRise, beamTapped, withBeam, withoutBeam } from './beams.js';
import { afterBuild, buildPlan, digPlan, nextKind, spanOf, sumOf, sumQuestion } from './build.js';
import { createShovel } from './carve.js';
import { cellAt, hitLump, isGround, isSoil, lumpGone, validLand } from './cells.js';
import { createClods } from './clods.js';
import { helper } from '../greeter.js';
import { createCompanion } from './companion.js';
import { deckRise, freePlace, priceOf, pricesOf, relooked, rowPlan, spanPlan, thingAt, walkerSees, withThing } from './garden.js';
import { isAsked, thingQuestion } from './garden-sums.js';
import { farReach, glideAt } from './glide.js';
import { openingView } from './opening.js';
import { windowOf } from './roam.js';
import { createField } from './field.js';
import { createGround } from './ground.js';
import { landGrowth } from './grow.js';
import { createHeld } from './held.js';
import { createPainter } from './paint.js';
import { createPrice } from './price.js';
import { roomOf } from './room.js';
import { picturesBox } from './stood.js';
import { createStroke } from './stroke.js';
import { watchLand } from './touch.js';

const START = -3; // the column the dragon stands in at first, beside the middle
const SAID_MS = 2600, ROW_MS = 430, COUNTS_STAY = 2400, REST_MS = 250, FOLLOWS_MS = 350; // what is said stays; a row of a wall that is counted; its numbers stay; between two looks while nothing changes; the land rests so long before the dragon comes after it
const FLY_MOST = 6; // so many pieces fly back into the purse one by one
const warn = (error) => console.warn(error);

/** friend: the dragon that goes along, or null: then another one does (greeter.js), and nothing is counted for it; grade: the child's. Resolves when the child goes back. */
export async function openLand({ friend, grade }) {
    const [stored, purseStored, keeper, goes] = await Promise.all([load('land', null), load('materials', null), createKeeper({ load, update, earnStars, emit }), friend ?? helper()]);
    let land = validLand(stored, Math.floor(Math.random() * 2 ** 31)), have = validMaterials(purseStored);
    const ground = createGround(land.seed), field = createField({ ground, clods: createClods(land.seed), soil: isSoil }), tools = { ground, field, shovel: createShovel({ field, ground, soil: isSoil, seed: land.seed }) };

    return new Promise((done) => {
        const screen = element('div', 'land'), canvas = element('canvas', 'land-place'), header = element('header', 'land-header top-signs');
        const { node: sign, name: title } = titleSign(LAND_WORDS.name), back = element('button', 'land-close secondary', LAND_WORDS.back), says = element('p', 'world-bubble land-says');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'land-title');
        title.id = 'land-title';
        back.type = 'button';
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label', LAND_WORDS.place);
        says.setAttribute('role', 'status');
        speaks(says);
        says.hidden = true;
        header.append(sign, back);
        asSignpost(back);
        screen.append(canvas, header, says);
        document.body.append(screen);

        const dark = darkNow(), time = nameOf(dark), light = blendLight(dark, (name) => LIGHTS[name]); // the hour's light glides (sunset.js); the land lies inside the hollow world: no weather and no season comes in
        lightSigns(screen, time);
        hangLights(screen, { dragon: light.dragon });
        // near: 1, or less while the land is seen from far; grow: how many times larger a large window shows all of it (grow.js)
        const view = { x: 0, y: 0, near: 1, grow: 1 }, cell = (near = view.near) => CELL * near * view.grow; // px of a cell on the screen
        const grow = () => { view.grow = landGrowth(window.innerWidth, window.innerHeight); screen.style.setProperty('--grow', view.grow); screen.style.setProperty('--row', 'currentCSSZoom' in screen ? view.grow : 1); }; // the row grows by css zoom: only where its box is then measured on the glass
        grow();
        const painter = createPainter(canvas, { ground, field, seed: land.seed, time, light, changed: () => show() });
        const companion = createCompanion(screen, goes, { what: (x, y) => walkerSees(ground, land, x, y, field), rise: (x, y) => deckRise(land.things, x, y) || beamRise(land.beams, x, y), spotOf: painter.floorOf, nearOf: () => view.near * view.grow, far: () => view.near < 1, start: { x: START, y: ground.lawnAt(START) - 1 },
            seenIn: (x, y) => (y >= ground.lawnAt(x) ? { name: SEEN_IN.below, much: 1 } : { name: SEEN_IN.above, much: light.thrown }) });
        const purse = createPurse({ host: screen, sign }), signs = () => sign.getBoundingClientRect(); // the name, and the purse under it
        purse.show(have);
        const price = createPrice(screen);
        let ghost = null, frame = null, anchor = null, counts = [], fresh = true, over = false, counting = false; // frame, anchor: the cell the keys are at, and where their drag began
        let asked = null, lastKind = null, lastSum = null, sums = 0, quiet = 0, fade = 0, looks = 0; // asked: { id, lump }, { id, thing, plan, sum, kind }, { id, things, price, question, plan } or { id, beam, price, question, plan }
        let stroke = null; // of the shovel, while the finger draws it (stroke.js)
        let hint = null, flight = null, place = null, before = null; // flight: { from, to, began } while the land steps back or comes near; place: { x, y } it comes near to, or null: its middle; before: what two fingers took out of the hand

        const loop = createLoop((ms) => {
            if (flight) {
                flight.began ??= ms;
                const share = (ms - flight.began) / FAR.ms;
                Object.assign(view, glideAt(flight.from, flight.to, share));
                if (share >= 1) { flight = null; follows(); }
                fresh = true;
            }
            if (!fresh) return REST_MS;
            fresh = false;
            painter.paint({ land: stroke?.land() ?? land, view, ghost, frame: view.near < 1 ? null : frame, counts, digs: Boolean(stroke) });
            if (ghost?.price) price.show(picturesBox([...ghost.things, ...ghost.not], painter.footOf), ghost.price, ghost.needs, ghost.have, { top: signs().bottom, bottom: held.node.getBoundingClientRect().top }); else price.show(null);
            companion.place();
            return 0;
        }, () => topScreenLately() !== screen);
        const show = () => { fresh = true; loop.wake(); };
        const keep = (next = land) => { hint = null; hand.stop(); update('land', null, () => next).catch(warn); };
        const solved = () => { if (friend) keeper.learned(friend.id, 'task', Date.now()).catch(warn); else { earnStars('task'); emit('task:solved', { friendId: null }); } };

        function say(text) {
            clearTimeout(quiet);
            says.textContent = text;
            says.hidden = false;
            quiet = setTimeout(() => { says.hidden = true; }, SAID_MS);
        }
        /** The bubble hangs over what it is about or under it, so that it lies neither on that nor on the dragon (clear/where.js); its tail goes to the dragon, where that is in sight. */
        function point() {
            if (!asked) return;
            const cells = asked.lump?.cells ?? asked.plan.sets, xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y);
            const [x, foot] = painter.spotOf((Math.min(...xs) + Math.max(...xs) + 1) / 2, Math.max(...ys) + 1), [, top] = painter.spotOf(xs[0], Math.min(...ys));
            const over = asked.things ? (companion.tall + 0.4) * cell() : 0; // low things: the bubble hangs over the head of the dragon that stands beside them
            const mate = companion.stands(), mouth = [(mate.left + mate.right) / 2, mate.top + 0.3 * (mate.foot - mate.top)], seen = mouth[0] > 0 && mouth[0] < canvas.clientWidth && mouth[1] > 0 && mouth[1] < canvas.clientHeight;
            ask.place({ x, y: foot, height: Math.max(foot - top, over), ...seen && { mate, mouth, low: held.node.getBoundingClientRect().top } }, header.offsetHeight + 30);
        }
        /** Where the dragon may stand to be seen: under the name and the purse and over the row of things; where that leaves it no place, anywhere in the window. */
        function sight() {
            const whole = { left: 0, right: canvas.clientWidth, top: 0, bottom: canvas.clientHeight }, half = Math.ceil(companion.wide / 2);
            const free = { ...whole, top: signs().bottom, bottom: held.node.getBoundingClientRect().top }, between = { ...free, left: signs().right, right: back.getBoundingClientRect().left };
            // first with its head under the signs; where a low window has no such place, between the signs and the way out, so that its head is beside them; then anywhere
            return [{ ...windowOf(painter.cellOf, free, half), all: true }, windowOf(painter.cellOf, between, half), windowOf(painter.cellOf, free, half), windowOf(painter.cellOf, whole, 1)];
        }
        /** The land was moved: when it rests, the dragon comes into sight again. */
        function follows() { clearTimeout(looks); looks = setTimeout(() => { companion.sight(sight()); point(); }, FOLLOWS_MS); }
        function open(next) { asked = next; says.hidden = true; ask.open(next.id); if (next.lump) { companion.beside(next.lump.cells, sight()); companion.feel('talk', { seconds: 1.6 }); } point(); }
        /** The dragon comes to what was worked at; where the ground under it went, or something stands in its place now, it flutters aside. */
        function comes(cells, end = null) { companion.beside(cells, sight(), end); companion.settle(); }
        function leaveAsk() { if (!asked) return; asked = null; ghost = null; ask.close(); show(); }

        /** Into the purse or out of it; from: the cell it comes from, so it is seen flying. */
        function purseTo(next, gained = null, from = null) {
            const change = MATERIALS.map((kind) => next[kind] - have[kind]);
            have = next;
            update('materials', null, (all) => { const now = validMaterials(all); return Object.fromEntries(MATERIALS.map((kind, n) => [kind, Math.max(0, now[kind] + change[n])])); }).catch(warn);
            const many = gained ? Object.values(gained).reduce((sum, one) => sum + one, 0) : 0;
            if (!many || many > FLY_MOST) return purse.show(have);
            const [x, y] = painter.spotOf(from[0] + 0.5, from[1] + 0.5);
            purse.gain(gained, { x, y }, have);
        }

        const ask = createAsk({
            host: screen, subject: friend?.subject ?? 'maths', grade,
            own: (id) => {
                if (asked?.id !== id) return null;
                if (asked.question) return asked.question;
                if (!asked.sum) return null;
                return sumQuestion(asked.sum, asked.kind);
            },
            onAnswer(id, right) {
                if (asked?.id !== id) return;
                if (asked.lump) {
                    if (!right) return;
                    const hit = hitLump(land, asked.lump);
                    land = hit.land;
                    keep();
                    if (hit.gives) { purseTo(gather(have, hit.gives), hit.gives, asked.lump.cells[0]); emit('clear:away'); companion.settle(); }
                    companion.feel('happy');
                    solved();
                    show();
                    return;
                }
                if (asked.beam) { // a beam lies whatever the answer was; after a wrong one the dragon says the sum
                    const { beam, price, question } = asked;
                    if (right) { companion.feel('happy'); solved(); } else { leaveAsk(); say(question.line); }
                    return setBeam(beam, price);
                }
                if (asked.things) { // garden things: they stand whatever the answer was; after a wrong one the dragon says the sum
                    const { things, price, question } = asked;
                    if (right) { companion.feel('happy'); solved(); } else { leaveAsk(); say(question.line); }
                    return setThings(things, price);
                }
                const { thing, plan, sum } = asked;
                if (right) { set(thing, plan); companion.feel('happy'); solved(); return; }
                leaveAsk(); // a wrong answer: the wall is counted together
                countAlong(thing, plan, sum);
            },
            done(id) {
                if (asked?.id !== id) return;
                const { lump } = asked;
                asked = null;
                if (lump && !lumpGone(land, lump)) open({ id, lump }); // a large one takes another right answer
            },
        });

        /** The pieces of a plan stand, and are paid. */
        function set(thing, plan) {
            ghost = null;
            purseTo(spend(have, plan.price));
            land = withPieces(thing, plan.sets);
            keep();
            emit('land:set');
            comes(plan.sets);
            show();
        }
        /** A wall row by row from the ground, with the number of pieces so far beside every row. It is paid and kept at once: who leaves meanwhile has lost nothing. */
        async function countAlong(thing, plan, sum) {
            purseTo(spend(have, plan.price));
            keep(withPieces(thing, plan.sets));
            comes(plan.sets);
            if (calm()) { land = withPieces(thing, plan.sets); say(LAND_WORDS.counted(sum.wide, sum.high)); emit('land:set'); show(); return; }
            counting = true;
            say(LAND_WORDS.count);
            for (let row = sum.high - 1; row >= 0 && !over; row--) {
                const y = sum.top + row;
                land = withPieces(thing, plan.sets.filter(([, at]) => at === y));
                counts = [...counts, { x: sum.left + sum.wide, y, text: String((sum.high - row) * sum.wide) }];
                emit('land:set'); // a note for every row: it is counted along
                show();
                await new Promise((go) => { setTimeout(go, ROW_MS); });
            }
            if (over) return;
            say(LAND_WORDS.counted(sum.wide, sum.high));
            counting = false;
            clearTimeout(fade);
            fade = setTimeout(() => { counts = []; show(); }, COUNTS_STAY);
        }

        /** The shovel has done its work: `next` is the land without what came away; end: where it was lifted, if the dragon shall come there. */
        function dug(next, { takes, things, back }, end = null) {
            const gone = [...takes, ...things.flatMap(roomOf)];
            land = next;
            keep();
            emit('land:dig');
            comes(gone, end);
            if (Object.values(back).some(Boolean)) purseTo(gather(have, back), back, gone[0]);
        }
        /** What the shovel has done, in these cells or up to that end. */
        function lift(work, cells, end = null) {
            const { land: next, plan } = work.lifted();
            if (next !== land) return dug(next, plan, end);
            const there = cells.map(([x, y]) => cellAt(ground, land, x, y));
            if (there.some(({ kind }) => kind === 'deep')) say(LAND_WORDS.deep); else if (there.length === 1 && isGround(there[0]) && !there[0].lump) say(LAND_WORDS.stands);
        }
        /** The finger draws a line with the shovel, and lifts it. */
        function line(at) {
            if (counting) return;
            if (!stroke) { leaveAsk(); counts = []; frame = null; stroke = createStroke(tools, land); }
            stroke.to(painter.pointOf(...at));
            const cells = stroke.met();
            ghost = cells.length ? { kind: 'dig', cells } : null;
            show();
        }
        function lined() {
            if (!stroke) return;
            const work = stroke, end = work.end();
            stroke = ghost = null;
            lift(work, [end.map(Math.floor)], end);
            show();
        }
        function dig(cells) {
            const { lump } = cellAt(ground, land, ...cells[0]);
            if (cells.length === 1 && lump) return open({ id: `lump ${lump.id}`, lump });
            const work = createStroke(tools, land);
            cells.forEach(work.scoop);
            lift(work, cells);
        }
        /** The land with a piece in these cells; the shovel's cuts beside them follow. */
        function withPieces(thing, sets) { const next = afterBuild(ground, land, thing, { sets }); return tools.shovel.fitted(next, sets); }
        function build(thing, cells) {
            const plan = buildPlan(ground, land, thing, cells);
            if (!plan.sets.length) { if (plan.loose) say(LAND_WORDS.loose); return; }
            if (!enough(have, plan.price)) return say(LAND_WORDS.poor);
            const sum = sumOf(plan.sets);
            if (!sum) return set(thing, plan);
            if (grade < SUM_GRADE) return countAlong(thing, plan, sum);
            lastKind = nextKind(lastKind, Math.random);
            ghost = { kind: thing, cells: plan.sets }; // it stays pale until the answer, without its measures: one of them may be what is asked
            open({ id: `sum ${sums++}`, thing, plan, sum, kind: lastKind });
        }
        /** Garden things stand, and are paid. */
        function setThings(things, price) {
            ghost = null;
            purseTo(spend(have, price));
            land = things.reduce(withThing, land);
            keep();
            emit('land:set');
            comes(things.flatMap(roomOf));
            show();
        }
        /**
         * Things of the garden stand where the finger let them go: one under it, or as many as fit side by side over a drag. Several at once, and one that
         * costs much, are a sum the dragon asks for; so is a bridge, which is laid over a ditch out of planks. A tap on one of the same kind gives that one its
         * next look, for nothing.
         */
        const planOf = (kind, from, to) => (LAND_THINGS[kind].plank ? spanPlan(ground, land, kind, to) : rowPlan(ground, land, kind, from, to));
        function stand(kind, from, to) {
            const there = thingAt(land.things, ...to);
            if (there?.kind === kind && from[0] === to[0]) { land = relooked(land, there); keep(); emit('land:set'); return; }
            const plan = planOf(kind, from, to), planks = Boolean(LAND_THINGS[kind].plank), many = plan.many ?? plan.things.length;
            if (!plan.things.length) return say(CANNOT[plan.why]);
            if (!enough(have, plan.price)) return say(LAND_WORDS.poor);
            const question = isAsked(many, plan.price) ? thingQuestion({ many, each: plan.each, span: plan.span, one: priceOf(kind), have, grade, planks }, lastSum, Math.random) : null;
            if (!question) return setThings(plan.things, plan.price);
            lastSum = question.kind;
            ghost = { things: plan.things, not: [], price: null }; // they stay pale until the answer, without their price: it may be what is asked
            open({ id: `things ${sums++}`, things: plan.things, price: plan.price, question, plan: { sets: plan.things.flatMap(roomOf) } });
        }
        /** A beam lies, and is paid. */
        function setBeam(beam, price) {
            ghost = null;
            purseTo(spend(have, price));
            land = withBeam(land, beam);
            keep();
            emit('land:set');
            comes([beam.a, beam.b]);
            show();
        }
        /** A beam from the cell where the finger came down to the one where it was lifted: it lies if it holds. One that takes several pieces of wood is a sum the dragon asks for. */
        function raise(from, to) {
            const { beam, price, why } = beamPlan(ground, land, from, to);
            if (why) return say(BEAM_WORDS[why]);
            if (!enough(have, price)) return say(LAND_WORDS.poor);
            const question = beamQuestion({ beam, have, grade }, lastSum, Math.random);
            if (!question) return setBeam(beam, price);
            lastSum = question.kind;
            ghost = { beam, meant: 'set' }; // it stays pale until the answer
            open({ id: `beam ${sums++}`, beam, price, question, plan: { sets: [beam.a, beam.b] } });
        }
        /** The shovel takes a beam down, and with it what then holds no longer: all the wood comes back. */
        function lower(beam) {
            const { land: next, gone, back } = withoutBeam(ground, land, beam);
            land = next;
            keep();
            emit('land:dig');
            comes(gone.flatMap(({ a, b }) => [a, b])); // where a beam bore the dragon, it flutters aside
            purseTo(gather(have, back), back, gone[0].a);
        }
        const tapped = (cells) => (cells.length === 1 ? beamTapped(ground, land, cells[0]) : null); // the beam a tap of the shovel means
        /** What the held thing would do over the cells between two cells, shown pale. */
        function preview(from, to) {
            const thing = held.at(), span = spanOf(from, to);
            leaveAsk();
            if (thing === 'shovel') {
                const dug = digPlan(ground, land, span.cells), lump = span.cells.length === 1 && dug.lump, beam = tapped(span.cells);
                ghost = beam ? { beam, meant: 'dig' } : { kind: 'dig', cells: lump ? lump.cells : [...dug.takes, ...dug.things.flatMap(roomOf)] };
            } else if (thing === 'beam') {
                const plan = beamPlan(ground, land, from, to, false); // whether it holds is tried out when the finger lets go
                ghost = plan.beam ? { beam: plan.beam, meant: plan.why ? 'not' : 'set' } : null;
            } else if (LAND_THINGS[thing]) {
                const plan = planOf(thing, from, to); // they go along with the finger, and their price beside them: of one, or of the bridge as long as it would be
                const same = from[0] === to[0] && thingAt(land.things, ...to)?.kind === thing; // a tap would change that one's look
                const one = LAND_THINGS[thing].plank ? pricesOf([...plan.things, ...plan.not]) : priceOf(thing);
                ghost = same ? null : { things: plan.things, not: plan.not, price: one, needs: plan.things.length ? plan.price : one, have };
            } else if (PIECES[thing]) {
                const { sets } = buildPlan(ground, land, thing, span.cells), xs = sets.map(([x]) => x), ys = sets.map(([, y]) => y), left = Math.min(...xs), top = Math.min(...ys);
                ghost = { kind: thing, cells: sets, left, top, wide: Math.max(...xs) - left + 1, high: Math.max(...ys) - top + 1 };
            }
            show();
        }
        function act(from, to) {
            const thing = held.at(), { cells } = spanOf(from, to);
            ghost = null;
            if (counting) return show();
            if (counts.length) counts = [];
            if (thing === 'shovel') { const beam = tapped(cells); if (beam) lower(beam); else dig(cells); } else if (thing === 'beam') raise(from, to); else if (PIECES[thing]) build(thing, cells); else if (LAND_THINGS[thing]) stand(thing, from, to);
            show();
        }
        /** How far up and down the land may be moved: near, as far as can be built; from far, so that there is always land in the window. */
        function kept(y, near) {
            const { least, most } = near < 1 ? farReach({ high: canvas.clientHeight, things: held.node.getBoundingClientRect().top - canvas.getBoundingClientRect().top, cell: cell(near) }) : { least: -LAND.up, most: LAND.down };
            return Math.max(least, Math.min(most, y));
        }
        function move(dx, dy) {
            const across = dx / cell(), down = dy / cell();
            if (flight) { // while the land steps back or comes near, the whole flight goes along with the fingers
                for (const at of [flight.from, flight.to]) { at.x -= across; at.y -= down; }
                flight.to.y = kept(flight.to.y, flight.to.near);
            } else {
                view.x -= across;
                view.y = kept(view.y - down, view.near);
            }
            point();
            show();
            follows();
        }
        /** An arrow key: with the open hand the land goes along; else a frame goes from cell to cell, and with the shift key it drags. */
        function step([dx, dy], more) {
            if (roams()) return move(-dx * CELL * view.grow, -dy * CELL * view.grow);
            frame ??= painter.cellOf(canvas.clientWidth / 2, canvas.clientHeight / 2);
            anchor = more ? anchor ?? frame : null;
            frame = [frame[0] + dx, Math.max(-LAND.up, Math.min(LAND.down, frame[1] + dy))];
            const [px, py] = painter.spotOf(frame[0] + 0.5, frame[1] + 0.5), rim = cell() * 1.5; // the land goes along before the frame leaves the window
            move(Math.min(0, canvas.clientWidth - rim - px) + Math.max(0, rim - px), Math.min(0, canvas.clientHeight - rim * 2 - py) + Math.max(0, rim * 2 - py));
            preview(anchor ?? frame, frame);
        }
        /** The land steps back or comes near: to `place` if a tap chose one, else around its middle. With little motion wanted it is there at once. */
        function glide(far) {
            const aim = flight?.to ?? view, near = far ? FAR.near : 1, to = { x: place?.x ?? aim.x, y: kept(place?.y ?? aim.y, near), near };
            place = null;
            if (to.near === aim.near) return;
            flight = calm() ? null : { from: { ...view }, to, began: null };
            if (!flight) { Object.assign(view, to); follows(); }
        }
        const held = createHeld(screen, (name) => {
            ghost = null; anchor = null; before = null;
            leaveAsk();
            glide(name === 'spyglass');
            hint?.();
            if (LAND_THINGS[name]) { // what it costs is seen as soon as it is held: pale, where there is room for it beside the dragon
                const middle = painter.cellOf(canvas.clientWidth / 2, canvas.clientHeight / 2), reach = Math.floor(canvas.clientWidth / cell(1) / 2) - 1, half = Math.ceil(companion.wide / 2);
                const free = (!LAND_THINGS[name].plank && freePlace(ground, land, name, middle, reach, [companion.where() - half, companion.where() + half])) || middle;
                preview(free, free);
            }
            show();
        });
        const roams = () => held.at() === 'hand' || held.at() === 'spyglass'; // one finger moves the land
        /** Seen from far, the land comes near again: at a point of the window, or around its middle. */
        function comeNear(point) {
            if (held.at() !== 'spyglass') return;
            const [x, y] = point ? painter.cellOf(...point) : [];
            place = point ? { x: x + 0.5, y: Math.max(-LAND.up, Math.min(LAND.down, y + 0.5)) } : null;
            held.take(before ?? 'hand');
        }
        // The glove strokes the dragon: a finger that comes down on its own shape is the dragon's, one beside it moves the land.
        let petted = false;
        const unwatch = watchLand(canvas, {
            strokes: (event) => (petted = held.at() === 'hand' && !asked && !flight && companion.under(event.clientX, event.clientY)),
            moves: roams, cellOf: painter.cellOf, move, over: preview, done: act, line, lined,
            draws: () => held.at() === 'shovel',
            tap: comeNear, near: comeNear,
            room: () => ({ left: 0, top: 0, right: canvas.clientWidth, bottom: held.node.getBoundingClientRect().top - canvas.getBoundingClientRect().top }), // down to the row of things
            back() { if (held.at() === 'spyglass') return; const had = held.at(); held.take('spyglass'); before = had; },
            drop() { ghost = null; anchor = null; show(); },
            step,
            enter() { if (frame && !roams()) { act(anchor ?? frame, frame); anchor = null; } },
            choose: (n) => held.choose(n),
        });

        companion.stroked(canvas, () => !petted || held.at() !== 'hand'); // after watchLand: the land has said whose the finger is before the dragon hears of it

        // who comes for the first time is shown what to do, without words: take the shovel, tap the ground
        const hand = createHand(screen);
        if (!Object.keys(land.cells).length && !Object.keys(land.hits).length) {
            // seen from far nothing can be dug: the hand is away at once, and back when the land is near again
            hint = () => hand.show(() => {
                if (asked || ghost || stroke || flight || view.near < 1) return null;
                const shovel = held.node.children[HELD.indexOf('shovel')].getBoundingClientRect(), box = canvas.getBoundingClientRect(), [x, y] = painter.spotOf(1.5, ground.lawnAt(1) + 0.5);
                const lawn = [box.left + x, box.top + y];
                return { points: held.at() === 'shovel' ? [lawn] : [[shovel.left + shovel.width / 2, shovel.top + shovel.height / 2], lawn], taps: true };
            });
            hint();
        }
        const watcher = new ResizeObserver(() => { grow(); point(); show(); follows(); });
        watcher.observe(screen);
        if (!stored) update('land', null, () => land).catch(warn); // the land is the same one at the next visit, even if nothing was changed
        // in a low window the land lies lower and aside, so that the dragon stands clear of the name and the purse
        Object.assign(view, openingView({ wide: canvas.clientWidth, high: canvas.clientHeight, signs: signs(), things: held.node.getBoundingClientRect().top, dragon: { x: companion.column, tall: companion.tall, wide: companion.wide }, cell: cell(1) }));
        loop.start();
        appear(screen, null);
        canvas.focus({ preventScroll: true });
        back.addEventListener('click', () => {
            lined();
            over = true;
            clearTimeout(quiet);
            clearTimeout(fade);
            clearTimeout(looks);
            hand.stop();
            unwatch();
            watcher.disconnect();
            loop.stop();
            ask.drop();
            purse.drop();
            companion.leave();
            painter.leave();
            screen.remove();
            done();
        });
    });
}
