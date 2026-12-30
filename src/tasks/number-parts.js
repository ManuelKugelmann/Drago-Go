// What a whole number is made of: the letters of the Romans, its divisors. Pure.
const LETTERS = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
/** 1888 -> 'MDCCCLXXXVIII' */
export const roman = (value) => { let left = value, text = ''; for (const [size, letters] of LETTERS) while (left >= size) { text += letters; left -= size; } return text; };
/** 44 -> [[40, 'XL'], [4, 'IV']]: digit by digit, as it is written. */
export const romanParts = (value) => [...String(value)].map((digit, i, all) => Number(digit) * 10 ** (all.length - 1 - i)).filter(Boolean).map((part) => [part, roman(part)]);

/** 12 -> [1, 2, 3, 4, 6, 12] */
export const divisorsOf = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((one) => n % one === 0);
