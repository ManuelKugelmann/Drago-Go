// Lessons of classes 2 to 6 about squares, matches, rods and cubes that are drawn (tasks/maths-space.js, maths-seen.js: what stands in the drawings). Pure.
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { cubeNet } from '../../tasks/maths-space.js';

const shown = (seen, solved = false) => ({ seen, solved });
const sum = (numbers) => numbers.reduce((all, one) => all + one, 0);

/** Three rows of squares, one on the other, none longer than the one under it. */
function laid(random) {
    const wide = integer(random, 4, 6), middle = integer(random, 2, wide - 1), top = integer(random, 1, middle), shift = integer(random, 0, wide - middle), rows = [[shift + integer(random, 0, middle - top), top], [shift, middle], [0, wide]];
    return { rows, many: rows.map(([, one]) => one), wide };
}

export function rowByRow(random) {
    const { rows, many: [a, b, c] } = laid(random), last = laid(random), squares = (of) => shown({ kind: 'squares', rows: of, around: false });
    return {
        key: `${a},${b},${c}`,
        steps: [
            { say: 'Wie groß ist die Figur? Zähl Reihe für Reihe, dann vergisst du kein Kästchen. Die oberste zuerst!', draw: squares(rows), line: 'oben: _', answer: a, help: 'Bleib in der obersten Reihe.' },
            { say: 'Jetzt die Reihe in der Mitte.', line: 'Mitte: _', answer: b, help: 'Fang links an und zähl bis zum Rand.' },
            { say: 'Und die unterste.', line: 'unten: _', answer: c, help: 'Fang links an und zähl bis zum Rand.' },
            { say: 'Zähl die drei Reihen zusammen.', line: `${a} + ${b} + ${c} = _`, answer: a + b + c, help: 'Rechne erst zwei Reihen zusammen. Dann kommt die dritte dazu.' },
        ],
        alone: { draw: squares(last.rows), line: 'Kästchen: _', answer: sum(last.many), help: 'Zähl Reihe für Reihe und dann alles zusammen.' },
    };
}

export function onceAroundWithMatches(random) {
    const { rows, wide } = laid(random), last = laid(random), high = rows.length, matches = (of) => shown({ kind: 'squares', rows: of, around: true });
    return {
        key: rows.join(';'),
        steps: [
            { say: 'Außen herum liegen Hölzchen, jedes so lang wie ein Kästchen. Zähl die ganz unten.', draw: matches(rows), line: 'unten: _', answer: wide, help: 'Bleib bei der untersten Linie.' },
            { say: 'Schau von oben darauf: Auch auf den Stufen liegen welche quer. Wie viele sind das zusammen?', line: 'oben: _', answer: wide, help: 'Über jedem Kästchen der untersten Reihe liegt irgendwo eines quer.' },
            { say: 'Jetzt die aufrechten auf der linken Seite. Neben jeder Reihe steht eines.', line: 'links: _', answer: high, help: 'Wie viele Reihen liegen übereinander?' },
            { say: 'Rechts sind es genauso viele wie links. Zähl alles zusammen.', line: `${wide} + ${wide} + ${high} + ${high} = _`, answer: 2 * (wide + high), help: 'Rechne erst oben und unten zusammen, dann links und rechts.' },
        ],
        alone: { draw: matches(last.rows), line: 'Hölzchen: _', answer: 2 * (last.wide + high), help: 'Oben so viele wie unten, rechts so viele wie links.' },
    };
}

const RODS = [['Platten', 'Platte', 100], ['Stangen', 'Stange', 10], ['Würfel', 'Würfel', 1]];
/** What is made of ten and of a hundred cubes. */
export function platesRodsCubes(random, grade) {
    const draw = () => [grade > 2 ? integer(random, 1, 4) : 0, integer(random, 2, 9), integer(random, 1, 9)], [h, t, o] = draw(), last = draw(), blocks = ([hundreds, tens, ones], turned) => shown({ kind: 'blocks', hundreds, tens, ones, turned }), all = ([a, b, c]) => 100 * a + 10 * b + c;
    return {
        key: `${h}${t}${o}`,
        steps: [
            ...(h ? [{ say: 'Eine Platte ist aus 100 kleinen Würfeln. Wie viele Platten liegen hier?', draw: blocks([h, t, o], false), line: `${RODS[0][0]}: _`, answer: h, help: 'Sie liegen hintereinander. Zähl die Ecken, die herausschauen.' }] : []),
            { say: 'Eine Stange ist aus 10 kleinen Würfeln. Zähl die Stangen!', ...(!h && { draw: blocks([h, t, o], false) }), line: `${RODS[1][0]}: _`, answer: t, help: t > 5 ? 'Nach fünf Stangen kommt eine Lücke. Zähl von da aus weiter.' : 'Tipp jede Stange einmal an und zähl mit.' },
            { say: 'Und wie viele kleine Würfel liegen einzeln da?', line: `${RODS[2][0]}: _`, answer: o, help: 'Zähl nur die, die nicht in einer Stange stecken.' },
            { say: h ? 'Jede Platte zählt 100, jede Stange 10. Setz alles zusammen!' : 'Jede Stange zählt 10. Setz alles zusammen!', line: `${[...(h ? [100 * h] : []), 10 * t, o].join(' + ')} = _`, answer: all([h, t, o]), help: 'Jede Zahl bekommt ihren Platz: das Große vorn, die Einer hinten.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Gib acht: Die kleinen Würfel liegen diesmal vorn.', draw: blocks(last, true), line: 'Zahl: _', answer: all(last), help: 'Fang bei den größten Teilen an, egal wo sie liegen.' },
    };
}

/** Two rows of towers; those behind are never lower (maths-space.js: cubes). */
function towers(random) {
    const wide = integer(random, 2, 3), front = Array.from({ length: wide }, () => integer(random, 0, 2)); if (!sum(front)) front[0] = 1;
    return { wide, front, back: front.map((one, n) => Math.max(1, one, front[n + 1] ?? 0) + integer(random, 0, 1)) };
}
const building = ({ front, back }, ask, solved = false) => shown({ kind: 'building', towers: [front, back], ask }, solved);

/** Class 2: seen from right above, a tower is one square. */
export function onlyTheLids(random) {
    const one = towers(random), last = towers(random), stands = (of) => of.front.filter(Boolean).length;
    return {
        key: [...one.front, ...one.back].join(','),
        steps: [
            { say: 'Du fliegst über diese Türme. Von jedem siehst du nur den Deckel. Wie viele stehen hinten?', draw: building(one, 'above'), line: 'hinten: _', answer: one.wide, help: 'Zähl die Türme der hinteren Reihe, egal wie hoch sie sind.' },
            { say: 'Und wie viele stehen vorn?', line: 'vorn: _', answer: stands(one), help: 'Wo vorn kein Würfel liegt, steht kein Turm.' },
            { say: 'Jeder Deckel ist von oben ein Quadrat. Wie viele siehst du?', draw: building(one, 'above', true), line: `${one.wide} + ${stands(one)} = _`, answer: one.wide + stands(one), help: 'Zähl die hellen Deckel im Bild.' },
        ],
        alone: { draw: building(last, 'above'), line: 'Quadrate von oben: _', answer: last.wide + stands(last), help: 'Zähl die Türme, nicht die Würfel.' },
    };
}

/** Class 3: cubes counted tower by tower, those behind first. */
export function towerByTower(random) {
    const one = towers(random), last = towers(random), [behind, before] = [sum(one.back), sum(one.front)];
    return {
        key: [...one.front, ...one.back].join(','),
        steps: [
            { say: 'Zähl Turm für Turm, hinten zuerst! Der Deckel verrät, wie viele Würfel darunter stecken.', draw: building(one, 'all'), line: 'hinten: _', answer: behind, help: 'Auch hinter den vorderen Würfeln stehen welche: Ein Deckel schwebt nicht.' },
            { say: 'Jetzt die vordere Reihe.', line: 'vorn: _', answer: before, help: 'Vor diesen Türmen steht nichts. Du siehst jeden Würfel von vorn.' },
            { say: 'Zusammen!', line: `${behind} + ${before} = _`, answer: behind + before, help: 'Zähl von der größeren Zahl aus weiter.' },
        ],
        alone: { draw: building(last, 'all'), line: 'Würfel: _', answer: sum(last.back) + sum(last.front), help: 'Zähl Turm für Turm, zuerst hinten.' },
    };
}

/** From class 4 on: a full block, layer by layer. */
export function layerOnLayer(random) {
    const draw = () => [integer(random, 2, 4), integer(random, 2, 3), integer(random, 2, 4)], [wide, deep, high] = draw(), [w, d, h] = draw(), block = (a, b, c) => shown({ kind: 'building', towers: Array.from({ length: b }, () => Array(a).fill(c)), ask: 'block' });
    return {
        key: `${wide},${deep},${high}`,
        steps: [
            { say: 'Du siehst hier nicht alle Würfel. Fang unten an: Wie viele liegen vorn nebeneinander?', draw: block(wide, deep, high), line: 'nebeneinander: _', answer: wide, help: 'Zähl die Würfel der untersten Reihe vorn.' },
            { say: 'Und wie viele solcher Reihen liegen hintereinander?', line: 'hintereinander: _', answer: deep, help: 'Schau auf die rechte Seite des Blocks.' },
            { say: 'So groß ist eine Schicht.', line: `${wide} · ${deep} = _`, answer: wide * deep, help: 'Rechne: Würfel in einer Reihe mal Anzahl der Reihen.' },
            { say: 'Wie viele Schichten liegen übereinander?', line: 'Schichten: _', answer: high, help: 'Zähl die Würfel von unten nach oben.' },
            { say: 'Jede Schicht hat gleich viele Würfel.', line: `${high} · ${wide * deep} = _`, answer: high * wide * deep, help: 'Nimm die Schicht so oft, wie sie da liegt.' },
        ],
        alone: { draw: block(w, d, h), line: 'Würfel: _', answer: w * d * h, help: 'Erst eine Schicht, dann mal so viele Schichten.' },
    };
}

/** A net out of the tasks that fits. */
function netWhere(random, fits) {
    for (;;) { const task = cubeNet(random); if (fits(task.seen, task.answer)) return task; }
}
/** Which field comes to lie opposite. */
export function twoStepsOn(random) {
    const one = netWhere(random, ({ blue }) => blue !== null), last = netWhere(random, ({ blue }) => blue !== null), wrong = (task) => task.choices.filter((name) => name !== task.answer);
    return {
        key: `${one.seen.cells.join(';')} ${one.seen.blue}`,
        steps: [
            { say: 'Das wird ein Würfel. Blau bleibt am Boden, das Feld daneben klappt hoch. Wohin kommt es?', draw: shown(one.seen), line: 'das Feld daneben: _', answer: 'an die Seite', wrong: ['als Deckel obendrauf'], help: 'Es hängt mit einer Kante am Boden fest.', once: true },
            { say: 'Das nächste in derselben Reihe klappt noch einmal um. Wohin kommt das?', line: 'das übernächste: _', answer: 'als Deckel obendrauf', wrong: ['an die Seite'], help: 'Falte es in Gedanken: hoch und dann noch einmal um.', once: true },
            { say: 'Geh also vom blauen Feld zwei Schritte geradeaus. Bei welchem Buchstaben kommst du an?', line: 'gegenüber von Blau: _', answer: one.answer, wrong: wrong(one), help: 'Bleib in einer Reihe: ein Feld überspringen, dann bist du da.' },
        ],
        alone: { draw: shown(last.seen), line: 'gegenüber von Blau: _', answer: last.answer, wrong: wrong(last), help: 'Zwei Schritte geradeaus in einer Reihe.' },
    };
}

const CUBE = 'Würfel', BOX = 'Quader';
/** Cube or cuboid: six fields, and how they look. */
export function sixFields(random) {
    const any = ({ blue, twice }) => blue === null && !twice, one = netWhere(random, any), last = netWhere(random, any), said = (is) => (is ? ['ja', 'nein'] : ['nein', 'ja']), [alike, not] = said(one.answer === CUBE), other = (name) => (name === CUBE ? BOX : CUBE);
    return {
        key: one.seen.cells.join(';'),
        steps: [
            { say: 'Das ist ein Netz: ein Körper, auseinandergeklappt. Wie viele Felder hat es?', draw: shown(one.seen), line: 'Felder: _', answer: one.seen.cells.length, help: 'Zähl jedes Feld einmal, auch die am Rand.', once: true },
            { say: 'Jedes Feld wird eine Fläche des Körpers. Sind alle Felder gleich große Quadrate?', ...(one.answer && { draw: shown(one.seen) }), line: 'lauter gleiche Quadrate: _', answer: alike, wrong: [not], help: 'Such das größte und das kleinste Feld. Haben sie die gleiche Größe und die gleiche Form?' },
            { say: 'Welcher Körper wird es dann? Nimm den Namen, der am genauesten passt.', line: 'am genauesten: _', answer: one.answer, wrong: [other(one.answer), 'Pyramide'], help: 'Nur gleiche Quadrate oder auch Rechtecke? Danach richtet sich der Name.' },
        ],
        alone: { say: 'Ganz allein: Welcher Körper wird aus diesem Netz?', draw: shown(last.seen), line: 'am genauesten: _', answer: last.answer, wrong: [other(last.answer), 'Pyramide'], help: 'Schau, ob alle Felder gleich sind.' },
    };
}

const SCALES = [{ from: 3, says: '2:1', by: 2 }, { from: 4, says: '3:1', by: 3 }, { from: 4, says: '1:2', by: 1 / 2 }];
/** Drawn larger and smaller: every side by the same. */
export function everySide(random, grade) {
    const { says, by } = pick(random, SCALES.filter(({ from }) => from <= grade)), form = () => { const [wide, high] = [2 * integer(random, 2, 3), 2 * integer(random, 1, 2)], [side, long] = shuffled(random, [['wide', wide], ['high', high]])[0]; return { long, draw: shown({ kind: 'enlarged', wide, high, cut: [integer(random, 1, wide - 1), integer(random, 1, high - 1)], side }) }; }, one = form(), last = form(), small = by < 1;
    return {
        key: `${says},${one.long}`,
        given: `Maßstab ${says}`,
        keep: 1,
        steps: [
            { say: 'Vorn steht die neue Zeichnung, hinten die alte. Wird die Figur größer oder kleiner?', draw: one.draw, line: 'Sie wird _', answer: small ? 'kleiner' : 'größer', wrong: [small ? 'größer' : 'kleiner'], help: small ? 'Vorn steht die 1, hinten die 2: Aus 2 Kästchen wird nur 1.' : `Vorn steht die ${by}, hinten die 1: Aus 1 Kästchen werden ${by}.` },
            { say: 'Miss die rote Seite.', line: 'Kästchen: _', answer: one.long, help: 'Zähl die Kästchen, an denen sie entlanggeht.' },
            { say: small ? 'Jede Seite wird halb so lang.' : `Jede Seite wird ${by}-mal so lang.`, line: small ? `${one.long} : 2 = _` : `${by} · ${one.long} = _`, answer: one.long * by, help: small ? 'Teil die Kästchen in zwei gleiche Hälften.' : `Leg die Seite in Gedanken ${by}-mal hintereinander.` },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie lang wird die rote Seite?', draw: last.draw, line: 'neue Länge: _ Kästchen', answer: last.long * by, help: small ? 'Miss sie und nimm die Hälfte.' : `Miss sie und rechne mal ${by}.` },
    };
}
