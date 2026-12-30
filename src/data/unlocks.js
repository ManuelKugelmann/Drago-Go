// What a new child does not meet all at once: one thing after the other opens, and a dragon shows it. What is not named here is there from the start or has a rule of its own
// (the meadow and the tunnel are cleared, caverns are dug when more dragons live there, games go by the class).
// stars: as many the child has earned in all since the beginning (garden/stars.js); what was spent counts, too, so nothing ever closes again
// where: 'home' or on the 'map', there it is shown at the next visit, one thing a visit; room: of data/base.js, its opening is free from then on
// line:  what the dragon says while a hand points at it, one short sentence
export const UNLOCKS = [
    { id: 'library', stars: 15, where: 'home', room: 'nook', line: 'Schau, die Bücherei! Hier steht alles über uns Drachen.' },
    { id: 'chest', stars: 25, where: 'home', line: 'In der Kiste sind noch mehr Spiele. Such dir eins aus!' },
    { id: 'portals', stars: 35, where: 'map', line: 'Da leuchtet ein Portal! Komm, wir gehen durch.' },
    { id: 'garden', stars: 50, where: 'home', room: 'gate', line: 'Der Weg in den Garten ist frei! Mit Sternen machen wir ihn schön.' },
    { id: 'market', stars: 70, where: 'home', room: 'station', line: 'Hörst du den Zug? Er fährt uns zum Markt!' },
    { id: 'photo', stars: 85, where: 'home', line: 'Machst du ein Foto von mir?' },
    { id: 'hollow', stars: 100, where: 'home', room: 'world', line: 'Hinter diesem Tor liegt die Hohlwelt. Gehen wir hinein?' },
];
