// Prüft, dass die PWA auf Android installierbar bleibt und unter jedem Unterpfad läuft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8');
const manifest = JSON.parse(lies('public/manifest.json'));

test('Manifest: Pfade sind relativ (Release und Dev teilen sich eine Domain)', () => {
    for (const feld of ['id', 'start_url', 'scope']) assert.equal(manifest[feld], './', feld);
    for (const icon of manifest.icons) assert.ok(!/^(\/|https?:)/.test(icon.src), icon.src);
});

test('Manifest: erfüllt die Installations-Kriterien von Chrome für Android', () => {
    assert.ok(manifest.name && manifest.short_name);
    assert.ok(['standalone', 'fullscreen', 'minimal-ui'].includes(manifest.display));
    const hat = (groesse, zweck) => manifest.icons.some((i) => i.sizes === groesse && i.purpose === zweck && i.type === 'image/png');
    for (const groesse of ['192x192', '512x512']) {
        assert.ok(hat(groesse, 'any'), `Icon ${groesse} any`);
        assert.ok(hat(groesse, 'maskable'), `Icon ${groesse} maskable`);
    }
});

test('index.html bindet das Manifest relativ ein', () => {
    assert.match(lies('index.html'), /<link rel="manifest" href="manifest\.json"/);
});

test('credits shown to players name every outside source of CREDITS.md', async () => {
    const { CREDITS, ABOUT } = await import('../src/data/credits.js');
    const shown = JSON.stringify(CREDITS);
    // every linked name in the table of CREDITS.md, so a newly added source fails here until players see it too
    const names = [...lies('CREDITS.md').matchAll(/\[([^\]]+)\]\(https?:/g)].map((m) => m[1]);
    assert.ok(names.length >= 10, 'CREDITS.md table was read');
    for (const name of names) assert.ok(shown.includes(name), `${name} is missing in src/data/credits.js`);
    for (const credit of CREDITS) assert.ok(credit.link.startsWith('https://'), credit.link);
    assert.ok(ABOUT.length >= 3);
});
