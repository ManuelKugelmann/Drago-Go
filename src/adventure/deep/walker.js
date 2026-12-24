// The living dragon of a level: it breathes, walks, turns the way it goes and is happy about what it has found.
// It paints itself unseen; deep.js stands its picture on the ground.
import { mountDragon } from '../../dragons/canvas.js';
import { facingOn } from '../../scene3d/facing.js';

/** Its picture in tiles, and how far down in it the feet stand. The dragon in it is as tall as the still one. */
export const LIVING = { wide: 2.4, tall: 1.6, floor: 0.91 };
const GAP = { stands: 50, moves: 14 }; // ms between two pictures at least: standing still it costs little
const BUSY = { turn: 500, cheer: 1600, wave: 1800 }; // ms it moves quickly for that
const LEVEL_RESTS = 1000; // ms

/**
 * root: the level's screen. paint(): the dragon looks different, the level has to be drawn again. -> {
 *   fit(tile)       CSS px of a tile where it stands
 *   go(from, to)    it walks from tile to tile, looking that way
 *   stay(side)      it stands and looks to a side ('left', 'right'), so the child sees its face; without one: as it looked before
 *   cheer(), wave()
 *   picture()       its canvas, or null while there is none
 *   leave()
 * }
 */
export function createWalker(root, friend, paint) {
    const holder = document.createElement('div');
    holder.className = 'adventure-live';
    root.append(holder);
    let side = 'right', facing = side, walks = false, calms = 0;
    // The level is drawn again only for a new picture of the dragon. Nothing else in it moves by itself (a walk draws for itself), so the
    // dragon's loop may rest as long as the dragon likes: the answer is how long the level wants no picture.
    const live = mountDragon(holder, friend, { growth: friend.growth, gap: GAP.stands, onPaint: (ms, fresh) => { if (fresh) paint(); return LEVEL_RESTS; } });
    const stir = (ms) => { // quick pictures while it moves
        clearTimeout(calms);
        live.set({ gap: GAP.moves });
        if (ms) calms = setTimeout(() => live.set({ gap: GAP.stands }), ms);
    };
    const turn = (next) => { if (next !== facing) live.set({ facing: facing = next }); };
    return {
        fit(tile) { holder.style.width = `${Math.round(LIVING.wide * tile)}px`; },
        go(from, to) {
            if (to.x !== from.x) side = to.x > from.x ? 'right' : 'left';
            turn(facingOn([from.x, 0, from.y], [to.x, 0, to.y], facing));
            if (!walks) { stir(); live.action('walk'); }
            walks = true;
        },
        stay(to = side) {
            side = to;
            turn(side);
            if (walks) { live.action('stand'); stir(BUSY.turn); } // until it has turned round
            walks = false;
        },
        cheer() { stir(BUSY.cheer); live.action('happy'); },
        wave() { stir(BUSY.wave); live.action('wave'); },
        picture: () => holder.querySelector('canvas'),
        leave() { clearTimeout(calms); live.destroy(); holder.remove(); },
    };
}
