// Painted background pictures (public/art/, made with scripts/gen-art.mjs).
// Every screen keeps its own colour gradient underneath, so it also works without the picture.

/** CSS value for a picture, e.g. artUrl('encounter-ice'). */
export function artUrl(name) {
    return `url("${import.meta.env.BASE_URL}art/${name}.webp")`;
}

/** Puts a picture behind an element: sets the CSS variable --art that the stylesheets use. */
export function setArt(element, name) {
    element.style.setProperty('--art', artUrl(name));
}
