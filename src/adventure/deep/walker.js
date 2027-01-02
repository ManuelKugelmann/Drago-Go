// The living dragon of a level: it breathes, walks, turns the way it goes and is happy about what it has found.
// It paints itself unseen; deep.js stands its picture on the ground.
import { calm } from '../../calm.js';
import { RIGGED } from '../../data/dragonArt.js';
import { TURN_SECONDS, mountDragon } from '../../dragons/canvas.js';
import { LIVE, LIVE_ASPECT } from '../../dragons/painted/canvas.js';
import { boxAt } from '../../dragons/painted/seen.js';
import { touched } from '../../dragons/touched.js';
import { facingOn } from '../../scene3d/facing.js';
import { createTurning } from '../../scene3d/turning.js';
import { standsAt } from '../poked.js';

/** Its picture in tiles, and how far down in it the feet stand. The dragon in it is as tall as the still one. */
export const LIVING = { wide: 2.4, tall: 1.6, floor: 0.91 };
const FIGURE = 0.85; // how much of its picture's height a grown one takes
// ms between two pictures at least: standing still it costs little. calm: for a device that shows less (src/fidelity.js). Its steps go by
// its way, so fewer pictures do not slow its legs: six or seven of a foot in the air are left. Under 100 ms, or its breath would slow down.
const GAPS = { full: { stands: 50, moves: 14 }, calm: { stands: 90, moves: 50 }, least: { stands: 160, moves: 80 } };
const restsAt = (gaps) => gaps === GAPS.least; // then it also holds still now and again, and the level with it
const BUSY = { turn: 500, cheer: 1600, wave: 1800, felt: 4000 }; // ms it moves quickly for that
const LEVEL_RESTS = 1000; // ms
const NEAR = 14; // px: a finger that misses it by so much still means it

/**
 * root: the level's screen. paint(): the dragon looks different, the level has to be drawn again. place: what the painting throws back on it, of thrownBack() in ../light.js. pace: how many pictures of it a second, of GAPS ('full', 'least'; true: 'calm'). above(): from how high it is seen just now, radians. -> {
 *   fit(tile)       CSS px of a tile where it stands
 *   go(from, to)    it walks from tile to tile, looking that way
 *   went(tiles)     so far it has come since the last picture: its legs go as fast
 *   stay(side)      it stands and looks to a side ('left', 'right'), so the child sees its face; without one: as it looked before
 *   cheer(), wave()
 *   feel(canvas, spot, means)   from now on it feels a finger on the level's canvas where it is seen there, and looks after it. spot(): { x, y, unit } of its square in there; means(event): whether one that comes down may mean the dragon
 *   felt()          whether the last finger came down on it: then it strokes or pokes it, and does not move the picture
 *   stroked()       the same, and it went away from there: the click that follows means nothing else
 *   slow(pace)      from now on fewer pictures of it a second
 *   picture()       its canvas, or null while there is none
 *   leave()
 * }
 */
export function createWalker(root, friend, paint, place, pace = 'full', above = undefined) {
    const holder = document.createElement('div'), picture = () => holder.querySelector('canvas');
    let gaps = GAPS[pace === true ? 'calm' : pace];
    holder.className = 'adventure-live';
    root.append(holder);
    let side = 'right', facing = side, walks = false, calms = 0, turnsAt = 0, onIt = false, letFeel = null; // onIt: the last finger came down on it
    const turns = createTurning(TURN_SECONDS), views = RIGGED.includes(friend.species); // without pictures from the front and from behind it turns at once
    // The level is drawn again only for a new picture of the dragon. Nothing else in it moves by itself (a walk draws for itself), so the
    // dragon's loop may rest as long as the dragon likes: the answer is how long the level wants no picture.
    const live = mountDragon(holder, friend, { growth: friend.growth, place, above, fine: true, gap: gaps.stands, rests: restsAt(gaps), onPaint: (ms, fresh) => { if (fresh) paint(); return LEVEL_RESTS; } });
    const stir = (ms) => { // quick pictures while it moves
        clearTimeout(calms);
        live.set({ gap: gaps.moves });
        if (ms) calms = setTimeout(() => live.set({ gap: gaps.stands }), ms);
    };
    // It turns through the picture in between (scene3d/turning.js) instead of becoming its own mirror image; each of them in its time.
    const show = () => {
        clearTimeout(turnsAt);
        const next = turns.step(performance.now());
        if (next) live.set({ facing: next });
        if (turns.turning) turnsAt = setTimeout(show, TURN_SECONDS * 1000);
    };
    const turn = (next, away = false) => {
        if (next === facing) return;
        turns.to(facing = next, performance.now(), { away, direct: calm() || !views });
        show();
    };
    return {
        fit(tile) { holder.style.width = `${Math.round(LIVING.wide * tile)}px`; },
        go(from, to) {
            if (to.x !== from.x) side = to.x > from.x ? 'right' : 'left';
            turn(facingOn([from.x, 0, from.y], [to.x, 0, to.y], facing), to.y < from.y);
            if (!walks) stir();
            walks = true;
        },
        went(tiles) { live.went(tiles / (LIVING.tall * FIGURE)); },
        stay(to = side) {
            side = to;
            turn(side);
            if (walks) stir(BUSY.turn + (turns.turning ? TURN_SECONDS * 1000 : 0)); // until it has turned round
            walks = false;
        },
        cheer() { stir(BUSY.cheer); live.action('happy'); },
        wave() { stir(BUSY.wave); live.action('wave'); },
        feel(canvas, spot, means) {
            const stands = () => standsAt(spot(), canvas.getBoundingClientRect(), LIVING.tall * FIGURE);
            const down = (event) => { onIt = event.isPrimary && means(event) && Boolean(picture()) && touched(picture(), boxAt(stands(), LIVE, LIVE_ASPECT), event.clientX, event.clientY, NEAR); if (onIt) stir(BUSY.felt); }; // a second finger brings the picture nearer
            canvas.addEventListener('pointerdown', down);
            letFeel = () => canvas.removeEventListener('pointerdown', down);
            live.feel(canvas, stands, { quiet: () => !onIt });
        },
        felt: () => onIt,
        stroked: () => onIt && !live.tapped(),
        slow(next) { gaps = GAPS[next]; live.set({ gap: walks ? gaps.moves : gaps.stands, rests: restsAt(gaps) }); },
        picture,
        leave() { letFeel?.(); clearTimeout(calms); clearTimeout(turnsAt); live.destroy(); holder.remove(); },
    };
}
