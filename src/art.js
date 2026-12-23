// Painted background pictures (public/art/, made with scripts/gen-art.mjs).
// Every screen keeps its own colour gradient underneath, so it also works without the picture.

/** Address of a picture, e.g. artPath('garden'). */
export function artPath(name) {
    return `${import.meta.env.BASE_URL}art/${name}.webp`;
}

/** Address of the numbers that belong to a picture, e.g. numbersPath('deep/forest'). */
export const numbersPath = (name) => `${import.meta.env.BASE_URL}art/${name}.json`;

/** CSS value for a picture, e.g. artUrl('encounter-ice'). */
export function artUrl(name) {
    return `url("${artPath(name)}")`;
}

/** Puts a picture behind an element: sets the CSS variable --art that the stylesheets use. */
export function setArt(element, name) {
    element.style.setProperty('--art', artUrl(name));
}
