// Magic portals on the map, on the real one and in the hollow world alike: at some places a game or a place of the adventure waits, seen through the portal that floats there.
// Which one changes from day to day; what is behind a place fits it (data/doors.js). Pure.
import { levelChoices } from '../adventure/rules.js';
import { BEHIND, FINDS, LAND_EVERY, MARKET_EVERY } from '../data/doors.js';
import { hashText, seeded } from '../dragons/random.js';

const themeOf = ({ class: of, subclass }) => BEHIND.find(({ at }) => at.includes(of) || at.includes(subclass));

/** 'door' for a point of interest where a portal may float, else null (places.js). */
export const doorKind = (poi) => (themeOf(poi) ? 'door' : null);

/** A number out of the tag a place has today (tag.js): the same all day, another one tomorrow, every one as likely. */
export const chanceOf = (tag) => Math.floor(seeded(hashText(tag))() * 2 ** 32);

/** The game behind the portal at this place. tag: of the place, today. games: ids of those the child can play now. -> an id, null where there is none at all */
export function gameBehind(place, tag, games) {
    const fits = (themeOf(place)?.games ?? []).filter((id) => games.includes(id)), choice = fits.length ? fits : games;
    return choice[chanceOf(tag) % choice.length] ?? null;
}

/** The place of the adventure behind the portal today, or null: then a game waits there. open: ids of those that one of the child's dragons may enter. */
export function landBehind(place, tag, open) {
    const fits = (themeOf(place)?.lands ?? []).filter((id) => open.includes(id)), turn = chanceOf(`land ${tag}`); // not the number that chooses the game, or some games would never come
    return fits.length && turn % LAND_EVERY === 0 ? fits[Math.floor(turn / LAND_EVERY) % fits.length] : null;
}

/** Whether the dragons' market is behind the portal today. */
export const marketBehind = (place, tag) => Boolean(themeOf(place)?.market) && chanceOf(`market ${tag}`) % MARKET_EVERY === 0;

/** The dragons that may enter this place of the adventure, as on its own map. levels: all of them in their order; book: what the adventure keeps for every dragon. */
export const mayEnter = (friends, id, levels, book) => friends.filter((friend) => {
    const others = Object.keys(book).filter((other) => other !== friend.id).map((other) => book[other]);
    return levelChoices(levels, book[friend.id], others).some((level) => level.id === id && level.open);
});

/** What the dragon finds there: { stone, wood, crystal, fibre }, some of them. */
export const findsAt = (place) => themeOf(place)?.finds ?? {};

/** „2 Steine“, „1 Stein und 1 Kristall“ */
export const findsText = (finds) => Object.entries(finds).map(([kind, count]) => (count === 1 ? FINDS[kind][0] : `${count} ${FINDS[kind][1]}`)).join(' und ');

/** Who comes along: one of the child's dragons that likes this game, not the same one every day. likes(friend) -> whether it does; else another one of them. */
export function companion(friends, tag, likes) {
    const fond = friends.filter(likes), who = fond.length ? fond : friends;
    return who[chanceOf(tag) % who.length] ?? null;
}

/** Bushes and signposts so near a portal, metres, give way to it: they would stand on the same spot beside the way, a signpost right in front of it. */
const ROOM_M = 40;
/** The places without those that a portal is in the way of. */
export const beside = (places, doors, distance) => places.filter((place) => doors.every((door) => distance(place, door) > ROOM_M));
