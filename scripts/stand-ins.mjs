// Draws every kind of dragon from its 3D form, standing, sitting and lying: public/art/dragons/{standing,sitting,lying}/<kind>.webp, for
// src/dragons/painted/stand-in.js. To be run after a form or the shaders (src/dragons/form/) were changed so that one sees it.
// Those with a mane (src/data/dragonManes.js) have two of each look, standing and lying, and smaller: maned-<its colours>.webp
//   npm run dev, and beside it: node scripts/stand-ins.mjs [http://localhost:8080] [kind or maned-tide ...]
// CHROME: where the browser is, if not in its usual place
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { MANED_KINDS } from '../src/data/dragonManes.js';
import { wayOf } from '../src/dragons/painted/stand-in.js';

const PORT = 9797, QUALITY = 0.82, SMALLER = 0.75, OUT = new URL('../public/art/dragons/', import.meta.url), CELLS = ['stand', 'sit', 'sleep'];
const CHROME = process.env.CHROME ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? 'google-chrome';
const ALL = [
    ...Object.keys(KIND_FORMS).map((species) => ({ name: species, species, look: {}, cells: CELLS, size: 1 })),
    ...Object.values(MANED_KINDS).flat().map(({ species, look }) => ({ name: `maned-${look.element}`, species, look, cells: ['stand', 'sleep'], size: SMALLER })),
];
const [server = 'http://localhost:8080', ...named] = process.argv.slice(2), kinds = named.length ? ALL.filter(({ name }) => named.includes(name)) : ALL;
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

/** Runs in the page: one kind as the bytes of its picture, in base64. */
async function drawn(species, look, cell, share, quality) {
    const [{ figuresOf }, { KIND_FORMS }, { DRAWN, restingFrame }] = await Promise.all(['form/figure.js', '../data/dragonForms.js', 'painted/stand-in.js'].map((file) => import(new URL(`/src/dragons/${file}`, location.origin).href)));
    const { floor, height, growth } = DRAWN, wide = DRAWN.wide * share, high = DRAWN.high * share, canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high });
    const figures = await figuresOf({ species, seed: 1, look }, KIND_FORMS[species], { growth });
    figures.make({ height: high * height, growth })(canvas.getContext('2d'), restingFrame(cell), wide / 2, high * floor, { ground: true, shadowed: false });
    const blob = await new Promise((done) => { canvas.toBlob(done, 'image/webp', quality); }), bytes = new Uint8Array(await blob.arrayBuffer());
    figures.drop();
    return btoa(Array.from(bytes, (one) => String.fromCharCode(one)).join(''));
}

const browser = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'stand-ins-'))}`, '--disable-extensions', '--disable-component-update', '--disable-background-networking', '--disable-sync', '--no-first-run', '--enable-gpu', 'about:blank']);
try {
    let page;
    for (let i = 0; i < 60 && !page; i++) { await wait(300); try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(({ type }) => type === 'page'); } catch { /* it is still starting */ } }
    const socket = new WebSocket(page.webSocketDebuggerUrl), answers = new Map();
    await new Promise((done) => { socket.onopen = done; });
    socket.onmessage = ({ data }) => { const { id, result } = JSON.parse(data); answers.get(id)?.(result); };
    const send = (method, params) => new Promise((done) => { const id = answers.size + 1; answers.set(id, done); socket.send(JSON.stringify({ id, method, params })); });
    await send('Page.navigate', { url: `${server}/manifest.json` });
    await wait(1000);
    for (const { name: kind, species, look, cells, size } of kinds) for (const cell of cells) {
        const to = new URL(`${wayOf(cell).in}/${kind}.webp`, OUT),  { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${drawn})(${JSON.stringify(species)}, ${JSON.stringify(look)}, ${JSON.stringify(cell)}, ${wayOf(cell).share * size}, ${QUALITY})`, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) throw new Error(`${kind}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
        const bytes = Buffer.from(result.value, 'base64');
        mkdirSync(new URL('.', to), { recursive: true });
        writeFileSync(to, bytes);
        console.log(kind, cell, bytes.length, 'bytes');
    }
} finally { browser.kill(); }
