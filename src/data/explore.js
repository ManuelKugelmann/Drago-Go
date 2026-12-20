// What the game says about a dragon that has gone exploring (rules: src/care/explore.js). {name} is the dragon.

export const EXPLORE_TEXT = {
    away: '{name} ist auf Entdeckungsreise und lernt etwas Neues.',
    awayShort: 'auf Entdeckungsreise',
    found: '{name} freut sich riesig, dich zu sehen! Es hat unterwegs etwas Neues gelernt.',
    home: '{name} ist von seiner Entdeckungsreise zurück und hat dir etwas mitgebracht.',
};

/** "1 Entdeckung" / "3 Entdeckungen" */
export const discoveries = (count) => (count === 1 ? '1 Entdeckung' : `${count} Entdeckungen`);

export const exploreLine = (key, name) => EXPLORE_TEXT[key].replace('{name}', name);
