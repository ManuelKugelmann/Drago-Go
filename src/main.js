import { setArt } from './art.js';
import { guardBack } from './back.js';
import { markCovered } from './covered.js';
import { HILLS } from './data/hills.js';
import { startDiary } from './diary.js';
import { emit, on } from './events.js';
import { holdDetail } from './fidelity.js';
import { greeter } from './greeter.js';
import { makeLasting } from './storage/lasting.js';
import './storage/players.css';
import { getPlayers, sayTo } from './storage/players.js';
import { currentName } from './storage/players-value.js';
import { daytime } from './map/life.js';
import { startQuests } from './quests/watch.js';
import { startKit } from './kit/kit.js';
import { setSound, soundOn, startSound } from './sound.js';
import { watchUpdates } from './update.js';

/** The map is open: from here on everything needed is loaded (see map.js). */
let playing = false;
const updates = import.meta.env.PROD ? watchUpdates({ playing: () => playing }) : null;

startDiary();
markCovered();
// Daily goals count from the first moment, not only while their board is open.
startQuests();
startKit();

const app = document.getElementById('app');
// ?test: no GPS; start in a park and walk by tapping the map (for developing at a desk).
// ?test=48.05,11.6 starts at that place instead (to look at a village, a lake, a town).
const testParam = new URLSearchParams(location.search).get('test');
const [testLat, testLon] = (testParam ?? '').split(',').map(Number);
// &weather=rain (fair, grey, fog, rain, snow, white): that weather, else it is friendly there.
const weather = new URLSearchParams(location.search).get('weather') ?? undefined;
const test = testParam === null ? false : Number.isFinite(testLat) && Number.isFinite(testLon) ? { lat: testLat, lon: testLon } : true;

// &detail=0 (all) to 3 (the least): so much is shown, whatever the device can do.
const step = new URLSearchParams(location.search).get('detail');
if (['0', '1', '2', '3'].includes(step)) holdDetail(Number(step));

// ?games: all mini-games and adventure places on one page, ?dragons: all dragons (for developing), without a map.
const page = ['games', 'dragons'].find((name) => new URLSearchParams(location.search).has(name));

app.innerHTML = `
    <div class="start moves">
        <button type="button" id="player" class="secondary start-player"></button>
        <div class="start-sky">
            <h1>Drago-Go</h1>
            <p class="start-claim">Drachen finden. Aufgaben lösen. Drachen pflegen.</p>
            <div class="start-dragon" aria-hidden="true"><span class="start-emoji">🐉</span></div>
        </div>
        <button type="button" id="go">Los geht’s!</button>
        <div class="start-low">
            <div class="start-more" data-waits>
                <button type="button" id="grade" class="secondary" hidden>Meine Klasse ändern</button>
                <button type="button" id="sound" class="secondary" aria-pressed="true">Töne: an</button>
            </div>
            <div class="start-more">
                <button type="button" id="install" class="secondary" hidden>App installieren</button>
                <button type="button" id="games" class="secondary" hidden>Alle Spiele (Test)</button>
            </div>
            <button type="button" id="about" class="start-about">Über das Spiel</button>
        </div>
        <p class="start-build">Version ${__VERSION__} · Stand ${__BUILD__}</p>
    </div>
`;

// The picture on the start screen follows the time of day, like the light on the map.
const painted = HILLS[daytime(new Date().getHours())];
let hill = null;
setArt(app.querySelector('.start'), painted.art);
app.querySelector('.start').style.setProperty('--top', painted.top);

// A live dragon greets the child (greeter.js). The emoji stays if it cannot be drawn.
Promise.all([import('./dragons/canvas.js'), greeter(), import('./map/needs.js')]).then(([{ mountDragon }, { dragon, growth, mood, own, needs }, { needLine }]) => {
    const stage = app.querySelector('.start-dragon');
    if (!stage) return;
    if (own) {
        makeLasting(); // there is something to lose; the browser may have thought better of it since the last time
        app.querySelector('.start-claim').textContent = needs ? needLine(dragon.name, needs) : sayTo(`${dragon.name} freut sich auf dich{name}!`);
    }
    stage.querySelector('.start-emoji').remove();
    const live = mountDragon(stage, dragon, { mood, growth, ground: true, look: 'child', lively: true });
    stage.addEventListener('click', () => live.action('happy'));
    setTimeout(() => live.action('happy'), 1200);
    // the hill gets its depth when the dragon is there
    import('./start/hill.js').then(({ createHill }) => createHill(app.querySelector('.start'), { ...painted, dragon: stage })).then((made) => { hill = made; hill?.rest(playing); }).catch((error) => console.warn(error));
}).catch((error) => console.warn(error));

const goButton = document.getElementById('go');
goButton.addEventListener('click', async () => {
    // the map of the old version is no longer on the server or in the store
    if (updates?.waiting()) return location.reload();
    if (!playing) guardBack({ onMap: () => emit('back:map') });
    playing = true;
    hill?.rest(true);
    goButton.disabled = true;
    goButton.textContent = 'Die Karte wird geladen …';
    try {
        // First start: ask for the school grade, so the tasks fit.
        const { ensureGrade } = await import('./storage/grade.js');
        await ensureGrade();
        const { openMap } = await import('./map/map.js');
        await openMap(app, { test, weather });
    } catch (error) {
        console.error(error);
        goButton.disabled = false;
        goButton.textContent = 'Nochmal versuchen';
    }
});

// Small sounds for right answers, new dragons, berries: on by default, the child can switch them off.
const soundButton = document.getElementById('sound');
const showSound = () => {
    soundButton.textContent = soundOn() ? 'Töne: an' : 'Töne: aus';
    soundButton.setAttribute('aria-pressed', String(soundOn()));
};
startSound().then(showSound);
soundButton.addEventListener('click', async () => {
    await setSound(!soundOn());
    showSound();
});

document.getElementById('about').addEventListener('click', async () => {
    const { openAbout } = await import('./about.js');
    await openAbout();
});

const pages = { games: () => import('./dev/lineup.js').then((made) => made.openLineup), dragons: () => import('./dev/dragons.js').then((made) => made.openDragons) };
const openPage = async (name) => {
    guardBack({ onMap: () => {} });
    (await pages[name]())();
};
const gamesButton = document.getElementById('games');
gamesButton.hidden = !test;
gamesButton.addEventListener('click', () => openPage('games'));
if (page) openPage(page);

// Who is playing: several children can share one phone, each with their own dragons.
const playerButton = document.getElementById('player');
const showPlayer = () => {
    playerButton.textContent = currentName(getPlayers());
    playerButton.setAttribute('aria-label', `Spieler: ${currentName(getPlayers())}. Tippe, um den Namen zu ändern oder zu wechseln.`);
};
showPlayer();
playerButton.addEventListener('click', async () => {
    const { askPlayer } = await import('./storage/playersPanel.js');
    await askPlayer();
    showPlayer();
});

// Nothing to change before the first start has asked for it.
const gradeButton = document.getElementById('grade');
import('./storage/storage.js').then(({ load }) => load('grade', null)).then((grade) => { gradeButton.hidden = !grade; }).catch((error) => console.warn(error)).finally(() => gradeButton.parentElement.removeAttribute('data-waits'));
gradeButton.addEventListener('click', async () => {
    const { askGrade } = await import('./storage/grade.js');
    await askGrade();
});

// a finger that rests on a picture does not open the browser's menu; words in a field and in "Über das Spiel" can be copied
document.addEventListener('contextmenu', (event) => { if (event.pointerType === 'touch' && !event.target.closest('input, .about')) event.preventDefault(); });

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
window.addEventListener('appinstalled', () => { installButton.hidden = true; makeLasting(); });
on('friend:new', () => makeLasting());

console.info(`Drago-Go ${__VERSION__} (${__BUILD__})`);
