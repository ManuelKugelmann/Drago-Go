// Small SVG builders for the garden drawings. Every shape is drawn around 0,0 = where it stands on the ground.
const n = (value) => Math.round(value * 10) / 10;

export const ellipse = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${more}/>`;
export const circle = (cx, cy, r, fill, more = '') => ellipse(cx, cy, r, r, fill, more);
export const rect = (x, y, width, height, fill, round = 0, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${round}" fill="${fill}"${more}/>`;
export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
export const line = (d, stroke, width, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/** `count` copies of draw(i, t) with t running from 0 to 1. */
export const each = (count, draw) => Array.from({ length: count }, (_, i) => draw(i, count > 1 ? i / (count - 1) : 0)).join('');
export const SHADOW = 'url(#garden-shade)';
/** What a picture with shade in it needs: dark where the thing touches the ground, nothing at its rim. Its colour is that of the ground (--shade in garden.css). */
export const SHADE = '<defs><radialGradient id="garden-shade"><stop style="stop-color:rgb(var(--shade, 20 50 30))" stop-opacity="0.5"/><stop offset="0.55" style="stop-color:rgb(var(--shade, 20 50 30))" stop-opacity="0.26"/><stop offset="1" style="stop-color:rgb(var(--shade, 20 50 30))" stop-opacity="0"/></radialGradient></defs>';
/** The shade of a thing that touches the ground so wide (rx) and deep (ry). */
export const shade = (cx, cy, rx, ry) => ellipse(cx, cy, rx * 1.2, ry * 1.4, SHADOW);
export const WOOD = '#8a5a2c';
export const LEAF = '#4f9a4a';
