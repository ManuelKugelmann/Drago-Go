// Small marks as plain outlines in the colour of the words beside them: what a number on the map counts, what a dragon needs. Drawn by code, sharp at every size.
import { NEEDS } from '../data/condition.js';

const INK = '#2b1c12';
const outline = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

export const OUTLINES = {
    dragon: outline(`<path d="M20.500 33.500L18.500 39L16.500 41L21 40.800L25.500 33.800ZM30 31.500L33 34.500L32.500 37L36 34.800L34.500 29Z"/>
        <path d="M45.500 18.500C44.500 20.200 42.500 20.800 40.500 20.700C38.200 21 37 22.800 36 25.500C34 31 29 34.800 22.500 34.800C15.500 34.800 11 36.800 8.300 41L10.800 44.600L4.200 44L2 38L6.200 38.600C8.500 33.800 13 30.600 18.500 29.600C24.500 28.500 28.500 26 30.300 21.800C31.500 18.900 33 16.700 35.300 15.400L29.500 13.800L36.500 12.600L33.500 9.200L39.500 12.800C42 13.300 44.300 15.500 45.500 18.500Z"/>
        <path d="M29.500 24.500C27.500 17.500 25 11.500 21.500 7L22 3.200L19.300 6C13.500 4.800 7.500 5.800 1.800 10C5.500 11.800 6.800 15 5.300 20C9 19.600 11.200 22 11.500 26.300C14.800 25.300 18 26.800 19.800 30.300C23.500 29.800 27.500 27.800 29.500 24.500Z"/>
        <path d="M20.500 6.500L5.300 20M20.500 6.500L11.500 26.300M20.500 6.500L19.800 30.300" fill="none" stroke-width="1.6"/>`),
    berry: outline('<path d="M23 15.500C13 11.500 5.500 18 5.500 27.500C5.500 37.500 13 44.500 23.500 44.500C34 44.500 41.500 37.500 41.500 27.500C41.500 18 33 11.500 23 15.500Z"/><path d="M24 13.500C27.500 6 34.500 3 43 4.500C41 12.500 33 16.500 24 13.500Z"/><path d="M23 18C22.500 12.500 21 8.500 17.500 5" fill="none"/>'),
    ball: outline('<circle cx="24" cy="25" r="19"/><path d="M8.500 14.500C18 17 30.500 28 34.500 40.800M17 7.500C27.500 12 38.500 21.500 42.800 28" fill="none" stroke-width="2.400"/>'),
    moon: outline('<path d="M31.500 5.500C22 6 11 13.500 10 25.500C9 37.500 19 45.500 30 44.500C35 44 39.500 41.500 42.500 37.500C32 39 23.500 32 23 22.500C22.700 15.500 26 9 31.500 5.500Z"/><path d="M37.500 12L39.300 17L44.500 18.500L39.300 20.200L37.500 25.500L35.700 20.200L30.500 18.500L35.700 17Z" stroke-width="2"/>'),
    pencil: outline('<path d="M4.500 43.500L8 30.500L32.500 6C35 3.500 38.500 3.500 41 6C44.200 9.200 44.200 12.500 41.800 15L17.200 39.800Z"/><path d="M8 30.500L17.200 39.800M28 10.500L37.300 19.700M4.500 43.500L10 42L6 38Z" stroke-width="2.400"/>'),
    sprout: outline('<path d="M22 45C22.500 36 22 30 23 22.500L27 22.500C26 30 26.500 36 27 45Z"/><path d="M23.500 25C12 26.500 4.500 20 3.500 8C15.500 7.500 23.500 13 23.500 25Z"/><path d="M26 21C25.500 10.500 32 4 44.500 3.500C45 15.500 38 22 26 21Z"/>'),
    compass: outline('<circle cx="24" cy="24" r="19.500"/><path d="M34 14L27.500 27.500L14 34L20.500 20.500Z" fill="#2b1c12" stroke-width="1"/><circle cx="24" cy="24" r="2" stroke-width="0"/>'),
    lantern: outline('<path d="M16 10.500C8 14 4.500 19 4.500 24.500C4.500 30 8 35.500 16 39L32 39C40 35.500 43.500 30 43.500 24.500C43.500 19 40 14 32 10.500Z"/><path d="M16 10.500C12.500 19 12.500 30 16 39M32 10.500C35.500 19 35.500 30 32 39" fill="none" stroke-width="2.200"/><path d="M15 5.500H33V10.500H15ZM15 39H33V44H15Z"/>'),
    basket: outline('<path d="M9 24C9 9 16 4.500 24 4.500C32 4.500 39 9 39 24L34.500 24C34.500 13 30.500 9 24 9C17.500 9 13.500 13 13.500 24Z"/><path d="M4 23H44L39.500 40C39 42.500 37 44 34.500 44H13.500C11 44 9 42.500 8.500 40Z"/><path d="M6 30.500H42M8 37.500H40M17.500 23L19 44M30.500 23L29 44" fill="none" stroke-width="2.200"/>'),
    egg: outline('<path d="M24 3.500C33 3.500 40.500 17 40.500 28.500C40.500 38.500 33.500 44.800 24 44.800C14.500 44.800 7.500 38.500 7.500 28.500C7.500 17 15 3.500 24 3.500Z"/><path d="M8 25.500L15 21L20.500 27.500L27 20.500L33 27L40 22.500" fill="none" stroke-width="2.400"/>'),
};

const NO_NEED = { ripe: 'sprout', home: 'dragon', egg: 'egg', goal: 'lantern', shop: 'basket' };
/** The mark of something a dragon needs, or calls out for (data/calls.js). */
export const needMark = (need) => OUTLINES[NO_NEED[need] ?? NEEDS.find(({ id }) => id === need).mark];
