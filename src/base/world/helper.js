// Who helps in a cavern (digger.js), from when it is called until it is back at its place: it is never just gone. What it is called for: clearing.js, egg.js.
import { createDigger } from './digger.js';

/** node, stage, homes: of the cavern; who: { friend, look }. -> see below */
export function createHelper({ node, stage, homes, who, make = createDigger }) {
    let digger = null, leaving = null; // leaving: resolves when it is there
    const { id } = who.friend, home = () => homes.placeOf(id);
    /** Its place is empty meanwhile, and nobody can be called there. */
    const isAway = (away) => { stage.hide(away ? id : null, 'helper'); const button = homes.buttonOf(id); if (button) button.hidden = away; };
    function gone() {
        digger?.drop();
        digger = leaving = null;
        isAway(false);
    }
    return {
        /** It is there from now on, also on its way home it turns round. from: where it stands, if that is not its place. null where it cannot be shown. */
        come(from = null) {
            leaving = null;
            if (digger) return digger;
            digger = make({ node, stage, friend: who.friend, look: who.look, from: from ?? home(), quiet: () => Boolean(leaving), onSeen: () => { if (home()) isAway(true); } });
            return digger;
        },
        /** Who helps just now; null: nobody, or it goes home. */
        now: () => (leaving ? null : digger),
        /** It runs back to its place, or out of sight; resolves when it is there. */
        rest() {
            if (!digger || leaving) return leaving ?? Promise.resolve();
            const way = leaving = digger.leave(home()).then(() => { if (leaving === way) gone(); });
            return way;
        },
        /** Whether that click was none of somebody who is done with it: on the dragon itself, or a finger that stroked. */
        meant: (event) => Boolean(digger && !leaving && digger.meant(event)),
        paint(now) { digger?.paint(now); },
        pause(on) { digger?.pause(on); },
        drop: gone,
    };
}
