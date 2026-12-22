// Players for the tests of the Drachensteine (gems-wins-*.test.mjs): the classes are spread over several files, which run
// side by side. Every class has its own seed, so it does not matter which file it is in.
import assert from 'node:assert/strict';
import { BOARDS, COLLECT, NEEDED, TRIES, areNeighbours, goalMoves, goalsFor, hintFor, isCalm, isWon, linesOfSwap, newCells, reshuffled, swap } from '../src/games/gems/rules.js';
import { newBoard } from '../src/games/gems/stones.js';
import { seeded } from './seeded.mjs';

// Three players. Each gets TRIES swaps a goal. -> goals reached in a run.
const blindly = (random, board) => { const cells = board.size * board.size; for (;;) { const a = Math.floor(random() * cells), b = a + (random() < 0.5 ? 1 : board.size); if (b < cells && areNeighbours(a, b, board.size)) return [a, b]; } };
const PLAYERS = {
    // knows which stones belong together
    knowing: (random, cells, board, goal) => { const move = goalMoves(cells, board, goal)[0]; return [move.a, move.b]; },
    // swaps any two neighbours
    blind: (random, cells, board) => blindly(random, board),
    // waits for the one hint a goal gives, pushes the marked stone around until a line lies, then swaps blindly
    hinted: (random, cells, board, goal, memo) => {
        if (memo.used) return blindly(random, board);
        memo.stone = memo.stone ?? hintFor(random, cells, board, goal);
        memo.around = memo.around ?? [memo.stone - 1, memo.stone + 1, memo.stone - board.size, memo.stone + board.size].filter((b) => b >= 0 && b < cells.length && areNeighbours(memo.stone, b, board.size));
        const to = memo.around.pop();
        if (linesOfSwap(cells, memo.stone, to, board, goal).size || !memo.around.length) memo.used = true;
        return [memo.stone, to];
    },
};

function run(random, subject, grade, player) {
    let reached = 0;
    for (let index = 0; index < BOARDS; index++) {
        const board = newBoard({ subject, grade, random, index });
        const goals = goalsFor(random, board);
        let cells = newCells(random, board, goals[0]);
        for (const goal of goals) {
            if (!isCalm(cells, board, goal)) cells = reshuffled(random, cells, board, goal);
            let have = 0;
            const memo = {};
            for (let tries = 0; tries < TRIES && have < COLLECT; tries++) {
                const [a, b] = player(random, cells, board, goal, memo);
                const result = swap(random, cells, a, b, board, goal);
                if (result.laid) { have += result.gained; cells = result.cells; }
            }
            if (have >= COLLECT) reached += 1;
        }
    }
    return reached;
}

/** Who knows what belongs together wins every run; blind swapping and leaning on the hints do not. */
export function checkWins(classes) {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    for (const [subject, grade] of classes) {
        const random = seeded(grade * 5 + subject.length);
        const share = (player, runs = 300) => { let won = 0; for (let i = 0; i < runs; i++) if (isWon(run(random, subject, grade, PLAYERS[player]))) won += 1; return won / runs; };
        const knowing = share('knowing'), blind = share('blind'), hinted = share('hinted');
        assert.equal(knowing, 1);
        assert.ok(blind < 0.05, `${subject} ${grade}: blind swapping wins ${blind}`);
        assert.ok(hinted < 0.05, `${subject} ${grade}: leaning on the hints wins ${hinted}`);
    }
}
