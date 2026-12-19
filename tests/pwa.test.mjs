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
