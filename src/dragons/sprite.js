// Code-drawn dragon. The species sets the build (horns, wings, back spikes), the category sets the
// colour family and the tail tip, the individual seed sets colours, proportions and spots.
import { CATEGORIES } from '../data/dragons.js';
import { seeded, hashText } from './random.js';
import { palette } from './palette.js';

const FALLBACK_COLOR = '#b9a7e6';
const TAIL_END = { x: 8, y: 72 };
const TAIL_BEND = '12 93';

// Drawn around 0,0 pointing left; turned upright at the tail end.
const TAIL_TIPS = {
  ice: 'M0 -7L-9 0L0 7L5 0Z',
  desert: 'M-10 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
  forest: 'M5 0Q-2 -10 -11 0Q-2 10 5 0Z',
  water: 'M4 0L-9 -9Q-5 0 -9 9Z',
  fire: 'M5 4Q-3 8 -8 2Q-4 1 -11 -8Q-1 -8 5 -3Z',
  mountain: 'M4 -5L-4 -7L-9 0L-4 7L4 5Z',
};
const PLAIN_TIP = 'M4 0L-8 -6L-8 6Z';

const HORNS = [
  (x, y, lean) => `M${n(x - 4)} ${n(y + 3)}L${n(x + lean)} ${n(y - 11)}L${n(x + 4)} ${n(y + 3)}Z`,
  (x, y) => `M${n(x - 4.5)} ${n(y - 1)}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0`,
  (x, y, lean) =>
    `M${n(x - 4)} ${n(y + 3)}Q${n(x - 6 + lean)} ${n(y - 12)} ${n(x + 5 + lean)} ${n(y - 15)}Q${n(x + 1)} ${n(y - 8)} ${n(x + 4)} ${n(y + 3)}Z`,
];

const WINGS = ['M38 58L13 28L22 44L8 46L23 54L15 61Z', 'M38 58Q22 22 10 40Q9 56 38 58Z'];

const n = (value) => Math.round(value * 10) / 10;
const between = (chance, low, high) => low + chance() * (high - low);
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const ellipse = (cx, cy, rx, ry, fill, more = '') =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${more}/>`;

function backSpikes(count, body, fill) {
  let spikes = '';
  for (let i = 0; i < count; i++) {
    const angle = ((205 + i * 17) * Math.PI) / 180;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    const [x, y] = [body.x + dx * (body.rx - 1), body.y + dy * (body.ry - 1)];
    spikes += path(
      `M${n(x - dy * 3.5)} ${n(y + dx * 3.5)}L${n(x + dx * 7)} ${n(y + dy * 7)}L${n(x + dy * 3.5)} ${n(y - dx * 3.5)}Z`,
      fill,
    );
  }
  return spikes;
}

function spots(chance, body, fill) {
  let marks = '';
  for (let i = Math.floor(chance() * 4); i > 0; i--) {
    const x = body.x - between(chance, 4, body.rx - 5);
    const y = body.y - between(chance, 2, body.ry - 6);
    marks += ellipse(x, y, between(chance, 1.5, 3), between(chance, 1.5, 3), fill, ' stroke="none"');
  }
  return marks;
}

function bellyStripes(chance, body, stroke) {
  let stripes = '';
  for (let i = Math.floor(chance() * 4); i > 0; i--) {
    stripes += `<path d="M${n(body.x - 1)} ${n(body.y - 4 + i * 4.5)}q6 2.5 12 0" fill="none" stroke="${stroke}" stroke-width="1.4" opacity=".45"/>`;
  }
  return stripes;
}

function face(chance, head, colors) {
  const eye = between(chance, 5.5, 7);
  const look = between(chance, -1, 1.5);
  const eyes = [
    { x: head.x + 3, y: head.y - 4, r: eye },
    { x: head.x + 15, y: head.y - 5, r: eye * 0.8 },
  ];
  let parts = ellipse(head.x + 12, head.y + 10, 10, 7, colors.belly);
  parts += ellipse(head.x + 15, head.y + 7.5, 0.9, 0.9, colors.line, ' stroke="none"');
  parts += ellipse(head.x + 19, head.y + 7.5, 0.9, 0.9, colors.line, ' stroke="none"');
  parts += `<path d="M${n(head.x + 7)} ${n(head.y + 12)}q6 4 11 -1" fill="none"/>`;
  for (const { x, y, r } of eyes) {
    parts += ellipse(x, y, r, r, '#fff', ' stroke-width="1.8"');
    parts += ellipse(x + look, y + 0.8, r * 0.55, r * 0.6, colors.line, ' stroke="none"');
    parts += ellipse(x + look - r * 0.2, y - r * 0.25, r * 0.2, r * 0.2, '#fff', ' stroke="none"');
  }
  return parts + ellipse(head.x - 6, head.y + 9, 3.2, 2.4, '#ff9aa8', ' stroke="none" opacity=".6"');
}

// dragon: { seed, species, category, … }. size: edge length in px. Returns SVG markup, square, transparent.
export function dragonSvg(dragon, size) {
  const build = seeded(hashText(dragon.species));
  const chance = seeded((dragon.seed ^ hashText(dragon.species)) >>> 0);
  const hornStyle = HORNS[Math.floor(build() * HORNS.length)];
  const wingStyle = WINGS[Math.floor(build() * WINGS.length)];
  const spikeCount = Math.floor(build() * 5);

  const colors = palette(CATEGORIES[dragon.category]?.color ?? FALLBACK_COLOR, chance);
  const body = { x: 46, y: 66, rx: between(chance, 19, 23), ry: between(chance, 17, 20) };
  const head = { x: 58, y: 38, r: between(chance, 19, 22) };
  const wingSize = between(chance, 0.8, 1.15);
  const hornLean = between(chance, -3, 3);
  const tailTip = TAIL_TIPS[dragon.category] ?? PLAIN_TIP;

  const parts = [
    `<path d="M${n(body.x - body.rx + 6)} ${n(body.y + 8)}Q${TAIL_BEND} ${TAIL_END.x} ${TAIL_END.y}" fill="none" stroke-width="9"/>`,
    `<path d="M${n(body.x - body.rx + 6)} ${n(body.y + 8)}Q${TAIL_BEND} ${TAIL_END.x} ${TAIL_END.y}" fill="none" stroke="${colors.body}" stroke-width="5"/>`,
    `<path d="${tailTip}" fill="${colors.accent}" transform="translate(${TAIL_END.x} ${TAIL_END.y - 4}) rotate(90)"/>`,
    `<path d="${wingStyle}" fill="${colors.wing}" transform="translate(38 58) scale(${n(wingSize)}) translate(-38 -58)"/>`,
    backSpikes(spikeCount, body, colors.accent),
    ellipse(body.x - 9, body.y + body.ry, 6, 4, colors.body),
    ellipse(body.x + 9, body.y + body.ry, 6, 4, colors.body),
    ellipse(body.x, body.y, body.rx, body.ry, colors.body),
    ellipse(body.x + 5, body.y + 4, body.rx * 0.6, body.ry * 0.7, colors.belly, ' stroke="none"'),
    bellyStripes(chance, body, colors.spot),
    spots(chance, body, colors.spot),
    path(hornStyle(head.x - 8, head.y - head.r + 3, hornLean), colors.accent),
    path(hornStyle(head.x + 7, head.y - head.r + 2, hornLean), colors.accent),
    ellipse(head.x, head.y, head.r, head.r, colors.body),
    face(chance, head, colors),
  ];

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">` +
    `<g stroke="${colors.line}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${parts.join('')}</g></svg>`
  );
}
