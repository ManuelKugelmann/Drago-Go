// A plant that stands between the eye and the child's dragon gives way: it turns pale where it would lie over the dragon. Pure.
const LEAST = 0.25; // of itself it still shows when the dragon is right behind its middle
const MIDDLE = 0.25; // of its width around its middle: there it is palest
const WINGS = 0.3; // of the dragon's span up and down from its middle: so high the dragon counts
const AHEAD = 1.5; // metres in front of the dragon within which it turns pale, so it does not jump as it passes

const eased = (share) => { const cut = Math.max(0, Math.min(1, share)); return cut * cut * (3 - 2 * cut); };

/**
 * plant: { x: of its middle, foot: where it stands, side: css px it is wide and high }; dragon: { x, y: of its middle, span: css px from wing tip
 * to wing tip }; ahead: metres the plant stands nearer to the eye than the dragon. -> how much of the plant shows, LEAST..1.
 */
export function cover(plant, dragon, ahead = AHEAD) {
    const reach = (plant.side + dragon.span) / 2, inner = plant.side * MIDDLE, tall = dragon.span * WINGS;
    const beside = eased((reach - Math.abs(dragon.x - plant.x)) / (reach - inner));
    const within = eased(Math.min(plant.foot - (dragon.y - tall), dragon.y + tall - (plant.foot - plant.side)) / tall);
    return 1 - (1 - LEAST) * beside * within * eased(ahead / AHEAD);
}
