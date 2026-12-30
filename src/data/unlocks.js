// What a new child does not meet all at once: one thing after the other opens, and a dragon shows it. What is not named here is there from the start or has a rule of its own
// (the meadow and the tunnel are cleared, caverns are dug when more dragons live there, games go by the class).
// stars: as many the child has earned in all since the beginning (garden/stars.js); what was spent counts, too, so nothing ever closes again
// where: at 'home' or on the 'map', there it is shown at the next visit, one thing a visit
// line:  what the dragon says to that, one short sentence. A thing that is also in DISCOVERIES (data/base.js) lies behind stones: there it asks for help with them.
//
// How long that takes is an estimate, nobody has measured it. A first day of half an hour, by STARS_FOR: the first dragon 10 (five tasks and the dragon itself), three goals 6, three runs of
// five tasks 15, a game 3, stones 3 to 6: 37 to 40. So two or three things come on the first day, and all are there after about three.
export const UNLOCKS = [
    { id: 'purse', stars: 5, where: 'home', line: 'Sterne für dich! Damit machen wir es hier schöner.' },
    { id: 'library', stars: 10, where: 'home', line: 'Hier sind Bücher! Hilfst du mir?' },
    { id: 'chest', stars: 25, where: 'home', line: 'In der Kiste sind noch mehr Spiele. Such dir eins aus!' },
    { id: 'portals', stars: 35, where: 'map', line: 'Siehst du den Kristall? Das ist ein Portal. Komm!' },
    { id: 'garden', stars: 50, where: 'home', line: 'Hier duftet es! Hilfst du mir?' },
    { id: 'market', stars: 70, where: 'home', line: 'Da pfeift ein Zug! Hilfst du mir?' },
    { id: 'photo', stars: 85, where: 'home', line: 'Machst du ein Foto von mir?' },
    { id: 'hollow', stars: 100, where: 'home', line: 'Dahinter leuchtet etwas! Hilfst du mir?' },
];
