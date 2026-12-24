// Who lives in which cavern of the dragons' home, and which caverns there are. Pure: the residents in, the caverns out.
import { KIN, ROOMS, ROOM_FOR_MOOD } from '../data/base.js';
import { WORLDS } from '../data/worlds.js';

/** The kinds of dragons that have a cavern of their own, in the order in which they dug it: when the second of them came. friends: [{ category, since }] */
export function kinOf(friends) {
    const came = new Map(Object.keys(KIN.names).map((kind) => [kind, friends.filter((friend) => friend.category === kind).map((friend) => friend.since ?? 0).sort((a, b) => a - b)]));
    return [...came].filter(([, times]) => times.length >= KIN.from).sort(([, a], [, b]) => a[KIN.from - 1] - b[KIN.from - 1]).map(([kind]) => kind);
}
const caveOf = (kind) => `cave-${kind}`;
/** How many dragons have room in a cavern. */
export const roomsIn = (room) => WORLDS[room.view].homes.length;

/**
 * residents: [{ friend: { id, category, since }, mood }] in the order they should be served (neediest first).
 * closed: Set of ids of caverns that are not discovered yet. staying: Map of friend id -> cavern for those that are to stay where they are.
 * -> [{ ...of ROOMS, state: 'open', 'work' (to be discovered) or 'rock' (nobody has dug there yet), friends: the ids of who lives there }]
 * Every resident gets exactly one place. Who needs something waits where it is looked after; who is happy is at home with its own kind, if they have a
 * cavern. A cavern that is full or closed sends the dragon there, too, or to a nest; the nests take everybody.
 */
export function homeLayout(residents, closed = new Set(), staying = new Map()) {
    const kinds = new Set(kinOf(residents.map((one) => one.friend)));
    const rooms = ROOMS.map((room) => {
        const dug = room.kind ? kinds.has(room.kind) : residents.length >= (room.from ?? 0);
        return { ...room, state: closed.has(room.id) ? 'work' : dug ? 'open' : 'rock', friends: [] };
    });
    const open = new Map(rooms.filter((room) => room.state === 'open' && !room.passage).map((room) => [room.id, room]));
    const nests = [...open.values()].filter((room) => room.view === 'nests');
    const enter = (id, friend, most = Infinity) => {
        const room = open.get(id);
        if (!room || room.friends.length >= Math.min(most, roomsIn(room))) return false;
        room.friends.push(friend.id);
        return true;
    };
    const since = new Map(residents.map(({ friend }) => [friend.id, friend.since ?? 0]));
    const moving = residents.filter(({ friend }) => !(staying.has(friend.id) && enter(staying.get(friend.id), friend, Infinity)));
    // who needs something chooses first; the content ones in the order in which they came, so nobody moves because another one was fed
    moving.sort((a, b) => (a.mood === 'happy') - (b.mood === 'happy') || (a.mood === 'happy' ? since.get(a.friend.id) - since.get(b.friend.id) : 0));
    for (const { friend, mood } of moving) {
        const own = caveOf(friend.category), placed = (mood === 'happy' && enter(own, friend)) || enter(ROOM_FOR_MOOD[mood] ?? 'nest', friend) || enter(own, friend);
        if (!placed) nests.reduce((least, room) => (room.friends.length < least.friends.length ? room : least)).friends.push(friend.id);
    }
    // the longest here has the first place: it does not change with what each of them needs
    for (const room of rooms) room.friends.sort((a, b) => since.get(a) - since.get(b) || (String(a) < String(b) ? -1 : 1));
    return rooms;
}
