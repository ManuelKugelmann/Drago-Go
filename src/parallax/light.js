// The light of the hour on painted layers of the page, as a colour filter: [r, g, b, faded] as in data/light.js.

const LUMA = [0.3, 0.59, 0.11]; // how bright each colour looks

/** -> the 20 numbers of an feColorMatrix. Pure. */
export const matrixOf = ([r, g, b, faded = 0]) => [
    ...[r, g, b].flatMap((part, row) => [...LUMA.map((share, i) => part * (faded * share + (row === i ? 1 - faded : 0))), 0, 0]),
    0, 0, 0, 1, 0,
];

/** Hangs the filters { [name]: light } into the screen; its CSS finds each as var(--light-<name>). */
export function hangLights(screen, lights) {
    const filters = Object.entries(lights).map(([name, light]) => `<filter id="light-${name}" color-interpolation-filters="sRGB"><feColorMatrix values="${matrixOf(light).map((n) => n.toFixed(3)).join(' ')}"/></filter>`);
    screen.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${filters.join('')}</svg>`);
    for (const name of Object.keys(lights)) screen.style.setProperty(`--light-${name}`, `url(#light-${name})`);
}
