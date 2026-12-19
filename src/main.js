import { registerSW } from 'virtual:pwa-register';

// A new version is only switched on while the start screen shows; reloading in the middle of an
// encounter would throw the child out. Otherwise it waits for the next start.
let playing = false;
const applyUpdate = registerSW({
    immediate: true,
    onNeedRefresh() {
        if (!playing) applyUpdate(true);
    }
});

const app = document.getElementById('app');
// ?test: no GPS; start in a park and walk by tapping the map (for developing at a desk).
const test = new URLSearchParams(location.search).has('test');

app.innerHTML = `
    <div class="start">
        <div class="start-dragon" aria-hidden="true">🐉</div>
        <h1>Drago-Go</h1>
        <p class="start-claim">Drachen finden. Aufgaben lösen. Drachen pflegen.</p>
        <button type="button" id="go">Los geht’s!</button>
        <button type="button" id="grade" class="secondary">Meine Klasse ändern</button>
        <button type="button" id="install" class="secondary" hidden>App installieren</button>
        <p class="start-build">Version ${__VERSION__} · ${__BUILD__}</p>
    </div>
`;

const goButton = document.getElementById('go');
goButton.addEventListener('click', async () => {
    playing = true;
    goButton.disabled = true;
    goButton.textContent = 'Die Karte wird geladen …';
    try {
        // First start: ask for the school grade, so the tasks fit.
        const { ensureGrade } = await import('./storage/grade.js');
        await ensureGrade();
        const { openMap } = await import('./map/map.js');
        await openMap(app, { test });
    } catch (error) {
        console.error(error);
        playing = false;
        goButton.disabled = false;
        goButton.textContent = 'Nochmal versuchen';
    }
});

document.getElementById('grade').addEventListener('click', async () => {
    const { askGrade } = await import('./storage/grade.js');
    await askGrade();
});

// Android/Chrome: offer our own install button once the PWA is installable.
const installButton = document.getElementById('install');
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
});
window.addEventListener('appinstalled', () => { installButton.hidden = true; });

console.info(`Drago-Go ${__VERSION__} (${__BUILD__})`);
