// "Schatzkarte": what is drawn on the island, as SVG markup: a few strokes of ink over a wash, round the middle of a square between four crossings, 36 px wide
// at the most. The light comes from the upper left: washes and fine strokes of shade lie on the right. Colours: treasure.css.
// The pen has a broad nib: every line is drawn twice, a little aside, so what runs down to the right, away from the light, is thick and the other way thin.
const drawn = (washes, ink, fine = '') => `${washes.map(([tone, d]) => `<path class="wash ${tone}" d="${d}"/>`).join('')}${['', ' transform="translate(0.75 -0.55)"'].map((aside) => `<path class="ink"${aside} d="${ink}"/>`).join('')}${fine && `<path class="ink fine" d="${fine}"/>`}`;
const star = (long, wide, turn) => [0, 90, 180, 270].map((quarter) => `<g transform="rotate(${quarter + turn})"><path class="wash pale" d="M0 0L${-wide} ${-wide}L0 ${-long}Z"/><path class="wash dark" d="M0 0L${wide} ${-wide}L0 ${-long}Z"/><path class="ink fine" d="M${-wide} ${-wide}L0 ${-long}L${wide} ${-wide}"/></g>`).join('');

/** Two of every kind, so that the same one does not stand beside itself. No stones and no single trees: those are landmarks. */
const DRAWN = {
    peaks: [
        drawn([['rock', 'M-19 12L-11-1L-7-4L-1-16L5-7L8-9L19 12Z'], ['shade', 'M-1-16L5-7L8-9L19 12H7L3 5L0 2L2-5Z'], ['pale', 'M-1-16L2.5-11L0.8-9L-1-11.5L-3-8.5L-4.6-9.4Z']], 'M-19 12L-11-1L-7-4L-1-16L5-7L8-9L19 12M-1-16L2-5L0 2L3 5L7 12', 'M3.5-7L9 3M5.5-5L12 7M3 1L8 10M9.5-4L15 7M-12 4L-14 9M-8 1L-10 6'),
        drawn([['rock', 'M-19 12L-9-10L-3-2L8-15L19 12Z'], ['shade', 'M-9-10L-3-2L-1 3L-3 12H-8L-6 3ZM8-15L19 12H9L11 4L7-3Z'], ['pale', 'M8-15L10.6-8.6L8.6-9.6L6.6-7L4.4-10.6Z']], 'M-19 12L-9-10L-3-2L8-15L19 12M8-15L7-3L11 4L9 12M-9-10L-6 3L-8 12M-3-2L-1 3L-3 12', 'M10-8L14 2M11-3L16 8M-7-5L-3 3M-5 1L-3 7M-14 5L-16 10M3-6L1-1'),
    ],
    hills: [
        drawn([['green', 'M-18 10Q-13-7-7-8Q-1-8 2 1Q5-13 10-13Q15-12 18 10Z'], ['shade', 'M-7-8Q-1-8 2 1L4 10H-3Q0-1-7-8ZM10-13Q15-12 18 10H11Q14-3 10-13Z']], 'M-18 10Q-13-7-7-8Q-1-8 2 1M-2 10Q4-13 10-13Q15-12 18 10', 'M-13 6Q-12 1-9-3M-3-3Q-1 2-1 6M-1-1Q1 3 1 7M12-8Q14-2 14 6M14-5Q16 2 16 8M6 4Q6-2 9-7'),
        drawn([['green', 'M-19 10Q-11-10-2-10Q6-9 9 1Q12-3 14-3Q17-2 19 10Z'], ['shade', 'M-2-10Q6-9 9 1L11 10H4Q4-3-2-10Z']], 'M-19 10Q-11-10-2-10Q6-9 11 10M8 2Q11-3 14-3Q17-2 19 10', 'M2-6Q6 0 6 8M5-4Q8 1 8 8M-13 5Q-11 0-8-4M15 0Q17 4 17 8'),
    ],
    dunes: [
        drawn([['sand', 'M-18 3Q-9-9 1-2Q6 4 12 1Q6 9-4 7Q-11 4-18 3Z'], ['dry', 'M-6-4Q-2-5 1-2Q6 4 12 1Q6 7 0 6Q3 1-6-4Z']], 'M-18 3Q-9-9 1-2Q6 4 13 0M-7 9Q3 1 11 6Q14 9 18 8', 'M-11 1Q-8-2-4-2M1 1Q3 4 3 6M4 3Q6 5 5 7'),
        drawn([['sand', 'M-16 7Q-5-8 5 0Q10 4 17 3Q9 10-2 9Z'], ['dry', 'M-2-3Q3-3 5 0Q10 4 17 3Q9 9 4 8Q6 2-2-3Z']], 'M-16 7Q-5-8 5 0Q10 4 17 3M-17-4Q-11-9-6-6', 'M6 3Q8 6 7 8M9 4Q11 6 10 8M-9 4Q-6 1-3 1'),
    ],
    grass: [
        drawn([['floor', 'M-15 7a16 4.5 0 1 0 32 0a16 4.5 0 1 0-32 0Z']], 'M-10 7Q-10 0-14-4M-8 7Q-8-2-7-7M-6 7Q-5 1-1-2M6 5Q6-1 3-4M8 5Q8-4 10-8M10 5Q11 0 15-2'),
        drawn([['floor', 'M-11 5a12 4 0 1 0 24 0a12 4 0 1 0-24 0Z']], 'M-3 5Q-4-2-8-5M-1 5Q-1-5 1-9M1 5Q2-1 7-4M9 7Q9 3 12 0'),
    ],
    lake: [drawn([['water', 'M-17 1Q-16-7-5-7Q2-10 10-6Q18-4 17 2Q15 8 5 8Q-2 11-10 8Q-17 7-17 1Z']], 'M-17 1Q-16-7-5-7Q2-10 10-6Q18-4 17 2Q15 8 5 8Q-2 11-10 8Q-17 7-17 1Z', 'M-9-1q3-2 6 0t6 0M-1 4q3-2 6 0t5 0')],
    rose: [`<circle class="ink fine" r="11.5"/>${star(10, 2, 45)}${star(17, 2.8, 0)}`],
};

/** kind and n: of country.js. */
export const ink = (kind, n) => DRAWN[kind][n % DRAWN[kind].length];
