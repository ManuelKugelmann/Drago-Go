// The paint tones of one dragon, derived from its six palette colours.
import { hex, mixc } from './math.js';

const WHITE = [255, 255, 255];
const LIGHTER = 0.55; // a lighter dragon keeps a strong skin colour instead of turning pastel

// Turns the hue of an [r, g, b] colour by `degrees`, keeping its brightness.
function turnHue(color, degrees) {
    const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), [r, g, b] = color;
    return [
        r * (0.299 + 0.701 * c + 0.168 * s) + g * (0.587 - 0.587 * c + 0.33 * s) + b * (0.114 - 0.114 * c - 0.497 * s),
        r * (0.299 - 0.299 * c - 0.328 * s) + g * (0.587 + 0.413 * c + 0.035 * s) + b * (0.114 - 0.114 * c + 0.292 * s),
        r * (0.299 - 0.3 * c + 1.25 * s) + g * (0.587 - 0.588 * c - 1.05 * s) + b * (0.114 + 0.886 * c - 0.203 * s),
    ].map((v) => Math.min(255, Math.max(0, v)));
}

// palette: { body, belly, wing, accent, line, iris } as '#rrggbb'. hueShift: degrees for this species and individual.
// tone: -1..1 makes skin and wings darker or lighter, so grey dragons differ too.
// -> { rgb, rgbS (shade), rgbL (light), rgbD (deep shade) }, each a table of [r, g, b].
export function rigColors(palette, hueShift, tone) {
    const c = {};
    for (const k in palette) c[k] = turnHue(hex(palette[k]), hueShift);
    for (const k of ['body', 'wing']) c[k] = mixc(c[k], tone > 0 ? WHITE : c.line, Math.abs(tone) * (tone > 0 ? LIGHTER : 1));
    c.shade = mixc(c.body, c.line, 0.3); c.light = mixc(c.body, WHITE, 0.24); c.wingIn = mixc(c.wing, c.line, 0.22);
    c.edge = mixc(c.line, mixc(c.body, [20, 0, 40], 0.62), 0.5); c.seam = mixc(c.body, c.line, 0.5); c.jaw = mixc(c.body, c.line, 0.16); c.claw = mixc(c.belly, WHITE, 0.45); c.irisD = mixc(c.iris, c.line, 0.5);
    const rgbS = {}, rgbL = {}, rgbD = {};
    for (const k in c) {
        rgbS[k] = mixc(mixc(c[k], c.line, 0.34), [70, 60, 150], 0.14);
        rgbL[k] = mixc(c[k], [255, 250, 235], 0.32);
        rgbD[k] = mixc(rgbS[k], c.line, 0.42);
    }
    return { rgb: c, rgbS, rgbL, rgbD };
}
