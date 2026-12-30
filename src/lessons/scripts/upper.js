// Lessons for the classes of the Gymnasium. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

/** 3x + 5 = 20: on both sides the same, until the x is alone. */
export function xAlone(random) {
    const times = integer(random, 2, 6), x = integer(random, 2, 9), add = integer(random, 2, 12), all = times * x + add;
    return {
        key: `${times}x+${add}`,
        given: `${times}x + ${add} = ${all}`,
        steps: [
            { say: 'Eine Gleichung ist wie eine Waage: Links und rechts ist gleich viel. Am Ende soll x allein stehen.', once: true },
            { say: `Zuerst muss die ${add} weg. Was tust du auf beiden Seiten?`, line: 'beide Seiten _', answer: `${MINUS} ${add}`, wrong: [`+ ${add}`, `: ${times}`], help: `Links steht + ${add}. Was hebt das auf?` },
            { say: `Was bleibt rechts von der ${all} übrig?`, line: `${times}x = _`, answer: all - add, help: `Rechne ${all} ${MINUS} ${add}.` },
            { say: `${times}x heißt ${times}-mal x. Teile beide Seiten durch ${times}!`, line: 'x = _', answer: x, help: `Rechne ${times * x} : ${times}.` },
            { say: `Mach die Probe: Setz deine Zahl ein. Kommt ${all} heraus?`, line: `${times} · ${x} + ${add} = _`, answer: all, help: 'Erst malnehmen, dann dazuzählen.', once: true },
        ],
        alone: { line: `${times}x + ${add} = ${all}\nx = _`, answer: x, help: `Erst ${MINUS} ${add} auf beiden Seiten, dann : ${times}.` },
    };
}

/** Times comes before plus, and what is in brackets before everything. */
export function firstThings(random) {
    const a = integer(random, 2, 9), b = integer(random, 2, 6), c = pick(random, [3, 4, 5, 6].filter((one) => one !== b));
    return {
        key: `${a}+${b}·${c}`,
        steps: [
            { say: 'Mal und Geteilt kommen vor Plus und Minus. Was rechnest du hier zuerst?', line: `${a} + ${b} · ${c}: zuerst _`, answer: `${b} · ${c}`, wrong: [`${a} + ${b}`], help: 'Such das Malzeichen.' },
            { say: 'Rechne dieses Stück aus.', line: `${b} · ${c} = _`, answer: b * c, help: `Denk an die ${b}er-Reihe.` },
            { say: 'Jetzt erst kommt das Plus.', line: `${a} + ${b * c} = _`, answer: a + b * c, help: `Zähl zur ${b * c} noch ${a} dazu.` },
            { say: 'Eine Klammer ändert alles: Was in ihr steht, kommt zuerst.', line: `(${a} + ${b}) · ${c} = _`, answer: (a + b) * c, help: `Rechne zuerst ${a} + ${b} = ${a + b}.` },
        ],
        alone: random() < 0.5 ? { line: `${a} + ${b} · ${c} = _`, answer: a + b * c, help: 'Mal kommt vor Plus.' } : { line: `(${a} + ${b}) · ${c} = _`, answer: (a + b) * c, help: 'Die Klammer kommt zuerst.' },
    };
}

/** Over the nought on the number line, upwards or downwards. */
export function acrossNought(random) {
    const near = integer(random, 2, 9), far = integer(random, near + 1, near + 9), up = random() < 0.5, from = up ? -near : near, to = up ? far - near : near - far, shown = String(from).replace('-', MINUS), sign = up ? '+' : MINUS, line = (jumps, asked) => ({ figure: { kind: 'line', from, jumps, asked, ...(jumps.length < 2 ? {} : { zero: false }) } });
    return {
        key: `${from}${sign}${far}`,
        steps: [
            { say: `Starte bei ${shown} und geh ${far} nach ${up ? 'rechts' : 'links'}. Wie weit ist es bis zur Null?`, draw: line([up ? near : -near], 'way'), line: `${shown} ${sign} _ = 0`, answer: near, help: 'Zähl die Schritte, bis du bei der 0 stehst.' },
            { say: `Wie viel ist von den ${far} noch übrig?`, line: `${far} ${MINUS} ${near} = _`, answer: far - near, help: 'So weit musst du noch über die Null hinaus.' },
            { say: `So weit geht es ${up ? 'über' : 'unter'} die Null. Wo kommst du an?`, draw: line(up ? [near, far - near] : [-near, near - far], 'end'), line: `${shown} ${sign} ${far} = _`, answer: String(to).replace('-', MINUS), signs: [MINUS], help: up ? 'Rechts von der Null stehen die positiven Zahlen.' : 'Links von der Null haben die Zahlen ein Minus.' },
        ],
        alone: { line: `${shown} ${sign} ${far} = _`, answer: String(to).replace('-', MINUS), signs: [MINUS], help: 'Geh erst bis zur Null, dann weiter.' },
    };
}

/** What one costs, and then as many as one wants. */
export function firstForOne(random) {
    const things = pick(random, ['Hefte', 'Stifte', 'Karten', 'Bälle', 'Bücher']), price = integer(random, 2, 9), many = integer(random, 2, 6), wanted = pick(random, [3, 4, 5, 7, 8, 9].filter((one) => one !== many));
    return {
        key: `${many}${things}${price}`,
        given: `${many} ${things} kosten ${many * price} €.`,
        steps: [
            { say: `Rechne zuerst aus, was ein Stück kostet.`, line: `${many * price} € : ${many} = _ €`, answer: price, help: `${many} mal wie viel ist ${many * price}?` },
            { say: `Jetzt weißt du, was ein Stück kostet. Wie viel kosten ${wanted} ${things}?`, line: `${wanted} · ${price} € = _ €`, answer: wanted * price, help: 'Nimm den Preis für ein Stück so oft, wie du kaufst.' },
        ],
        alone: { say: 'Und jetzt ganz allein!', line: `${wanted} ${things} kosten _ €`, answer: wanted * price, help: 'Rechne erst aus, was ein Stück kostet.' },
    };
}

/** What the small number at the top says. */
export function timesItself(random) {
    const base = integer(random, 2, 5), power = base > 3 ? 3 : pick(random, [3, 4]), up = { 3: '³', 4: '⁴' }[power], long = Array(power).fill(base).join(' · ');
    const upTo = Array.from({ length: power - 1 }, (_, n) => base ** (n + 1));
    return {
        key: `${base}^${power}`,
        steps: [
            { say: `Die kleine Zahl oben heißt Hochzahl. Sie sagt, wie oft die ${base} dasteht. Was ist hier gemeint?`, line: `${base}${up} = _`, answer: long, wrong: [`${base} · ${power}`, (power ** base === base ** power ? Array(power + 1).fill(base) : Array(base).fill(power)).join(' · ')], help: `Schreib die ${base} so oft auf, wie es oben steht.` },
            ...upTo.map((so, n) => ({ say: n ? `Und noch einmal mal ${base}.` : 'Rechne der Reihe nach.', line: `${so} · ${base} = _`, answer: so * base, help: `Zähl ${base}-mal die ${so}.` })),
        ],
        alone: { line: `${base}${up} = _`, answer: base ** power, help: `Schreib es erst lang auf: ${long}.` },
    };
}

/** First ten per cent, then as many tens as are asked for. */
export function tenPerCent(random) {
    const tens = pick(random, [2, 3, 4, 6, 7, 8]), ten = integer(random, 2, 12), all = 10 * ten;
    return {
        key: `${tens}0%${all}`,
        given: `${tens}0 % von ${all} €`,
        steps: [
            { say: `Fang mit 10 % an: Das ist ein Zehntel.`, line: `10 % von ${all} € = _ €`, answer: ten, help: `Teile ${all} durch 10.` },
            { say: `${tens}0 % sind ${tens}-mal so viel.`, line: `${tens} · ${ten} € = _ €`, answer: tens * ten, help: `Nimm die 10 % mal ${tens}.` },
        ],
        alone: { line: `${tens}0 % von ${all} € = _ €`, answer: tens * ten, help: 'Rechne erst 10 % aus.' },
    };
}

/** 1/2 + 1/3: the same bottom first. */
export function sameBottom(random) {
    const [p, q] = pick(random, [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7]]), all = p * q, a = 1, b = integer(random, 1, q - 1), sum = a * q + b * p;
    if (sum >= all) return sameBottom(() => 0); // more than a whole comes later: 1/2 + 1/3
    return {
        key: `${a}/${p}+${b}/${q}`,
        given: `${a}/${p} + ${b}/${q}`,
        steps: [
            { say: `Die Nenner sind verschieden. Welche Zahl steht in der ${p}er- und in der ${q}er-Reihe zuerst?`, line: 'gemeinsamer Nenner: _', answer: all, help: `Geh die ${q}er-Reihe durch. Bei welcher Zahl triffst du zuerst auch die ${p}er-Reihe?` },
            { say: `Erweitere ${a}/${p} auf den Nenner ${all}. Was rechnest du unten? Oben genauso!`, line: `${a}/${p} = _/${all}`, answer: a * q, help: `Wie viele ${p}er-Schritte sind es bis ${all}? Mit dieser Zahl rechnest du auch oben mal.` },
            { say: `Erweitere ${b}/${q} genauso auf den Nenner ${all}.`, line: `${b}/${q} = _/${all}`, answer: b * p, help: `Wie viele ${q}er-Schritte sind es bis ${all}? Mit dieser Zahl rechnest du auch oben mal.` },
            { say: 'Jetzt sind die Stücke gleich groß. Zähl nur die Zähler zusammen.', line: `${a * q}/${all} + ${b * p}/${all} = _/${all}`, answer: sum, help: 'Der Nenner bleibt, wie er ist.' },
        ],
        alone: { line: `${a}/${p} + ${b}/${q} = _/${all}`, answer: sum, help: `Erweitere beide Brüche auf ${all}.` },
    };
}

/** a² + b² = c² */
export function longestSide(random) {
    const [a, b, c] = pick(random, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
    return {
        key: `${c}`,
        steps: [
            { say: `Die kurzen Seiten sind ${a} cm und ${b} cm lang. Nimm jede Zahl mit sich selbst mal, zuerst die ${a}.`, draw: { figure: { kind: 'sides', legs: [a, b], says: [`${a} cm`, `${b} cm`, 'c'] } }, line: `${a}² = _`, answer: a * a, help: `Rechne ${a} · ${a}.` },
            { say: `Und jetzt die ${b}.`, line: `${b}² = _`, answer: b * b, help: `Rechne ${b} · ${b}.` },
            { say: 'Im rechtwinkligen Dreieck sind sie zusammen so groß wie das Quadrat über der längsten Seite.', line: `c² = ${a * a} + ${b * b} = _`, answer: c * c, help: 'Zähl die beiden Quadrate zusammen.' },
            { say: 'Welche Zahl ergibt das, wenn du sie mit sich selbst malnimmst?', line: `c = √${c * c} = _`, answer: c, help: 'c ist die längste Seite, also länger als die beiden anderen.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie lang ist c?', draw: { figure: { kind: 'sides', legs: [a, b], says: [`${a} cm`, `${b} cm`, 'c'] } }, line: 'c = _ cm', answer: c, help: 'Erst beide Quadrate zusammenzählen, dann die Wurzel ziehen.' },
    };
}

const UP = ['', '', '²', '³', '⁴', '⁵'], powered = (factor, n) => `${factor === 1 ? '' : factor}x${UP[n]}`;
/** 3x² becomes 6x. */
export function steepness(random) {
    const n = integer(random, 2, 4), a = integer(random, 2, 6), last = integer(random, 2, 9), at = integer(random, 1, 3), f = `${powered(a, n)} + ${last}`, d = powered(a * n, n - 1);
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Zieh die Hochzahl nach vorn: Sie wird mit der Zahl vor dem x malgenommen.`, line: `${n} · ${a} = _`, answer: n * a, help: 'Hochzahl mal Faktor.' },
            { say: 'Die neue Hochzahl ist um 1 kleiner.', line: `${n} ${MINUS} 1 = _`, answer: n - 1, help: 'Zieh eins ab.' },
            { say: `Die ${last} steht ohne x da. Sie macht den Graphen nicht steiler und fällt weg. Wie heißt f′(x)?`, line: 'f′(x) = _', answer: d, wrong: [`${d} + ${last}`, powered(a * n, n)], help: 'Eine Zahl ohne x kommt in der Ableitung nicht mehr vor.' },
            { say: `Setz x = ${at} ein, dann weißt du, wie steil es dort ist.`, line: `f′(${at}) = _`, answer: a * n * at ** (n - 1), help: `Erst ${at}${UP[n - 1]}, dann mal ${a * n}.` },
        ],
        alone: { line: `f(x) = ${f}\nf′(${at}) = _`, answer: a * n * at ** (n - 1), help: `Leite erst ab: f′(x) = ${d}.` },
    };
}
