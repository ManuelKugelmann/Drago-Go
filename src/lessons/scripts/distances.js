// Lessons for classes 9 to 13 about sides, areas and planes: the law of cosines, the cross product, planes and their normals. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const vector = (list) => `(${list.join('|')})`, LOW = ['x₁', 'x₂', 'x₃'];

/** c² = a² + b² − 2ab · cos γ */
export function minusTheRest(random) {
    const [a, b, c, wide] = pick(random, [[3, 8, 7, 60], [5, 8, 7, 60], [7, 15, 13, 60], [8, 15, 13, 60], [3, 5, 7, 120], [7, 8, 13, 120], [9, 15, 21, 120]]), blunt = wide > 90, squares = a * a + b * b, rest = a * b;
    return {
        key: `${a},${b},${wide}`,
        given: `a = ${a}, b = ${b}, γ = ${wide}°`,
        steps: [
            { say: `Der Kosinussatz: c² = a² + b² ${MINUS} 2ab · cos γ. Fang vorn an.`, line: `${a}² + ${b}² = _`, answer: squares, help: `${a * a} und ${b * b}, zusammengezählt.` },
            blunt
                ? { say: `Jetzt der hintere Teil. cos 120° ist ${MINUS}0,5.`, line: `2 · ${a} · ${b} · (${MINUS}0,5) = _`, answer: `${MINUS}${rest}`, signs: [MINUS], help: `2 mal ${MINUS}0,5 ist ${MINUS}1.` }
                : { say: 'Jetzt der hintere Teil. cos 60° ist 0,5.', line: `2 · ${a} · ${b} · 0,5 = _`, answer: rest, help: '2 mal 0,5 ist 1.' },
            { say: blunt ? 'Zieh das ab. Minus einer negativen Zahl heißt plus.' : 'Zieh das ab.', line: blunt ? `${squares} ${MINUS} (${MINUS}${rest}) = _` : `${squares} ${MINUS} ${rest} = _`, answer: c * c, help: blunt ? `Rechne ${squares} + ${rest}.` : rest % 10 ? `Zieh erst ${rest - (rest % 10)} ab, dann ${rest % 10}.` : 'Die letzte Ziffer bleibt stehen.' },
            { say: 'Das ist c². Zieh die Wurzel.', line: `√${c * c} = _`, answer: c, help: `Welche Zahl mit sich selbst malgenommen ergibt ${c * c}?` },
        ],
        alone: { line: `a = ${a}, b = ${b}, γ = ${wide}°\nc = _`, answer: c, help: `c² = a² + b² ${MINUS} 2ab · cos γ` },
    };
}

/** (4|1|0) × (2|3|0): only the third place is left. */
export function acrossEachOther(random) {
    const a = [integer(random, 3, 6), integer(random, 1, 2), 0], b = [integer(random, 1, 2), integer(random, 2, 6), 0], one = a[0] * b[1], other = a[1] * b[0], third = one - other, sum = `${vector(a)} × ${vector(b)}`;
    return {
        key: sum,
        given: sum,
        steps: [
            { say: `Für die dritte Zahl nimmst du die ersten beiden über Kreuz mal.`, line: `${a[0]} · ${b[1]} = _`, answer: one, help: 'Die erste Zahl links mal die zweite rechts.' },
            { say: 'Jetzt andersherum: die zweite links mal die erste rechts.', line: `${a[1]} · ${b[0]} = _`, answer: other, help: 'Über Kreuz, die anderen beiden.' },
            { say: 'Zieh das ab.', line: `${one} ${MINUS} ${other} = _`, answer: third, help: 'Das Erste minus das Zweite.' },
            { say: 'Die ersten beiden Zahlen sind hier 0. Wohin zeigt dieser Vektor von den beiden anderen aus?', line: `(0|0|${third}) steht _`, answer: 'senkrecht', wrong: ['parallel', 'schräg'], help: 'Die beiden liegen flach auf dem Boden. Er zeigt nach oben.', once: true },
            { say: 'Seine Länge ist die Fläche des Parallelogramms zwischen den beiden.', line: 'Fläche: _', answer: third, help: 'Nur eine seiner Zahlen ist nicht 0.' },
        ],
        alone: { line: `${sum}\ndritte Zahl: _`, answer: third, help: 'Über Kreuz malnehmen, dann abziehen.' },
    };
}

/** The number at the right, divided by the length of the normal. */
export function overTheNormal(random) {
    const [list, long] = pick(random, [[[1, 2, 2], 3], [[2, 3, 6], 7], [[1, 4, 8], 9], [[2, 6, 9], 11], [[4, 4, 7], 9]]), n = shuffled(random, list), far = integer(random, 2, 6), right = long * far, plane = `${n.map((one, index) => `${one === 1 ? '' : one}${LOW[index]}`).join(' + ')} = ${right}`, squares = n.map((one) => one * one);
    return {
        key: plane,
        given: plane,
        steps: [
            { say: `Eine Ebene. Die Zahlen vor den x sind der Normalenvektor. Er steht senkrecht auf ihr.`, line: 'n = _', answer: vector(n), wrong: [vector([n[0], n[1], right]), vector(squares)], help: 'Ein x ohne Zahl davor heißt 1.' },
            { say: 'Wie lang ist er? Zähl die Quadrate zusammen.', line: `${squares.join(' + ')} = _`, answer: long * long, help: 'Der Reihe nach.' },
            { say: 'Und die Wurzel daraus.', line: `√${long * long} = _`, answer: long, help: `Welche Zahl mit sich selbst malgenommen ergibt ${long * long}?` },
            { say: 'Teile die Zahl rechts, ohne ihr Vorzeichen, durch diese Länge. Das ist der Abstand vom Ursprung.', line: `${right} : ${long} = _`, answer: far, help: `${long} mal wie viel ist ${right}?` },
        ],
        alone: { line: `${plane}\nAbstand vom Ursprung: _`, answer: far, help: 'Die Zahl rechts geteilt durch die Länge des Normalenvektors.' },
    };
}

const ANGLES = [['0', '90°'], ['1/2', '60°'], ['1/√2', '45°']], LONG = { 1: '1', 2: '√2' };
/** As the normals, so the planes. */
export function normalsKnow(random) {
    const [a, b, at] = pick(random, [[[1, 0, 0], [1, 1, 0], 2], [[0, 1, 0], [0, 1, 1], 2], [[0, 0, 1], [1, 0, 1], 2], [[1, 1, 0], [0, 1, 1], 1], [[1, 0, 1], [1, 1, 0], 1], [[0, 1, 1], [1, 0, 1], 1], [[1, 0, 0], [0, 1, 1], 0], [[0, 0, 1], [1, 1, 0], 0]]), size = (list) => list.reduce((sum, one) => sum + one, 0), dot = a.reduce((sum, one, n) => sum + one * b[n], 0), [cosine, angle] = ANGLES[at], others = (column) => ANGLES.map((row) => row[column]).filter((_, n) => n !== at);
    return {
        key: `${a},${b}`,
        steps: [
            { say: 'Zwei Ebenen stehen so zueinander wie ihre Normalen. Rechne zuerst das Skalarprodukt.', line: `${vector(a)} ∘ ${vector(b)} = _`, answer: dot, help: 'Stelle mal Stelle, dann zusammenzählen.' },
            { say: `Du brauchst auch die Längen. Wie lang ist ${vector(b)}?`, line: `Länge von ${vector(b)}: _`, answer: LONG[size(b)], wrong: ['1', '√2', '2'].filter((one) => one !== LONG[size(b)]), help: 'Quadrate zusammenzählen, dann die Wurzel.' },
            { say: `Teile den Betrag des Skalarprodukts durch beide Längen, ${LONG[size(a)]} und ${LONG[size(b)]}.`, line: 'cos φ = _', answer: cosine, wrong: others(0), help: size(a) > 1 ? '√2 · √2 ist 2.' : 'Unten steht das Produkt der Längen.' },
            { say: 'Welcher Winkel gehört dazu?', draw: { words: [['cos φ', 'φ'], ...ANGLES] }, line: 'φ = _', answer: angle, wrong: others(1), help: 'Bleib in der Zeile mit deinem Kosinus.' },
        ],
        alone: { draw: null, line: `Normalen ${vector(a)}, ${vector(b)}\nφ = _`, answer: angle, wrong: others(1), help: 'Skalarprodukt durch beide Längen. Welcher Kosinus ist das?' },
    };
}
