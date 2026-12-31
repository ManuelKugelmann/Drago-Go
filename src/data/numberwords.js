// Numbers as words, for the languages a dragon can want: 1–20 and the tens to a hundred.
export const NUMBER_WORDS = {
    english: {
        1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
        11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen', 15: 'fifteen', 16: 'sixteen', 17: 'seventeen',
        18: 'eighteen', 19: 'nineteen', 20: 'twenty',
        30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'one hundred',
    },
    italian: {
        1: 'uno', 2: 'due', 3: 'tre', 4: 'quattro', 5: 'cinque', 6: 'sei', 7: 'sette', 8: 'otto', 9: 'nove', 10: 'dieci',
        11: 'undici', 12: 'dodici', 13: 'tredici', 14: 'quattordici', 15: 'quindici', 16: 'sedici', 17: 'diciassette',
        18: 'diciotto', 19: 'diciannove', 20: 'venti',
        30: 'trenta', 40: 'quaranta', 50: 'cinquanta', 60: 'sessanta', 70: 'settanta', 80: 'ottanta', 90: 'novanta', 100: 'cento',
    },
};

// Between the tens: English joins with a hyphen; Italian drops a vowel before uno and otto (ventuno, ventotto) and writes an accent on a last tre (ventitré).
const BETWEEN = {
    english: (tens, ones) => `${tens}-${ones}`,
    italian: (tens, ones) => (/^[uo]/.test(ones) ? tens.slice(0, -1) : tens) + (ones === 'tre' ? 'tré' : ones),
};
/** 28 -> 'twenty-eight', 'ventotto'; for 1 to 100. */
export function inWords(language, value) {
    const words = NUMBER_WORDS[language], ones = value % 10;
    return words[value] ?? BETWEEN[language](words[value - ones], words[ones]);
}
