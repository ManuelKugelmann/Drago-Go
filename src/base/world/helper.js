// Who helps in a cavern (digger.js), from when it is called until it is back at its place: it is never just gone. One for all that is done there (clearing.js, egg.js),
// so that it goes on from where it is when the next thing begins.
import { createDigger } from './digger.js';

/** node, stage, homes: of the cavern. -> see below */
export function createHelper({ node, stage, homes, make = createDigger }) {
    let digger = null, id = null, leaves = false, held = false, called = 0;
    const home = () => homes.placeOf(id);
    /** Its place is empty meanwhile, and nobody can be called there. */
    const isAway = (away) => { stage.hide(away ? id : null, 'helper'); const button = homes.buttonOf(id); if (button) button.hidden = away; };
    function drop() {
        if (!digger) return;
        digger.drop();
        isAway(false);
        digger = id = null;
        leaves = held = false;
    }
    return {
        /** It is there from now on; on its way home it turns round. from: where it stands, if that is not its place. null where it cannot be shown. */
        come({ friend, look }, from = null) {
            if (friend.id !== id) drop();
            called += 1;
            leaves = false;
            if (digger) return digger;
            id = friend.id;
            digger = make({ node, stage, friend, look, from: from ?? home(), quiet: () => leaves || held, onSeen: () => { if (home()) isAway(true); } });
            return digger;
        },
        /** Who helps just now; null: nobody, or it goes home. */
        now: () => (leaves ? null : digger),
        /** The id of who helps just now, or null. */
        who: () => (leaves ? null : id),
        /** How often one was called: whoever called it last has it, and what was asked of it before is over. */
        calls: () => called,
        /** It runs back to its place, or out of sight. */
        rest() {
            if (!digger || leaves || held) return;
            const mine = called;
            leaves = true;
            digger.leave(home()).then(() => { if (leaves && mine === called) drop(); });
        },
        /** Is it the one that is wanted for something else, it stays where it is, until drop(). -> { at, tall } there, or null */
        holds(wanted) {
            if (!digger || wanted !== id) return null;
            held = true;
            leaves = false; // if it was on its way home, that way ends here
            return digger.stops();
        },
        /** Whether that click was on the dragon itself, or a finger that stroked: then nobody is done with it. */
        meant: (event) => Boolean(digger && !leaves && digger.meant(event)),
        moves: () => Boolean(digger?.moves()),
        /** Whether that click was a tap on the dragon itself. */
        hit: (event) => Boolean(digger && !leaves && digger.hit(event)),
        paint(now) { digger?.paint(now); },
        pause(on) { digger?.pause(on); },
        drop,
    };
}
