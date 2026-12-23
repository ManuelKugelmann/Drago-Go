// Whether this phone asks for little movement. Everything that moves asks with every picture, so the question to the
// browser is made once; its answer stays up to date by itself.
let asked = null;

export function calm() {
    asked ??= globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false };
    return asked.matches;
}
