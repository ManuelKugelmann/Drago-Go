// Colours of one dragon: the category colour, nudged per individual so no two look the same.

const HUE_SPREAD = 36; // degrees an individual may drift from its category colour

function hexToHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  if (max === min) return { hue: 0, sat: 0, light: light * 100 };
  const range = max - min;
  const sat = range / (1 - Math.abs(2 * light - 1));
  const sector = max === r ? ((g - b) / range) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { hue: sector * 60, sat: sat * 100, light: light * 100 };
}

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const hsl = (hue, sat, light) => `hsl(${Math.round(((hue % 360) + 360) % 360)} ${Math.round(sat)}% ${Math.round(light)}%)`;

// categoryColor: '#rrggbb'. chance: () => 0..1.
export function palette(categoryColor, chance) {
  const base = hexToHsl(categoryColor);
  const hue = base.hue + (chance() - 0.5) * HUE_SPREAD;
  const sat = clamp(base.sat + (chance() - 0.5) * 20, 40, 85);
  const light = clamp(base.light + (chance() - 0.5) * 12, 52, 76);
  return {
    body: hsl(hue, sat, light),
    belly: hsl(hue + 25, sat * 0.6, Math.min(light + 20, 93)),
    wing: hsl(hue - 22, sat, light - 12),
    accent: hsl(hue + 40, 75, 82),
    spot: hsl(hue, sat, light - 14),
    line: hsl(hue, sat * 0.6, 22),
  };
}
