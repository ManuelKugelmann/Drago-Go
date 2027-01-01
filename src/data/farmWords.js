// What is said on the farm. A dragon says it, short: the beds show by themselves what they want.
export const FARM = {
    name: 'Drachenacker',
    wants: { sow: 'Hier ist Platz für etwas Neues!', water: 'Die haben Durst!', weed: 'Hier wächst Unkraut.', harvest: 'Reif! Komm, wir ernten.', clear: 'Hier drunter ist noch ein Beet!' },
    seeds: 'Was säen wir?',
    well: 'Gerade hat kein Beet Durst.', // said when somebody touches the well, or the basket
    basket: { empty: 'Der Korb ist noch leer.', holds: 'Im Korb:', more: 'noch mehr', some: 'Im Korb liegt etwas Besonderes.' },
    grows: { soon: 'Das wächst schon. Gleich ist es so weit!', later: 'Das wächst schon. Schau später noch mal vorbei!', tomorrow: 'Das braucht noch ein paar Stunden. Bis dann!' },
    full: 'Davon passt nichts mehr in den Korb. Wir ernten, wenn wieder Platz ist.',
};
const MINUTE = 60_000;
/** left: ms until it wants something again */
export const growsLine = (left) => (left < 5 * MINUTE ? FARM.grows.soon : left < 100 * MINUTE ? FARM.grows.later : FARM.grows.tomorrow);
