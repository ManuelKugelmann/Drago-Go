// Who is where in the dragons' home. Pure: the residents in, rooms and places out.
import { EXTRA_ROOM, ROOMS, ROOM_FOR_MOOD, SCENE } from '../data/base.js';

const floorOf = (level) => (level === 0 ? SCENE.upperFloor : SCENE.lowerFloor);
const FIXED_END = Math.max(...ROOMS.map((room) => room.x + room.width));

// The nth further sleeping cavern: lower level first, then the upper one beside the same column.
function extraRoom(n) {
    const x = FIXED_END + EXTRA_ROOM.gap + Math.floor(n / 2) * (EXTRA_ROOM.width + EXTRA_ROOM.gap);
    const slots = EXTRA_ROOM.slots.map((offset) => x + offset);
    return { id: `nest${n + 2}`, level: n % 2 === 0 ? 1 : 0, x, width: EXTRA_ROOM.width, slots, things: slots.map((slot) => ({ id: 'nest', x: slot })) };
}

/**
 * residents: [{ friend: { id }, mood }] in the order they should be served (neediest first).
 * closed: Set of room ids that are not discovered yet: nobody lives there, rubble lies in them.
 * -> { width, rooms: [{ id, level, x, width, floor, slots, things, closed }], places: [{ id, room, x, floor }] }
 * Every resident gets exactly one place; a room that is full or closed sends the dragon to a nest.
 */
export function baseLayout(residents, closed = new Set()) {
    const rooms = ROOMS.map((room) => (closed.has(room.id)
        ? { ...room, floor: floorOf(room.level), closed: true, slots: [], things: [{ id: 'rubble', x: room.x + room.width / 2 }] }
        : { ...room, floor: floorOf(room.level), closed: false }));
    const free = new Map(rooms.map((room) => [room.id, [...room.slots]]));
    const places = [];
    const take = (roomId) => {
        const x = free.get(roomId)?.shift();
        if (x == null) return null;
        const room = rooms.find((one) => one.id === roomId);
        return { room: room.id, x, floor: room.floor };
    };
    const waiting = [];
    for (const { friend, mood } of residents) {
        const wanted = ROOM_FOR_MOOD[mood] ?? 'nest';
        const place = take(wanted) ?? (wanted === 'nest' ? null : take('nest'));
        if (place) places.push({ id: friend.id, ...place });
        else waiting.push(friend.id);
    }
    for (const id of waiting) {
        let place = null;
        for (const room of rooms) { place = place ?? take(room.id); }
        if (!place) {
            const room = { ...extraRoom(rooms.length - ROOMS.length), closed: false };
            room.floor = floorOf(room.level);
            rooms.push(room);
            free.set(room.id, [...room.slots]);
            place = take(room.id);
        }
        places.push({ id, ...place });
    }
    return { width: Math.max(...rooms.map((room) => room.x + room.width)) + SCENE.edge, rooms, places };
}

/** The place nearest to a point of the scene, or null when none is within `reach`. For dropping a berry on a dragon. */
export function nearestPlace(places, x, y, reach, heightOf = () => 0) {
    let best = null, bestDistance = reach;
    for (const place of places) {
        const distance = Math.hypot(place.x - x, place.floor - heightOf(place) / 2 - y);
        if (distance <= bestDistance) { best = place; bestDistance = distance; }
    }
    return best;
}

const LEDGE = { least: 84, most: 216 }; // px of ground in front of the rock: room for a hint, room for a dragon with its toys
const LEAST_UNIT = 0.4;
const WIDEST_ROOM = Math.max(...ROOMS.map((room) => room.width)) + SCENE.edge;

/**
 * How large the home is drawn on a screen of this size, px. The caverns take the height they can get, as long as the
 * widest one still fits the width; what is left is the ledge in front.
 * -> { unit: px per scene unit, front: px of the ledge }
 */
export function homeSize(width, height) {
    const small = (height - LEDGE.most) / SCENE.height, large = (height - LEDGE.least) / SCENE.height;
    const unit = Math.max(LEAST_UNIT, small, Math.min(large, width / WIDEST_ROOM));
    return { unit, front: Math.max(LEDGE.least, height - unit * SCENE.height) };
}
