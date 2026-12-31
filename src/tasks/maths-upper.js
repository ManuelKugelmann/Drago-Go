// Maths of the Gymnasium from grade 7 up, as far as it fits a quick answer. Each generator takes (random)
// and returns a task. Where a topic sits in the LehrplanPLUS is noted in src/data/curriculum.js.
import { integer, pick, shuffled } from './chance.js';
import { typed, tapped } from './answers.js';
import { MINUS, whole, decimal } from './notation.js';
import { areaFigure, slopeFigure, squareFigure, turnFigure, valueFigure } from './graph-figures.js';
import { rootFigure, sharePartFigure, sidesFigure } from './shape-figures.js';
import { derivedFigure, growFigure, stepsFigure } from './written-figures.js';
import { DIE_EVENTS, EXPECTED, URN_COLOURS, ANGLE_VALUES, ROOT_ANGLES, ROOT_POWERS, TANGENT_VALUES, TRIANGLE_PLACES, TRIPLES } from '../data/maths-upper.js';

const SUPERSCRIPT = ['⁰', '¹', '²', '³', '⁴'], SUBSCRIPT = ['₀', '₁', '₂'];
const LOG_BASES = [['₂', 2, 10], ['₃', 3, 5], ['₄', 4, 5], ['₅', 5, 4], ['₆', 6, 3], ['₇', 7, 3], ['₁₀', 10, 4]]; // sign, base, highest exponent
const DICE = ['Einsen', 'Zweien', 'Dreien', 'Vieren', 'Fünfen', 'Sechsen'];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fraction = (top, bottom) => `${top / gcd(top, bottom)}/${bottom / gcd(top, bottom)}`;
const share = (top, bottom) => (gcd(top, bottom) > 1 ? `${top}/${bottom} = ${fraction(top, bottom)}` : `${top}/${bottom}`);

// (x + 3)², (x − 3)², (x + 3) · (x − 3), (2x + 3)²; turned round: x² + 6x + 9 = (x + ?)²; and reckoned with: 47 · 53 = 50² − ?
export function binomial(random) {
    const a = integer(random, 2, 9);
    const [double, square] = [2 * a, a * a];
    return [
        () => tapped(random, `(x + ${a})² = ?`, `x² + ${double}x + ${square}`, [`x² + ${square}`, `x² + ${a}x + ${square}`, `x² + ${double}x + ${double}`], `(a + b)² = a² + 2ab + b². Hier: 2 · ${a} = ${double} und ${a} · ${a} = ${square}.`, squareFigure(a)),
        () => tapped(random, `(x − ${a})² = ?`, `x² − ${double}x + ${square}`, [`x² − ${square}`, `x² + ${double}x + ${square}`, `x² − ${double}x − ${square}`], `(a − b)² = a² − 2ab + b². Hier: 2 · ${a} = ${double} und ${a} · ${a} = ${square}.`),
        () => tapped(random, `(x + ${a}) · (x − ${a}) = ?`, `x² − ${square}`, [`x² + ${square}`, `x² − ${double}x + ${square}`, `x² − ${double}`], `(a + b) · (a − b) = a² − b². Hier: ${a} · ${a} = ${square}.`),
        () => {
            const x = integer(random, 2, 3), b = pick(random, [1, 2, 3, 4, 5].filter((one) => gcd(one, x) === 1)), sign = integer(random, 0, 1) ? '+' : MINUS, [first, middle, last] = [x * x, 2 * x * b, b * b];
            return tapped(random, `(${x}x ${sign} ${b})² = ?`, `${first}x² ${sign} ${middle}x + ${last}`, [`${x}x² ${sign} ${middle}x + ${last}`, `${first}x² ${sign} ${middle / 2}x + ${last}`],
                `(a ${sign} b)² = a² ${sign} 2ab + b². Hier: ${x}x · ${x}x = ${first}x², 2 · ${x}x · ${b} = ${middle}x und ${b} · ${b} = ${last}.`);
        },
        () => { const sign = integer(random, 0, 1) ? '+' : MINUS; return typed(`x² ${sign} ${double}x + ${square} = (x ${sign} ?)²`, a, `Am Ende steht b², also ${square} = ${a} · ${a}. In der Mitte steht 2 · ${a} · x = ${double}x. Das passt.`); },
        () => typed(`x² − ${square} = (x + ?) · (x − ?)`, a, `a² − b² = (a + b) · (a − b). Zweimal dieselbe Zahl: ${a} · ${a} = ${square}.`),
        () => { const tens = 10 * integer(random, 2, 9), off = integer(random, 1, 9); return typed(`${tens - off} · ${tens + off} = ${tens}² − ?`, off * off, `(a − b) · (a + b) = a² − b². Hier ist a = ${tens} und b = ${off}: ${off} · ${off} = ${off * off}.`); },
    ][integer(random, 0, 6)]();
}

// One throw of a die, or one ball out of a bag: favourable by possible.
export function laplace(random) {
    if (integer(random, 0, 1)) {
        const { text, faces } = pick(random, DIE_EVENTS);
        const hits = faces.length;
        return tapped(random, `Du würfelst einmal.  P(${text}) = ?`, fraction(hits, 6), [fraction(6 - hits, 6), fraction(hits, 12), fraction(hits + 1, 6)],
            `Es ${hits === 1 ? 'passt' : 'passen'} ${hits} von 6 Seiten (${faces.join(', ')}): ${share(hits, 6)}.`, sharePartFigure(hits, 6, share(hits, 6)));
    }
    const first = integer(random, 0, URN_COLOURS.length - 1);
    const [wanted, other] = [URN_COLOURS[first], URN_COLOURS[(first + integer(random, 1, URN_COLOURS.length - 1)) % URN_COLOURS.length]];
    const hits = integer(random, 2, 7);
    const rest = hits + integer(random, 1, 5);
    const all = hits + rest;
    return tapped(random, `Beutel: ${hits} ${wanted.many}, ${rest} ${other.many} Kugeln. Du ziehst eine.  P(${wanted.one}) = ?`, fraction(hits, all), [fraction(rest, all), fraction(hits, rest)],
        `Es sind ${hits} von ${hits} + ${rest} = ${all} Kugeln: ${share(hits, all)}.`, sharePartFigure(hits, all, share(hits, all)));
}

export function squareRoot(random) {
    if (!integer(random, 0, 3)) { // √0,49 and √2,25: tenths times tenths are hundredths
        const tenths = pick(random, [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]), square = tenths * tenths, side = decimal(tenths * 10);
        return tapped(random, `√${decimal(square)} = ?`, side, [decimal(tenths), decimal(tenths * 10 + 10)], `${tenths} · ${tenths} = ${square}. Zehntel mal Zehntel sind Hundertstel: ${side} · ${side} = ${decimal(square)}.`, rootFigure(tenths, decimal(square), side));
    }
    if (!integer(random, 0, 2)) { // √50 is no whole number, but it is known where it lies
        const low = integer(random, 2, 14), number = low * low + integer(random, 1, 2 * low), pair = (from) => `${from} und ${from + 1}`;
        return tapped(random, `Zwischen welchen Zahlen liegt √${number}?`, pair(low), shuffled(random, [pair(low - 1), pair(low + 1), pair(Math.floor(number / 2))]), `${low} · ${low} = ${low * low} und ${low + 1} · ${low + 1} = ${(low + 1) ** 2}. ${number} liegt dazwischen.`);
    }
    const at = integer(random, 2, 28), root = at <= 20 ? at : (at - 18) * 10, square = whole(root * root), small = root / 10; // 2 to 20, then 30, 40 ... 100
    return typed(`√${square}`, root, at <= 20 ? `Welche Zahl mal sich selbst ist ${square}? ${root} · ${root} = ${square}.` : `${small} · ${small} = ${small * small}, also ${root} · ${root} = ${square}.`, rootFigure(root, square));
}

export function squareEquation(random) {
    const x = integer(random, 2, 15), way = integer(random, 0, 5), square = x * x, off = integer(random, 1, Math.min(20, square - 1)), root = `Zieh die Wurzel: ${x} · ${x} = ${square}, also x = ${x}.`, last = [['x²', square, '√'], ['x', x]];
    if (way < 2) return typed(`x² = ${square};  x > 0;  x`, x, root, stepsFigure(last));
    if (way === 2) return typed(`2x² = ${2 * square};  x > 0;  x`, x, `Teile durch 2: x² = ${square}. ${root}`, stepsFigure([['2x²', 2 * square, ': 2'], ...last]));
    const [sign, back, all] = way === 3 ? [MINUS, '+', square - off] : ['+', MINUS, square + off];
    return typed(`x² ${sign} ${off} = ${all};  x > 0;  x`, x, `Rechne ${back} ${off}: x² = ${square}. ${root}`, stepsFigure([[`x² ${sign} ${off}`, all, `${back} ${off}`], ...last]));
}

// A right triangle with whole sides: the hypotenuse or one of the legs is asked.
const SORTS = [['spitzwinklig', 'weniger', 'kleiner'], ['rechtwinklig'], ['stumpfwinklig', 'mehr', 'größer']];
export function pythagoras(random) {
    const way = integer(random, 0, 5);
    if (way === 0) { // turned round: the three sides say whether there is a right angle
        const [a, b, c] = pick(random, TRIPLES.filter((one) => one[2] <= 26)), long = c + pick(random, [-1, 0, 0, 1, 2].filter((more) => c + more > b && c + more < a + b)), squares = a * a + b * b, [name, much, angle] = SORTS[Math.sign(long - c) + 1];
        return tapped(random, `Seiten: ${a}\u00a0cm, ${b}\u00a0cm, ${long}\u00a0cm.  Das Dreieck ist …`, name, SORTS.map(([one]) => one), `${a}² + ${b}² = ${squares}, und ${long}² = ${long * long}${much ? ` ist ${much}. Der größte Winkel ist ${angle} als 90°` : ' ist gleich viel. Dann ist ein Winkel 90°'}.`);
    }
    if (way === 1) { // the squares themselves
        const [first, second] = [integer(random, 5, 60), integer(random, 5, 60)], sum = first + second;
        return integer(random, 0, 1) ? typed(`Rechtwinkliges Dreieck: a² = ${first}, b² = ${second};  c²`, sum, `Die Quadrate der kurzen Seiten zusammen: ${first} + ${second} = ${sum}.`)
            : typed(`Rechtwinkliges Dreieck: c² = ${sum}, a² = ${first};  b²`, second, `b² = c² − a² = ${sum} − ${first} = ${second}.`);
    }
    const place = integer(random, 0, 2) ? null : pick(random, TRIANGLE_PLACES), [a, b, c] = pick(random, TRIPLES.filter((one) => one[2] <= (place?.most ?? Infinity)));
    const long = place ? place.asks === 'c' : integer(random, 0, 1) === 1;
    const lying = place ? [a, b] : [b, a], names = [`${place ? 'a' : 'b'} = ${lying[0]}`, `${place ? 'b' : 'a'} = ${lying[1]}`, `c = ${c}`]; // out there a lies on the ground and b goes up
    const question = place ? place.says(a, b, c) : long ? `Rechtwinkliges Dreieck: a = ${a}, b = ${b};  c` : `Rechtwinkliges Dreieck: c = ${c}, a = ${a};  b`;
    return long
        ? typed(question, c, `c² = a² + b² = ${a * a} + ${b * b} = ${c * c}. Die Wurzel davon ist ${c}.`, sidesFigure(lying, names, 2))
        : typed(question, b, `b² = c² − a² = ${c * c} − ${a * a} = ${b * b}. Die Wurzel davon ist ${b}.`, sidesFigure(lying, names, place ? 1 : 0));
}

/** So many x, as one writes it: x, 2x, 3x. */
const ofX = (many) => (many === 1 ? 'x' : `${many}x`);

// f(x) = x² + 3 or f(x) = x² + 3x at a whole place.
export function quadraticValue(random) {
    const b = integer(random, 1, 9);
    const x = integer(random, 2, 9);
    return integer(random, 0, 1)
        ? typed(`f(x) = x² + ${b};  f(${x})`, x * x + b, `Setz ${x} für x ein: ${x} · ${x} = ${x * x}. ${x * x} + ${b} = ${x * x + b}.`, valueFigure([b, 0, 1], x))
        : typed(`f(x) = x² + ${ofX(b)};  f(${x})`, x * x + b * x, `Setz ${x} für x ein: ${x} · ${x} = ${x * x} und ${b} · ${x} = ${b * x}. Zusammen ${x * x + b * x}.`, valueFigure([0, b, 1], x));
}

// sin, cos, tan as ratios of the sides; and a side found with such a ratio.
export function rightTriangleRatio(random) {
    if (integer(random, 0, 1)) {
        const [p, q, long] = pick(random, TRIPLES.filter((one) => one[2] <= 17 && gcd(one[0], one[1]) === 1)), times = integer(random, 2, Math.floor(100 / long)), [up, along] = integer(random, 0, 1) ? [p, q] : [q, p];
        const sides = ['Ankathete', 'Gegenkathete', 'Hypotenuse'], [name, asked, given] = pick(random, [['sin', 1, 2], ['cos', 0, 2], ['tan', 1, 0]]);
        const [answer, by] = [asked, given].map((one) => [along, up, long][one]), says = [along, up, long].map((one, side) => (side === asked || side === given ? `${one * times} cm` : ''));
        return typed(`${name} α = ${answer}/${by}, ${sides[given]} ${by * times}\u00a0cm;  ${sides[asked]} in cm`, answer * times,
            `${name} α = ${sides[asked]} : ${sides[given]}. Die ${sides[given]} ist ${times} · ${by}, also ist die ${sides[asked]} ${times} · ${answer} = ${answer * times}.`, sidesFigure([along * times, up * times], [...says, 'α'], asked));
    }
    const [a, b, hypotenuse] = pick(random, TRIPLES.filter(([p, q, r]) => gcd(gcd(p, q), r) === 1));
    const [opposite, adjacent] = integer(random, 0, 1) ? [a, b] : [b, a];
    const ratios = { sin: `${opposite}/${hypotenuse}`, cos: `${adjacent}/${hypotenuse}`, tan: `${opposite}/${adjacent}` };
    const name = pick(random, Object.keys(ratios));
    return tapped(random, `Gegenkathete ${opposite}, Ankathete ${adjacent}, Hypotenuse ${hypotenuse}.  ${name} α = ?`, ratios[name], Object.values(ratios), `${{ sin: 'sin = Gegenkathete : Hypotenuse', cos: 'cos = Ankathete : Hypotenuse', tan: 'tan = Gegenkathete : Ankathete' }[name]}, also ${ratios[name]}.`, sidesFigure([adjacent, opposite], [`${adjacent}`, `${opposite}`, `${hypotenuse}`, 'α']));
}

// 16 hoch ½, 27 hoch ⅓: a root written as a power. 8 hoch ⅔: that root, and then squared. 16 hoch −½: one divided by the root.
export function rootPower(random) {
    const [base, sign, parts, root, times = 1] = pick(random, ROOT_POWERS), found = Array(parts).fill(root).join(' · '), question = `${whole(base)} hoch ${sign} = ?`;
    if (times > 1) return tapped(random, question, whole(root ** times), [root, root * times, base / parts, root ** times + 1].filter(Number.isInteger).map(whole), `Erst die ${parts}. Wurzel: ${found} = ${whole(base)}, also ${root}. Dann hoch ${times}: ${Array(times).fill(root).join(' · ')} = ${whole(root ** times)}.`);
    if (root <= 12 && !integer(random, 0, 2)) return tapped(random, `${whole(base)} hoch ${MINUS}${sign} = ?`, `1/${root}`, shuffled(random, [whole(-root), `1/${base}`, `1/${root + 1}`]).slice(0, 2), `Hoch ${sign} ist die ${parts}. Wurzel, also ${root}. Das Minus stellt sie unter den Bruchstrich: 1/${root}.`);
    const wrong = [base / parts, root + 1, root * 2, root - 1].filter((each) => Number.isInteger(each) && each > 0);
    return tapped(random, question, whole(root), wrong.map(whole), `Hoch ${sign} heißt: die ${parts}. Wurzel. ${found} = ${whole(base)}, also ${root}.`, parts === 2 ? rootFigure(root, whole(base)) : null);
}

export function logValue(random) {
    const [sign, base, highest] = pick(random, LOG_BASES), way = integer(random, 0, 3), exponent = integer(random, way > 1 ? 1 : 0, highest), power = whole(base ** exponent), below = whole(-exponent);
    if (way === 3) return tapped(random, `log${sign} (1/${power}) = ?`, below, [whole(exponent), whole(-exponent - 1)], `${base} hoch ${exponent} ist ${power}. Unter dem Bruchstrich wird die Hochzahl negativ: 1/${power} ist ${base}\u00a0hoch\u00a0${below}.`);
    if (way === 2) return typed(`log${sign} x = ${exponent};  x`, base ** exponent, `Der Logarithmus ist die Hochzahl: x = ${base} hoch ${exponent} = ${power}.`, growFigure(1, base, exponent));
    return typed(`log${sign} ${power}`, exponent, `Frag: ${base} hoch wie viel ist ${power}? Hoch ${exponent}.`, growFigure(1, base, exponent, { counted: true }));
}

export function growth(random) {
    const [word, factor, longest] = pick(random, [['verdoppelt', 2, 6], ['verdreifacht', 3, 4], ['halbiert', 2, 5]]);
    const start = integer(random, 1, 9);
    const hours = integer(random, 2, longest);
    if (!integer(random, 0, 2)) { // turned round: how long it takes
        const [from, to] = word === 'halbiert' ? [start * factor ** hours, start] : [start, start * factor ** hours], steps = Array.from({ length: hours + 1 }, (_, n) => (from > to ? from / factor ** n : from * factor ** n));
        return typed(`Start ${from}, ${word} sich jede Stunde.  Stunden bis ${to}`, hours, `Schritt für Schritt: ${steps.join(', ')}. Das sind ${hours} Schritte.`);
    }
    if (word === 'halbiert') return typed(`Start ${start * factor ** hours}, ${word} sich jede Stunde.  Wert nach ${hours} Stunden`, start, `In ${hours} Stunden wird durch ${factor ** hours} geteilt: ${start * factor ** hours} : ${factor ** hours} = ${start}.`, growFigure(start * factor ** hours, factor, hours, { down: true }));
    return typed(`Start ${start}, ${word} sich jede Stunde.  Wert nach ${hours} Stunden`, start * factor ** hours, `In ${hours} Stunden wird es ${factor ** hours}\u2011mal so viel: ${start} · ${factor ** hours} = ${start * factor ** hours}.`, growFigure(start, factor, hours));
}

// sin and cos at the angles with the values 0, ±0,5 and ±1, and with ½√2 and ½√3; tan where it is 0 or ±1; and the angle that belongs to ±0,5 in one quarter of the circle.
export function angleValue(random) {
    const show = (halves) => (halves < 0 ? '−' : '') + decimal(Math.abs(halves) * 50), way = integer(random, 0, 9);
    if (way > 6) {
        const [name, degrees, root, sign] = pick(random, ROOT_ANGLES), show = (one, minus) => `${minus < 0 ? MINUS : ''}½√${one}`, axis = name === 'sin' ? 'y' : 'x', right = show(root, sign);
        return tapped(random, `${name} ${degrees}° = ?`, right, [show(5 - root, sign), show(root, -sign), `${sign < 0 ? MINUS : ''}0,5`], root === 2
            ? `Bei ${degrees}° sind x und y auf dem Einheitskreis gleich lang, nämlich ½√2. Der ${axis}-Wert ist ${right}.`
            : `Zeichne ein halbes gleichseitiges Dreieck in den Einheitskreis: Seiten 1, 0,5 und ½√3. Der ${axis}-Wert ist ${right}.`, turnFigure(degrees, name, right));
    }
    if (way === 0) {
        const [degrees, value, seen] = pick(random, TANGENT_VALUES);
        return tapped(random, `tan ${degrees}° = ?`, whole(value), [-value, 0, 1, -1].map(whole), `tan ist y geteilt durch x. Bei ${degrees}° ${seen}: ${whole(value)}.`);
    }
    if (way < 3) {
        const halfway = ANGLE_VALUES.filter(([, , halves]) => Math.abs(halves) === 1), [name, degrees, halves] = pick(random, halfway), from = Math.floor(degrees / 90) * 90;
        const both = halfway.filter((one) => one[0] === name && one[2] === halves).map(([, one]) => `${one}°`).join(' und ');
        return typed(`${name} α = ${show(halves)};  ${from}° < α < ${from + 90}°;  α in Grad`, degrees, `Im Einheitskreis ist der ${name === 'sin' ? 'y' : 'x'}-Wert ${show(halves)} bei ${both}. In den Bereich passt nur ${degrees}°.`);
    }
    const [name, degrees, halves] = pick(random, ANGLE_VALUES);
    if (way > 4) { // once or twice round more, or the other way round
        const back = integer(random, 0, 1) && degrees, turns = integer(random, 1, 2), far = back ? degrees - 360 : degrees + 360 * turns, says = `${far < 0 ? `(${MINUS}${-far}°)` : `${far}°`}`;
        if (far) return tapped(random, `${name} ${says} = ?`, show(halves), [-halves, 0, 1, 2, -1, -2].map(show), `${back ? 'Rückwärts gedreht' : `${turns === 1 ? 'Eine ganze Drehung' : 'Zwei ganze Drehungen'} mehr`}: Das ist derselbe Punkt wie bei ${degrees}°. ${name} ${degrees}° = ${show(halves)}.`, degrees ? turnFigure(degrees, name, show(halves)) : null);
    }
    return tapped(random, `${name} ${degrees}° = ?`, show(halves), [-halves, 0, 1, 2, -1, -2].map(show),
        `Denk an den Einheitskreis: Bei ${degrees}° ist der ${name === 'sin' ? 'y' : 'x'}-Wert ${show(halves)}.`, turnFigure(degrees, name, show(halves)));
}

export function slope(random) {
    const [x, y] = [integer(random, 0, 4), integer(random, 0, 9)];
    const [step, rise] = [integer(random, 1, 4), integer(random, 1, 5)];
    return typed(`Steigung der Geraden durch (${x}|${y}) und (${x + step}|${y + rise * step})`, rise, `Hoch durch rechts: ${y + rise * step} − ${y} = ${rise * step} und ${x + step} − ${x} = ${step}. ${rise * step} : ${step} = ${rise}.`, slopeFigure([x, y], step, rise * step));
}

// f(x) = 3x² or f(x) = 2x³ + 4x, derived at a whole place.
export function derivative(random) {
    const a = integer(random, 2, 5);
    const power = integer(random, 2, 3);
    const b = integer(random, 0, 9);
    const x = integer(random, 1, 3);
    return typed(`f(x) = ${a}x${SUPERSCRIPT[power]}${b ? ` + ${ofX(b)}` : ''};  f′(${x})`, a * power * x ** (power - 1) + b,
        `f′(x) = ${a * power}x${power === 3 ? '²' : ''}${b ? ` + ${b}` : ''}. Mit x = ${x}: ${a * power * x ** (power - 1) + b}.`,
        derivedFigure(`${a}x${SUPERSCRIPT[power]}${b ? ` + ${ofX(b)}` : ''}`, `${a * power}x${power === 3 ? '²' : ''}${b ? ` + ${b}` : ''}`, x, a * power * x ** (power - 1) + b));
}

export function dotProduct(random) {
    const vector = () => {
        const numbers = [0, 1, 2].map(() => integer(random, 0, 5));
        if (!numbers.some(Boolean)) numbers[integer(random, 0, 2)] = 1; // with nothing but zeros there is nothing to reckon
        return numbers;
    };
    const [a, b] = [vector(), vector()];
    return typed(`(${a.join('|')}) ∘ (${b.join('|')})`, a.reduce((sum, each, index) => sum + each * b[index], 0),
        `Stelle mal Stelle, dann zusammen: ${a.map((each, index) => `${each} · ${b[index]}`).join(' + ')} = ${a.reduce((sum, each, index) => sum + each * b[index], 0)}.`,
        stepsFigure([...a.map((each, index) => [`${each} · ${b[index]}`, each * b[index]]), ['zusammen', a.reduce((sum, each, index) => sum + each * b[index], 0)]], [...a.map((each, index) => [`${each} · ${b[index]}`, '?']), ['zusammen', '?']]));
}

export function expectedValue(random) {
    const p = pick(random, [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), n = pick(random, [10, 20, 40, 50, 60, 80, 100, 120, 200, 300, 400].filter((many) => (many * p) % 100 === 0)), found = (n * p) / 100, way = integer(random, 0, 3);
    if (way === 0) { const throws = 6 * integer(random, 2, 25), face = pick(random, DICE); return typed(`${throws} Würfe mit einem Würfel.  ${face} im Mittel`, throws / 6, `Jede Seite kommt mit der Wahrscheinlichkeit 1/6. n · p = ${throws} : 6 = ${throws / 6}.`); }
    if (way === 1) return typed(`Binomialverteilt mit p = ${decimal(p)}, Erwartungswert ${found};  n`, n, `Erwartungswert = n · p, also n = ${found} : ${decimal(p)} = ${n}.`);
    return typed(way === 2 ? pick(random, EXPECTED.filter(({ most }) => p <= most)).says(n, decimal(p)) : `Binomialverteilt mit n = ${n}, p = ${decimal(p)};  Erwartungswert`, found, `Erwartungswert = n · p = ${n} · ${decimal(p)} = ${found}.`);
}

// The area under a curve or a line, from 0 or from further on; its antiderivative has whole numbers: 2x³ + 5x.
export function integral(random) {
    const power = integer(random, 1, 3), many = integer(random, 1, power > 2 ? 2 : 4), off = integer(random, 0, 1) && integer(random, 1, 9), from = integer(random, 0, 1) && integer(random, 1, 2), to = integer(random, from + 1, power > 2 ? 3 : 4);
    const steep = many * (power + 1), term = `${steep}x${power > 1 ? SUPERSCRIPT[power] : ''}`, at = (x) => many * x ** (power + 1) + off * x, [upper, lower] = [at(to), at(from)];
    return typed(`∫${SUBSCRIPT[from]}${SUPERSCRIPT[to]} ${off ? `(${term} + ${off})` : term} dx`, upper - lower,
        `Stammfunktion: ${ofX(many)}${SUPERSCRIPT[power + 1]}${off ? ` + ${ofX(off)}` : ''}. Bei ${to} ist sie ${upper}, bei ${from} ist sie ${lower}${from ? `: ${upper} − ${lower} = ${upper - lower}` : ''}.`,
        areaFigure([off, ...Array(power - 1).fill(0), steep], from, to, upper - lower));
}
