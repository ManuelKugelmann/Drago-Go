// How words are put together, said after a miss (src/tasks/word-why.js).
export const COMPOUND_TIPS = {
    same: 'Hier kommen die zwei Wörter einfach zusammen: „{made}“.',
    more: 'Zwischen die zwei Wörter kommt „{letters}“: „{made}“.',
    less: 'Vom ersten Wort fällt hinten „{letters}“ weg: „{made}“.',
    many: 'Vorne steht hier die Mehrzahl „{many}“: „{made}“.'
};

export const FAMILY_TIPS = {
    whole: 'In „{other}“ steckt „{word}“.',
    inside: 'In „{other}“ steckt „{stem}“, der Wortstamm von „{word}“.',
    vowel: 'Der Wortstamm bleibt, nur aus „{before}“ wird „{after}“: „{word}“, „{other}“.',
    changed: '„{word}“ und „{other}“ gehören zusammen, auch wenn der Wortstamm anders klingt.'
};

export const NUMBER_TIPS = {
    teen: ' Das „teen“ sagt: 10 und noch {ones}.',
    tens: ' Das „ty“ sagt: {ones} Zehner.',
    both: ' „{tensWord}“ ist {tens}, „{onesWord}“ ist {ones}.'
};
