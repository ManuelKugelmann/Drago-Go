// Through a portal on the map into a game and back (doors.js: which one waits where). One of the child's dragons comes along; what it finds there goes into the one purse of
// home and garden. After that the portal sleeps until the next day. The device keeps only tags of today (tag.js), never where a portal was.
import { artPath } from '../art.js';
import { awayNow } from '../care/exploring.js';
import { gather } from '../care/materials.js';
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { GAMES, gamesFor, playGame } from '../games/games.js';
import { createKeeper } from '../home/keeper.js';
import { load, update } from '../storage/storage.js';
import { chanceOf, companion, findsAt, findsText, gameBehind } from './doors.js';
import { distanceMeters } from './geo.js';
import { isTag } from './tag.js';

const SUBJECTS = ['math', 'german', 'english', 'italian'];
const PICTURE_PX = 256;
const TOY = { high: 0.5, wide: 0.62, foot: 0.84 }; // in shares of the picture: the round portal shows little of its corners

const painted = (name) => { const picture = Object.assign(new Image(), { src: artPath(name) }); return picture.decode().then(() => picture, () => null); };

/** What is seen in the portal: the place where the game is played, and in front its toy, as in the home. -> { canvas, ready: it is painted } */
function sight({ id, art }) {
    const canvas = Object.assign(document.createElement('canvas'), { width: PICTURE_PX, height: PICTURE_PX }), ctx = canvas.getContext('2d');
    ctx.fillStyle = '#4b7a72'; // without the painting: green dusk
    ctx.fillRect(0, 0, PICTURE_PX, PICTURE_PX);
    const ready = Promise.all([painted(art), painted(`things/toy-${id}`)]).then(([place, toy]) => {
        if (place) {
            const { naturalWidth: w, naturalHeight: h } = place, side = Math.min(w, h);
            ctx.drawImage(place, (w - side) / 2, (h - side) / 2, side, side, 0, 0, PICTURE_PX, PICTURE_PX);
        }
        if (toy) {
            const share = PICTURE_PX * Math.min(TOY.wide / toy.naturalWidth, TOY.high / toy.naturalHeight), [w, h] = [toy.naturalWidth * share, toy.naturalHeight * share];
            ctx.drawImage(toy, (PICTURE_PX - w) / 2, PICTURE_PX * TOY.foot - h, w, h);
        }
    });
    return { canvas, ready };
}

const midnight = () => new Date().setHours(24, 0, 0, 0);
const kept = (all) => Object.fromEntries(Object.entries(all ?? {}).filter(([key, until]) => isTag(key) && until > Date.now()));

/**
 * tag(key): the tag a place has today. reach(): metres. walkTo(place, event): sets off to a place out of reach where the child walks by tapping, else false. toast(text).
 * friends(): the child's dragons. asleep(): it is night for them. busy(is): a game lies over the map.
 */
export async function createDoors({ tag, reach, walkTo, toast, friends, asleep, busy }) {
    const grade = await load('grade', 1), playable = [...new Set(SUBJECTS.flatMap((subject) => gamesFor({ subject }, grade)).map(({ id }) => id))];
    let used = await update('doors', {}, kept), inside = false;
    const gameAt = (place) => GAMES.find(({ id }) => id === gameBehind(place, tag(place.key), playable));

    /** Who can come along: not those that are out exploring by themselves, as long as there are others. */
    async function here() {
        const all = friends(), away = (await awayNow(all, await load('care', {}))).map(({ friend }) => friend.id), home = all.filter(({ id }) => !away.includes(id));
        return home.length ? home : all;
    }

    async function play(place) {
        const game = gameAt(place), today = tag(place.key), fits = (friend) => gamesFor(friend, grade).includes(game);
        const friend = companion(await here(), today, fits);
        const plays = fits(friend) ? friend : { ...friend, subject: game.subjects.find((subject) => gamesFor({ subject }, grade).includes(game)) };
        const { won, missing } = await playGame(game.id, { friend: plays, grade });
        if (missing) return toast('Das Portal geht gerade nicht auf. Hast du Internet?');
        if (!won) return;
        const finds = findsAt(place), keeper = await createKeeper({ load, update, earnStars, emit });
        used = await update('doors', {}, (all) => ({ ...kept(all), [today]: midnight() }));
        await update('materials', null, (purse) => gather(purse, finds));
        await keeper.learned(friend.id, 'game', Date.now(), game.id);
        toast(`${friend.name} hat etwas gefunden: ${findsText(finds)}!`, 6000);
    }

    return {
        /** The look for view.stand(). */
        look: (place) => ({ kind: 'door', ...sight(gameAt(place)), turn: chanceOf(tag(place.key)) % 7 }),
        name: (place) => `Zauberportal: ${gameAt(place).name}`,
        /** Whether the dragons have been through this one today. */
        sleeps: (place) => (used[tag(place.key)] ?? 0) > Date.now(),
        async enter(place, event, me) {
            if (inside || !me) return;
            const distance = distanceMeters(me, place);
            if (distance > reach()) { if (!walkTo(place, event)) toast(`Das Portal ist noch ${Math.round(distance - reach())} m zu weit weg.`); return; }
            if (this.sleeps(place)) return toast('Dieses Portal schläft bis morgen.');
            if (!friends().length) return toast('Such dir erst einen Drachen. Dann geht ihr zusammen durch das Portal!');
            if (asleep()) return toast('Psst, die Drachen schlafen. Morgen gehen sie gern mit!');
            inside = true;
            busy(true);
            try { await play(place); } finally { inside = false; busy(false); }
        }
    };
}
