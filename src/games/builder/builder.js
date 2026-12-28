// "Brückenbauer" screen: lay planks that add up to the gap; then, in turn from round to round, reckon what the train carries and brace
// the joints, or load the wagon with as much as it may carry; and let the dragon pull its wagons across. Rules in rules.js, site.js, planks.js, weight.js and load.js, physics in truss.js and crossing.js, the picture in scene.js.
import './builder.css';
import { createAsk } from '../../clear/ask.js';
import { lights } from '../../kit/lights.js';
import { BUILDER_TEXT as TEXT } from '../../data/builder.js';
import { dragonStripSteps, tallOf } from '../../dragons/canvas.js';
import { emit } from '../../events.js';
import { closed as closedTopics } from '../../storage/learned.js';
import { load, save, update } from '../../storage/storage.js';
import { integer, pick } from '../../tasks/chance.js';
import { createBilling, isBill } from './billing.js';
import { budgetOf, canBill, costsFor, money, pieceText, piecesFor, piecesOf } from './budget.js';
import { START, advance, causeOf, createCrossing, isOver, report } from './crossing.js';
import { SMALLER, companyOf } from './company.js';
import { brace, girderFor, hintFor } from './hint.js';
import { attachInput } from './input.js';
import { dragonSize } from './harness.js';
import { PLACES, followerLoads, fullText, heldText, judgeLoad, loadFor, loadSum, longestLoadSum, measured, supplyOf as supply, withCargo } from './load.js';
import { dress, lookFor } from './planks.js';
import { FALLS, HINT_AFTER, equation, gapText, leadsOn, longestSum, misfit, miss, neededOf, bridgesFor, budgetRound, crossingFor, isNovel, legCrossing, legNovel, legWork, roundFor, sellsSteel, showsGirder, tallyOf, workFor } from './rules.js';
import { allThere } from './art.js';
import { burst, createScene, drawScene, isPainted, isStripping, layoutScene, restrip } from './scene.js';
import { fitSign } from './sign.js';
import { ROPE, STEEL, WOOD, createSite, isClosed, join, joints, laidPlanks, lay, madeOf, openings, strutFault, strutsLeft, takePlank, takeStrut, turnStrut } from './site.js';
import { placeOf, themeFor } from './themes.js';
import { APART, LEAD, createTrain, followTrain, isStill, isUp, loadPlaces, reload } from './train.js';
import { weightFor } from './weight.js';
import { advanceTumble, createTumble, fadeOut, spill } from './tumble.js';
import { hourOfPlace, inHour, placeOfLand } from '../hour.js';
import { lightOf } from '../../encounter/light.js';
import { createView, tileOf, toX, toY } from './view.js';
import { boxOf, liesSideways, zoomOf } from '../zoom.js';
import { createLoop } from '../../loop.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';

export const options = { ownDragon: true, quiet: true, homeLand: true };
const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const MOVE_ON = 0.8; // seconds from one bridge to the next
const TAIL = 8; // css px the point of the speech bubble reaches below it
const AT_REST = 30; // ms between two pictures while nothing is built or driven: the water alone needs no more
const DONE_KEY = 'builder'; // rounds won, on the device: later rounds have harder bridges
const CARTED_KEY = 'builderCarted'; // a cart was pulled over a bridge on a way once: how it is loaded is not shown again
const WEIGHT = 'weight'; // the one question of clear/ask.js here
const SHORT = 480; // px of height: a phone held sideways, or a small one with its writing set large

export function start(stage, context) {
    const root = document.createElement('div');
    root.className = 'builder';
    stage.append(root);
    const { memory = {} } = context;
    if (memory.round) return play(root, context, memory.round); // "Nochmal": the same bridge, as it was left
    return Promise.all([load(DONE_KEY, 0).catch(() => 0), load(CARTED_KEY, false).catch(() => false)]).then(async ([stored, carted]) => {
        const built = Number(stored) || 0, round = newRound(context, built, Boolean(carted));
        const others = round.crossing === 'walk' ? await companyOf(context.friend, built).catch(() => []) : []; // who walks behind the dragon on foot
        return root.isConnected ? play(root, context, { ...round, others }) : null;
    });
}

// leg: one bridge on a way (data/legs.js), as hard as the child's rounds are by now; asked: who crosses it there ('cart', else on foot). carted: see CARTED_KEY
// own: the child's own goods that lie ready for the wagon where it has enough of them ([{ kind, count }], load.js: withCargo)
function newRound({ friend, grade, random, fresh, leg = false, crossing: asked, cargo: own = null }, built, carted) {
    const crossing = leg ? legCrossing(asked) : crossingFor(built), { subject } = friend, closed = closedTopics(), work = leg ? legWork(crossing) : workFor(built, canBill(grade, closed)); // work: what a cart round asks (rules.js)
    const levels = work === 'budget' ? budgetRound({ random, fresh, pieces: piecesFor(grade), steel: sellsSteel(grade, built) }) : roundFor({ grade, built, random, fresh, bridges: leg ? 1 : bridgesFor(crossing) });
    const shift = integer(random, 0, 5); // which way of writing and load a round begins with; its bridges take turns from there
    // what the trains of this round carry, the heaviest first: a lighter one then gets a smaller number
    const weights = [];
    if (crossing === 'train') for (const index of levels.map((_, at) => at).sort((a, b) => levels[b].cart - levels[a].cart)) {
        weights[index] = { ...weightFor({ subject, grade, turn: shift, random, closed, cart: levels[index].cart, others: weights.filter(Boolean) }), done: false, missed: false };
    }
    const sites = levels.map((level, index) => {
        const turn = shift + index, look = lookFor({ subject, grade, turn, gap: level.gap, closed });
        // who crosses says what is asked for besides the planks (crossingFor): the load of the cart, or what the train carries and its struts
        const cargo = work === 'load' ? { ...withCargo(loadFor({ subject, grade, turn, random, closed }), own), loaded: Array(PLACES).fill(false), done: false, missed: false } : null;
        const weight = weights[index] ?? null;
        const bill = work === 'budget' ? { costs: costsFor(grade), budget: null, paid: null, done: false, missed: false, told: null } : null; // billing.js
        return { count: look.unit === 1, site: createSite(level, dress(level, look, { subject, grade, random, closed })), missed: [], cargo, weight, bill }; // missed, cargo, weight, bill: rules.js
    });
    return { sites, at: 0, falls: 0, here: 0, crossing, work, novel: leg ? legNovel(crossing, built, carted) : isNovel(built, work), girder: work === 'budget' && showsGirder(grade, built) }; // falls: splashes in this round, here: at this bridge
}

function play(root, { friend, grade, random, say, finish, count: inBubble = () => {}, memory = {}, teach = NO_TEACH, time = 'day', leg = false }, round) {
    root.innerHTML = `
        <canvas class="builder-view"></canvas>
        <button type="button" class="builder-go act"></button>`;
    const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
    const go = root.querySelector('.builder-go');
    let seen = null; // called when the site is painted
    const there = new Promise((done) => { seen = done; });
    const way = lights(round.sites.length); // a lamp for every bridge of the round
    way.node.classList.add('builder-dots');
    if (round.sites.length > 1) inBubble(way.node); // in the bubble's lower edge; one bridge alone needs no lamp
    const bubble = root.closest('.game')?.querySelector('.game-say');
    let scene = null, view = null, moving = null, stripped = '', wanted = { size: 0, sharp: '' }, signs = 0; // signs: px from the top that the bubble takes
    const pacer = createPacer(MAX_FRAME), pace = createDevicePace('builder'); // a phone that cannot keep up gets fewer pixels
    const model = { site: null, joints: [], run: null, drag: null, picked: null, tint: null, tags: {}, gap: '', sum: '', board: null, done: false, count: false, call: null, mark: null, hint: null, guide: null, cargo: null, weight: null, stock: null, freight: [], loading: false, starting: false, train: null, tumble: null, loads: [], dock: null, heap: [], tag: null };

    function open() {
        const { site, count, cargo, weight, bill } = round.sites[round.at];
        const afoot = round.crossing === 'walk', wagons = afoot ? 1 : weight?.wagons ?? site.level.wagons ?? 1; // on foot the one "wagon" is the drive itself, and not seen
        Object.assign(model, { site, count, cargo, weight, bill, loading: false, starting: false, gap: gapText(site), run: null, picked: null, tint: null, mark: null, hint: null });
        // the train carries what its sum is about; behind a wagon that is loaded by hand come others, with other things
        const carried = afoot ? [[]] : weight ? weight.carried : [[], ...(cargo ? followerLoads(cargo, wagons) : [])];
        Object.assign(model, { train: createTrain(wagons, LEAD, afoot, round.others.length), tumble: createTumble(), freight: carried[0], loads: carried.slice(1) });
        model.tags = Object.fromEntries(site.planks.map((plank) => [`p${plank.id}`, plank.text])); // a plank on the bridge says what it said in the pile
        canvas.dataset.level = site.level.id; // which site this is, for the robots that play it (devlog/tools)
        way.all(round.sites.map(({ missed, cargo: carried, weight: reckoned, bill: paid }, index) => (index >= round.at ? '' : missed.length || carried?.missed || reckoned?.missed || paid?.missed ? 'low' : 'lit')));
        way.now(round.at);
        fit();
        changed();
        const { level } = site, here = !level.when || level.when.includes(round.crossing) ? level.say : TEXT.comes[round.crossing][round.at % TEXT.comes[round.crossing].length];
        if (!help()) say(laidPlanks(site).length ? TEXT.again : round.at === 0 && round.sites.length > 1 ? TEXT.bridges(round.sites.length, here) : here);
        teach.steps(() => (weighing() || docked() ? [] : [{ line: TEXT.steps.planks }, ...(TEXT.steps[round.work === 'budget' ? 'budget' : round.crossing] ? [{ line: TEXT.steps[round.work === 'budget' ? 'budget' : round.crossing] }] : []), { on: go, line: TEXT.steps.go }]));
        guideOn();
    }

    // The longest sums any bridge of the round can come to show: the board of the question (sign.js) is as wide as the widest of
    // them before the first plank lies, so it never grows while building and keeps its place from bridge to bridge.
    const sums = round.sites.flatMap(({ site, cargo, weight }) => [longestSum(site), ...(cargo ? [longestLoadSum(cargo)] : []), ...(weight ? [weight.longest] : [])]); // another sum after a miss is no longer than that

    // Who fell in often enough at this bridge sees a strut to try.
    function help() {
        model.hint = bracing() && round.here >= HINT_AFTER && isClosed(model.site) ? hintFor(model.site) : null;
        if (model.hint) say(TEXT.hint);
        return model.hint;
    }

    // The canvas fills the overlay; what the bubble with its point leaves free is the site, with the pile and the question's board at its foot.
    function fit() {
        const box = boxOf(canvas), free = boxOf(root), low = liesSideways(root);
        const top = (bubble ? boxOf(bubble).bottom + TAIL : box.top) - box.top + 6;
        signs = top + canvas.offsetTop;
        view = createView({ width: box.width, height: box.height, top, bottom: free.bottom - box.top, left: free.left - box.left, right: free.right - box.left, low, short: root.closest('.game').clientHeight <= SHORT }, model.site.level.gap);
        model.board = fitSign(ctx, view.panel.sign, sums, low);
        go.style.width = `${view.panel.button}px`;
        go.classList.toggle('builder-slim', view.panel.small < 0.85);
        const size = Math.round(dragonSize(view.cell));
        wanted = { size, sharp: `${size} ${zoomOf(canvas)}` }; // the dragon is painted for the size it is shown at: anew when the window or its enlargement has changed (frame)
        if (!scene) {
            scene = createScene(themeFor(friend.category), strips(size), tallOf(friend.growth), hourOfPlace(placeOf(friend.category), time));
            stripped = wanted.sharp;
        }
        if (!model.train.afoot) model.train.lead = Math.max(LEAD, 2 + (0.3 * scene.tall * dragonSize(view.cell)) / view.cell); // a dragon that is large beside a small wagon stands further in front of it
        layoutScene(scene, canvas, view, model.site.level, RATIOS[pace.level]);
        placeAsk();
    }

    // The dragon as it stands, walks and flies, all looking right; none has a shadow, the site lays one on its ground.
    function strips(size, dragon = friend) {
        const look = { frames: 8, mood: 'happy', shadow: false, growth: dragon.growth, larger: zoomOf(canvas), place: placeOfLand(placeOf(friend.category), time) };
        return { stand: lit(dragonStripSteps(dragon, size, { ...look, seconds: 1.3 })), walk: lit(dragonStripSteps(dragon, size, { ...look, action: 'walk' })), fly: lit(dragonStripSteps(dragon, size, { ...look, action: 'fly' })) };
    }
    // The others that walk behind it, smaller: their pictures for this size, painted one frame at a time once the first dragon's are there.
    const ROOM = 0.8; // of its picture's width a dragon behind another needs
    let company = { sharp: '', looks: [] };
    function accompanied() {
        const painting = () => company.looks.flatMap((look) => Object.values(look.strips)).find((strip) => strip.next);
        model.train.apart = Math.max(APART, (wanted.size * SMALLER * ROOM) / view.cell); // on a small screen a dragon is wider than two cells
        if (!isStripping(scene) && company.sharp !== wanted.sharp && !painting()) { // one set of pictures at a time, as for the first dragon
            const size = Math.round(wanted.size * SMALLER);
            company = { sharp: wanted.sharp, looks: round.others.map((other) => ({ size, tall: tallOf(other.growth), strips: strips(size, other) })) };
        }
        model.train.company.forEach((one, k) => { one.look = company.looks[k]; });
        if (isStripping(scene)) return;
        const unpainted = painting();
        if (unpainted && !unpainted.next()) unpainted.next = null;
    }
    // In the light its land has at this hour: laid on the moving pictures once, when the last of them is painted.
    function lit(strip) {
        const place = placeOf(friend.category), light = hourOfPlace(place, time) && lightOf(place, time).dragon;
        if (!light) return strip;
        const own = Object.create(strip);
        own.next = () => {
            const more = strip.next();
            if (!more) own.canvas = inHour(strip.canvas, light);
            return more;
        };
        strip.renewed(() => { own.canvas = inHour(strip.canvas, light); });
        return own;
    }

    // ---------- what the train carries ----------
    // Asked as soon as the deck is closed, in a bubble at the dragon in which the number is written (clear/ask.js). Until it is right there are no struts.
    // Written wrong twice, it is shown how one gets there, and another sum of the same train comes: the number that was shown is not simply written down.
    const weighing = () => Boolean(model.weight) && !model.weight.done && isClosed(model.site);
    // At the dragon, under what stands at the top; in a window too low for both it may lie over that, never over the lower edge.
    function placeAsk() {
        placed = model.train.dragon.x;
        const room = asks.clientHeight - (asks.firstElementChild?.offsetHeight ?? 0) - 16;
        ask.place({ x: canvas.offsetLeft + toX(view, model.train.dragon.x), y: canvas.offsetTop + toY(view, 0), height: dragonSize(view.cell) * scene.tall }, Math.max(0, Math.min(signs, room)));
    }
    // A language dragon's number words stand on the board. Where the bubble hides the board, its line stands in the bubble as well, if there is room for it.
    // The bubble keeps a question under its name: the one with the line has a name of its own, for this bridge.
    function lineUp() {
        const { weight } = model, bubble = asks.firstElementChild, { sign } = view.panel, x = canvas.offsetLeft + sign.x + sign.w / 2, y = canvas.offsetTop + sign.y + sign.h / 2;
        if (!weight.worded || weight.lined) return;
        const again = (id) => { ask.close(); ask.open(id); placeAsk(); };
        const bottom = () => bubble.offsetTop + bubble.offsetHeight;
        weight.lined = true; // decided, once
        if (bubble.offsetTop > y || bottom() < y || bubble.offsetLeft > x || bubble.offsetLeft + bubble.offsetWidth < x) return; // the middle of the board is seen
        again(`${WEIGHT} ${round.at} with its line`);
        if (bottom() > asks.clientHeight - 8 || bubble.offsetTop < signs) again(WEIGHT);
    }
    const braces = () => Boolean(model.weight || model.bill); // a round in which the struts are the child's work: for the train, or within a budget
    const bracing = () => Boolean(model.weight?.done) || (Boolean(model.bill) && isClosed(model.site)); // the child sets struts now: once the train is reckoned, or the deck closed
    let placed = null; // where the dragon stood when the bubble was placed: it comes up to the bridge with its wagons
    const asks = document.createElement('div');
    asks.className = 'builder-asks';
    root.append(asks);
    const ask = createAsk({
        host: asks, subject: friend.subject, grade,
        own(id) {
            if (isBill(id)) return billing.question();
            const { weight } = model;
            if (weight.spent) {
                const others = round.sites.map((each) => each.weight).filter((each) => each !== weight);
                const next = weightFor({ subject: friend.subject, grade, turn: weight.turn, random, closed: closedTopics(), cart: weight.cart, others, wagons: weight.wagons, not: weight.total });
                Object.assign(weight, next.wagons === weight.wagons ? next : {}, { spent: false }); // the train stays as long as it is
                Object.assign(model, { freight: weight.carried[0], loads: weight.carried.slice(1) });
                changed();
                queueMicrotask(placeAsk); // once it stands in the bubble: it may be a line longer
            }
            const chapter = weight.unit ? 'math:weights' : weight.story === 'rows' ? 'math:times' : null; // of the exercise book: what a right sum counts for
            return { text: id === WEIGHT ? weight.text : `${weight.text}\n${weight.sum}`, answers: [weight.answer], right: 0, key: `builder ${weight.solved}`, shown: weight.shown, how: weight.how, typed: true, ...(chapter ? { chapter } : {}) };
        },
        onAnswer(id, right) {
            if (isBill(id)) return billing.answered(right);
            if (right) model.weight.done = true;
            else { Object.assign(model.weight, { missed: true, spent: true }); emit('builder:off'); }
        },
        done(id) {
            if (isBill(id)) return billing.settle();
            emit('builder:strut');
            changed();
            say(TEXT.weighed(model.weight.said));
            guideOn(true);
        },
    });

    // ---------- the wagon's load ----------
    // Asked for at the first "Los!" over a closed deck: the pile's places hold supplies then, and the next "Los!" judges what is in the wagon.
    const docked = () => model.loading && !model.cargo.done && isClosed(model.site); // loading: only ever in a round with a load
    const up = () => docked() || weighing(); // the train stands at the bridge: what its wagons carry is being laid in, or reckoned
    const aboard = () => model.cargo.loaded.filter(Boolean).length;
    const weighed = (text) => measured(model.cargo, text);
    const story = () => TEXT.load[model.cargo.story](fullText(model.cargo), supply(model.cargo.kind)?.many); // how much may come along; the rest is seen
    const atWagon = (x, y) => Math.abs(x - toX(view, START)) < 44 && y < toY(view, 0) + 12 && y > toY(view, 0) - 96;

    // After every change to the bridge or to the load.
    function changed() {
        const { site, cargo, weight, bill } = model, done = isClosed(site) && !docked() && !weighing();
        if (bill) bill.budget = isClosed(site) ? bill.budget ?? budgetOf(site, bill.costs) : null; // the money follows the deck: its wooden struts always fit in
        // a bridge that is braced without the child shows no knot to tie something to
        model.joints = joints(site).filter((joint) => braces() || joint.kind !== 'free' || site.struts.some((strut) => strut.a === joint.key || strut.b === joint.key));
        model.dock = docked() ? { loaded: cargo.loaded, items: cargo.items } : null;
        // within a budget every piece says what it costs, and what a cell of wood and of rope costs lies beside the pile; where steel is sold, of wood and of steel
        model.costs = bill && isClosed(site) ? { wood: bill.costs.wood, steel: bill.costs.steel, each: [WOOD, site.level.steel ? STEEL : ROPE].map((of) => ({ of, text: money(bill.costs[of]) })), pieces: Object.fromEntries(piecesOf(site, bill.costs).map((piece) => [piece.id, { full: pieceText(piece), short: piece.each === 100 ? pieceText(piece) : String(piece.cells) }])) } : null;
        model.stock = !weight ? null : bracing() ? strutsLeft(site) : 0; // struts are there once the train is reckoned; none to count where the bridge braces itself
        model.heap = cargo ? [...cargo.aboard, ...cargo.items.filter((_, place) => cargo.loaded[place]).map(({ kind }) => kind)] : model.freight;
        // the tag on the wagon: how much is in it already, a number to read; once the load is right or the train reckoned, how much it carries
        model.tag = weight ? (weight.done ? weight.tag : null) : !cargo ? null : cargo.done ? heldText(cargo, cargo.loaded) : cargo.given ? weighed(cargo.texts.given) : null;
        model.sum = weighing() ? weight.sum : docked() ? loadSum(cargo) : bill?.budget ? TEXT.purse(money(bill.budget)) : equation(site);
        model.done = done;
        canvas.setAttribute('aria-label', weighing() ? TEXT.weighing(model.sum) : docked() ? TEXT.dock(model.sum, cargo.items.map(({ kind, text }) => `${supply(kind).name}${text ? ` ${text}` : ''}`)) : TEXT.site(model.sum, site.planks.map((plank) => plank.text)));
        go.textContent = TEXT.start;
        go.classList.toggle('builder-early', !isClosed(site) || weighing());
        go.hidden = false;
        model.call = null;
        if (!weighing()) ask.close(); // a plank was taken out again, or it is done
        else if (ask.at() === null) { ask.open(WEIGHT); placeAsk(); lineUp(); }
    }

    // ---------- the first time: what to do is shown, one thing at a time ----------
    // quiet: only the moving finger; what was just said stays.
    // The game counts as known after the first bridge, which is one on foot. So at the first bridge with a cart and at the first
    // with a train the finger shows their own work once more (loading, the first strut), without the shell's ring and line.
    function guideOn(quiet = false) {
        const tell = (element, line) => (quiet ? teach.point(element) : teach.point(element, line));
        const own = !teach.active && round.novel && round.at === 0 && round.crossing !== 'walk';
        model.guide = null;
        // the first girder of all: a finger from the rock to the joint only steel reaches, once, without a word over what the dragon just said
        const girder = !teach.active && round.girder && !round.girded && bracing() && isClosed(model.site) ? girderFor(model.site) : null;
        if (girder) { const [from, to] = [girder.a, girder.b].map((key) => { const [x, y] = key.split(',').map(Number); return { x: toX(view, x), y: toY(view, y) }; }); model.guide = { from, to }; return; }
        if (!teach.active && !own) return;
        if (weighing()) return teach.point(null); // the question is there, with what it is written with
        if (docked()) { // what the wagon may carry was just said: only the finger shows the way
            const tile = tileOf(view, 0);
            if (aboard() === 0) model.guide = { from: { x: tile.x + tile.w / 2, y: tile.y + tile.h / 2 }, to: { x: toX(view, START), y: toY(view, 0) - 30 } };
            teach.point(aboard() ? go : null);
            return;
        }
        const { site } = model, spot =(key) => { const [x, y] = key.split(',').map(Number); return { x: toX(view, x), y: toY(view, y) }; };
        if (!isClosed(site)) {
            if (own) return; // planks are known
            const tile = tileOf(view, nextPlank(site)), first = laidPlanks(site).length === 0, [hole] = openings(site);
            model.guide = { from: { x: tile.x + tile.w / 2, y: tile.y - 4 }, to: { x: toX(view, (hole.from + hole.to) / 2), y: toY(view, 0) } }; // from the plank's upper rim: the line does not strike through what is written on it
            tell(null, first ? TEXT.teachPlank : TEXT.teachPlankMore);
            return;
        }
        const strut = bracing() && site.struts.length === 0 && hintFor(site);
        if (strut) { model.guide = { from: spot(strut.a), to: spot(strut.b) }; tell(null, TEXT.teachStrut); return; }
        // a piece the deck hangs on stands: a tap on it makes it a rope (one that props the deck from below would fall as a rope)
        const hangs = ({ a, b }) => [[a, b], [b, a]].some(([low, top]) => model.joints.find((joint) => joint.key === low)?.kind === 'deck' && Number(top.split(',')[1]) > 0);
        const hanging = model.bill && own && !round.turned && site.struts.find(hangs);
        if (hanging) {
            const from = spot(hanging.a), to = spot(hanging.b), middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
            model.guide = { from: middle, to: middle };
            teach.point(null);
            if (!quiet) say(TEXT.teachRope); // not over what the dragon says to a fall
            return;
        }
        tell(go, TEXT.teachGo);
    }

    // A plank that leads to a full deck. Only shown the first time; any other way to the sum is as good.
    function nextPlank(site) {
        const loose = site.planks.filter((plank) => plank.at === null), rest = site.level.gap - laidPlanks(site).reduce((all, plank) => all + plank.cells, 0);
        const fills = (left, planks) => left === 0 || planks.some((plank) => plank.cells <= left && fills(left - plank.cells, planks.filter((each) => each !== plank)));
        const good = loose.find((plank) => plank.cells <= rest && fills(rest - plank.cells, loose.filter((each) => each !== plank)));
        return site.planks.indexOf(good ?? loose[0]);
    }

    // ---------- building ----------
    const input = attachInput(root, canvas, () => (model.run || model.starting || moving || !view ? null : {
        view, planks: model.site.planks, joints: braces() ? model.joints : [], picked: model.picked !== null, dock: docked() ? PLACES : null,
        bars: [...laidPlanks(model.site).map((plank) => ({ kind: 'plank', id: plank.id, ax: plank.at, ay: 0, bx: plank.at + plank.cells, by: 0 })),
            ...(braces() ? model.site.struts : []).map(({ id, a, b }) => { const [ax, ay] = a.split(',').map(Number), [bx, by] = b.split(',').map(Number); return { kind: 'strut', id, ax, ay, bx, by }; })],
    }), {
        plank(id, px) {
            const { site } = model, { missed } = round.sites[round.at], step = laidPlanks(site).length;
            model.picked = null;
            if (lay(site, id, px === null ? 0 : (px - view.x0) / view.cell)) {
                emit('builder:plank');
                if (!braces() && isClosed(site)) { brace(site); emit('builder:strut'); }
                edited();
                if (isClosed(site)) say(model.bill ? TEXT.budget(gapText(site), money(model.bill.budget), site.level.steel) : (weighing() ? TEXT.reckon : model.weight ? TEXT.closed : TEXT.braced)(gapText(site)));
                else if (leadsOn(site)) say(equation(site));
                else { miss(missed, step); say(TEXT.stuck); }
            } else {
                const fault = misfit(site, id);
                emit('builder:off');
                if (fault) miss(missed, step);
                say(fault ? TEXT.long(fault.sum, gapText(site)) : TEXT.noRoom);
                return;
            }
            guideOn();
        },
        strut(from, to) {
            const { site } = model, fault = strutFault(site, from, to);
            model.picked = null;
            if (!bracing()) { say(isClosed(site) ? TEXT.weighFirst : TEXT.planksFirst); return; }
            if (fault) { if (TEXT.fault[fault]) say(TEXT.fault[fault]); return; }
            join(site, from, to);
            emit('builder:strut');
            edited();
            const steel = madeOf(site, from, to) === STEEL;
            if (steel) round.girded = true; // the finger has shown it, or the child found it: it is known now
            say(steel ? TEXT.girder : TEXT.joined);
            guideOn();
        },
        pick(key) {
            const { picked } = model;
            model.picked = picked === key ? null : key;
            if (picked && picked !== key) this.strut(picked, key);
        },
        // A supply goes into the wagon, or it comes back to its place. Nothing is judged before the button.
        supply(place, into = !model.cargo.loaded[place]) {
            model.cargo.loaded[place] = into;
            emit(into ? 'builder:plank' : 'builder:off');
            changed();
            guideOn();
        },
        take({ kind, id }) {
            // a piece that is paid for becomes a rope at the first tap and goes at the second
            const roped = kind !== 'plank' && model.bill && turnStrut(model.site, id) === 'rope';
            if (kind !== 'plank') { if (!model.bill) takeStrut(model.site, id); round.turned = true; }
            else {
                takePlank(model.site, id);
                model.loading = false;
                if (!braces()) model.site.struts = []; // they come again with the last plank
            }
            model.picked = null;
            emit(roped ? 'builder:strut' : 'builder:off');
            edited();
            say(kind === 'plank' ? equation(model.site) : roped ? TEXT.roped : TEXT.taken);
            guideOn();
        },
        away(x, y) {
            model.picked = null;
            const last = docked() ? model.cargo.loaded.lastIndexOf(true) : -1;
            if (last >= 0 && atWagon(x, y)) this.supply(last, false); // a tap on the wagon: one comes out again
        },
    });

    function edited() {
        model.mark = null;
        model.hint = null;
        changed();
    }

    // ---------- the drive ----------
    go.addEventListener('click', () => {
        if (model.run || model.starting || moving) return;
        if (!isClosed(model.site)) { model.call = 'gap'; say(TEXT.open); return; }
        const { cargo } = model;
        if (ask.at() !== null) { if (weighing()) say(TEXT.weighFirst); else if (model.bill) say(TEXT.billFirst); return; } // also while the right number is still shown
        if (model.bill) { // what the struts cost is worked out before the drive; too much is told, and nothing rolls
            const due = billing.due();
            if (due === 'ask') { teach.point(null); model.guide = null; ask.open(billing.id()); placeAsk(); canvas.setAttribute('aria-label', TEXT.weighing(billing.sum())); }
            if (due) return;
        }
        if (cargo && !cargo.done && !model.loading) { // before the first drive the wagon is loaded
            model.loading = true;
            changed();
            model.call = 'dock';
            say(story());
            guideOn();
            return;
        }
        if (cargo && !cargo.done) {
            const verdict = judgeLoad(cargo, cargo.loaded);
            if (verdict !== 'right') {
                cargo.missed = true;
                emit(verdict === 'heavy' ? 'builder:creak' : 'builder:off');
                say(verdict === 'heavy' ? TEXT.heavy[cargo.story](heldText(cargo, cargo.loaded), supply(cargo.kind)?.many) : TEXT.light[cargo.story]);
                return;
            }
            cargo.done = true;
            changed();
            model.sum = loadSum(cargo, cargo.loaded); // the load as it is, while the shore sinks for the drive
        }
        depart();
    });

    function depart(line = pick(random, model.train.afoot ? TEXT.goWalk : TEXT.go)) {
        teach.point(null);
        Object.assign(model, { starting: true, picked: null, mark: null, hint: null, guide: null, tint: null }); // the train rolls up to the bridge first, if it waits
        fadeOut(model.tumble);
        go.hidden = true;
        say(line);
    }
    const billing = createBilling({ model, say, sound: (name) => emit(`builder:${name}`), changed, depart });

    function heard(event) {
        const { run } = model, broke = run.truss.broken.at(-1);
        emit(`builder:${event}`);
        if (event === 'snap') burst(scene, 'snap', broke.x, broke.y);
        if (event === 'creak') say(pick(random, TEXT.creak));
        if (event === 'splash') { burst(scene, 'splash', run.x, 0); say(TEXT.fell[causeOf(model.site, report(run)).why]); }
        if (event === 'across') { burst(scene, 'across', run.x, 2); teach.done(); say(pick(random, TEXT.crossed)); }
    }

    function driven() {
        const { run, site } = model, result = report(run);
        if (result.crossed) {
            round.at += 1;
            round.here = 0;
            if (round.at < round.sites.length) return moveOn();
            memory.round = null;
            if (!leg) update(DONE_KEY, 0, (built) => (Number(built) || 0) + 1).catch(() => {}); // a leg is no round: what crosses next stays as it was
            else if (round.crossing === 'cart') save(CARTED_KEY, true).catch(() => {});
            const { asked, right } = tallyOf(round.sites), won = leg || right >= neededOf(asked); // on a way, across is across
            return finish(won, won ? TEXT.won(friend.name, round.sites.length) : TEXT.held(right, asked, neededOf(asked)));
        }
        round.here += 1;
        round.falls += 1;
        if (round.falls >= FALLS) {
            memory.round = { ...round, falls: 0 };
            return finish(false, TEXT.pause(friend.name));
        }
        Object.assign(model, { run: null, tint: result.loads, mark: causeOf(site, result) });
        changed();
        help();
        guideOn(true);
    }

    // The train follows the drive, or rolls to where it belongs; what a wagon loses tumbles into the water. Only for the eye.
    function trained(dt) {
        const { train, tumble, run } = model, heaps = [model.heap, ...model.loads];
        followTrain(train, run, dt, up() || model.starting);
        if (ask.at() !== null && train.dragon.x !== placed) placeAsk();
        for (const event of train.events.splice(0)) {
            if (event.kind === 'plop') burst(scene, 'plop', event.x, 0);
            else spill(tumble, loadPlaces(train.wagons[event.wagon], heaps[event.wagon]), { vx: run?.vx ?? 0, vy: run?.vy ?? 0 }, random);
        }
        advanceTumble(tumble, dt);
        if (!run && !tumble.bodies.length) reload(train); // fished out: it lies on the wagons again
        for (const event of tumble.events.splice(0)) burst(scene, 'plop', event.x, 0);
    }

    // The picture slides aside with the bridge that held, and the next site comes in.
    function moveOn() {
        const before = document.createElement('canvas');
        before.width = canvas.width;
        before.height = canvas.height;
        before.getContext('2d').drawImage(canvas, 0, 0);
        scene.close = 0;
        scene.layers = {}; // the next land is painted layer by layer, meanwhile the bridge that held stays in the picture
        open();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(before, 0, 0); // a canvas that gets its size is empty, and this moment is seen
        moving = { before, since: 0 };
    }

    // ---------- every frame ----------
    const sizes = new ResizeObserver(() => { // the end of a round takes the site out of the page
        if (!model.site || !root.isConnected) return;
        fit(); // the phone was turned, or the window pulled wider
    });
    sizes.observe(root);
    if (bubble) sizes.observe(bubble); // when it grows, the site gives way

    const loop = createLoop(frame, () => false);
    /** -> for how long nothing new is wanted, ms */
    function frame(ms) {
        if (!canvas.isConnected) { // the game was closed
            loop.stop();
            sizes.disconnect();
            ask.drop();
            return 0;
        }
        const busy = model.run || moving || input.drag;
        const dt = pacer.due(ms);
        if (dt === null) return 0; // the screen offers more pictures than the site needs
        if (busy && !moving && pace.add(pacer.gap)) fit(); // judged while something is built or driven: at rest it paints seldom on purpose
        model.drag = input.drag;
        if (wanted.sharp !== stripped && !isStripping(scene)) { // one set of pictures at a time: a window that is being pulled wider asks for many sizes
            restrip(scene, strips(wanted.size));
            stripped = wanted.sharp;
        }
        if (model.starting && isUp(model.train)) { reload(model.train); Object.assign(model, { starting: false, run: createCrossing(model.site) }); }
        if (model.run) {
            advance(model.run, dt);
            for (const event of model.run.events.splice(0)) heard(event);
        }
        trained(dt);
        if (round.others.length) accompanied();
        if (moving) {
            if (isPainted(scene)) moving.since += dt;
            const way = Math.min(1, moving.since / MOVE_ON), eased = way * way * (3 - 2 * way), wide = view.width;
            drawScene(ctx, scene, model, dt, wide * (1 - eased));
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(moving.before, -eased * canvas.width, 0);
            if (way >= 1) moving = null;
        } else drawScene(ctx, scene, model, dt);
        if (isPainted(scene) && !scene.late.size && allThere()) seen(); // the site as it stays: painted, not drawn in plain colours first
        if (model.run && isOver(model.run)) driven();
        const painting = company.looks.some((look) => Object.values(look.strips).some((strip) => strip.next));
        const still = !painting && isStill(model.train, up()) && !model.tumble.bodies.length && !isStripping(scene);
        return model.run || model.starting || moving || input.drag || !still || !isPainted(scene) || scene.late.size ? 0 : AT_REST;
    }

    open();
    loop.start();
    return there;
}
