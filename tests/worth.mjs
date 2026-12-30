// What a choice of a maths task is worth, if it can be reckoned: numbers, fractions, products, powers, roots, terms in x. Else null.
const UPS = '⁰¹²³⁴⁵⁶⁷⁸⁹', KNOWN = /^(Math\.sqrt|[-+*/().\dx])+$/;

export function worth(text, x) {
    const reckoned = String(text).replace(/[\u00a0\u202f ]/g, '').replace(/%$/, '').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/(\d)\.(\d{3})/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2')
        .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (up) => `**(${up.startsWith('⁻') ? '-' : ''}${[...up.replace('⁻', '')].map((digit) => UPS.indexOf(digit)).join('')})`)
        .replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/√\(/g, 'Math.sqrt(').replace(/π/g, `(${Math.PI})`)
        .replace(/([\d)])(?=x|\(|Math)/g, '$1*').replace(/x(?=[(\dx]|Math)/g, 'x*').replace(/\)(?=\d)/g, ')*')
        .replace(/(^|[(*/+-])-(\d+(?:\.\d+)?|x)\*\*/g, '$1(-1)*$2**');
    if (!KNOWN.test(reckoned)) return null;
    try {
        const found = Function('x', `"use strict"; return ${reckoned}`)(x);
        return Number.isFinite(found) ? found : null;
    } catch {
        return null; // as ": 5", what is done on both sides of an equation
    }
}

/** Whether two choices are worth the same for every x. */
export const alike = (one, other) => [1.37, 2.61, 4.9].every((x) => {
    const [a, b] = [worth(one, x), worth(other, x)];
    return a !== null && b !== null && Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
});
