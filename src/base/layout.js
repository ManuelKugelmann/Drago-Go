// Who lives in which cavern of the dragons' home, and which caverns there are. Pure: the residents in, the caverns out.
import { KIN, ROOMS, ROOM_FOR_MOOD } from '../data/base.js';
import { WORLDS } from '../data/worlds.js';
import { hashText } from '../dragons/random.js';

/** The kinds of dragons that have a cavern of their own, in the order in which they dug it: when the second of them came. friends: [{ category, since }] */
export function kinOf(friends) {
    const came = new Map(Object.keys(KIN.names).map((kind) => [kind, friends.filter((friend) => friend.category === kind).map((friend) => friend.since ?? 0).sort((a, b) => a - b)]));
    return [...came].filter(([, times]) => times.length >= KIN.from).sort(([, a], [, b]) => a[KIN.from - 1] - b[KIN.from - 1]).map(([kind]) => kind);
}
const caveOf = (kind) => `cave-${kind}`;
/** How many dragons have room in a cavern; none in a way that leads elsewhere. */
export const roomsIn = (room) => (room.passage ? 0 : WORLDS[room.view]?.homes.length ?? 0);

/** Dragons like the cavern of their own kind so much more than another one: it takes twice as many there until one goes elsewhere. */
const OWN = 0.5;
const night = (part) => part.endsWith('night');

/**
 * Where everybody would be if nobody needed anything: spread over all open caverns, kitchen, library, meadow, nests and those of their own kind, elsewhere in
 * another part of the day; at night, and as soon as it is tired, only where one sleeps: every dragon has its own place for that, the same every evening. It is worked out for all of them, so nobody moves because another one was fed.
 * friends: in the order in which they came; rooms: the open ones; part: names the day and its part; tired: Set of ids. -> Map of friend id -> ids of rooms, the dearest first
 */
function favourites(friends, rooms, part, tired) {
    const many = new Map(rooms.map((room) => [room.id, 0]));
    return new Map(friends.map((friend) => {
        const bed = night(part) || tired.has(friend.id), when = bed ? 'bed' : part;
        const wants = rooms.filter((room) => (room.kind ? room.kind === friend.category : !bed || room.view === 'nests'))
            .map((room) => ({ room, rank: (many.get(room.id) + (hashText(`${friend.id}/${when}/${room.id}`) % 1000) / 1000) * (room.kind ? OWN : 1) + (many.get(room.id) >= roomsIn(room) ? 1000 : 0) }))
            .sort((a, b) => a.rank - b.rank).map(({ room }) => room.id);
        many.set(wants[0], many.get(wants[0]) + 1);
        return [friend.id, wants];
    }));
}

/**
 * residents: [{ friend: { id, category, since }, mood, tired: it wants to sleep, whatever else it needs }] in the order they should be served (neediest first).
 * closed: Set of ids of caverns that are not discovered yet. staying: Map of friend id -> cavern for those that are to stay where they are. part: the day and its part, as '20444/dusk'.
 * ahead: { friend: id, room: id of a cavern }: it stands before an opening that is still shut and wants the child to come there.
 * -> [{ ...of ROOMS, state: 'open', 'work' (to be discovered) or 'rock' (nobody has dug there yet), friends: the ids of who lives there }]
 * Every resident gets exactly one place. Who needs something waits where it is looked after, or where its own kind lives; who is happy is wherever it likes
 * to be (favourites), but nobody walks in on a visit. The nests take everybody.
 */
export function homeLayout(residents, closed = new Set(), staying = new Map(), part = '0/day', ahead = null) {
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
    if (ahead) rooms.find(({ id }) => id === ahead.room).friends.push(ahead.friend);
    const moving = residents.filter(({ friend }) => friend.id !== ahead?.friend && !(staying.has(friend.id) && enter(staying.get(friend.id), friend, Infinity)));
    const byAge = (a, b) => since.get(a) - since.get(b) || (String(a) < String(b) ? -1 : 1), visited = new Set(staying.values()), likes = favourites(residents.map((one) => one.friend).sort((a, b) => byAge(a.id, b.id)), [...open.values()], part, new Set(residents.filter((one) => one.tired).map((one) => one.friend.id)));
    // who needs something chooses first; the content ones in the order in which they came
    moving.sort((a, b) => (a.mood === 'happy') - (b.mood === 'happy') || (a.mood === 'happy' ? byAge(a.friend.id, b.friend.id) : 0));
    for (const { friend, mood, tired } of moving) {
        const placed = mood === 'happy' || tired ? likes.get(friend.id).some((id) => !visited.has(id) && enter(id, friend)) : enter(ROOM_FOR_MOOD[mood] ?? 'nest', friend) || enter(caveOf(friend.category), friend);
        if (!placed) nests.reduce((least, room) => (room.friends.length < least.friends.length ? room : least)).friends.push(friend.id);
    }
    // the longest here has the first place: it does not change with what each of them needs
    for (const room of rooms) room.friends.sort(byAge);
    return rooms;
}
