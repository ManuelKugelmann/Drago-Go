// Lessons for class 8: terms with x below the line, cut down and added. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { integer, pick } from '../../tasks/chance.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a), prime = (to, list) => list.filter((one) => gcd(one, to) === 1);

/** 12x/(18x²): the numbers first, then the x. */
export function numbersThenX(random) {
    const by = integer(random, 2, 6), below = integer(random, 3, 7), above = pick(random, prime(below, [2, 3, 4, 5]).filter((one) => one < below)), top = above * by, bottom = below * by, term = `${top}x/(${bottom}x²)`;
    return {
        key: term,
        given: term,
        steps: [
            { say: `Kürzen geht wie bei Brüchen mit Zahlen. Welches ist die größte Zahl, die ${top} und ${bottom} teilt?`, line: `Teiler von ${top} und ${bottom}: _`, answer: by, help: `Geh die Teiler von ${top} durch, vom größten an.` },
            { say: 'Teile die Zahl im Zähler dadurch.', line: `${top} : ${by} = _`, answer: above, help: `Denk an die ${by}er-Reihe.` },
            { say: 'Und die im Nenner.', line: `${bottom} : ${by} = _`, answer: below, help: `Auch das steht in der ${by}er-Reihe.` },
            { say: 'Jetzt das x: Oben steht eines, unten x · x. Eines davon kürzt sich weg. Was bleibt?', line: 'x/(x · x) = _', answer: '1/x', wrong: ['x', '1/x²'], help: 'Oben ist kein x mehr, unten noch eines.', once: true },
            { say: 'Setz alles zusammen.', line: `${term} = _`, answer: `${above}/(${below}x)`, wrong: [`${above}x/${below}`, `${above}/(${below}x²)`], help: 'Das x, das übrig ist, steht unten.' },
        ],
        alone: { line: `${term} = _/(${below}x)`, answer: above, help: `Unten ist aus ${bottom} die ${below} geworden. Teile oben durch dieselbe Zahl.` },
    };
}

/** (3x + 12)/(5x + 20): nothing is cut out of a sum before it is a product. */
export function bracketsFirst(random) {
    const add = integer(random, 2, 6), above = integer(random, 2, 5), below = pick(random, prime(above, [3, 4, 5, 6, 7]).filter((one) => one > above)), top = `${above}x + ${above * add}`, bottom = `${below}x + ${below * add}`, term = `(${top})/(${bottom})`;
    return {
        key: term,
        given: term,
        steps: [
            { say: 'Darfst du das x einfach oben und unten wegstreichen?', line: 'wegstreichen: _', answer: 'nein', wrong: ['ja'], help: 'Gekürzt wird nur, was malgenommen wird. Hier steht ein Plus.', once: true },
            { say: 'Mach aus der Summe oben ein Mal. Welche Zahl steckt in beiden Teilen?', line: `${top} = _ · (x + ${add})`, answer: above, help: `Sie teilt ${above * add} und steht auch vor dem x.` },
            { say: 'Unten genauso.', line: `${bottom} = _ · (x + ${add})`, answer: below, help: 'Schau auf die Zahl vor dem x.' },
            { say: `Jetzt steht (x + ${add}) oben und unten und wird malgenommen. Kürze die Klammer.`, line: `${term} = _`, answer: `${above}/${below}`, wrong: [`${below}/${above}`, `${above + 1}/${below + 1}`], help: 'Es bleiben die beiden Zahlen, die vor den Klammern stehen.' },
        ],
        alone: { line: `${term} = _/${below}`, answer: above, help: 'Klammere oben und unten aus, dann kürzt sich die Klammer weg.' },
    };
}

/** 5/x + 4/(3x): on the same bottom, as with numbers. */
export function xBelowBoth(random) {
    const times = integer(random, 2, 5), one = integer(random, 2, 9), other = pick(random, prime(times, [1, 2, 3, 4, 5, 6, 7, 8, 9])), wide = one * times, all = wide + other, term = `${one}/x + ${other}/(${times}x)`;
    return {
        key: term,
        given: term,
        steps: [
            { say: `Beide Nenner müssen gleich sein. Womit nimmst du x mal, damit ${times}x dasteht?`, line: `x · _ = ${times}x`, answer: times, help: 'Schau, welche Zahl vor dem x steht.' },
            { say: `Unten mal ${times}, also oben auch.`, line: `${one}/x = _/(${times}x)`, answer: wide, help: `Rechne ${one} · ${times}.` },
            { say: 'Jetzt sind die Nenner gleich. Zähl nur die Zähler zusammen.', line: `${wide} + ${other} = _`, answer: all, help: 'Der Nenner bleibt, wie er ist.' },
            { say: 'Wie heißt das Ergebnis?', line: `${term} = _`, answer: `${all}/(${times}x)`, wrong: [`${one + other}/(${times + 1}x)`, `${all}/(${times * 2}x)`], help: 'Nenner werden nie zusammengezählt.', once: true },
        ],
        alone: { line: `${term} = _/(${times}x)`, answer: all, help: `Bring zuerst ${one}/x auf den Nenner ${times}x.` },
    };
}
