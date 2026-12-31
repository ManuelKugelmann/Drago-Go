// Whether the dragon can walk straight from one place in the field to another, or leaps because a bed or a wall lies before it. Pure.
const PLACES = 24, STEEP = 1; // so many places on the way are looked at; so much up or down for its length is a wall

/** from, to: [x, z]; rooms: of the beds (bed.js); height(x, z): of the ground */
export function isOpen([fromX, fromZ], [toX, toZ], rooms, height) {
    const along = Array.from({ length: PLACES + 1 }, (_, i) => [fromX + ((toX - fromX) * i) / PLACES, fromZ + ((toZ - fromZ) * i) / PLACES]), step = Math.hypot(toX - fromX, toZ - fromZ) / PLACES;
    return along.every(([x, z], i) => !rooms.some(({ left, right, back, front }) => x > left && x < right && z > back && z < front)
        && (!i || Math.abs(height(x, z) - height(...along[i - 1])) <= STEEP * step));
}
