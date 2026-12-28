// Tasks in between: once a second it is looked at what lies open, a task or a game, and when too little of the time went into tasks (src/tasks/share.js), a dragon
// comes with a run of them. Only at a quiet moment, and only in places that can wait: nobody is torn out of a game or a jump. Nothing of it is stored.
import { topScreen } from './back.js';
import { BETWEEN_TEXT, GAMES_SHARE, QUESTION, SCREENS, SHARE, WAITING } from './data/share.js';
import { emit } from './events.js';
import { START, isThere, spent, tasksDue } from './tasks/share.js';

const LOOK_MS = 1000, QUIET_MS = 1600; // the child has not touched anything for so long
const LONGEST = 3; // s that one look can stand for: the page may have slept

let owed = START, touched = -Infinity, looked = 0, last = -Infinity, asking = false, held = false, timer = 0;
const hosts = new Map(); // a screen, or null for the map -> { free(), ask(many) }

/** How much of the time in this screen is a task, or null where it counts as neither. */
function taskIn(screen) {
    if (!screen) return hosts.has(null) ? 0 : null; // the map
    if (screen.matches('.game-window')) return GAMES_SHARE[screen.dataset.game] ?? SHARE.tasks;
    const kind = SCREENS.find(([is]) => screen.matches(is));
    return kind ? (screen.querySelector(QUESTION) ? 1 : kind[1]) : null;
}

function look() {
    const now = performance.now(), seconds = Math.min(LONGEST, (now - looked) / 1000), screen = topScreen(), task = document.hidden ? null : taskIn(screen);
    looked = now;
    if (task === null || !isThere((now - touched) / 1000, task)) return;
    owed = spent(owed, seconds, task);
    if (asking || held || task || now - touched < QUIET_MS || now - last < SHARE.rest * 1000 || !tasksDue(owed)) return;
    const host = hosts.get(screen);
    if (host ? host.free() : screen.matches(WAITING)) askNow(host?.ask ?? askBetween);
}
async function askNow(ask) {
    asking = true;
    try { await ask(tasksDue(owed)); } catch (error) { console.warn(error); } finally { asking = false; last = performance.now(); emit('between:done'); }
}

/** Starts measuring, when the map opens. */
export function watchShare() {
    if (timer) return;
    looked = touched = performance.now();
    const touch = (down) => () => { touched = performance.now(); held = down; };
    for (const [name, down] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['keydown', false], ['wheel', false]]) window.addEventListener(name, touch(down), { capture: true, passive: true });
    timer = setInterval(look, LOOK_MS);
}

/** A place in which tasks may come in between, and that has a word in it. screen: its dialog, null for the map; free(): it can wait now; ask(many): asks them. -> no longer */
export function mayAsk(screen, { free, ask }) {
    hosts.set(screen, { free, ask });
    return () => hosts.delete(screen);
}

/** For a place that begins something longer: the tasks that are due come first. */
export const tasksFirst = async (ask) => { if (!asking && tasksDue(owed) && performance.now() - last >= SHARE.rest * 1000) await askNow(ask); };

/** The dragon that has learned least, of those that are up, comes with `many` tasks. more: what else askTask() is told, of the place. */
export async function askBetween(many, more = {}) {
    const [{ createKeeper }, { askTask }, { company }, { earnStars }, { load, update }] = await Promise.all([import('./home/keeper.js'), import('./home/task.js'), import('./care/company.js'), import('./garden/earn.js'), import('./storage/storage.js')]);
    const [keeper, { here }] = await Promise.all([createKeeper({ load, update, earnStars, emit }), company()]), now = () => Date.now();
    const who = keeper.residents(now()).filter(({ friend }) => here.some(({ id }) => id === friend.id)).sort((a, b) => a.learning - b.learning)[0];
    if (!who) return 0;
    const { id } = who.friend;
    return askTask(who.friend, keeper.grade, { many, hello: BETWEEN_TEXT.hello, ...more, solved: async () => { await keeper.learned(id, 'task', now()); }, missed: () => keeper.missed(id, now()) });
}
