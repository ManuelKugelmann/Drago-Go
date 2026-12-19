import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

const app = document.getElementById('app');
app.innerHTML = `
    <div class="drache" aria-hidden="true">🐉</div>
    <h1>Drago-Go</h1>
    <p class="claim">Drachen finden. Aufgaben lösen. Drachen pflegen.</p>
    <button id="installieren" hidden>App installieren</button>
    <p class="stand">Version ${__VERSION__} · ${__BUILD__}</p>
`;

// Android/Chrome: eigenen Installieren-Knopf anbieten, sobald die PWA installierbar ist.
const knopf = document.getElementById('installieren');
let installFrage = null;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installFrage = e;
    knopf.hidden = false;
});
knopf.addEventListener('click', async () => {
    if (!installFrage) return;
    installFrage.prompt();
    await installFrage.userChoice;
    installFrage = null;
    knopf.hidden = true;
});
window.addEventListener('appinstalled', () => { knopf.hidden = true; });

console.info(`Drago-Go ${__VERSION__} (${__BUILD__})`);
