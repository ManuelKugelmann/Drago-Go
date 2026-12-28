// The same mess every time: a number from 0 up to 1 for any number, without a die. For plants, flecks and strokes that have to
// be where they were in the picture before.
export const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };
