// Dragons that are pictures (dragonStripSteps in ../canvas.js) and not live ones can play, too: their moves are hops, bows and turns of the whole picture.
const DUCKED = 'scale(1.07, 0.86)', TALL = 'scale(0.95, 1.07)';
// what a picture does for each move of the games: [keyframes of its transform, ms]
const MOVES = {
    happy: [['none', 'translateY(-13%)', DUCKED, 'translateY(-10%)', 'none'], 1000],
    bow: [['none', 'rotate(16deg) scale(1.03, 0.9)', 'rotate(16deg) scale(1.03, 0.9)', 'none', 'translateY(-9%)', 'none'], 1700],
    startle: [['none', DUCKED, `translateY(-12%) ${TALL}`, 'none'], 600],
    pounce: [['none', DUCKED, `${DUCKED} rotate(-3deg)`, `${DUCKED} rotate(3deg)`, `translate(7%, -16%) ${TALL}`, DUCKED, 'none'], 1900],
    peek: [['none', TALL, TALL, 'none'], 1500],
    spin: [['none', 'scaleX(-1)', 'none', 'scaleX(-1)', 'none'], 1900],
};

/** What playTogether (play.js) needs of a dragon, for one that is a picture. picture: its element, whose `transform` is free; turn(left), walk(on): the screen shows that. */
export function pictured({ picture, turn, walk }) {
    let moving = null;
    return {
        set({ facing }) { turn(facing === 'left'); },
        action(name) {
            walk(name === 'walk');
            moving?.cancel();
            const [steps, duration] = MOVES[name] ?? [];
            moving = steps ? picture.animate(steps.map((transform) => ({ transform, easing: 'ease-in-out' })), { duration }) : null;
        },
    };
}
