// What a new child does not meet all at once: one thing after the other opens, and a dragon shows it. What is not named here is there from the start or has a rule of its own
// (the meadow and the tunnel are cleared, caverns are dug when more dragons live there, games go by the class).
// stars: as many the child has earned in all since the beginning (garden/stars.js); what was spent counts, too, so nothing ever closes again
// where: in the 'home', by a 'dragon' that is greeted there and needs nothing, or on the 'map'; each shows its own in this order, one thing a visit. What a dragon shows does not hold up
//        the home: a child that only comes when they are hungry would else never see the garden
// way:   it is one of the ways to the market (data/ways.js): there the dragon stands and shows it
// with:  it is there as well when that is, which comes later: older saves have the station and never saw the footpath or the cart by themselves
// line:  what the dragon says to that, one short sentence. A thing that is also in DISCOVERIES (data/base.js) lies behind stones: there it asks for help with them.
//
// How long that takes is an estimate, nobody has measured it. A first day of half an hour, by STARS_FOR: the first dragon 10 (five tasks and the dragon itself), three goals 6, three runs of
// five tasks 15, a game 3, stones 3 to 6: 37 to 40. So two or three things come on the first day, and all are there after about three.
export const UNLOCKS = [
    { id: 'purse', stars: 5, where: 'home', line: 'Sterne für dich! Damit machen wir es hier schöner.' },
    { id: 'library', stars: 10, where: 'home', line: 'Hier sind Bücher! Hilfst du mir?' },
    { id: 'chest', stars: 25, where: 'dragon', line: 'In der Kiste sind noch mehr Spiele. Such dir eins aus!' },
    { id: 'portals', stars: 35, where: 'map', line: 'Siehst du den Kristall? Das ist ein Portal. Komm!' },
    { id: 'garden', stars: 50, where: 'home', line: 'Hier duftet es! Hilfst du mir?' },
    { id: 'market', stars: 70, where: 'home', way: 'foot', with: 'train', line: 'Hier geht es zum Markt. Kommst du mit?' },
    { id: 'cart', stars: 78, where: 'home', way: 'cart', with: 'train', line: 'Schau, ein Karren! Damit fahren wir zum Markt.' },
    { id: 'photo', stars: 85, where: 'dragon', line: 'Machst du ein Foto von mir?' },
    { id: 'train', stars: 93, where: 'home', line: 'Da pfeift ein Zug! Hilfst du mir?' },
    { id: 'hollow', stars: 100, where: 'home', line: 'Dahinter leuchtet etwas! Hilfst du mir?' },
];
