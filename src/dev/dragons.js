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

const SIDE = 128; // px of a picture

const make = (tag, className, text = '') => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
};
const key = (text, run, pressed) => {
    const button = make('button', 'secondary', text);
    button.type = 'button';
    if (pressed !== undefined) button.setAttribute('aria-pressed', String(pressed));
    button.addEventListener('click', run);
    return button;
};

/** Pictures are painted one after the other, those in sight first asked for: one step for every picture of the page. */
function createPainter() {
    const waiting = [];
    let busy = false;
    function next() {
        const job = waiting.shift();
        busy = Boolean(job);
        if (!job) return;
        if (!job.cell.isConnected) return next();
        const strip = dragonStripSteps(job.dragon, SIDE, { ...job.options, frames: 1 });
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
        ask(cell, dragon, options) { cell.job = { cell, dragon, options }; watcher.observe(cell); },
        clear() { watcher.disconnect(); waiting.length = 0; }
    };
}

/** One dragon alive, with a button for everything it can do. */
function showLive(kind, dragon, options) {
    const page = make('div', 'lineup dragons-live');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', kind.name);
    const head = make('header', ''), stage = make('div', 'dragons-stage');
    let live = null;
    const leave = key('Zurück', () => { live.destroy(); page.remove(); });
    leave.classList.add('lineup-close');
    head.append(make('h2', '', `${kind.name} · ${CATEGORIES[kind.category].one}`), key('Umbauen', async () => (await import('./kit.js')).openKit(dragon)), leave);
    page.append(head, stage);
    const now = { mood: options.mood ?? 'calm', growth: options.growth ?? 0.5, fed: options.fed ?? 0.65 };
    for (const [name, id] of [['Alter', 'growth'], ['Futter', 'fed']]) {
        const label = make('label', 'dragons-slide', name), slide = document.createElement('input');
        Object.assign(slide, { type: 'range', min: 0, max: 1, step: 0.01, value: now[id] });
        slide.addEventListener('input', () => live.set({ [id]: Number(slide.value) }));
        label.append(slide);
        page.append(label);
    }
    for (const { name, set = [], action = [], speed = [] } of LIVE) {
        const row = make('div', 'dragons-row');
        row.append(make('strong', '', name), ...set.map(([text, change]) => key(text, () => live.set(change))), ...action.map(([text, what]) => key(text, () => live.action(what))), ...speed.map(([text, fast]) => key(text, () => live.setsOff(fast * 1e4, fast && 1e4))));
        page.append(row);
    }
    document.body.append(page);
    live = mountDragon(stage, dragon, { ...now, ground: true });
}

export function openDragons() {
    let axis = AXES[0], age = AGES[1];
    const painter = createPainter(), page = make('div', 'lineup');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', 'Alle Drachen');
    const head = make('header', ''), choice = make('div', 'dragons-choice'), table = make('div', 'dragons-table');
    const leave = key('Zurück', () => {
        painter.clear();
        page.remove();
    });
    leave.classList.add('lineup-close');
    head.append(make('h2', '', `Alle Drachen (${SPECIES.length} Arten)`), leave);
    page.append(head, choice, table);

    function show() {
        painter.clear();
        const ages = make('div', 'dragons-row'), columns = make('div', 'dragons-row');
        columns.append(make('strong', '', 'Nebeneinander'), ...AXES.map((one) => key(one.name, () => { axis = one; show(); }, one === axis)));
        ages.append(make('strong', '', 'Alter'), ...AGES.map((one) => key(one.name, () => { age = one; show(); }, one === age)));
        ages.hidden = axis.id === 'age';
        choice.replaceChildren(columns, ages);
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
                painter.ask(cell, dragon, options);
            }
        }
    }
    show();
    document.body.append(page);
}
