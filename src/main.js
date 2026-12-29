import { artPath, artUrl } from './art.js';
import { guardBack } from './back.js';
import { markCovered } from './covered.js';
import { BOOK_STYLE } from './book/style.js';
import { PAINTED } from './data/dragonForms.js';
import { START_GLIMPSES } from './data/glimpseStart.js';
import { HILLS } from './data/hills.js';
import { startDiary } from './diary.js';
import { emit, on } from './events.js';
import { holdDetail } from './fidelity.js';
import { greeter } from './greeter.js';
import { makeLasting } from './storage/lasting.js';
import { getPlayers, sayTo } from './storage/players.js';
import { currentName } from './storage/players-value.js';
import { daytime } from './map/life.js';
import { startQuests } from './quests/watch.js';
import './hatch/keeper.js';
import { pictures } from './kit/appear.js';
import { listen } from './kit/heard.js';
import { startKit } from './kit/kit.js';
import { hangLights } from './parallax/light.js';
import { seasonNow } from './season.js';
import { setSound, soundOn, startSound } from './sound.js';
import './start/start.css';
import { wasPlaying, watchUpdates } from './update.js';

/** The map is open: from here on everything needed is loaded (see map.js). */
let playing = false;
const updates = import.meta.env.PROD ? watchUpdates({ playing: () => playing }) : null;

startDiary();
markCovered();
// Daily goals count from the first moment, not only while their board is open.
startQuests();
startKit();
listen();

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

// ?painted: the 3D dragons that wear what was painted over them, a sample.
if (new URLSearchParams(location.search).has('painted')) PAINTED.shown = true;
// ?book=leaf: the dragon book as an illuminated manuscript, a sample.
if (new URLSearchParams(location.search).get('book') === 'leaf') BOOK_STYLE.leaf = true;

// ?games: all mini-games and adventure places on one page, ?dragons: all dragons, ?questions: all questions with their answers, ?kit: a dragon is put together out of its parts, ?form: a dragon as a 3D form, on trial (for developing), without a map.
const page = ['games', 'dragons', 'questions', 'kit', 'form', 'tempo'].find((name) => new URLSearchParams(location.search).has(name));

// What is tapped at the lower edge stands there as a thing, with its name on a small sign; without its picture the sign is left.
const thing = (id, picture, name, more = '') => `<button type="button" id="${id}" class="start-thing" ${more}><img src="${artPath(picture)}" alt=""><span>${name}</span></button>`;

app.innerHTML = `
    <div class="start moves">
        <button type="button" id="player" class="start-player hanging-sign"></button>
        <div class="start-sky">
            <h1>Drago-Go</h1>
            <p class="start-claim">Drachen finden. Aufgaben lösen. Drachen pflegen.</p>
            <div class="start-dragon" aria-hidden="true"><span class="start-emoji">🐉</span></div>
        </div>
        <button type="button" id="go" class="start-sign"><span class="start-board">Los geht’s!</span></button>
        <div class="start-low" data-waits>
            ${thing('grade', 'school/bag-front', 'Meine Klasse', 'hidden')}
            ${thing('sound', 'things/bell', 'Töne an', 'aria-pressed="true"')}
            ${thing('about', 'things/tale', 'Über das Spiel')}
            ${thing('install', 'things/download', 'Installieren', 'hidden')}
        </div>
        <button type="button" id="games" class="secondary" hidden>Alle Spiele und Drachen</button>
        <p class="start-build">Version ${__VERSION__} · Stand ${__BUILD__}</p>
    </div>
`;

// The picture on the start screen follows season and time of day, like the light on the map. &season=winter (spring, summer, autumn): that one.
const painted = HILLS[seasonNow()][daytime(new Date().getHours())];
let hill = null;
app.querySelector('.start').dataset.season = painted.season;
// both layers at once: a soft glimpse of them stands there until they have come (scripts/glimpse.py)
const layers = ['near', 'behind'].map((layer) => `deep/${painted.art}-${layer}`), hang = (urls) => app.querySelector('.start')?.style.setProperty('--art', urls.join(', ')), glimpse = `url("${START_GLIMPSES[painted.art]}")`;
hang([glimpse]);
pictures(layers).then(() => hang([...layers.map(artUrl), glimpse]));
app.querySelector('.start').style.setProperty('--top', painted.top);
app.querySelector('.start').style.setProperty('--light', painted.light);
if (painted.dragon.some((part) => part !== 1)) hangLights(app.querySelector('.start'), { dragon: painted.dragon });
app.querySelectorAll('.start-thing img').forEach((picture) => { picture.onerror = () => picture.remove(); });

// A live dragon greets the child (greeter.js). The emoji stays if it cannot be drawn.
Promise.all([import('./dragons/canvas.js'), greeter(), import('./map/needs.js'), import('./data/evening.js'), import('./kit/zzz.js')]).then(([{ mountDragon }, { dragon, growth, mood, own, needs, late }, { needLine }, { EVENING }, { showSleep }]) => {
    const stage = app.querySelector('.start-dragon');
    if (!stage) return;
    if (own) {
        makeLasting(); // there is something to lose; the browser may have thought better of it since the last time
        app.querySelector('.start-claim').textContent = EVENING.start[late]?.replace('{name}', dragon.name) ?? (needs ? needLine(dragon.name, needs) : sayTo(`${dragon.name} freut sich auf dich{name}!`));
    }
    stage.querySelector('.start-emoji').remove();
    const live = mountDragon(stage, dragon, { mood, growth, ground: true, look: 'child', lively: true, place: { name: painted.place, much: painted.thrown } });
    showSleep(stage, late === 'asleep');
    if (late === 'awake') {
        live.feel(stage); // poked, stroked, teased
        setTimeout(() => live.action('happy'), 1200);
    }
    // the hill gets its depth when the dragon is there
    import('./start/hill.js').then(({ createHill }) => createHill(app.querySelector('.start'), { ...painted, dragon: stage, things: app.querySelectorAll('.start-sign, .start-thing') })).then((made) => { hill = made; hill?.rest(playing); }).catch((error) => console.warn(error)).then(() => { if (!page) setTimeout(() => readyMap().catch((error) => console.warn(error)), CALM_MS); });
}).catch((error) => console.warn(error));

// "Back" closes what lies on top, here already. With nothing open the start screen is left at once, the map only the second time.
guardBack({
    onMap() {
        if (playing) emit('back:map');
        return !playing;
    },
});

// While the child looks at the hill the map's code is fetched and its shaders are compiled: on a phone that takes seconds the first time. Not while the hill
// itself is still being built: both at once would stop the picture.
const CALM_MS = 2000;
const theMap = () => import('./map/map.js');
async function readyMap() {
    await theMap();
    const { warmUp } = await import('./map/view/solid/shaders.js');
    await warmUp(() => !playing);
}

const goButton = document.getElementById('go'), goBoard = goButton.querySelector('.start-board');
const write = (words) => { goBoard.textContent = words; goBoard.classList.add('long'); };
goButton.addEventListener('click', async () => {
    // the map of the old version is no longer on the server or in the store
    if (updates?.waiting()) return location.reload();
    playing = true;
    hill?.rest(true);
    goButton.disabled = true;
    write('Gleich geht’s los …');
    try {
        // First start: ask for the school grade, so the tasks fit.
        const { ensureGrade } = await import('./storage/grade.js');
        await ensureGrade();
        const { openMap } = await theMap();
        await openMap(app, { test, weather });
    } catch (error) {
        console.error(error);
        goButton.disabled = false;
        write('Nochmal versuchen');
    }
});

// Small sounds for right answers, new dragons, berries: on by default, the child can switch them off.
const soundButton = document.getElementById('sound');
const showSound = () => {
    soundButton.querySelector('span').textContent = soundOn() ? 'Töne an' : 'Töne aus';
    if (soundButton.querySelector('img')) soundButton.querySelector('img').src = artPath(soundOn() ? 'things/bell' : 'things/bell-quiet');
    soundButton.setAttribute('aria-pressed', String(soundOn()));
};
startSound().then(showSound);
soundButton.addEventListener('click', async () => {
    await setSound(!soundOn());
    showSound();
    soundButton.classList.toggle('rings', soundOn());
});

document.getElementById('about').addEventListener('click', async () => {
    const { openAbout } = await import('./about.js');
    await openAbout();
});

const pages = { games: () => import('./dev/lineup.js').then((made) => made.openLineup), dragons: () => import('./dev/dragons.js').then((made) => made.openDragons), questions: () => import('./dev/questions.js').then((made) => made.openQuestions), kit: () => import('./dev/kit.js').then((made) => made.openKit), form: () => import('./dev/form.js').then((made) => made.openForm), tempo: () => import('./dev/tempo.js').then((made) => made.openTempo) };
const openPage = async (name) => {
    (await pages[name]())();
};
const RELEASE = '/Drago-Go/';
const gamesButton = document.getElementById('games');
gamesButton.hidden = !test && import.meta.env.BASE_URL === RELEASE; // everywhere but in the release
gamesButton.addEventListener('click', () => openPage('games'));
if (page) openPage(page);
// a new version has loaded itself while the child was on the map: there it goes on
else if (wasPlaying()) goButton.click();

// Who is playing: several children can share one phone, each with their own dragons.
const playerButton = document.getElementById('player');
const showPlayer = () => {
    playerButton.textContent = currentName(getPlayers());
    playerButton.style.setProperty('--letters', playerButton.textContent.length);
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
