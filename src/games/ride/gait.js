// Getting up the hill. What the dragon gained on the way down carries it up a climb for a while; when it has become as slow
// as it walks, it gets on its feet and walks, slower the steeper it is, and over the top it lies down and slides again. Pure.
export const WALK = {
    speed: 62, paced: 60, // units a second on the flat: so much, and so much more by the pace of the grade
    steep: 0.45, steepest: 0.35, // on the steepest climb (as the sine of its angle) it loses this share
    ease: 260, // units/s² it gets quicker or slower on its feet
    pull: 1.2, rub: 220, // sliding up a climb: the share of the slope's pull that holds it back, and what the belly rubs off besides
    run: 1.5, slowed: 0.6, push: 0.3, brake: 0.4, // a right number that gives speed, a wrong one, a swipe ahead and a swipe back
    jump: 400, chest: 45, // on its feet it jumps with all four legs, higher than off its belly; and what touches it is measured from its chest, so high over the ground
};

/** Units a second on its feet. angle: of the ground under it, down is positive. pace: of the grade, 0..1. */
export function walkSpeed(angle, pace) {
    const steep = Math.min(1, Math.max(0, -Math.sin(angle)) / WALK.steepest);
    return (WALK.speed + WALK.paced * pace) * (1 - WALK.steep * steep);
}

/** Is it on its feet now? walking: was it before. climbing: the hill's large shape goes up here. speed: along the ground. */
export function walksNow(walking, climbing, speed, angle, pace) {
    return climbing && (walking || speed <= walkSpeed(angle, pace));
}