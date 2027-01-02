// The painting behind a game. One of the painted places of the meetings (data/meetings.js) has a wide painting, too: a window that is wider than high
// shows that one instead of a band of the upright one, and it is changed when the phone is turned.
import { hangAmbient } from '../ambient/hang.js';
import { artPath, artUrl, setArt } from '../art.js';
import { AMBIENT } from '../data/ambient.js';
import { BOOK_LANDS } from '../data/bookLands.js';
import { GORGE } from '../data/gorge.js';
import { PLACES } from '../data/meetings.js';
import { inSnow } from '../encounter/bare-snow.js';
import { pictures } from '../kit/appear.js';
import { SUMMERLY, isWinter } from '../kit/winter.js';
import { skyInside } from '../map/outdoors.js';
import { sunIn } from '../parallax/valleySun.js';

// Paintings of a game's own that have another one for wide windows, and under which name the things that move in that are kept
const ACROSS = {
    'game-clock': { art: 'game-clock-wide', near: null, moves: 'game-clock-wide' }, // the same room with three windows (scripts/build-tower-wide.py)
    'game-pairs': { art: 'game-pairs-wide', near: null, moves: 'game-pairs-wide' }, // the same den, its floor wide (scripts/build-den.py)
    'game-path': { art: 'game-path-wide', near: null, moves: 'game-path-wide' }, // the pond reaches both ends of the window, so every stone lies in it (scripts/build-pond.py)
    'cave-mountain': { art: 'deep/cave-mountain-wide-behind', near: 'deep/cave-mountain-wide-near', moves: 'deep/cave-mountain-wide-behind' }, // the cavern of the home
    'cave-desert': { art: 'deep/cave-desert-wide-behind', near: 'deep/cave-desert-wide-near', moves: 'deep/cave-desert-wide-behind' },
    'cave-play': { art: 'deep/cave-play-wide-behind', near: null, moves: 'deep/cave-play-wide-behind' },
    'deep/library-behind': { art: 'deep/library-wide-behind', near: null, moves: 'deep/library-wide-behind' },
    'game-tidy': { art: 'game-tidy-wide', near: null, moves: 'game-tidy-wide' }, // the store with its rooms at both sides (scripts/build-store-wide.py)
    'game-market': { art: 'game-market-wide', near: null, moves: 'game-market-wide' }, // the same three stalls on the wide painting of the square (scripts/build-market-picture.py)
    'ground-temple': { art: 'ground-temple-wide', near: null, moves: 'ground-temple-wide' }, // grounds seen from above, their middle carried on (scripts/widen-grounds.py)
    'ground-moss': { art: 'ground-moss-wide', near: null, moves: 'ground-moss-wide' },
    'ground-beach': { art: 'ground-beach-wide', near: null, moves: 'ground-beach-wide' },
    'encounter-sky': { art: 'encounter-sky-wide', near: null, moves: 'encounter-sky-wide' }, // the land above the clouds, all in one layer (scripts/build-sky-wide.py)
    'cave-pantry': { art: 'deep/cave-pantry-wide-behind', near: null, moves: 'deep/cave-pantry-wide-behind' }, // the kitchen of the home with its rooms beside the fire
    // games that paint their own place over it (art in games.js): the same painting as theirs, so only one is kept in memory
    'deep/field-behind': { art: 'deep/field-wide-behind', near: null, moves: 'deep/field-wide-behind' }, // Zahlenmauer
    'sort/meadow': { art: 'sort/meadow-wide', near: null, moves: 'sort/meadow-wide' }, // Wörter sortieren
};
const WIDE_FROM = 1.1; // width by height of a window from which on the wide painting shows more of its place than the upright one
export const isWide = (width, height) => width > height * WIDE_FROM;

/**
 * Pure. art: of games.js. -> { art: the painting for a window of this size, near: what stands nearer in it, painted on its own, or null,
 * moves: under which name the small moving things in it are kept (data/ambient.js) }
 */
export function paintingFor(art, width, height) {
    const place = art?.match(/^encounter-(\w+)$/)?.[1], wide = isWide(width, height);
    if (wide && ACROSS[art]) return ACROSS[art];
    if (!wide || !PLACES[place]?.wide) return { art, near: null, moves: art };
    const layers = BOOK_LANDS[place]?.across?.art ?? []; // the nearer ones first
    return { art: `deep/${place}-wide-behind`, near: layers.length > 1 ? layers[0] : null, moves: `${art}-wide` };
}

// Paintings that snow lies on behind a game: how it does (kit/snowy.js), and where the painting of a meeting place has layers whose form is known, those instead: art, near.
// Without what stands nearer in the upright meadow, field and mountains: those are flowers and ears.
const SNOWED = {
    'encounter-town': { art: 'deep/town-behind', near: 'deep/town-near', how: 'place' }, 'deep/town-wide-behind': { how: 'place' },
    'encounter-forest': { art: 'deep/forest-behind', near: 'deep/forest-near', how: 'place' }, 'deep/forest-wide-behind': { how: 'place' },
    'encounter-meadow': { art: 'deep/meadow-behind', how: 'land' }, 'deep/meadow-wide-behind': { how: 'land' },
    'encounter-mountain': { art: 'deep/mountain-behind', how: 'land' }, 'deep/mountain-wide-behind': { how: 'land' },
    'encounter-water': { art: 'deep/water-behind', near: 'deep/water-near', how: 'land' }, 'deep/water-wide-behind': { how: 'land' },
    'deep/field-behind': { how: 'land' }, 'deep/field-wide-behind': { how: 'land' },
    'sort/meadow': { how: 'far' }, 'sort/meadow-wide': { how: 'far' },
    'bridge/far': { how: 'vista' },
    start: { art: 'deep/start-winter-behind', near: 'deep/start-winter-near', how: null }, // painted with snow already (data/hills.js)
    'game-path': { how: 'above' }, 'game-path-wide': { how: 'above' }, 'ground-moss': { how: 'floor' }, 'ground-moss-wide': { how: 'floor' },
};
const SNOW_MS = 1500; // a game waits so long for it; later the green picture stays

/** Pure. painting: of paintingFor. -> { art, near, how }: the same place as snow lies on it, or null: it stays as it is */
export const snowedOf = ({ art, near = null }) => (SNOWED[art] ? { art, near, ...SNOWED[art] } : null);

/** -> what the promise gives, or nothing if it takes longer than SNOW_MS */
const inTime = (work) => Promise.race([work, new Promise((go) => { setTimeout(go, SNOW_MS); })]);

const SUNS = { 'bridge/far': GORGE }; // paintings with the magic sun in them: where it hangs, and px of the painting

/** A box that lies on such a painting (hour.css), with the light of its sun. much: how much that shines by itself (magicAt in hour.js) */
export function sunOver(art, much) {
    const { sun, far: [wide, high] } = SUNS[art], box = Object.assign(document.createElement('div'), { className: 'game-sun' }), painting = box.appendChild(document.createElement('div'));
    box.style.setProperty('--ratio', wide / high);
    sunIn(art, sun, much).then((light) => light && painting.append(light), (error) => console.warn(error));
    return box;
}

/** Hangs it behind host and keeps it right while the window changes. still: nothing moves in it. magic: how much a magic sun in it shines by itself. -> { ready: a promise, done when it can be seen, pictures: what hangs there now, stop() } */
export function hangPainting(host, art, still, magic = 0) {
    let hung = null, shown = [], ready = null, stopMoving = () => {}, sun = null;
    function hang() {
        const next = paintingFor(art, window.innerWidth, window.innerHeight);
        if (next.art === hung) return;
        hung = next.art;
        setArt(host, hung);
        host.style.setProperty('--art-near', next.near ? artUrl(next.near) : 'none');
        sun?.remove();
        sun = magic && SUNS[hung] ? sunOver(hung, magic) : null;
        if (sun) host.prepend(sun);
        shown = [hung, next.near].filter(Boolean);
        ready = pictures(shown);
        const snowed = isWinter(skyInside()) ? snowedOf(next) : null;
        if (snowed) ready = inTime(Promise.all([snowed.art, snowed.near].map((layer) => layer && inSnow(layer, snowed.how))).then(async ([behind, near]) => {
            await Promise.all([behind, near].map((src) => src && Object.assign(new Image(), { src }).decode()));
            return () => { if (hung !== next.art) return; host.style.setProperty('--art', `url("${behind}")`); host.style.setProperty('--art-near', near ? `url("${near}")` : 'none'); };
        })).then((lay) => lay?.()).catch(() => {});
        stopMoving();
        stopMoving = () => {};
        if (still) return;
        const moves = snowed ? AMBIENT[next.moves]?.filter(({ kind }) => !SUMMERLY.includes(kind)) : next.moves;
        const picture = new Image(); // the things in it have their places in shares of its size
        picture.onload = () => { if (hung === next.art) stopMoving = hangAmbient(host, moves, { size: [picture.naturalWidth, picture.naturalHeight] }); };
        picture.src = artPath(hung);
    }
    if (!art) return { ready: null, pictures: [], stop() {} };
    hang();
    window.addEventListener('resize', hang);
    return { ready, pictures: shown, stop() { window.removeEventListener('resize', hang); hung = null; stopMoving(); sun?.remove(); } };
}
