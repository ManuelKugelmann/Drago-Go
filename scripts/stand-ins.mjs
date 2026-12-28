// Draws every kind of dragon from its 3D form, standing, sitting and lying: public/art/dragons/{standing,sitting,lying}/<kind>.webp, for
// src/dragons/painted/stand-in.js. To be run after a form or the shaders (src/dragons/form/) were changed so that one sees it.
//   npm run dev, and beside it: node scripts/stand-ins.mjs [http://localhost:8080] [kind ...]
// CHROME: where the browser is, if not in its usual place
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { wayOf } from '../src/dragons/painted/stand-in.js';

const PORT = 9797, QUALITY = 0.82, OUT = new URL('../public/art/dragons/', import.meta.url), WAYS = { stand: { mood: 'happy' }, sit: { mood: 'happy', pose: 'sit' }, sleep: { mood: 'sleepy' } };
const CHROME = process.env.CHROME ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? 'google-chrome';
const [server = 'http://localhost:8080', ...named] = process.argv.slice(2), kinds = named.length ? named : Object.keys(KIND_FORMS);
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

/** Runs in the page: one kind as the bytes of its picture, in base64. */
async function drawn(species, look, share, quality) {
    const [{ figuresOf }, { KIND_FORMS }, { DRAWN }, { MOODS }, { stillFrame }, { tallOf }, { HOME }] = await Promise.all(['form/figure.js', '../data/dragonForms.js', 'painted/stand-in.js', '../data/dragonMoods.js', 'painted/motion.js', 'painted/body.js', 'form/neck.js'].map((file) => import(new URL(`/src/dragons/${file}`, location.origin).href)));
    const { floor, height, growth } = DRAWN, wide = DRAWN.wide * share, high = DRAWN.high * share, canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high });
    const figures = await figuresOf({ species, seed: 1, look: {} }, KIND_FORMS[species], { growth });
    figures.make({ height: high * height, growth })(canvas.getContext('2d'), { ...stillFrame(look), mood: { ...MOODS[look.mood], blush: 0 }, ahead: look.mood !== 'sleepy', ...(look.mood === 'sleepy' ? {} : { gaze: { eye: [HOME, 0], head: [HOME, 0] } }), sign: null }, wide / 2, high * floor, { ground: true, shadowed: false });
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
    for (const kind of kinds) for (const [cell, look] of Object.entries(WAYS)) {
        const to = new URL(`${wayOf(cell).in}/${kind}.webp`, OUT),  { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${drawn})(${JSON.stringify(kind)}, ${JSON.stringify(look)}, ${wayOf(cell).share}, ${QUALITY})`, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) throw new Error(`${kind}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
        const bytes = Buffer.from(result.value, 'base64');
        mkdirSync(new URL('.', to), { recursive: true });
        writeFileSync(to, bytes);
        console.log(kind, cell, bytes.length, 'bytes');
    }
} finally { browser.kill(); }
