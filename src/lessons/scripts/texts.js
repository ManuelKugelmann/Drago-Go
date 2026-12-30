// Lessons about texts that become equations: a number riddle, two that differ, a rectangle. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure
import { TIMES } from '../../data/tasks/wordEquations.js';
import { GAP } from '../../tasks/amount.js';
import { integer } from '../../tasks/chance.js';
import { flatFigure } from '../../tasks/shape-figures.js';

/** "Das Dreifache einer Zahl, vermehrt um 5, ist 26": 3x + 5 = 26 */
export function pieceByPiece(random) {
    const a = integer(random, 2, 5), x = integer(random, 3, 9), b = integer(random, 2, 9), all = a * x + b, given = `Das ${TIMES[a]} einer Zahl,\nvermehrt um ${b}, ist ${all}.`;
    return {
        key: `${a}${x}${b}`,
        given,
        steps: [
            { say: `Nenne die gesuchte Zahl x. Wie schreibst du „das ${TIMES[a]}“?`, line: `das ${TIMES[a]}: _`, answer: `${a}x`, wrong: [`x + ${a}`], help: `Es ist ${a}-mal so viel wie x.` },
            { say: `Und „vermehrt um ${b}, ist ${all}“?`, line: '_', answer: `${a}x + ${b} = ${all}`, wrong: [`${a}x · ${b} = ${all}`, `${a}x = ${all} + ${b}`], help: 'Vermehrt heißt: Es kommt etwas dazu.' },
            { say: 'Jetzt rückwärts: Nimm erst weg, was dazugekommen ist.', line: `${a}x = _`, answer: all - b, help: `Von ${all} geht ${b} weg.` },
            { say: 'Und teile.', line: 'x = _', answer: x, help: `${a} mal wie viel ist ${all - b}?` },
        ],
        alone: { given, line: 'Die Zahl ist _', answer: x, help: 'Schreib dir erst die Gleichung auf.' },
    };
}

/** Two dragons, together 21, one 3 years older: x + x + 3 = 21 */
export function twoThatDiffer(random) {
    const x = integer(random, 3, 12), more = integer(random, 2, 9), both = 2 * x + more, given = `Zwei Drachen sind zusammen ${both}.\nEiner ist ${more} Jahre älter.`;
    return {
        key: `${x},${more}`,
        given,
        steps: [
            { say: 'Der jüngere ist x Jahre alt. Und der ältere?', line: 'der ältere: _', answer: `x + ${more}`, wrong: [`${more}x`, `x − ${more}`], help: `Er hat ${more} Jahre mehr als x.` },
            { say: 'Beide zusammen, das ist x und noch einmal x und etwas dazu.', line: `_ = ${both}`, answer: `2x + ${more}`, wrong: [`x + ${more}`, `2x · ${more}`], help: 'Wie oft kommt x vor?' },
            { say: `Nimm die ${more} weg.`, line: '2x = _', answer: 2 * x, help: `Von ${both} geht ${more} weg.` },
            { say: 'Das sind zwei gleiche Teile.', line: 'x = _', answer: x, help: `Teile ${2 * x} durch 2.` },
        ],
        alone: { given, line: 'Der jüngere ist _ Jahre alt', answer: x, help: 'Nimm erst weg, was der ältere mehr hat.' },
    };
}

/** 3 cm longer than wide, perimeter 26 cm: 4x + 6 = 26 */
export function allRound(random) {
    const x = integer(random, 3, 9), more = integer(random, 2, 6), round = 4 * x + 2 * more, sketch = (long) => ({ figure: flatFigure('rectangle', { a: x + more, h: x }, { a: long, h: 'x' }, { sides: true }) }), known = sketch(`x + ${more}`), given = `Rechteck: ${more} cm länger als breit,\nUmfang ${round} cm`;
    return {
        key: `${x},${more}`,
        keep: 1,
        steps: [
            { say: `Ein Rechteck ist ${more} cm länger als breit. Nenne die Breite x. Wie heißt dann die Länge?`, draw: sketch('?'), line: 'Länge = _', answer: `x + ${more}`, wrong: [`${more}x`, `${more} − x`], help: `Sie ist ${more} cm länger als x.` },
            { say: 'Einmal herum sind es zwei Breiten und zwei Längen. Wie oft kommt x vor?', draw: known, line: 'x kommt _-mal vor', answer: 4, help: 'In jeder Seite steckt ein x.' },
            { say: `Das „+ ${more}“ kommt zweimal vor. Und der ganze Umfang ist ${round} cm.`, draw: known, line: `4x + _ = ${round}`, answer: 2 * more, help: `Rechne 2 mal ${more}.` },
            { say: `Nimm die ${2 * more} weg und teile durch 4.`, draw: known, line: `(${round} − ${2 * more}) : 4 = _`, answer: x, help: `${round} − ${2 * more} = ${4 * x}` },
        ],
        alone: { given, line: `Die Breite ist _${GAP}cm`, answer: x, help: 'Schreib an jede Seite, wie lang sie ist.' },
    };
}
