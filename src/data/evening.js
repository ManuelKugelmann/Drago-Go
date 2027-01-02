// What is said when it gets late. First the dragons want nothing but a story, then all of them sleep and nobody can be woken; nothing else is locked.
export const EVENING = {
    tired: ['Uaaah … Liest du mir noch eine Geschichte vor?', 'Mir fallen gleich die Augen zu. Noch eine Geschichte?', 'Was für ein Tag! Eine Geschichte noch, dann schlafe ich.'],
    asleep: 'Psst, {name} schläft. Bis morgen!',
    done: 'Uaaah … Für heute ist Schluss. Liest du uns noch etwas vor?',
    read: ['Das war schön. Gute Nacht!', 'Davon träume ich jetzt. Schlaf gut!'],
    garden: 'Psst, deine Drachen schlafen schon.',
    home: { soon: 'Uaaah … Liest du mir noch eine Geschichte vor? Dann gehen wir schlafen.', late: 'Psst, alle schlafen schon. Bis morgen, schlaf gut!' },
    start: { tired: '{name} wird müde. Liest du noch eine Geschichte vor?', asleep: 'Psst, {name} schläft. Bis morgen!' },
    map: { soon: 'Die wilden Drachen schlafen schon.', late: 'Psst, die Drachen schlafen. Bis morgen!' },
};

/** The same early in the morning, when a child is up before its dragons: then they do not see each other tomorrow but soon. */
export const EARLY = {
    ...EVENING,
    asleep: 'Psst, {name} schläft noch. Bis nachher!',
    garden: 'Psst, deine Drachen schlafen noch.',
    home: { ...EVENING.home, late: 'Psst, alle schlafen noch. Bis nachher!' },
    start: { ...EVENING.start, asleep: 'Psst, {name} schläft noch. Bis nachher!' },
    map: { ...EVENING.map, late: 'Psst, die Drachen schlafen noch. Bis nachher!' },
};
