// In which caverns something lies about today, as far as that is known from what is stored (the caverns some dragons dig for themselves are left out).
import { closedRooms, validBase } from '../base/rules.js';
import { ROOMS } from '../data/base.js';
import { load, update } from '../storage/storage.js';
import { today } from '../storage/today.js';
import { createRubbleBook } from './book.js';

/** -> ids of ROOMS */
export async function litteredRooms() {
    const [base, book] = await Promise.all([load('base', null), createRubbleBook({ load, update, today })]), closed = closedRooms(validBase(base));
    return ROOMS.filter((room) => !room.passage && !room.from && !room.kind && !closed.has(room.id) && book.littered(room.id, room.view)).map(({ id }) => id);
}
