// For the people who build the game: all dragons side by side. Every kind is a row, the columns show single dragons,
// ages, food, moods or views; a tap brings one of them to life. Opened by ?dragons in the address, or from the page of
// all games (lineup.js). Nothing here is linked for children.
import './lineup.css';
import './dragons.css';
import { BORN, KIND_BUILDS } from '../data/dragonBuilds.js';
import { CATEGORIES, SPECIES } from '../data/dragons.js';
import { dragonStripSteps, mountDragon } from '../dragons/canvas.js';
import { hashText } from '../dragons/random.js';
import { wildLook } from '../care/wild.js';
import { AGES, AXES, LIVE, seedOf } from './dragon-axes.js';
import { createGroups, foldKey, key, make } from './menu.js';

const SIDES = [['klein', 88], ['mittel', 128], ['groß', 220]]; // px of a picture

/** Pictures are painted one after the other, those in sight first asked for: one step for every picture of the page. */
function createPainter() {
    const waiting = [];
    let busy = false;
    function next() {
        const job = waiting.shift();
        busy = Boolean(job);
        if (!job) return;
        if (!job.cell.isConnected) return next();
        const strip = dragonStripSteps(job.dragon, job.side, { ...job.options, frames: 1 });
        const paint = () => {
            if (strip.next()) return requestAnimationFrame(paint);
            job.cell.append(strip.canvas);
            next();
        };
        paint();
    }
    const watcher = new IntersectionObserver((entries) => {
        for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue;
            watcher.unobserve(target);
            waiting.push(target.job);
        }
        if (!busy) next();
    }, { rootMargin: '200px' });
    return {
        ask(cell, dragon, options, side) { cell.job = { cell, dragon, options, side }; watcher.observe(cell); },
        clear() { watcher.disconnect(); waiting.length = 0; },
    };
}

/** One dragon alive, with a button for everything it can do. */
function showLive(kind, dragon, options) {
    const page = make('div', 'lineup dev-page dragons-live'), head = make('header', ''), room = make('div', 'dragons-room'), stage = make('div', 'dragons-stage'), menu = make('div', 'dev-menu'), slides = make('div', 'dev-slides'), group = createGroups(['Bewegung']);
    for (const [name, value] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', kind.name]]) page.setAttribute(name, value);
    let live = null;
    const leave = key('Zurück', () => { live.destroy(); page.remove(); });
    leave.classList.add('lineup-close');
    head.append(make('h2', '', `${kind.name} · ${CATEGORIES[kind.category].one}`), key('Umbauen', async () => (await import('./kit.js')).openKit(dragon)), foldKey(page, menu), leave);
    const now = { mood: options.mood ?? 'calm', growth: options.growth ?? 0.5, fed: options.fed ?? 0.65 };
    for (const [name, id] of [['Alter', 'growth'], ['Futter', 'fed']]) {
        const label = make('label', '', name), slide = document.createElement('input');
        Object.assign(slide, { type: 'range', min: 0, max: 1, step: 0.01, value: now[id] });
        slide.addEventListener('input', () => live.set({ [id]: Number(slide.value) }));
        label.append(slide);
        slides.append(label);
    }
    menu.append(...LIVE.map(({ name, set = [], action = [], speed = [] }) => {
        const row = make('div', 'dev-row');
        row.append(...set.map(([text, change]) => key(text, () => live.set(change))), ...action.map(([text, what]) => key(text, () => live.action(what))), ...speed.map(([text, fast]) => key(text, () => live.setsOff(fast * 1e4, fast && 1e4))));
        return group(name, row);
    }), group('Alter und Futter', slides));
    room.append(stage);
    page.append(head, room, menu);
    document.body.append(page);
    live = mountDragon(stage, dragon, { ...now, ground: true });
}

export function openDragons() {
    let axis = AXES[0], age = AGES[1], side = SIDES[1][1];
    const painter = createPainter(), page = make('div', 'lineup');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', 'Alle Drachen');
    const head = make('header', ''), choice = make('div', 'dragons-choice dev-menu'), table = make('div', 'dragons-table');
    const leave = key('Zurück', () => {
        painter.clear();
        page.remove();
    });
    leave.classList.add('lineup-close');
    const menu = foldKey(page, choice, () => `${axis.name}${axis.id === 'age' ? '' : ` · ${age.name}`}`);
    head.classList.add('dragons-head');
    head.append(make('h2', '', `${SPECIES.length} Drachenarten`), menu, leave);
    page.append(head, choice, table);

    function show() {
        painter.clear();
        const row = (name, all, chosen, choose) => {
            const node = make('div', 'dev-row');
            node.append(make('strong', '', name), ...all.map(([text, value]) => key(text, () => { choose(value); show(); }, value === chosen)));
            return node;
        };
        const ages = row('Alter', AGES.map((one) => [one.name, one]), age, (value) => { age = value; });
        ages.hidden = axis.id === 'age';
        choice.replaceChildren(row('Nebeneinander', AXES.map((one) => [one.name, one]), axis, (value) => { axis = value; }), ages, row('Bilder', SIDES, side, (value) => { side = value; }));
        menu.fold();
        table.style.setProperty('--side', `${side}px`);
        table.style.setProperty('--columns', axis.columns.length);
        table.replaceChildren(make('span', 'dragons-name'), ...axis.columns.map((one) => make('span', 'dragons-column', one.name)));
        for (const kind of SPECIES) {
            const name = make('strong', 'dragons-name', kind.name);
            name.style.borderColor = CATEGORIES[kind.category].color;
            name.append(make('small', '', CATEGORIES[kind.category].one));
            table.append(name);
            for (const column of axis.columns) {
                if (kind.maned && column.maned && column.maned !== kind.maned) { table.append(make('span')); continue; } // it is never born with the look of another mane
                const own = column.seed && (column.seed ^ hashText(kind.id)) >>> 0, dragon = { species: kind.id, category: kind.category, seed: own ?? seedOf(0), look: own ? wildLook(own, kind.id, { ...BORN, shown: true }) : { ...KIND_BUILDS[kind.id], ...(kind.maned ? column.painted && { painted: column.painted } : column.look) } }, options = { growth: age.growth, ...column.options };
                const cell = key('', () => showLive(kind, dragon, options));
                cell.className = 'dragons-cell';
                cell.setAttribute('aria-label', `${kind.name}, ${column.name}`);
                table.append(cell);
                painter.ask(cell, dragon, options, side);
            }
        }
    }
    show();
    document.body.append(page);
}
