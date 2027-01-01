// An arrow drawn with a brush: thin at its point, broad at its end. It is the way out of a place (signpost.js) and leads one step on or back, up or down (.brush-step in style.css).
const SHAPE = 'M4 26C10 22 17 15 21 9c1.4-1.6 3.2-.6 2.8 1.3l-1.7 8.6c8-1.7 17-1.7 25-.2 1.5.3 2 1.4 1.8 3l-.7 8.4c-.2 1.7-1.2 2.4-2.9 2.1-7.6-1.3-15.3-1.3-22.9.2l2.4 8.5c.6 2-1.3 3-2.8 1.5C16.7 37.2 10.5 31 4 28.3c-1.3-.5-1.3-1.7 0-2.3z';
const WAYS = { left: '', right: ' transform="matrix(-1 0 0 1 52 0)"', up: ' transform="rotate(90 26 26)"', down: ' transform="rotate(-90 26 26)"' };

/** way: where it points, 'left', 'right', 'up' or 'down'. -> its drawing, as markup */
export const brushArrow = (way = 'left') => `<svg viewBox="0 0 52 52" aria-hidden="true"><path d="${SHAPE}"${WAYS[way]} fill="#fff4dc" stroke="#26150c" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
