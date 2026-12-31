// Words by what they are about, as rows: 'Heft=exercise book|Pokal=trophy/cup'. Behind a stroke stands another word that is right, too, and so never dealt as a wrong answer.
/** field: the language, as in words.js. -> (from: class, id, name, rows) -> { id, grade, name, words } */
export const themeIn = (field) => (from, id, name, rows) => ({
    id, grade: from, name, words: rows.split('|').map((row) => {
        const [de, text] = row.split('='), [word, ...also] = text.split('/');
        return { de, [field]: word, from, theme: id, ...(also.length ? { also: { [field]: also } } : {}) };
    }),
});
