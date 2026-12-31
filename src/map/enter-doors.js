// Through a portal on the map into a game or a place of the adventure, and back (doors.js: which one waits where). One of the child's dragons comes along; what it finds there goes into the one purse of
// home and garden. After that the portal sleeps until the next day. For a new child all of them sleep until there are stars enough (data/unlocks.js). The device keeps only tags of today (tag.js), never where a portal was.
import { savedStates } from '../adventure/rules.js';
import { artPath } from '../art.js';
import { awayNow } from '../care/exploring.js';
import { growthOf } from '../care/growth.js';
import { gather } from '../care/materials.js';
import { landSeen } from '../data/doors.js';
import { ISLANDS } from '../data/islands.js';
import { emit } from '../events.js';
import { earnStars, earnedStars } from '../garden/earn.js';
import { askBetween, tasksFirst } from '../between.js';
import { GAMES, gamesFor, playGame } from '../games/games.js';
import { createKeeper } from '../home/keeper.js';
import { whitenPoint } from '../kit/winter.js';
import { load, update } from '../storage/storage.js';
import { nextToShow } from '../unlock/rules.js';
import { keepShown, knownNow, whatIsOpen } from '../unlock/unlock.js';
import { chanceOf, companion, findsAt, findsText, gameBehind, landBehind, marketBehind, mayEnter } from './doors.js';
import { distanceMeters } from './geo.js';
import { homeOf } from './lands.js';
import { isTag } from './tag.js';

const SUBJECTS = ['math', 'german', 'english', 'italian'];
const SHUT = 'Das Portal geht gerade nicht auf. Hast du Internet?';
const PICTURE_PX = 256, SEEN_M = 150; // metres: so near a portal is seen that wakes
const TOY = { high: 0.5, wide: 0.62, foot: 0.84 }; // in shares of the picture: the round portal shows little of its corners

const painted = (name) => { const picture = Object.assign(new Image(), { src: artPath(name) }); return picture.decode().then(() => picture, () => null); };

/** Snow on the small view of a game's place, where it lies in the game as well (games/in-snow.js). */
async function whitened(ctx, game) {
    const { turnsWhite } = await import('../games/in-snow.js');
    if (!turnsWhite(game)) return;
    const all = ctx.getImageData(0, 0, PICTURE_PX, PICTURE_PX);
    for (let i = 0; i < all.data.length; i += 4) whitenPoint(all.data, i);
    ctx.putImageData(all, 0, 0);
}

/** What is seen in the portal: the place where the game is played, and in front its toy, as in the home; or a view of the place of the adventure. icy: the game, where the portal floats in the land of ice. -> { canvas, ready: it is painted } */
function sight(art, thing, icy = null) {
    const canvas = Object.assign(document.createElement('canvas'), { width: PICTURE_PX, height: PICTURE_PX }), ctx = canvas.getContext('2d', { willReadFrequently: Boolean(icy) });
    ctx.fillStyle = '#4b7a72'; // without the painting: green dusk
    ctx.fillRect(0, 0, PICTURE_PX, PICTURE_PX);
    const ready = Promise.all([painted(art), thing && painted(thing)]).then(async ([place, toy]) => {
        if (place) {
            const { naturalWidth: w, naturalHeight: h } = place, side = Math.min(w, h);
            ctx.drawImage(place, (w - side) / 2, (h - side) / 2, side, side, 0, 0, PICTURE_PX, PICTURE_PX);
        }
        if (icy) await whitened(ctx, icy).catch(() => {}); // then it stays green
        if (toy) {
            const share = PICTURE_PX * Math.min(TOY.wide / toy.naturalWidth, TOY.high / toy.naturalHeight), [w, h] = [toy.naturalWidth * share, toy.naturalHeight * share];
            ctx.drawImage(toy, (PICTURE_PX - w) / 2, PICTURE_PX * TOY.foot - h, w, h);
        }
    });
    return { canvas, ready };
}

const MARKET_VIEW = ['game-market', 'things/toy-market'];
const midnight = () => new Date().setHours(24, 0, 0, 0);
const kept = (all) => Object.fromEntries(Object.entries(all ?? {}).filter(([key, until]) => isTag(key) && until > Date.now()));

/**
 * tag(key): the tag a place has today. reach(): metres. walkTo(place, event): sets off to a place out of reach where the child walks by tapping, else false. toast(text).
 * friends(): the child's dragons. asleep(): it is night for them. busy(is): a game lies over the map. lookTo(place): the view turns there.
 */
export async function createDoors({ tag, reach, walkTo, toast, friends, asleep, busy, lookTo }) {
    const grade = await load('grade', 1), playable = [...new Set(SUBJECTS.flatMap((subject) => gamesFor({ subject }, grade)).map(({ id }) => id))];
    let used = await update('doors', {}, kept), inside = false, may = await whatIsOpen();
    const here = new Map(); // the portals that have been put up, by their keys
    const gameAt = (place) => GAMES.find(({ id }) => id === gameBehind(place, tag(place.key), playable));
    // what can be entered now holds while the map is there: a portal does not change while the child looks at it
    const book = await load('adventure', {}), open = ISLANDS.map(({ id }) => id).filter((id) => mayEnter(friends(), id, ISLANDS, book).length);
    const landAt = (place) => ISLANDS.find(({ id }) => id === landBehind(place, tag(place.key), open));

    const marketAt = (place) => may('market') && marketBehind(place, tag(place.key));

    /** Who can come along: not those that are out exploring by themselves, as long as there are others. */
    async function atHome() {
        const all = friends(), away = (await awayNow(all, await load('care', {}))).map(({ friend }) => friend.id), home = all.filter(({ id }) => !away.includes(id));
        return home.length ? home : all;
    }

    /** -> the dragon that has won there, or null */
    async function play(place) {
        const game = gameAt(place), fits = (friend) => gamesFor(friend, grade).includes(game);
        const friend = companion(await atHome(), tag(place.key), fits);
        const plays = fits(friend) ? friend : { ...friend, subject: game.subjects.find((subject) => gamesFor({ subject }, grade).includes(game)) };
        import('../games/in-snow.js').then(({ prepareSnow }) => prepareSnow(game, plays)).catch(() => {}); // the flight is in the land of this dragon
        await tasksFirst(askBetween);
        const { won, missing } = await playGame(game.id, { friend: plays, grade });
        if (missing) toast(SHUT);
        if (!won) return null;
        await (await createKeeper({ load, update, earnStars, emit })).learned(friend.id, 'game', Date.now(), game.id);
        return friend;
    }

    /** Into a place of the adventure. Who has begun it goes on there; one that is left half way waits as it is. -> the dragon that has been through it, or null */
    async function explore(place, { id }) {
        const kept = await load('adventure', {}), all = await atHome(), able = mayEnter(all, id, ISLANDS, kept);
        const friend = companion(able.length ? able : mayEnter(friends(), id, ISLANDS, kept), tag(place.key), (one) => Boolean(savedStates(kept[one.id])[id]));
        const adventure = friend && await import('../adventure/adventure.js').catch((error) => { console.warn(error); });
        if (!adventure) { toast(SHUT); return null; }
        const { finished } = await adventure.openAdventure({ friend, grade, level: id });
        return finished ? friend : null;
    }

    /** To the dragons' market. -> the dragon that came along, or null if nothing was dealt there */
    async function trade(place) {
        const friend = companion(await atHome(), tag(place.key), () => true), market = await import('../market/market.js').catch((error) => { console.warn(error); });
        if (!market) { toast(SHUT); return null; }
        const book = await load('growth', {});
        await tasksFirst(askBetween);
        const { dealt } = await market.openMarket({ friend: { ...friend, growth: growthOf(book[friend.id]).growth }, grade });
        return dealt ? friend : null;
    }

    async function through(place) {
        const land = landAt(place), friend = await (land ? explore(place, land) : marketAt(place) ? trade(place) : play(place));
        if (!friend) return;
        const finds = findsAt(place);
        used = await update('doors', {}, (all) => ({ ...kept(all), [tag(place.key)]: midnight() }));
        await update('materials', null, (purse) => gather(purse, finds));
        toast(`${friend.name} hat etwas gefunden: ${findsText(finds)}!`, 6000);
    }

    return {
        /** The look for view.stand(). */
        look(place) {
            here.set(place.key, place);
            const land = landAt(place), game = gameAt(place), lives = homeOf(place)?.lives ?? null, seen = game && landSeen(game.id, lives);
            return { kind: 'door', ...(land ? sight(`things/behind-${land.id}`) : marketAt(place) ? sight(...MARKET_VIEW) : sight(seen ?? game.art, `things/toy-${game.id}`, lives === 'ice' && !seen ? game : null)), turn: chanceOf(tag(place.key)) % 7 };
        },
        name: (place) => `Zauberportal: ${landAt(place)?.name ?? (marketAt(place) ? 'Markt' : gameAt(place).name)}`,
        /** Whether the dragons have been through this one today, or none has woken yet. */
        sleeps: (place) => !may('portals') || (used[tag(place.key)] ?? 0) > Date.now(),
        /** There are stars enough: all portals wake, one of the dragons has seen the nearest one, and the view turns there. -> whether they have woken just now */
        async wake(me) {
            if (may('portals') || !me || !friends().length || asleep()) return false;
            const [near] = [...here.values()].map((place) => ({ place, away: distanceMeters(me, place) })).filter(({ away }) => away <= SEEN_M).sort((a, b) => a.away - b.away);
            const next = near && nextToShow(await knownNow(), await earnedStars(), 'map');
            if (next?.id !== 'portals' || may('portals')) return false;
            await keepShown(next.id);
            may = await whatIsOpen();
            const [friend] = await atHome();
            lookTo(near.place);
            toast(`${friend.name}: ${next.line}`, 6000);
            return true;
        },
        async enter(place, event, me) {
            if (inside || !me) return;
            const distance = distanceMeters(me, place);
            if (!landAt(place) && !marketAt(place)) import('../games/in-snow.js').then(({ prepareSnow }) => prepareSnow(gameAt(place))).catch(() => {}); // while the child walks there and solves the tasks before it
            if (distance > reach()) { if (!walkTo(place, event)) toast(`Das Portal ist noch ${Math.round(distance - reach())} m zu weit weg.`); return; }
            if (friends().length && !may('portals')) return toast('Dieses Portal schläft noch.');
            if (may('portals') && this.sleeps(place)) return toast('Dieses Portal schläft bis morgen.');
            if (!friends().length) return toast('Such dir erst einen Drachen. Dann geht ihr zusammen durch das Portal!');
            if (asleep()) return toast('Psst, die Drachen schlafen. Morgen gehen sie gern mit!');
            inside = true;
            busy(true);
            try { await through(place); } finally { inside = false; busy(false); }
        }
    };
}
