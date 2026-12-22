// Draws the things of the garden (src/garden/shapes/) large and without their shadows, one sheet for each look, as the
// underdrawing for scripts/paint-garden.py, which calls this: node scripts/draw-garden.mjs <outdir>
// Jets of water stay so thin that they get no ink. A cell is BOX of the shape's own units, SCALE px each; the steps go in the order of STEPS, COLUMNS side by side.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { STEPS } from '../src/data/garden.js';
import { SHAPES } from '../src/garden/scene.js';
import { SHADOW } from '../src/garden/shapes/svg.js';

const BOX = [-132, -240, 264, 300], SCALE = 3, COLUMNS = 6;
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = resolve(process.argv[2]), wide = BOX[2] * SCALE, high = BOX[3] * SCALE, rows = Math.ceil(STEPS.length / COLUMNS);

for (const look of [0, 1, 2]) {
    const cells = STEPS.map((step) => `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" viewBox="${BOX.join(' ')}">${SHAPES[step.shape](...step.looks[look].colors).replaceAll(SHADOW, 'none').replace(/(#ffffff"[^>]*) opacity="0\.(75|9)"/g, '$1 opacity="0.45"')}</svg>`);
    const page = join(out, `look-${look}.html`);
    writeFileSync(page, `<!doctype html><style>*{margin:0}body{width:${wide * COLUMNS}px;display:flex;flex-wrap:wrap}svg{display:block}</style>${cells.join('')}`);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${join(out, 'profile')}`, '--default-background-color=00000000',
        `--window-size=${wide * COLUMNS},${high * rows}`, '--force-device-scale-factor=1', `--screenshot=${join(out, `look-${look}.png`)}`, `file:///${page.replaceAll('\\', '/')}`], { stdio: 'ignore' });
}
writeFileSync(join(out, 'steps.json'), JSON.stringify({ box: BOX, scale: SCALE, columns: COLUMNS, steps: STEPS.map(({ id, looks }) => ({ id, looks: looks.map((look) => ({ id: look.id, colors: look.colors })) })) }));
