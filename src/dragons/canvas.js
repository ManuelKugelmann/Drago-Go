// A dragon on a canvas, for every screen: painted (painted/) where its species has a painting, drawn (rig/) otherwise
// and whenever the painting cannot be loaded.
import { asPainted } from './kinds.js';
import { LIVE, LIVE_ASPECT, mountPainted, paintedImage, paintedStripSteps, SQUARE, walkOf as walkAsPainted } from './painted/canvas.js';
import { formFor, isUnpainted } from './form/which.js';
import { isPainted } from './painted/sheets.js';
import { drawnImage, drawnStripSteps, mountDrawn } from './rig/canvas.js';

export { TURN_SECONDS } from './painted/motion.js';

export { natureOf, tallOf } from './painted/body.js'; // the mood a dragon has by nature, for good; (growth) -> how tall it is beside a grown one
export { showsForm, soonestStill, stillPainted } from './painted/canvas.js'; // (canvas of dragonImage) -> whether its 3D form is on it; resolves when the dragon is on it; with the first canvas there is to show of it: on slow devices one that stands in until then
/** (dragon, { mood, growth, fed }) -> { seconds, stride }: one round of its steps, stride as a share of its height */
/** far: px it is moved on the ground, wide: px its live picture is wide -> the same in heights of a grown one, as went() and setsOff() want it */
export const heightsIn = (far, wide) => far / ((wide / LIVE_ASPECT) * LIVE.height);
export const walkOf = (dragon, options) => walkAsPainted(asPainted(dragon), options);

const hasPainting = (dragon) => isPainted(asPainted(dragon));
/** Its 3D form for these pictures (form/figure.js), the same on every device, or null: its kind has none yet or the place wants the painting (solid: false). */
export function solidOf(dragon, options) {
    const shown = asPainted(dragon), name = options?.solid !== false && formFor(shown);
    return name ? Object.assign(() => import('./form/figure.js').then(({ figuresOf }) => figuresOf(shown, name, options)), { alone: isUnpainted(shown, options?.growth) }) : null;
}

// Puts the finished picture of one canvas onto another of about the same size, into its middle where that one is broader.
const copy = (from, to, high = to.height) => { const wide = (high * from.width) / from.height; to.getContext('2d').drawImage(from, (to.width - wide) / 2, 0, wide, high); };

/**
 * A still picture of the dragon: a square canvas of `size` CSS px, transparent. Same dragon, same picture. Wings that are too wide for it are drawn smaller, as far as they have to be.
 * options.broad: a canvas of the shape of a live one instead (LIVELY in lively.js), with the dragon as large in it as in the square: for a scene that shows both, the widest wings have room and nothing jumps when it comes alive.
 * It has its size at once and is painted when all pictures it needs are there: whoever takes a copy waits for stillPainted(canvas).
 * options: { mood?, pose?, view?: 'halfFront' (half to who looks at it), growth?, fed?, compact?: true, shadow?: false (the place has its own), place?, sun? (as for mountDragon), patient?: true or ms (nobody misses it yet: it comes when it can be seen as itself; so long it is waited for), facing?: 'left', roomy?: true (as for a strip), plate? (what it does just then, a row of data/bookPlates.js: for a 3D form, what stands in for that only rests) } – compact fills the square, for the map;
 * it has no shadow, the map lays one on its ground. In every other picture a young dragon is smaller than a grown one (tallOf).
 */
export function dragonImage(dragon, size, options) {
    if (!hasPainting(dragon)) return drawnImage(dragon, size, options);
    return paintedImage(asPainted(dragon), size, options, (canvas) => copy(drawnImage(dragon, size, options), canvas, canvas.height * (options?.broad ? LIVE.height / SQUARE.height : 1)), solidOf(dragon, options));
}

/**
 * An animated dragon without a running loop: one canvas with the `frames` pictures of a seamless idle loop side by
 * side, each `size` CSS px square. Show it in a box of `size` px with overflow hidden and move the canvas with
 * `animation: <name> <seconds>s steps(<frames>) infinite` from translateX(0) to translateX(-100%).
 * options: { frames = 8, seconds?, compact?, growth?, fed?, mood?, action? } -> { canvas, frames, seconds, stride, chests, next(), renewed(then) }
 * renewed: a 3D form that comes late has its pictures laid over the painting that was shown meanwhile, all in one go; who copied the canvas or used it up is told by then() and takes it again.
 * chests: where a collar sits in every picture, [x, y] as shares of it; empty where its painting is shown.
 * action 'walk': it walks on the spot, looking right, one round of steps in `seconds`; a round takes it `stride` of `size` ahead.
 * Both depend on its mood (without one: its nature), its age and its build. runs: it hurries, with long steps and both feet in the air for a moment.
 * shadow: false: none under its feet. place: { name, much }: the painted place it is seen in, as for mountDragon.
 * view: 'side' (default, looking right), 'halfFront' (half to who looks at it, a painting from the side), 'front', 'halfBack' (going away to the right) or 'back', for idling, 'walk' and 'fly';
 * larger: how many times its size it is shown (a game that is enlarged, games/zoom.js). sharp: as many pixels as the screen has, for the one dragon that is looked at (twice as much memory); a weak device leaves that out.
 * patient: ms its 3D form is waited for before the painting stands in, for who can do without it for longer than usual (2.5 s for one that rests, 10 s for one that moves or is seen from behind).
 * mirror 'side' and 'halfBack' for the left. From high above, 'back' laid flat on the ground reads as seen from the top.
 * above: radians, from how high the eye looks down on the ground it stands on (left out: LEVEL in form/eye.js, about nine degrees). Only for a 3D form; what stands in for that, and a painting, stay as they are.
 * From above it is not measured, and may be cut off, where it flies away or sits in a picture it fills.
 * solid: false: from its painting, even if its kind has a 3D form; `stride` is right once next() has said that all are painted.
 * action 'fly': it flies level, looking right, one beat of the wings in 0.8 seconds. roomy: smaller in its square (ROOMY in painted/canvas.js), so that no long tail or wing is cut off at its edge.
 * Each next() paints one picture and returns whether more are to come; call it once per animation frame (never in a
 * plain loop: it also says "more" while the sheet is loading) and show the canvas when it returns false.
 */
export function dragonStripSteps(dragon, size, options) {
    if (!hasPainting(dragon)) return drawnStripSteps(dragon, size, options);
    return paintedStripSteps(asPainted(dragon), size, options, (canvas) => {
        const drawn = drawnStripSteps(dragon, size, options);
        return () => {
            const more = drawn.next();
            if (!more) copy(drawn.canvas, canvas);
            return more;
        };
    }, solidOf(dragon, options));
}

/**
 * A live dragon inside `container`: a canvas as wide as the container and two thirds as high.
 * options: { mood?: 'calm' | 'happy' | 'proud' | 'curious' | 'shy' | 'tired' (up, but yawning) | 'sleepy' (lies down) | 'grumpy' (src/data/dragonMoods.js), growth?: 0..1, up to 2: old and wise (form/ages.js),
 * fed?: 0..1 (how full it is: slim to round; about 0.65 looks as painted) }
 * options.pose: 'stand' (default), 'sit' or 'lie'; options.facing: 'right' (default), 'left', 'front' (towards the
 * viewer), 'frontRight' or 'frontLeft' (half to the child, half aside), 'back', 'backRight' or 'backLeft' (away and aside; from the front and from behind it always stands) – all may be given
 * at the start or with set(); the dragon changes its pose and turns round on its spot.
 * options.way: { x: to the right, z: towards the child }, of any length: where it goes on the ground of its scene; it faces that way, whatever `facing` says, until set({ way: null }).
 * Told nothing but look: 'child' it stands half turned to the child, now more, now less (painted/turned.js); told to be busy with its back half to them ('backRight') it stays like that. A painting can only stand as it was painted: sideways.
 * options.look: where it looks. 'child': out of the picture at the child, with short glances aside; a 3D form that stands sideways turns its whole face there; { x, y }: at a thing, seen from its eyes
 * (x to the right, y down, -1..1; the eyes go first, the head follows, and it turns round for something far behind it); null: around by itself.
 * A finger on the screen comes before the child, but not before a thing.
 * options.sights: [{ x, y }], what stands about, seen from its eyes as in `look`: what the child works with, another dragon, a fire. It glances there now and then and comes back to the child; nothing has to be told again.
 * From behind it looks round at the child over its shoulder by itself, and while nothing is asked of it it shifts its weight, shakes its head, lets the end of its tail flick; with `lively` it also sniffs, preens and stretches (data/dragonIdles.js).
 * options.lively: standing about and content it plays by itself now and then ('play'), not while it talks, eats, walks or watches a finger.
 * options.posed: false: it stands or sits as it does by nature and takes no posture (data/dragonPostures.js), where its head has to stay in its place.
 * options.mouth: 0 (shut) .. 1 (wide open), as often as a voice is measured; null: the mouth moves by itself again ('talk', eating, yawning).
 * options.sun: [right, up, towards the child], where the light of the place comes from; left out: from the upper left, as it is painted.
 * options.place: { name, much: 0..1 } of the painted place it stands in (data/surroundings.js): a dragon drawn from its 3D form has the colours on its shaded sides that its ground, its sky and what lies behind it throw back.
 * options.lights: [{ at: [x, y, z], color: [r, g, b], strength: 0..1 }], what glows near by, four at most, as often as it changes: from its feet, in heights
 * of the dragon, x right on the screen, y up, z towards the child. glows(): the same list of what glows on the dragon itself, for the ground about it. A slow device leaves that out, and with it the light on a painted dragon.
 * options.aside: -1..1, how far to the right the eye is that sees the scene: the head is nearer to it than the body, tail and far wing are further away, and they shift a little.
 * options.ground: the dragon stands on a painted ground – a stronger shadow under it, and the container gets
 * --dragon-floor, the height of the floor under its feet as a share of the canvas height (e.g. 91.0%).
 * options.above: from how high the eye looks down on its ground, radians, as for dragonStripSteps; or a function that tells it at every picture, where it goes about in a scene.
 * options.shadow: false = no shadow is painted under it: the scene lays one on its own ground.
 * options.onPaint(ms, anew): for a scene that shows the canvas elsewhere, called at every picture of the scene; anew: whether the dragon has painted itself anew for it. It may give back for how many ms the place wants no new picture.
 * A live dragon gets fewer pixels the lower the step of detail of the scenes (fidelity.js), as many as those where it is shown in one (onPaint, or inScene: a scene takes its
 * canvas by itself; fine: at least two for each px, where it is small in there) and never less than 1.5 on a canvas of its own, and from step 2 on 30 pictures a second in a scene, too.
 * options.patient: its place rather stays empty a little longer than that a picture of its kind, of another age, stands in for it (as for dragonImage).
 * options.gap: ms between two pictures at least, for a scene that shows fewer of them while little happens; rests: now and then it holds still for some seconds and only blinks (painted/rest.js), for a device on which each of them costs much.
 * A dragon with `ribbon: true` wears one round its neck, here and in every other picture; set({ ribbon: true | false }) ties it or takes it off (one that wears a thing on its head is painted, without).
 * -> { set(options), action('happy' | 'eat' | 'wave' | 'play' (one of the next three by chance) | 'bow' | 'spin' (after its own tail) | 'pounce' | 'startle' | 'peek' | 'hatch' (shakes itself, blinks, is glad) | 'nod' (also while it talks),), action('talk', { seconds = 2 }): its mouth moves so long, or until it does something else, glows(), head(): { x, y, size } or null: the middle of its head and how high that is, in shares of the canvas's width, height and height, y from the top,
 * feel(element, where, { quiet }): from now on it feels a finger that comes down on `element`, which lies over it on the screen: poked it sneezes, giggles or waves (by the part of it), stroked it enjoys that, and what is waved about before its nose it leaps at
 * (data/dragonTouches.js); nothing comes of that but its joy, and a sleeping one sleeps on. where(): { x, y, height }, the middle of its feet and how tall it is on the screen, px, for a scene that shows the canvas elsewhere: its eyes find the finger with that, too. quiet(): nothing is felt now.
 * head(), standingHead(): where the middle of its head is just now, and where it was when it last stood there quietly as it looks now: { x, y, size }, shares of the canvas, or null: not yet
 * went(far, leaps): its place has moved it so much farther over the ground, in heights of a grown one (heightsIn), as often as it does so: its legs go as fast as that, it runs where a walk is too slow for it, and stands when nothing more comes. leaps: through the air, over something.
 * setsOff(far, seconds, { wait, soft }): the same said beforehand, for a place that is moved by the style sheet: evenly, or soft, as cubic-bezier(0.333, 0, 0.667, 1) does, after so many seconds; no seconds: it stays where it is.
 * tapped(): whether the last finger stayed where it came down (after a stroke there is a click, too), destroy() }
 */
export function mountDragon(container, dragon, options = {}) {
    if (!hasPainting(dragon)) return mountDrawn(container, dragon, options);
    let current = { ...options }, felt = null, live = mount();
    return {
        set(changes) {
            current = { ...current, ...changes };
            live.set(changes);
        },
        action(name, options) { live.action(name, options); },
        went(far, leaps = false) { live.went?.(far, leaps); },
        setsOff(...how) { live.setsOff?.(...how); },
        glows: () => live.glows?.() ?? [],
        head: () => live.head?.() ?? null,
        standingHead: () => live.standingHead?.() ?? null,
        feel(...how) { felt = how; live.feel(...how); },
        tapped: () => live.tapped?.() ?? true,
        destroy() { live.destroy(); },
    };

    function mount() {
        const made = mountPainted(container, asPainted(dragon), current, () => {
            live.destroy();
            live = mountDrawn(container, dragon, current);
            if (felt) live.feel(...felt);
        }, solidOf(dragon, current));
        if (felt) made.feel(...felt);
        return made;
    }
}
