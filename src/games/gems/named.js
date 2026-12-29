// Why stones go, in words: what the stones of a line have in common. Pure.
// "Drei Adjektive: groß, klein, neu" | "4+2, 9−3 und 2·3: alle ergeben 6" | "5·5 ergibt 25" | "8 + 5 + 7 = 20"
const COUNT = ['', '', '', 'Drei', 'Vier', 'Fünf', 'Sechs'];

/** How what is laid is called: the number, the number as a word in the dragon's language, or the kind of word. */
export const nameOf = (board, laid) => board.classes.find((cls) => cls.value === laid)?.name ?? laid;

/** lines: [{ cells, laid }] of one group (rules.js); cells: the stones of the board, { text }. Equal stones are written once. */
export function nameOfLines(lines, cells, board) {
    if (board.mode === 'sums' || board.mode === 'pairs') return lines.slice(0, 2).map((line) => `${line.cells.map((cell) => cells[cell].text).join(' + ')} = ${line.laid}`).join(' · ');
    const groups = new Map(); // what is laid -> its stones
    for (const line of lines) groups.set(line.laid, new Set([...(groups.get(line.laid) ?? []), ...line.cells]));
    return [...groups].slice(0, 2).map(([laid, stones]) => {
        const texts = [...new Set([...stones].map((cell) => cells[cell].text))], name = nameOf(board, laid);
        if (board.mode === 'words') return `${COUNT[stones.size] ?? stones.size} ${board.by === 'article' ? `mit „${laid}“` : name}: ${texts.join(', ')}`;
        if (texts.length > 1) return `${texts.slice(0, -1).join(texts.some((text) => text.includes(',')) ? '; ' : ', ')} und ${texts.at(-1)}: alle ergeben ${name}`; // 3/6; 0,5 und 50 %
        return /\D/.test(texts[0]) && texts[0] !== name ? `${texts[0]} ergibt ${name}` : `${COUNT[stones.size] ?? stones.size} Steine mit ${texts[0]}`;
    }).join(' · ');
}
