// "Brückenbauer" (bridge builder), pure rules: which bridges a round has, what the sum of the planks says,
// and when a round ends. Chance comes from the injected `random`. How a bridge holds is physics (truss.js).
import { BUILDER_BUDGET, LEVELS, STAGES } from '../../data/builder.js';
import { pick, shuffled } from '../../tasks/chance.js';
import { gradeNumber, numberText } from './planks.js';
import { isClosed, laidPlanks, openings } from './site.js';

export const FALLS = 5; // splashes in one round, then the dragon takes a break; "Nochmal" goes on at the same bridge
export const HINT_AFTER = 2; // splashes at one bridge, then a dashed line shows a strut that would help

const levelOf = (id) => LEVELS.find((level) => level.id === id);

export const BRIDGES = 3; // a round

// Who goes over the bridges of a round, in turn, and with it what the round asks for besides the planks:
//   walk  – dragons on foot: the planks are all the work, so there is one bridge more
//   cart  – the dragon pulls its wagon: the wagon is loaded
//   train – the heavy one: what it carries is reckoned, then its struts are set
// Only for the train the child braces the bridge; for the others it stands on its struts as soon as the deck is closed.
// built: rounds the child has ended so far. A round never mixes them: it shows two kinds of work at most.
const CROSSINGS = ['walk', 'cart', 'train'];
export const crossingFor = (built) => CROSSINGS[built % CROSSINGS.length];
export const bridgesFor = (crossing) => (crossing === 'walk' ? BRIDGES + 1 : BRIDGES);

// Of the exercise book (src/storage/chapters.js): a deck whose planks fill the gap at the first go, and a wagon loaded right at the first go, are right answers.
// Planks with number words are no sum of a chapter. -> the chapter, or null
export const deckChapter = (subject) => (subject === 'math' ? 'math:plus' : null);
export const loadChapter = (subject, load) => (subject !== 'math' ? null : load.story === 'rows' ? 'math:times' : load.story === 'count' ? 'math:numberPairs' : 'math:plus');
// What a round with the cart asks besides the planks, in turn: its wagon is loaded ('load'), or struts and ropes are chosen within a budget and
// what they cost is reckoned ('budget'). The first one is loading. billed: whether the class can work out such a bill (budget.js); else it loads.
export const workFor = (built, billed = true) => (crossingFor(built) !== 'cart' ? null : billed && Math.floor(built / CROSSINGS.length) % 2 === 1 ? 'budget' : 'load');
export const COMPANY = 2; // dragons that walk behind the one on foot, at the most
/** friends: the child's dragons, in the order they came; turn: rounds ended, so it is not always the same two. -> the ones that come along */
export function walkersFor(friends, friend, turn = 0) {
    const others = friends.filter(({ id }) => id !== friend.id);
    return others.map((_, k) => others[(k + turn) % others.length]).slice(0, COMPANY);
}
// A leg (one bridge on a way, data/legs.js) is walked over, or a cart is pulled over it where the way asks for that (playGame's `crossing`); a train never is.
export const legCrossing = (asked) => (asked === 'cart' ? 'cart' : 'walk');
/** What a leg asks besides the planks: a cart is loaded, never within a budget. */
export const legWork = (crossing) => (crossing === 'cart' ? 'load' : null);
/** Whether a cart leg shows how a wagon is loaded: until a cart has crossed once, in a round (built) or on a way before (carted). */
export const legNovel = (crossing, built, carted) => crossing === 'cart' && built <= CROSSINGS.indexOf('cart') && !carted;
/** Whether this is the child's first round with its kind of crossing, or its first within a budget: what is new in it is shown once. */
export const isNovel = (built, work = null) => built < CROSSINGS.length * (work === 'budget' ? 2 : 1);

/** The stages a grade gets, one after the other. */
export const stagesFor = (grade) => STAGES.filter((stage) => stage.from <= Math.max(1, gradeNumber(grade)));

/** Every pile that may lie ready at a level. */
export const pilesOf = (level) => [level.pile, ...(level.piles ?? [])];

/**
 * The levels of the next round: `bridges` of the stage the child has come to, by chance, each with one of its piles (a stage
 * that has fewer is filled up from the one before). built: rounds the child has won so far. Who is through all stages gets
 * any but the first. fresh (games/fresh.js): then they are seldom the bridges of last time.
 */
export function roundFor({ grade, built, random, fresh = null, bridges = BRIDGES }) {
    const stages = stagesFor(grade), take = (ids, count) => (fresh ? fresh.take(random, ids, count) : shuffled(random, ids).slice(0, count));
    let left = built;
    const stage = stages.find((each) => (left -= each.rounds) < 0);
    const pool = stage ? stage.levels : stages.slice(1).flatMap((each) => each.levels);
    const first = built === 0 ? take(stage.opens, 1) : [];
    const ids = [...first, ...take(pool.filter((id) => !first.includes(id)), bridges - first.length)];
    const before = stages[stages.indexOf(stage) - 1]?.levels ?? [];
    if (ids.length < bridges) ids.unshift(...take(before, bridges - ids.length)); // the easier ones first
    return ids.map((id) => { const level = levelOf(id); return { ...level, pile: pick(random, pilesOf(level)) }; });
}

/** Whether steel is sold in a round within a budget: from a grade on, and once the child has had the round about ropes. */
export const sellsSteel = (grade, built) => gradeNumber(grade) >= BUILDER_BUDGET.steel.from && built >= BUILDER_BUDGET.steel.built;
/** Whether this is the first round in which steel is sold: the first girder is shown once, like every other first move. */
export const showsGirder = (grade, built) => sellsSteel(grade, built) && !sellsSteel(grade, built - 2 * CROSSINGS.length);

/**
 * The bridges of a round within a budget: of its own levels, whatever the grade, the easier first, and never all of them, so that two rounds are seldom alike.
 * pieces: struts such a bridge has at the most.
 * steel: it is sold in this round; then the last bridge is one where the rock lies out of wood's reach (only there a girder can be set: level.steel).
 */
export function budgetRound({ random, pieces, fresh = null, bridges = BRIDGES, steel = false }) {
    const { levels, far } = BUILDER_BUDGET, take = (ids, count) => (fresh ? fresh.take(random, ids, count) : shuffled(random, ids).slice(0, count));
    const near = take(levels, Math.min(bridges - (steel ? 1 : 0), levels.length - 1)).sort((a, b) => levels.indexOf(a) - levels.indexOf(b));
    return [...near, ...(steel ? take(far, 1) : [])].map((id) => { const level = levelOf(id); return { ...level, pile: pick(random, pilesOf(level)), room: pieces }; });
}

const unitOf = (site) => site.planks[0].value / site.planks[0].cells;

/** What the gap measures, as the child reads it. */
export const gapText = (site) => numberText(site.level.gap * unitOf(site));

/** The planks on the bridge as a sum, a "?" where the deck is open: "4 + ? = 12", "4 + 3 + 5 = 12". A plank that says a task or a word
 *  stands there as its number: that is told only once the child has laid it, and what is still missing stays the child's to find. */
export function equation(site) {
    const parts = [...laidPlanks(site).map((plank) => ({ at: plank.at, text: numberText(plank.value) })), ...openings(site).map(({ from }) => ({ at: from, text: '?' }))];
    return `${parts.sort((a, b) => a.at - b.at).map((part) => part.text).join(' + ')} = ${gapText(site)}`;
}

/** The longest sum this bridge can come to show: its board is wide enough for it from the start. */
export function longestSum(site) {
    const total = gapText(site);
    let longest = '';
    for (let mask = 0; mask < 1 << site.planks.length; mask++) {
        const laid = site.planks.filter((_, index) => (mask >> index) & 1), open = site.level.gap - laid.reduce((cells, plank) => cells + plank.cells, 0);
        if (open < 0) continue;
        const sum = `${[...laid.map((plank) => numberText(plank.value)), ...(open ? ['?'] : [])].join(' + ')} = ${total}`;
        if (sum.length > longest.length) longest = sum;
    }
    return longest;
}

/** What is said when a plank fits nowhere: { sum: "4 + 5 = 9" } when the planks are too long together (by how much is the child's to find), null when only the place is taken or the deck is full. */
export function misfit(site, id) {
    const all = [...laidPlanks(site), site.planks[id]], cells = all.reduce((sum, plank) => sum + plank.cells, 0);
    if (cells <= site.level.gap || isClosed(site)) return null;
    const sum = all.map((plank) => numberText(plank.value)).join(' + ');
    return { sum: all.length > 1 ? `${sum} = ${numberText(cells * unitOf(site))}` : sum };
}

/** Whether the open stretches can still be filled exactly with planks that lie ready. */
export function leadsOn(site) {
    const fill = (rooms, planks) => {
        const [room, ...rest] = rooms;
        if (room === undefined) return true;
        if (room === 0) return fill(rest, planks);
        return planks.some((cells, index) => cells <= room && fill([room - cells, ...rest], planks.filter((_, at) => at !== index)));
    };
    return fill(openings(site).map(({ from, to }) => to - from), site.planks.filter((plank) => plank.at === null).map((plank) => plank.cells));
}

// What counts as learnt: a thing to work out is right when the first choice the child commits to is right. A miss costs that
// one credit and nothing else. A bridge keeps its misses as the steps at which they happened (how many planks lay before).
export const SHARE = 0.8; // of the things to work out so many are right at the first go in a round that is won: nine to fifteen are asked, so two may go wrong (tests: who takes them as they come hardly ever wins)

/** Notes a wrong choice at this step of a bridge. missed: the bridge's list of such steps. */
export function miss(missed, step) {
    if (!missed.includes(step)) missed.push(step);
}

/** bridges: [{ site, missed, cargo, weight, bill }] -> { asked: things there were to work out, right: of them at the first go }.
 *  Every plank of a closed deck is one, and so are what the train carries, once written, the load of a wagon that went, and the bill of the struts ({ done, missed } each). */
export function tallyOf(bridges) {
    let asked = 0, right = 0;
    for (const { site, missed, cargo, weight, bill } of bridges) {
        const steps = isClosed(site) ? laidPlanks(site).length : 0, acts = [cargo, weight, bill].filter((act) => act?.done);
        asked += steps + acts.length;
        right += steps - missed.filter((step) => step < steps).length + acts.filter((act) => !act.missed).length;
    }
    return { asked, right };
}

/** How many must be right at the first go. */
export const neededOf = (asked) => Math.ceil(asked * SHARE);
