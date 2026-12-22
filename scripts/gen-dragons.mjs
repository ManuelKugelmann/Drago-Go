// Paints the dragons with Replicate, one picture per run. Run by hand and always name them (every run is paid):
//   node scripts/gen-dragons.mjs <folder for the raw pictures> <kind> <species[:seed]> [species[:seed] …]
// Kinds (scripts/dragon-prompts.mjs): base, then blink, poses, rest and turns, which start from the raw base picture in the folder.
// The raw pictures are cut and packed by scripts/cut-dragons.py. Prompts never contain names of the project or of people.
// Needs REPLICATE_API_TOKEN or a local replicate.txt (git-ignored) in the main tree; it is never printed.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { KINDS, LOOKS } from './dragon-prompts.mjs';

const MODEL = 'black-forest-labs/flux-2-klein-4b'; // weights Apache-2.0
const AT_ONCE = 3;
const LONGEST_WAIT = 60000;

function token() {
    if (process.env.REPLICATE_API_TOKEN) return process.env.REPLICATE_API_TOKEN.trim();
    const shared = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim();
    return readFileSync(resolve(dirname(shared), 'replicate.txt'), 'utf8').trim();
}

const [folder, kind, ...wanted] = process.argv.slice(2);
if (!KINDS[kind] || !wanted.length) throw new Error('Usage: node scripts/gen-dragons.mjs <folder> <base|blink|poses|rest|turns|heads|bodies> <species[:seed]> …');
const jobs = wanted.map((entry) => { const [species, seed = '7'] = entry.split(':'); return { species, seed: Number(seed) }; });
for (const { species } of jobs) if (!LOOKS[species]) throw new Error(`Unknown species: ${species}`);
const headers = { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' };

async function call(url, options) {
    for (let wait = 4000; ; wait *= 2) {
        const response = await fetch(url, { ...options, headers: { ...headers, ...options?.headers } });
        if (response.status === 429 && wait <= LONGEST_WAIT) { await new Promise((done) => setTimeout(done, wait)); continue; }
        const answer = await response.json();
        if (!response.ok) throw new Error(`${response.status} ${answer.detail ?? ''}`);
        return answer;
    }
}

async function paint({ species, seed }) {
    const input = { prompt: KINDS[kind](LOOKS[species]), aspect_ratio: '1:1', output_format: 'png', output_megapixels: kind === 'base' || kind === 'blink' ? '1' : '2', seed };
    if (kind !== 'base') input.images = [`data:image/png;base64,${readFileSync(join(folder, `${species}-base.png`)).toString('base64')}`];
    let run = await call(`https://api.replicate.com/v1/models/${MODEL}/predictions`, { method: 'POST', headers: { Prefer: 'wait' }, body: JSON.stringify({ input }) });
    while (run.status === 'starting' || run.status === 'processing') {
        await new Promise((done) => setTimeout(done, 1500));
        run = await call(run.urls.get);
    }
    if (run.status !== 'succeeded') throw new Error(`${run.status} ${run.error ?? ''}`);
    const url = Array.isArray(run.output) ? run.output[0] : run.output;
    writeFileSync(join(folder, `${species}-${kind}.png`), Buffer.from(await (await fetch(url)).arrayBuffer()));
    console.log(`${species}-${kind}.png`);
}

await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
        try { await paint(job); } catch (error) { console.error(`${job.species}: ${error.message}`); process.exitCode = 1; }
    }
}));
