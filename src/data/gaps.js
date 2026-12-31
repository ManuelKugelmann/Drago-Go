/** Rows of sentences with a gap: from: the grade from which they are asked; rows: { rule (data/tasks/rules.js): 'sentence/right/wrong/wrong|…' }. Only one of the three may make a sentence that says something. Pure. */
export const gaps = (from, rows) => Object.entries(rows).flatMap(([rule, list]) => list.split('|').map((row) => {
    const [text, ...forms] = row.split('/');
    return { from, text, forms, rule };
}));
