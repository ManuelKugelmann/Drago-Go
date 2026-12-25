// "Brückenbauer" screen: lay planks that add up to the gap, brace their joints, load the wagon with as much as it may
// carry, pay for the struts, and let the dragon roll across. Rules in rules.js, site.js, planks.js, price.js and load.js, physics in truss.js and crossing.js, the picture in scene.js.
import './builder.css';
import { lights } from '../../kit/lights.js';
import { BUILDER_TEXT as TEXT } from '../../data/builder.js';
import { dragonStripSteps } from '../../dragons/canvas.js';
import { emit } from '../../events.js';
import { closed as closedTopics } from '../../storage/learned.js';
import { load, update } from '../../storage/storage.js';
import { integer, pick } from '../../tasks/chance.js';
import { START, advance, causeOf, createCrossing, isOver, report } from './crossing.js';
import { hintFor } from './hint.js';
import { attachInput } from './input.js';
import { PLACES, heldText, judgeLoad, loadFor, loadSum, measured } from './load.js';
import { judgePay, moneyText, priceFor, priceSum } from './price.js';
import { createPurse } from './purse.js';
import { dress, lookFor } from './planks.js';
import { FALLS, HINT_AFTER, LONG, equation, gapText, leadsOn, longestSums, misfit, miss, neededOf, roundFor, tallyOf } from './rules.js';
import { allThere } from './art.js';
import { burst, createScene, drawScene, isPainted, layoutScene } from './scene.js';
import { createSite, isClosed, join, joints, laidPlanks, lay, openings, strutFault, takePlank, takeStrut } from './site.js';
import { themeFor } from './themes.js';
import { createView, tileOf, toX, toY } from './view.js';
import { boxOf, liesSideways, zoomOf } from '../zoom.js';
import { dragonSize } from './wagon.js';
import { createLoop } from '../../loop.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';

export const options = { ownDragon: true, quiet: true };
const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const MOVE_ON = 0.8; // seconds from one bridge to the next
const AT_REST = 30; // ms between two pictures while nothing is built or driven: the water alone needs no more
const DONE_KEY = 'builder'; // rounds won, on the device: later rounds have harder bridges
const SHORT = 480; // px of height: a phone held sideways, or a small one with its writing set large
const BESIDE = 0.48; // of the width: the most the sum's board takes where the dragon's words stand beside it
const SUM_EDGE = 37; // px of the sum's board that are its edges and not writing

export function start(stage, context) {
    const root = document.createElement('div');
    root.className = 'builder';
    stage.append(root);
    const { memory = {} } = context;
    if (memory.round) return play(root, context, memory.round); // "Nochmal": the same bridge, as it was left
    return load(DONE_KEY, 0).catch(() => 0).then((built) => (root.isConnected ? play(root, context, newRound(context, Number(built) || 0)) : null));
}

function newRound({ friend, grade, random, fresh }, built) {
    const levels = roundFor({ grade, built, random, fresh }), { subject } = friend, closed = closedTopics();
    const shift = integer(random, 0, 5); // which way of writing, load and price a round begins with; its bridges take turns from there
    const sites = levels.map((level, index) => {
        const turn = shift + index, look = lookFor({ subject, grade, turn, gap: level.gap, closed });
        const cargo = { ...loadFor({ subject, grade, turn, random, closed }), loaded: Array(PLACES).fill(false), done: false, missed: false };
        const price = { ...priceFor({ subject, grade, turn, random, closed, struts: level.struts }), given: Array(PLACES).fill(false), done: false, missed: false };
        return { count: look.unit === 1, site: createSite(level, dress(level, look, { subject, grade, random, closed })), missed: [], cargo, price }; // missed, cargo, price: rules.js
    });
    return { sites, at: 0, falls: 0, here: 0 }; // falls: splashes in this round, here: at this bridge
}

function play(root, { friend, random, say, finish, memory = {}, teach = NO_TEACH }, round) {
    root.innerHTML = `
        <canvas class="builder-view"></canvas>
        <div class="builder-top"><p class="builder-sum"></p></div>
        <button type="button" class="builder-go act"></button>`;
    const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
    const sum = root.querySelector('.builder-sum'), head = root.querySelector('.builder-top'), go = root.querySelector('.builder-go');
    let seen = null; // called when the site is painted
    const there = new Promise((done) => { seen = done; });
    const way = lights(round.sites.length); // a lamp for every bridge of the round
    way.node.classList.add('builder-dots');
    head.append(way.node);
    const bubble = root.closest('.game')?.querySelector('.game-say');
    let scene = null, view = null, moving = null, room = 0; // room: px of width the sum's board was fitted to
    const pacer = createPacer(MAX_FRAME), pace = createDevicePace('builder'); // a phone that cannot keep up gets fewer pixels
    const model = { site: null, joints: [], run: null, drag: null, picked: null, tint: null, tags: {}, gap: '', count: false, call: null, mark: null, hint: null, guide: null, cargo: null, price: null, loading: false, dock: null, till: false, aboard: 0, sack: null };

    function open() {
        const { site, count, cargo, price } = round.sites[round.at];
        Object.assign(model, { site, count, cargo, price, loading: false, gap: gapText(site), run: null, picked: null, tint: null, mark: null, hint: null });
        model.tags = Object.fromEntries(site.planks.map((plank) => [`p${plank.id}`, plank.text])); // a plank on the bridge says what it said in the pile
        canvas.dataset.level = site.level.id; // which site this is, for the robots that play it (devlog/tools)
        way.all(round.sites.map(({ missed, cargo: carried, price: paid }, index) => (index >= round.at ? '' : missed.length || carried.missed || paid.missed ? 'low' : 'lit')));
        way.now(round.at);
        fit();
        board();
        changed();
        if (!help()) say(laidPlanks(site).length ? TEXT.again : round.at === 0 ? TEXT.bridges(round.sites.length, site.level.say) : site.level.say);
        guideOn();
    }

    // The sum's board is as wide as the longest sum of any bridge of the round, before the first plank lies: it never grows while
    // building and keeps its place from bridge to bridge. Where that is wider than its room (the window; beside the bubble, less
    // than half of it), the sums are written smaller.
    const roomNow = () => Math.floor(root.clientWidth * (liesSideways(root) ? BESIDE : 1));
    function board() {
        const shown = sum.textContent, long = sum.classList.contains('builder-long');
        const widest = () => Math.max(...round.sites.flatMap(({ site, cargo, price }) => [...longestSums(site), loadSum(cargo, 0), priceSum(price, true)]).map((text) => {
            sum.textContent = text;
            sum.classList.toggle('builder-long', text.length > LONG);
            return sum.offsetWidth;
        }));
        room = roomNow();
        sum.style.width = '';
        sum.style.removeProperty('--fit');
        let wide = widest();
        if (wide > room) {
            sum.style.setProperty('--fit', (room - SUM_EDGE) / (wide - SUM_EDGE));
            wide = Math.min(widest(), room);
        }
        sum.textContent = shown;
        sum.classList.toggle('builder-long', long);
        sum.style.width = `${wide}px`;
        root.closest('.game')?.style.setProperty('--sum-wide', `${wide}px`); // beside it, what the dragon says (builder.css)
    }

    // Who fell in often enough at this bridge sees a strut to try.
    function help() {
        model.hint = round.here >= HINT_AFTER && isClosed(model.site) ? hintFor(model.site) : null;
        if (model.hint) say(TEXT.hint);
        return model.hint;
    }

    // The canvas fills the overlay; what the bubble and the board leave free is the site.
    // On a low window the bubble stands beside the board, and the lower of the two counts.
    function fit() {
        const box = boxOf(canvas), free = boxOf(root), low = liesSideways(root);
        const top = Math.max(boxOf(head).bottom, low && bubble ? boxOf(bubble).bottom : 0) - box.top + 6;
        view = createView({ width: box.width, height: box.height, top, bottom: free.bottom - box.top, left: free.left - box.left, right: free.right - box.left, low, short: root.closest('.game').clientHeight <= SHORT }, model.site.level.gap);
        go.style.width = `${view.panel.button}px`;
        go.classList.toggle('builder-slim', view.panel.small < 0.85);
        scene ??= createScene(themeFor(friend.category), dragonStripSteps(friend, dragonSize(view.cell), { frames: 8, seconds: 1.3, mood: 'happy', growth: friend.growth, larger: zoomOf(canvas) }));
        layoutScene(scene, canvas, view, model.site.level, RATIOS[pace.level]);
        purse(view, paying() ? model.price.pieces : null, model.price.given);
    }

    // ---------- the price of the struts ----------
    // Asked for as soon as the deck is closed: the pile's places hold money then, and "Zahlen" judges what was handed over. Until then there are no struts.
    const purse = createPurse(root, canvas);
    const paying = () => !model.price.done && isClosed(model.site);

    // ---------- the wagon's load ----------
    // Asked for at the first "Los!" over a closed deck: the pile's places hold pumpkins then, and the next "Los!" judges what is in the wagon.
    const docked = () => model.loading && !model.cargo.done && isClosed(model.site);
    const aboard = () => model.cargo.loaded.filter(Boolean).length;
    const weighed = (text) => measured(model.cargo, text);
    function story() {
        const { texts, dragon } = model.cargo;
        if (model.cargo.story === 'count') return TEXT.loadCount(texts.dragon, texts.total);
        return dragon ? TEXT.loadDragon(weighed(texts.total), weighed(texts.dragon), weighed(texts.each)) : TEXT.loadWeight(weighed(texts.total), weighed(texts.each));
    }
    const atWagon = (x, y) => Math.abs(x - toX(view, START)) < 44 && y < toY(view, 0) + 12 && y > toY(view, 0) - 96;

    // After every change to the bridge or to the load.
    function changed() {
        const { site, cargo, price } = model, done = isClosed(site) && !docked() && !paying();
        model.joints = joints(site);
        model.dock = docked() ? { loaded: cargo.loaded, label: cargo.story === 'weight' ? weighed(cargo.texts.each) : '' } : null;
        model.till = paying();
        model.aboard = aboard();
        model.sack = cargo.story === 'count' ? cargo.texts.dragon : null; // those that are in the wagon already, in a sack that says how many
        sum.textContent = paying() ? priceSum(price) : docked() ? loadSum(cargo) : equation(site);
        canvas.setAttribute('aria-label', paying() ? TEXT.till(sum.textContent, price.pieces.map(moneyText)) : docked() ? TEXT.dock(sum.textContent) : TEXT.site(model.gap, site.planks.map((plank) => plank.text)));
        purse(view, paying() ? price.pieces : null, price.given);
        sum.classList.toggle('builder-done', done);
        sum.classList.toggle('builder-long', sum.textContent.length > LONG);
        go.textContent = paying() ? TEXT.pay : TEXT.start;
        go.classList.toggle('builder-wordy', paying());
        go.classList.toggle('builder-early', !isClosed(site));
        go.hidden = false;
        model.call = null;
    }

    // ---------- the first time: what to do is shown, one thing at a time ----------
    // quiet: only the moving finger; what was just said stays.
    function guideOn(quiet = false) {
        const tell = (element, line) => (quiet ? teach.point(element) : teach.point(element, line));
        model.guide = null;
        if (!teach.active) return;
        if (paying()) return teach.point(null); // what the struts cost was just said
        if (docked()) { // what the wagon may carry was just said: only the finger shows the way
            const tile = tileOf(view, 0);
            if (aboard() === 0) model.guide = { from: { x: tile.x + tile.w / 2, y: tile.y + tile.h / 2 }, to: { x: toX(view, START), y: toY(view, 0) - 30 } };
            teach.point(aboard() ? go : null);
            return;
        }
        const { site } = model, spot =(key) => { const [x, y] = key.split(',').map(Number); return { x: toX(view, x), y: toY(view, y) }; };
        if (!isClosed(site)) {
            const tile = tileOf(view, nextPlank(site)), first = laidPlanks(site).length === 0, [hole] = openings(site);
            model.guide = { from: { x: tile.x + tile.w - 14, y: tile.y + tile.h - 12 }, to: { x: toX(view, (hole.from + hole.to) / 2), y: toY(view, 0) } };
            tell(null, first ? TEXT.teachPlank : TEXT.teachPlankMore);
            return;
        }
        const strut = site.struts.length === 0 && hintFor(site);
        if (strut) { model.guide = { from: spot(strut.a), to: spot(strut.b) }; tell(null, TEXT.teachStrut); return; }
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
    const input = attachInput(root, canvas, () => (model.run || moving || !view ? null : {
        view, planks: model.site.planks, joints: model.joints, picked: model.picked !== null, dock: docked() || paying() ? PLACES : null,
        bars: [...laidPlanks(model.site).map((plank) => ({ kind: 'plank', id: plank.id, ax: plank.at, ay: 0, bx: plank.at + plank.cells, by: 0 })),
            ...model.site.struts.map(({ id, a, b }) => { const [ax, ay] = a.split(',').map(Number), [bx, by] = b.split(',').map(Number); return { kind: 'strut', id, ax, ay, bx, by }; })],
    }), {
        plank(id, px) {
            const { site } = model, { missed } = round.sites[round.at], step = laidPlanks(site).length;
            model.picked = null;
            if (lay(site, id, px === null ? 0 : (px - view.x0) / view.cell)) {
                emit('builder:plank');
                edited();
                if (isClosed(site)) say(paying() ? TEXT.price(model.price.count, model.price.text) : TEXT.closed(gapText(site)));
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
            if (!model.price.done) { say(isClosed(site) ? TEXT.payFirst : TEXT.planksFirst); return; }
            if (fault) { if (TEXT.fault[fault]) say(TEXT.fault[fault]); return; }
            join(site, from, to);
            emit('builder:strut');
            edited();
            say(TEXT.joined);
            guideOn();
        },
        pick(key) {
            const { picked } = model;
            model.picked = picked === key ? null : key;
            if (picked && picked !== key) this.strut(picked, key);
        },
        // A pumpkin goes into the wagon, a coin or note is handed over, or it comes back to its place. Nothing is judged before the button.
        pumpkin(place, into = !(paying() ? model.price.given : model.cargo.loaded)[place]) {
            (paying() ? model.price.given : model.cargo.loaded)[place] = into;
            emit(into ? 'builder:plank' : 'builder:off');
            changed();
            guideOn();
        },
        take({ kind, id }) {
            if (kind === 'plank') { takePlank(model.site, id); model.loading = false; } else takeStrut(model.site, id);
            model.picked = null;
            emit('builder:off');
            edited();
            say(kind === 'plank' ? equation(model.site) : TEXT.taken);
            guideOn();
        },
        away(x, y) {
            model.picked = null;
            const last = model.cargo.loaded.lastIndexOf(true);
            if (docked() && last >= 0 && atWagon(x, y)) this.pumpkin(last, false); // a tap on the wagon: one comes out again
        },
    });

    function edited() {
        model.mark = null;
        model.hint = null;
        changed();
    }

    // ---------- the drive ----------
    go.addEventListener('click', () => {
        if (model.run || moving) return;
        if (!isClosed(model.site)) { model.call = 'gap'; say(TEXT.open); return; }
        const { cargo, price } = model;
        if (paying()) {
            const verdict = judgePay(price, price.pieces.filter((_, place) => price.given[place]));
            if (verdict !== 'right') { price.missed = true; emit('builder:off'); say(TEXT[verdict]); return; }
            price.done = true;
            emit('builder:strut');
            changed();
            say(TEXT.paid(priceSum(price, true)));
            guideOn(true);
            return;
        }
        if (!cargo.done && !model.loading) { // before the first drive the wagon is loaded
            model.loading = true;
            changed();
            model.call = 'dock';
            say(story());
            guideOn();
            return;
        }
        if (!cargo.done) {
            const verdict = judgeLoad(cargo, aboard());
            if (verdict !== 'right') {
                cargo.missed = true;
                emit(verdict === 'heavy' ? 'builder:creak' : 'builder:off');
                say(verdict === 'heavy' ? TEXT.heavy[cargo.story](heldText(cargo, aboard())) : TEXT.light);
                return;
            }
            cargo.done = true;
            changed();
            sum.textContent = loadSum(cargo, aboard()); // the load as it is, over the drive
            sum.classList.toggle('builder-long', sum.textContent.length > LONG);
        }
        teach.point(null);
        Object.assign(model, { run: createCrossing(model.site), picked: null, mark: null, hint: null, guide: null, tint: null });
        go.hidden = true;
        say(pick(random, TEXT.go));
    });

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
            update(DONE_KEY, 0, (built) => (Number(built) || 0) + 1).catch(() => {});
            const { asked, right } = tallyOf(round.sites), won = right >= neededOf(asked);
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
        if (roomNow() !== room) board(); // the phone was turned, or the window pulled wider
        fit();
    });
    sizes.observe(root);
    if (bubble) sizes.observe(bubble); // on a low window it stands beside the board: when it grows, the site gives way

    const loop = createLoop(frame, () => false);
    /** -> for how long nothing new is wanted, ms */
    function frame(ms) {
        if (!canvas.isConnected) { // the game was closed
            loop.stop();
            sizes.disconnect();
            return 0;
        }
        const busy = model.run || moving || input.drag;
        const dt = pacer.due(ms);
        if (dt === null) return 0; // the screen offers more pictures than the site needs
        if (busy && !moving && pace.add(pacer.gap)) fit(); // judged while something is built or driven: at rest it paints seldom on purpose
        model.drag = input.drag;
        if (model.run) {
            advance(model.run, dt);
            for (const event of model.run.events.splice(0)) heard(event);
        }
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
        return model.run || moving || input.drag || !isPainted(scene) || scene.late.size ? 0 : AT_REST;
    }

    open();
    loop.start();
    return there;
}
