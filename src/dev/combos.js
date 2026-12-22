// Which subjects a game can be played in, and from which class on. Pure.
import { GAMES } from '../games/games.js';

/** -> [{ subject, from }] in the order of the game's list. */
export function combosOf(game) {
    return game.subjects.map((subject) => ({ subject, from: game.fromGradeFor?.[subject] ?? game.fromGrade }));
}

/** The first class in which any game has this subject. */
export function firstGrade(subject) {
    return Math.min(...GAMES.flatMap(combosOf).filter((one) => one.subject === subject).map((one) => one.from));
}
