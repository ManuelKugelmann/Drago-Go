// Dragons that are pictures (dragonStripSteps in ../canvas.js) and not live ones can play, too: their moves are hops, bows and turns of the whole picture.
const DUCKED = 'scale(1.07, 0.86)', TALL = 'scale(0.95, 1.07)';
/** One way of writing them all: otherwise the browser mixes two of them so that the picture gets thin on its way. */
const hop = (up, wide = 1, high = 1) => `translateY(${-up}%) scale(${wide}, ${high})`;
// what a picture does for each move of the games: [keyframes of its transform, ms, when each of them is reached (shares), if not evenly]
const MOVES = {
    happy: [['none', 'translateY(-13%)', DUCKED, 'translateY(-10%)', 'none'], 1000],
    bow: [['none', 'rotate(16deg) scale(1.03, 0.9)', 'rotate(16deg) scale(1.03, 0.9)', 'none', 'translateY(-9%)', 'none'], 1700],
    startle: [['none', DUCKED, `translateY(-12%) ${TALL}`, 'none'], 600],
    pounce: [['none', DUCKED, `${DUCKED} rotate(-3deg)`, `${DUCKED} rotate(3deg)`, `translate(7%, -16%) ${TALL}`, DUCKED, 'none'], 1900],
    peek: [['none', TALL, TALL, 'none'], 1500],
    // it flips at the top of a hop, at once: a picture is thin from the side
    spin: [[hop(0), hop(0, 1.07, 0.86), hop(11), hop(11, -1), hop(0, -1), hop(0, -1.07, 0.86), hop(11, -1), hop(11), hop(0)], 1900, [0, 0.1, 0.25, 0.25, 0.42, 0.55, 0.72, 0.72, 0.9]],
};

/** What playTogether (play.js) needs of a dragon, for one that is a picture. picture: its element, whose `transform` is free; turn(left), walk(on): the screen shows that. */
export function pictured({ picture, turn, walk }) {
    let moving = null;
    return {
        set({ facing }) { turn(facing === 'left'); },
        setsOff(far, seconds) { moving?.cancel(); walk(seconds > 0); },
        action(name) {
            walk(false);
            moving?.cancel();
            const [steps, duration, when] = MOVES[name] ?? [];
            moving = steps ? picture.animate(steps.map((transform, i) => ({ transform, easing: 'ease-in-out', ...(when && { offset: when[i] }) })), { duration }) : null;
        },
    };
}
