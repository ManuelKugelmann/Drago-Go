// "Schatzkarte": the little pictures on the map, code-drawn. Each is SVG markup around (0|0), about 26 px in size; the flag
// stands with its foot on (0|0).
export const ICONS = {
    palm: '<path d="M0 12Q-3 0 1-8" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#3f9b4b" stroke="#276b33" stroke-width="0.8"><ellipse cx="-7" cy="-8" rx="8" ry="3.4" transform="rotate(-25 -7 -8)"/><ellipse cx="9" cy="-8" rx="8" ry="3.4" transform="rotate(25 9 -8)"/><ellipse cx="-3" cy="-13" rx="7" ry="3" transform="rotate(-62 -3 -13)"/><ellipse cx="5" cy="-13" rx="7" ry="3" transform="rotate(62 5 -13)"/></g>',
    rock: '<path d="M-12 9L-9-4L-2-10L7-7L12 2L11 9Z" fill="#8d8f98" stroke="#55575f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4-3L2-6" stroke="#c9cbd2" stroke-width="2" stroke-linecap="round"/>',
    hut: '<rect x="-9" y="-2" width="18" height="12" fill="#c98f52" stroke="#6b4423" stroke-width="1.5"/><path d="M-13-1L0-13L13-1Z" fill="#b2452f" stroke="#6b2a1c" stroke-width="1.5" stroke-linejoin="round"/><rect x="-3" y="3" width="6" height="7" fill="#6b4423"/>',
    well: '<path d="M-9-2V-12H9V-2" fill="none" stroke="#6b4423" stroke-width="2"/><ellipse cy="4" rx="12" ry="7.5" fill="#9a9ca6" stroke="#55575f" stroke-width="1.5"/><ellipse cy="3" rx="7.5" ry="4.2" fill="#3d7fc4"/>',
    boat: '<path d="M-13 3H13L8 11H-8Z" fill="#8a5a2b" stroke="#55361a" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 3V-13" stroke="#55361a" stroke-width="2"/><path d="M2-12L11 0H2Z" fill="#f6f1e2" stroke="#8c8672"/>',
    flag: '<circle r="3.5" fill="#5a4226"/><path d="M0 0V-24" stroke="#5a4226" stroke-width="2.5" stroke-linecap="round"/><path d="M1-24L15-19L1-13Z" fill="#e2493b" stroke="#8f2219" stroke-linejoin="round"/>',
    coin: '<circle r="10" fill="#f6c443" stroke="#9a6b12" stroke-width="2"/><circle r="5.5" fill="none" stroke="#fff3c4" stroke-width="1.5"/>',
    hole: '<ellipse rx="11" ry="7" fill="#6b4b2a" stroke="#4a3219" stroke-width="1.5"/>',
    pick: '<circle r="15" fill="rgb(255 255 255 / 0.35)" stroke="#d2552a" stroke-width="3"/><path d="M-6 0H6M0-6V6" stroke="#d2552a" stroke-width="3" stroke-linecap="round"/>',
};

/** One of the pictures as a small image for a line of writing. */
export const iconImage = (id) => `<svg class="treasure-icon" viewBox="-15 ${id === 'flag' ? -27 : -15} 30 30" aria-hidden="true">${ICONS[id]}</svg>`;
