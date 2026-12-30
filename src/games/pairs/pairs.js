// "Drachen-Paare" screen: a board of flat stones that lie face down (in the code they are still called cards). Two are
// turned; if they belong together they stay open, otherwise both are shown for a moment and turn back. The rule and the turns to reach stay in sight.
import './pairs.css';
import { showFitted } from '../fit.js';
import { again, arrive, right as cheer } from '../../motion.js';
import { closed } from '../../storage/learned.js';
import { strewnStyle } from '../../space/strewn.js';
import { tapOn } from '../hand.js';
import { pause, toRead } from '../../pause.js';
import { answered as counted } from '../counted.js';
import { columnsFor, isPair, newBoard, picturesFor, rating } from './rules.js';
import { fetchSome, isThere, pictureOf } from '../../kit/task-picture.js';
import { seenOf } from '../../kit/seen.js';
import { grouped } from '../../tasks/question.js';
import { SIZES } from '../../data/sizes.js';

const LOOK = 1300; // ms to read two cards that do not belong together
const TURNED = 200; // ms a stone takes to turn over (pairs.css)
// The den of a wide window (public/art/game-pairs-wide.webp): how wide it is for its height, and a metre in it as a share of its width
// (its lantern is 0.34 m high, its nest 0.7 m across). A stone is no larger beside the teddy bear than a stone to step on (data/sizes.js).
const DEN = { wide: 1800 / 960, metre: 0.194 };

export const options = { strips: true };

// A drawing lies inside the oval of a stone's face: so much of the stone that oval takes, a stone's width for its height (about; a wider or narrower stone only leaves more room), and
// how high a round drawing (clock, circle of shares) may be, which has no corners.
const FACE = 0.94, STONE = 1.4, ROUND = 0.86;
/** What a maths task shows, as large as its own shape fits the stone. */
function drawingOf(seen) {
    const place = seenOf(seen), { width, height } = place.querySelector('svg').viewBox.baseVal;
    const round = seen.kind === 'dial' || (seen.kind === 'share' && !seen.across), slim = width / height / STONE, high = round ? ROUND : FACE / Math.hypot(1, slim);
    place.style.setProperty('--wide', `${(round ? 100 : 100 * high * slim).toFixed(1)}%`);
    place.style.setProperty('--tall', `${(100 * high).toFixed(1)}%`);
    return place;
}

const WAIT = 800; // ms a board waits for its pictures at the most (classes 1 and 2); then it is dealt with what is there
const ENOUGH = 12; // pictures that are there: six that go together are found among them, so nothing is waited for

// Where a board may show painted things they are fetched first, a few more with every board.
export function start(stage, world) {
    const arts = picturesFor(world.friend.subject, world.grade), fetched = fetchSome(arts);
    if (arts.filter(isThere).length >= Math.min(ENOUGH, arts.length)) return deal(stage, world);
    return Promise.race([fetched, new Promise((go) => { setTimeout(go, WAIT); })]).then(() => { if (stage.isConnected) deal(stage, world); });
}

function deal(stage, { friend, grade, random, fresh, say, nod, watch, finish, teach }) {
    let first = null; // the card turned first in this turn
    let turns = 0, found = 0, locked = false;

    const grid = document.createElement('div');
    grid.className = 'pairs';
    // one card laid out as on the board to come: which words can be read on it
    grid.style.setProperty('--columns', columnsFor(friend.subject, grade));
    for (const [name, value] of [['--den-wide', DEN.wide], ['--den-metre', DEN.metre], ['--stone', SIZES.step]]) stage.style.setProperty(name, value); // for all that lies on the stage
    const probe = document.createElement('button');
    probe.className = 'pairs-card open';
    grid.append(probe);
    stage.append(grid);
    const board = newBoard({ subject: friend.subject, grade, random, fresh, fits: (word) => showFitted(probe, word), closed: closed(), shown: isThere, drawn: true });
    probe.remove();
    grid.style.setProperty('--columns', board.columns);
    const rule = document.createElement('p');
    rule.className = 'pairs-rule sheet';
    rule.textContent = board.prompt;
    const count = document.createElement('p');
    count.className = 'pairs-count sheet';
    count.innerHTML = '<span></span><i> · </i><span></span>'; // two lines on the slip; one line with the dot between them where the slip lies under the stones
    const [pairsFound, , turnsTaken] = count.children;
    const buttons = board.cards.map((card, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `pairs-card pairs-${card.side}`;
        button.style.cssText = strewnStyle(index, board.columns);
        button.dataset.index = index;
        button.setAttribute('aria-label', `Stein ${index + 1}, verdeckt`);
        return button;
    });
    grid.append(...buttons);
    arrive(buttons, board.columns);

    const showCount = () => {
        pairsFound.textContent = `${found} von ${board.pairs} Paaren`;
        turnsTaken.textContent = turns <= board.limit ? `${turns} von ${board.limit} Zügen` : `${turns} Züge, das Ziel war ${board.limit}`;
    };

    function turnUp(button, card) {
        button.classList.remove('closed');
        button.classList.add('open');
        if (card.picture) button.replaceChildren(pictureOf(card.picture));
        else if (card.seen) button.replaceChildren(drawingOf(card.seen));
        else showFitted(button, grouped(card, card.text)); // a sum's numbers as the task sheet writes them: "1 000"
        button.setAttribute('aria-label', card.picture || card.seen ? 'Ein Bild' : card.text);
    }

    function turnDown(button, index) {
        button.textContent = '';
        button.style.fontSize = '';
        button.classList.remove('open', 'miss');
        button.classList.add('closed'); // turns over, so it is seen going back
        button.setAttribute('aria-label', `Stein ${index + 1}, verdeckt`);
    }

    function end() {
        if (!grid.isConnected) return;
        const stars = rating(turns, board);
        if (stars === 1) finish(false, `Alle Paare gefunden, in ${turns} Zügen! ${friend.name} hat gern mit dir gespielt. Schaffst du es in ${board.limit}?`);
        else finish(true, stars === 3 ? `Alle Paare in nur ${turns} Zügen! ${friend.name} staunt.` : `Alle Paare gefunden! ${friend.name} freut sich.`);
    }

    grid.addEventListener('click', (event) => {
        const button = event.target.closest('.pairs-card');
        if (!button || locked || button.classList.contains('open')) return;
        const index = Number(button.dataset.index), card = board.cards[index];
        turnUp(button, card);
        watch(button);
        teach.point(null);
        if (!first) { first = { button, card, index }; return; }
        const other = first;
        first = null;
        turns += 1;
        if (isPair(other.card, card)) {
            teach.done();
            found += 1;
            counted(card.chapter ?? null, true); // every pair found counts; a turn that misses is memory, and tells the exercise book nothing
            button.classList.add('found');
            other.button.classList.add('found');
            for (const each of [other.button, button]) cheer(each, { delay: TURNED }); // once the second one lies open
            nod();
            say(found < board.pairs ? 'Ein Paar!' : 'Geschafft!');
            showCount();
            if (found === board.pairs) { locked = true; setTimeout(end, LOOK); }
            return;
        }
        button.classList.add('miss');
        other.button.classList.add('miss');
        for (const each of [other.button, button]) again(each, { delay: TURNED });
        // a sum with a wrong result: the dragon says how it is worked out, and the two stay open as long as that takes to read
        const why = other.card.side !== card.side && (other.card.why ?? card.why);
        say(other.card.side === card.side ? board.same[card.side] : why || 'Die gehören nicht zusammen. Merk sie dir!');
        showCount();
        locked = true;
        pause(grid, why ? toRead(why) : LOOK, () => {
            turnDown(button, index);
            turnDown(other.button, other.index);
            locked = false;
        });
    });

    stage.append(rule, count, grid);
    say('Was gehört zusammen?');
    teach.steps(() => {
        const two = buttons.filter((each) => !each.classList.contains('open')).slice(0, 2); // stones that still lie face down
        return [
            { on: rule, line: 'Auf dem Zettel steht, was ein Paar ist.' },
            ...(two.length === 2 ? [{ on: two[0], line: 'Dreh zwei Steine um. Ein Paar bleibt offen liegen.', way: tapOn(...two) }] : []),
        ];
    });
    showCount();
}
