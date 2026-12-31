// Lessons of classes 5 to 12 about something that is read off a drawing: the line below zero and with commas, points in the plane, the protractor, shares, matches, box plots and graphs
// (tasks/maths-plane.js, maths-curves.js: what stands in the drawings). Pure.
import { STICKS, WAVES } from '../../data/tasks/maths-seen.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { line, parabola, said } from '../../tasks/maths-curves.js';
import { MINUS, decimal, whole } from '../../tasks/notation.js';

const shown = (seen, solved = false) => ({ seen, solved }), signs = [MINUS];
const signed = (hundredths) => (hundredths < 0 ? MINUS : '') + decimal(Math.abs(hundredths));

/** The pointer at a line with a number at every tenth stroke, of: { from, step, say, hundredths }. */
function pointerAt(random, { from, step, say, hundredths = false, first }) {
    const named = [0, 10, 20].map((n) => from + n * step), scale = (at) => shown({ kind: 'scale', from, step, strokes: 20, named, at, hundredths });
    const [one, last] = shuffled(random, [[0, 1], [1, -1], [1, 1], [2, -1]]).map(([n, side]) => { const off = integer(random, 2, 4); return { near: named[n], off, side, at: named[n] + side * off * step }; }), way = one.side > 0 ? '+' : MINUS;
    return {
        key: `${from},${step},${one.at}`,
        steps: [
            { ...first(named), draw: scale(one.at), once: true },
            { say: 'Welche der Zahlen steht dem Pfeil am nächsten?', line: 'am nächsten: _', answer: say(one.near), wrong: named.filter((n) => n !== one.near).map(say), help: 'Geh vom Pfeil nach links und nach rechts. Wo kommst du zuerst an?' },
            { say: `Zähl die Striche von der ${say(one.near)} bis zum Pfeil.`, line: 'Striche: _', answer: one.off, help: `Den Strich bei der ${say(one.near)} selbst zählst du nicht mit.` },
            { say: one.side > 0 ? 'Nach rechts werden die Zahlen größer.' : `Nach links werden die Zahlen kleiner${from < 0 ? ', auch unter der Null' : ''}.`, line: `${say(one.near)} ${way} ${say(one.off * step)} = _`, answer: say(one.at), signs, help: one.side > 0 ? 'Geh auf der Linie nach rechts weiter.' : 'Geh auf der Linie nach links weiter.' },
        ],
        alone: { draw: scale(last.at), line: 'Der Pfeil zeigt auf _', answer: say(last.at), signs, help: 'Welche Zahl steht dem Pfeil am nächsten? Zähl von dort die Striche.' },
    };
}
export function belowNoughtOnTheLine(random) {
    const step = pick(random, [1, 2, 5, 10]);
    return pointerAt(random, { from: -10 * step * integer(random, 1, 2), step, say: whole, first: ([a, b]) => ({ say: `Von ${whole(a)} bis ${whole(b)} sind es zehn Schritte, immer von Strich zu Strich. Wie groß ist einer?`, line: 'ein Schritt: _', answer: step, help: `Zusammen sind es ${10 * step}. Teil das durch zehn.` }) });
}
export function tenthsOnTheLine(random) {
    return pointerAt(random, { from: 100 * integer(random, 0, 5), step: 10, say: signed, hundredths: true, first: ([a, b]) => ({ say: `Zwischen ${signed(a)} und ${signed(b)} liegt genau ein Ganzes, geteilt in zehn gleiche Schritte. Wie groß ist einer?`, line: '1 : 10 = _', answer: '0,1', help: 'Durch zehn: Das Komma rückt eine Stelle nach links.' }) });
}

const point = (x, y) => `(${whole(x)}\u00a0|\u00a0${whole(y)})`, far = (random, most) => integer(random, 1, most) * (integer(random, 0, 1) ? 1 : -1);
/** So that swapped is always wrong. */
const spot = (random) => { const [x, y] = [far(random, 5), far(random, 3)]; return Math.abs(x) === Math.abs(y) ? [x + Math.sign(x), y] : [x, y]; };
const plane = ([x, y], mirror = null, to = null, solved = false) => shown({ kind: 'plane', x, y, mirror, to }, solved);
const choices = ([x, y], last) => ({ answer: point(x, y), wrong: [point(y, x), last] });

export function sidewaysThenUp(random) {
    const [x, y] = spot(random), [u, v] = spot(random);
    return {
        key: `${x},${y}`,
        steps: [
            { say: 'Fang im Ursprung an, wo sich die Achsen kreuzen. Wie viele Kästchen gehst du zur Seite bis zu P?', draw: plane([x, y]), line: 'zur Seite: _', answer: Math.abs(x), help: 'Bleib auf der x‑Achse und zähl die Kästchen.' },
            { say: 'Nach rechts zählt plus, nach links minus. Schreib den x‑Wert mit seinem Vorzeichen.', line: 'x = _', answer: whole(x), signs, help: 'Liegt P rechts oder links von der y‑Achse?' },
            { say: 'Jetzt hinauf oder hinunter. Oben zählt plus, unten minus.', line: 'y = _', answer: whole(y), signs, help: 'Zähl die Kästchen von der x‑Achse bis zu P.' },
            { say: 'Zuerst kommt immer der x‑Wert, dann der y‑Wert.', line: 'P_', ...choices([x, y], point(-x, y)), help: 'Erst zur Seite, dann nach oben oder unten.' },
        ],
        alone: { draw: plane([u, v]), line: 'P_', ...choices([u, v], point(u, -v)), help: 'Erst zur Seite, dann nach oben oder unten. Links und unten zählen minus.' },
    };
}

const MIRRORS = {
    x: ['an der x‑Achse', [1, -1], 'Die x‑Achse liegt quer: Oben und unten tauschen.'], y: ['an der y‑Achse', [-1, 1], 'Die y‑Achse steht aufrecht: Links und rechts tauschen.'],
    o: ['am Ursprung', [-1, -1], 'Durch den Ursprung tauscht beides: oben und unten, links und rechts.'],
};
export function whoTurnsItsSign(random) {
    const [first, second] = shuffled(random, Object.keys(MIRRORS)), at = (name, [x, y]) => [x * MIRRORS[name][1][0], y * MIRRORS[name][1][1]], p = spot(random), q = spot(random), [to, last] = [at(first, p), at(second, q)], others = (name, from) => Object.keys(MIRRORS).filter((one) => one !== name).map((one) => point(...at(one, from)));
    const [where, turns, how] = MIRRORS[first], helped = (turn) => (turn > 0 ? 'In dieser Richtung bewegt sich der Punkt nicht.' : 'Er kommt gleich weit auf die andere Seite.');
    return {
        key: `${first},${p}`,
        given: `P${point(...p)}, gespiegelt ${where}`,
        keep: 1,
        steps: [
            { say: `${how} Was wird aus dem x‑Wert?`, draw: plane(p, first, to), line: `aus ${whole(p[0])} wird _`, answer: whole(to[0]), signs, help: helped(turns[0]) },
            { say: 'Und aus dem y‑Wert?', line: `aus ${whole(p[1])} wird _`, answer: whole(to[1]), signs, help: helped(turns[1]) },
            { say: 'Dort liegt der gespiegelte Punkt. Man nennt ihn P′.', draw: plane(p, first, to, true), line: 'P′_', answer: point(...to), wrong: others(first, p), help: 'Lies ihn im Bild ab: erst zur Seite, dann hinauf oder hinunter.' },
        ],
        alone: { given: `P${point(...q)}, gespiegelt ${MIRRORS[second][0]}`, say: 'Und jetzt ganz allein!', draw: plane(q, second, last), line: 'P′_', answer: point(...last), wrong: others(second, q), help: MIRRORS[second][2] },
    };
}

/** Is it more or less than a right angle, then stroke by stroke. */
export function fromNoughtRound(random) {
    const draw = () => ({ degrees: 10 * pick(random, [4, 5, 7, 8, 10, 11, 13, 14, 16]), left: integer(random, 0, 2) === 0 }), one = draw(), last = draw(), { degrees } = one, under = degrees - (degrees % 30), strokes = (degrees - under) / 10, angle = (of) => shown({ kind: 'angle', ...of }), wide = degrees > 90;
    return {
        key: `${degrees}${one.left}`,
        steps: [
            { say: 'Schätz zuerst: Ein rechter Winkel hat 90°. Ist dieser hier größer oder kleiner?', draw: angle(one), line: 'Er ist _ als 90°', answer: wide ? 'größer' : 'kleiner', wrong: [wide ? 'kleiner' : 'größer'], help: 'Denk an die Ecke eines Blattes. Passt sie hinein?' },
            { say: 'Eine Linie liegt auf der 0. Geh von dort außen herum bis zur roten. Welche Zahl kommt zuletzt vor ihr?', line: 'zuletzt: _', answer: String(under), wrong: [...new Set([under + 30, 180 - under, under + 60])].filter((n) => n !== under).slice(0, 2).map(String), help: 'Fang bei der 0 an, nicht bei der 180.' },
            { say: 'Von Strich zu Strich sind es 10°. Wie viele Striche fehlen noch bis zur roten Linie?', line: 'Striche: _', answer: strokes, help: `Zähl von der ${under} aus weiter.` },
            { say: 'Zähl zusammen!', line: `${under}° + ${10 * strokes}° = _°`, answer: degrees, help: 'Jeder Strich bringt zehn Grad dazu.' },
        ],
        alone: { draw: angle(last), line: 'Winkel: _°', answer: last.degrees, help: 'Fang bei der 0 an und geh außen herum bis zur roten Linie.' },
    };
}

const SHARES = [[6, 0], [8, 0], [10, 0], [12, 0], [6, 3], [8, 4], [10, 5], [12, 4], [15, 5], [20, 5]];
const divisor = (a, b) => (b ? divisor(b, a % b) : a), slashed = (top, bottom) => `${top}/${bottom}`, short = (top, bottom) => { const by = divisor(top, bottom); return slashed(top / by, bottom / by); };
export function blueOfAll(random) {
    const draw = () => { const [of, across] = pick(random, SHARES), there = pick(random, Array.from({ length: of - 1 }, (_, n) => n + 1).filter((n) => 2 * n !== of && divisor(of, n) > 1)); return { of, there, across }; }, one = draw(), last = draw(), { of, there } = one, by = divisor(of, there), share = (seen) => shown({ kind: 'share', ...seen });
    return {
        key: `${there},${of},${one.across}`,
        steps: [
            { say: 'Wie viele gleiche Teile sind es, blaue und weiße?', draw: share(one), line: 'alle Teile: _', answer: of, help: 'Zähl jedes Teil, egal welche Farbe es hat.' },
            { say: 'Und wie viele davon sind blau?', line: 'blaue Teile: _', answer: there, help: 'Zähl nur die blauen.' },
            { say: 'Oben im Bruch stehen die blauen Teile, unten alle.', line: 'blauer Anteil: _', answer: slashed(there, of), wrong: [slashed(there, of - there), slashed(of, there)], help: 'Unten stehen alle Teile, nicht nur die weißen.' },
            { say: `Beide Zahlen lassen sich durch ${by} teilen. Kürze! Der Anteil bleibt gleich groß.`, line: `${slashed(there, of)} = _`, answer: short(there, of), wrong: [short(there, of - there), short(of - there, of)], help: `Teil oben und unten durch ${by}.` },
        ],
        alone: { draw: share(last), line: 'blauer Anteil: _', answer: short(last.there, last.of), wrong: [short(last.there, last.of - last.there), short(last.of - last.there, last.of)], help: 'Blaue Teile nach oben, alle nach unten. Dann kürzen.' },
    };
}

/** How many come with every picture: that stands before the n. */
export function sameEveryTime(random) {
    const [one, last] = shuffled(random, STICKS), n = integer(random, 5, 12), term = ({ first, more }) => `${more}n + ${first - more}`, wrong = ({ first, more }) => [`${first}n`, `n + ${more}`], { first, more, form } = one, rest = first - more;
    return {
        key: `${form},${n}`,
        steps: [
            { say: 'Drei Bilder aus Hölzchen. Wie viele hat das erste?', draw: shown({ kind: 'sticks', form }), line: '1. Bild: _', answer: first, help: 'Fahr jedes Hölzchen mit dem Finger nach und zähl mit.' },
            { say: 'Wie viele kommen von einem Bild zum nächsten dazu?', line: 'dazu: _', answer: more, help: 'Zähl das zweite Bild und zieh das erste ab.' },
            { say: `Jedes Bild bringt ${more}, das schreibt man ${more}n. Beim 1. Bild sind es aber ${first}. Was fehlt noch?`, line: `${more} · 1 + _ = ${first}`, answer: rest, help: `Von ${more} bis ${first}: Wie weit ist es?` },
            { say: 'So sieht die Regel aus, mit n für die Nummer des Bildes.', line: 'n. Bild: _', answer: term(one), wrong: wrong(one), help: 'Vor dem n steht, was jedes Mal dazukommt.' },
            { say: `Damit kennst du jedes Bild, ohne es zu legen. Setz für n die ${n} ein!`, line: `${more} · ${n} + ${rest} = _`, answer: more * n + rest, help: 'Mal kommt vor Plus.' },
        ],
        alone: { draw: shown({ kind: 'sticks', form: last.form }), line: 'n. Bild: _', answer: term(last), wrong: wrong(last), help: 'Was kommt jedes Mal dazu? Das steht vor dem n.' },
    };
}

export function whereTheBoxEnds(random) {
    const draw = () => { const step = pick(random, [1, 2, 5]), from = integer(random, 0, 4); return { step, v: [0, 0, 0, 0].map(() => integer(random, 2, 4)).reduce((all, gap) => [...all, all.at(-1) + gap], [from]).map((one) => one * step) }; }, one = draw(), last = draw(), [low, first, middle, third, high] = one.v, plot = ({ step, v }) => shown({ kind: 'boxplot', values: v, step });
    return {
        key: one.v.join(','),
        steps: [
            { say: 'In der Box liegt die mittlere Hälfte aller Werte. Der Strich darin ist der Median. Wo steht er?', draw: plot(one), line: 'Median: _', answer: middle, help: 'Geh vom Strich in der Box senkrecht hinunter zur Skala.' },
            { say: 'Die Box beginnt beim unteren Quartil und endet beim oberen. Wo beginnt sie?', line: 'unteres Quartil: _', answer: first, help: 'Lies den linken Rand der Box ab.' },
            { say: 'Und wo endet sie?', line: 'oberes Quartil: _', answer: third, help: 'Lies den rechten Rand der Box ab.' },
            { say: 'So lang ist die Box. Das ist der Quartilsabstand.', line: `${third} ${MINUS} ${first} = _`, answer: third - first, help: 'Vom rechten Rand zum linken.' },
            { say: 'Die Spannweite reicht vom kleinsten bis zum größten Wert: vom linken bis zum rechten Ende.', line: `${high} ${MINUS} ${low} = _`, answer: high - low, help: 'Der größte Wert weniger der kleinste.' },
        ],
        alone: { draw: plot(last), line: 'Quartilsabstand: _', answer: last.v[3] - last.v[1], help: 'Wie lang ist die Box?' },
    };
}

const curve = (form, numbers, more) => shown({ kind: 'curve', form, numbers, ...more });
const SLOPES = [-3, -2, -1, -0.5, 0.5, 1, 2, 3], lineWrong = (m, t) => [line(-m, t), t ? line(m, -t) : line(m, 1)];
export function whereItCrossesThenSteps(random) {
    const [m, k] = shuffled(random, SLOPES), t = pick(random, [-2, -1, 1, 2].filter((one) => Math.abs(one + m) <= 3)), s = integer(random, -2, 2);
    return {
        key: `${m},${t}`,
        steps: [
            { say: 'Eine Gerade hat den Term mx + t. Schau sie zuerst von links nach rechts an. Steigt sie oder fällt sie?', draw: curve('line', [m, t]), line: 'Sie _', answer: m > 0 ? 'steigt' : 'fällt', wrong: [m > 0 ? 'fällt' : 'steigt'], help: 'Fahr sie mit dem Finger nach, wie beim Lesen.' },
            { say: 'Das t siehst du sofort: Dort schneidet sie die y‑Achse.', line: 't = _', answer: whole(t), signs, help: 'Liegt der Schnittpunkt über oder unter der Null?' },
            { say: 'Geh von dort einen Schritt nach rechts. Wie weit geht es hinauf oder hinunter? Hinunter zählt minus.', line: 'm = _', answer: said(m), signs, help: Math.abs(m) < 1 ? 'Geh zwei Schritte nach rechts. Wie weit ist es dann, und wie viel bei einem?' : 'Zähl die Kästchen nach oben oder nach unten.' },
            { say: 'Setz beides ein: erst m vor das x, dann t dahinter.', line: 'y = _', answer: line(m, t), wrong: lineWrong(m, t), help: 'Die Steigung gehört zum x, der Schnittpunkt steht allein.' },
        ],
        alone: { draw: curve('line', [k, s]), line: 'y = _', answer: line(k, s), wrong: lineWrong(k, s), help: 'Lies zuerst an der y‑Achse ab, dann geh einen Schritt nach rechts.' },
    };
}

export function nearerAndNearer(random) {
    const draw = () => [far(random, 3), far(random, 2)], [a, b] = draw(), [c, d] = draw(), at = (name, value) => `${name} = ${whole(value)}`;
    return {
        key: `${a},${b}`,
        steps: [
            { say: 'An einer Stelle reißt der Graph ab und geht steil nach oben und nach unten. Bei welchem x ist das?', draw: curve('pole', [a, b], { ask: 'x' }), line: 'x = _', answer: whole(a), signs, help: 'Lies auf der x‑Achse ab, zwischen den beiden Ästen.' },
            { say: 'Er schmiegt sich dort an eine Gerade, seine Asymptote. Steht sie aufrecht oder liegt sie quer?', line: `${at('x', a)}: _`, answer: 'senkrecht', wrong: ['waagrecht'], help: 'Alle Punkte mit demselben x liegen übereinander.' },
            { say: 'Jetzt geh weit nach rechts und weit nach links. Welchem y kommt der Graph immer näher?', draw: curve('pole', [a, b], { ask: 'y' }), line: 'y = _', answer: whole(b), signs, help: 'Lies auf der y‑Achse ab, auf welcher Höhe er flach ausläuft.' },
            { say: 'Welche der beiden ist also die waagrechte Asymptote?', line: 'waagrecht: _', answer: at('y', b), wrong: [at('x', a), at('y', -b)], help: 'Waagrecht heißt: überall gleich hoch.' },
        ],
        alone: { draw: curve('pole', [c, d], { ask: 'x' }), line: 'senkrecht: _', answer: at('x', c), wrong: [at('x', -c), at('y', d)], help: 'Wo reißt der Graph ab?' },
    };
}

export function vertexFirst(random) {
    const draw = () => { const side = integer(random, 0, 1) ? 1 : -1; return [side, far(random, 3), pick(random, [-2, -1, 1]) * side]; }, [side, a, b] = draw(), last = draw(), wrong = ([s, u, v]) => [parabola(s, -u, v), parabola(-s, u, v)];
    return {
        key: `${side},${a},${b}`,
        steps: [
            { say: 'Such zuerst den Scheitel, den höchsten oder tiefsten Punkt. Wie heißt sein x‑Wert?', draw: curve('parabola', [side, a, b]), line: 'x = _', answer: whole(a), signs, help: 'Geh vom Scheitel senkrecht zur x‑Achse.' },
            { say: 'Und sein y‑Wert?', line: 'y = _', answer: whole(b), signs, help: 'Geh vom Scheitel waagrecht zur y‑Achse.' },
            { say: 'In der Klammer muss beim Scheitel 0 herauskommen. Welche passt?', line: `0 bei x = ${whole(a)}: _`, answer: `(x${a < 0 ? ' +' : ` ${MINUS}`} ${Math.abs(a)})²`, wrong: [`(x${a < 0 ? ` ${MINUS}` : ' +'} ${Math.abs(a)})²`], help: `Setz x = ${whole(a)} ein.` },
            { say: 'Nach oben offen: plus vor der Klammer. Nach unten offen: minus.', line: 'offen nach _', answer: side > 0 ? 'oben' : 'unten', wrong: [side > 0 ? 'unten' : 'oben'], help: 'Wohin gehen die beiden Arme?' },
            { say: 'Hinter die Klammer kommt noch der y‑Wert. Setz alles zusammen!', line: 'y = _', answer: parabola(side, a, b), wrong: wrong([side, a, b]), help: 'Prüf die Klammer und das Vorzeichen davor.' },
        ],
        alone: { draw: curve('parabola', last), line: 'y = _', answer: parabola(...last), wrong: wrong(last), help: 'Erst der Scheitel, dann schau, wohin sie offen ist.' },
    };
}

// by the quarters of a wave it is ahead of sin(x)
const STARTS = ['Höhe, Mitte, Länge und der Wert bei x = 0 verraten den Term.', 'Und bei x = 0? Dort ist sie ganz oben. Bei sin(x) wäre sie dort in der Mitte.', 'Rechts von x = 0 geht sie zuerst nach unten. Bei sin(x) ginge es dort nach oben.', 'Und bei x = 0? Dort ist sie ganz unten. Bei sin(x) wäre sie dort in der Mitte.'];
export function highMiddleLong(random) {
    const [one, last] = shuffled(random, WAVES.filter(({ term }) => term !== 'sin(x)')), // that one the others are compared with
        wrong = ({ term }) => shuffled(random, WAVES.filter((other) => other.term !== term)).slice(0, 2).map((other) => other.term), [high, fast, up, ahead] = one.numbers;
    return {
        key: one.term,
        steps: [
            { say: 'Eine Sinuskurve schwingt auf und ab. Wie hoch kommt sie?', draw: curve('wave', one.numbers), line: 'höchstes y = _', answer: whole(up + high), signs, help: 'Lies an der y‑Achse ab, wo die Berge enden.' },
            { say: 'Und wie tief?', line: 'tiefstes y = _', answer: whole(up - high), signs, help: 'Lies an der y‑Achse ab, wo die Täler enden.' },
            { say: 'Die Kurve sin(x) schwingt um die Null. Auf welcher Höhe liegt hier die Mitte?', line: 'Mitte: y = _', answer: whole(up), signs, help: 'Die Mitte liegt genau zwischen dem höchsten und dem tiefsten Wert.' },
            { say: 'Eine ganze Welle von sin(x) ist 2π lang, von Berg zu Berg. Wie lang ist sie hier?', line: 'eine Welle: _', answer: fast > 1 ? 'π' : '2π', wrong: [fast > 1 ? '2π' : 'π'], help: 'Such zwei Berge nebeneinander und lies an der x‑Achse ab.' },
            { say: STARTS[ahead], line: 'y = _', answer: one.term, wrong: wrong(one), help: 'Vergleich Höhe, Mitte und Länge mit sin(x).' },
        ],
        alone: { draw: curve('wave', last.numbers), line: 'y = _', answer: last.term, wrong: wrong(last), help: 'Vergleich den höchsten Wert, die Mitte, die Länge einer Welle und die Höhe bei x = 0.' },
    };
}

/** The slope at a point is the slope of the tangent there. */
export function oneStepAlongTheTangent(random) {
    const draw = (m) => ({ p: integer(random, -3, 3), numbers: [integer(random, -1, 1), m, pick(random, [-1, 1]) * (Math.abs(m) > 1 ? 1 : 0.5)] }), [m, k] = shuffled(random, [-2, -1, -0.5, 0.5, 1, 2]), one = draw(m), last = draw(k), touched = ({ p, numbers }) => curve('touched', [p, ...numbers]), f = ({ p }) => `f′(${whole(p)})`;
    return {
        key: `${one.p},${one.numbers}`,
        steps: [
            { say: 'Die rote Gerade berührt den Graphen im Punkt P. Lies seinen x‑Wert ab.', draw: touched(one), line: 'x = _', answer: whole(one.p), signs, help: 'Geh von P senkrecht zur x‑Achse.' },
            { say: 'Dort ist der Graph genau so steil wie die Tangente. Steigt sie oder fällt sie?', line: 'Sie _', answer: m > 0 ? 'steigt' : 'fällt', wrong: [m > 0 ? 'fällt' : 'steigt'], help: 'Lies von links nach rechts.' },
            ...(Math.abs(m) < 1 ? [ // half a square is hard to read, and two steps of a steep one lead off the paper
                { say: 'Geh auf der Tangente zwei Schritte nach rechts. Um wie viel geht es hinauf? Hinunter zählt minus.', line: 'bei zwei Schritten: _', answer: whole(2 * m), signs, help: 'Zähl die Kästchen nach oben oder nach unten.' },
                { say: 'Bei einem Schritt ist es die Hälfte. Das ist die Ableitung an dieser Stelle.', line: `${f(one)} = _`, answer: said(m), signs, help: `Teil ${whole(2 * m)} durch 2.` },
            ] : [{ say: `Geh auf der Tangente einen Schritt nach rechts. Wie weit hinauf? Das ist ${f(one)}. Hinunter zählt minus.`, line: `${f(one)} = _`, answer: said(m), signs, help: 'Zähl die Kästchen nach oben oder nach unten.' }]),
        ],
        alone: { draw: touched(last), line: `${f(last)} = _`, answer: said(k), signs, help: 'Geh auf der roten Geraden nach rechts bis zur nächsten Ecke eines Kästchens. Teile den Weg hinauf durch den Weg nach rechts.' },
    };
}
