// The station (src/station/): the way to the market by train. What a class reads off clock and timetable, what a ticket costs, and what is said there.
// step: minutes between the times that come; words: written as people say them ("halb 4"); trains: lines on the board; arrives: whether it says so; ride: how long, in minutes;
// asks: what can be asked about them (station/journey.js). LehrplanPLUS Bayern, Mathematik 1/2 and 3/4, "Größen und Messen": clocks and simple spans in 1 and 2, timetables and how long a ride takes in 3 and 4.
export const TIMETABLES = [
    { from: 1, step: 30, words: true, trains: 3, every: [60, 90], asks: ['read', 'next'] },
    { from: 2, step: 15, trains: 3, every: [30, 45, 60], asks: ['read', 'next', 'wait', 'wait'] },
    { from: 3, step: 5, trains: 3, every: [35, 45, 50, 65], arrives: true, ride: [25, 55], asks: ['next', 'wait', 'ride', 'ride', 'reach'] },
    { from: 4, step: 5, trains: 4, every: [25, 35, 45, 55], arrives: true, ride: [35, 85], asks: ['wait', 'ride', 'ride', 'reach', 'late'] },
    { from: 5, step: 1, trains: 4, every: [23, 34, 47, 52], arrives: true, ride: [38, 118], asks: ['ride', 'ride', 'reach', 'late'] },
];

/** A ticket, in cents, by grade. percent: so much less it may cost today. */
export const TICKETS = [
    { from: 1, costs: [200, 300, 400, 500], many: [2, 2] },
    { from: 2, costs: [200, 500, 1000], many: [2, 9] },
    { from: 3, costs: [300, 400, 600, 700, 800, 900], many: [3, 9] },
    { from: 5, costs: [120, 150, 240, 250, 350, 450], many: [3, 8] },
    { from: 6, costs: [400, 600, 800, 1200, 1600, 2000], many: [2, 4], percent: [10, 20, 25, 50, 75] },
];

/** The sparks the train needs: for one kilometre, and how far it is; from grade 5 on how far it comes. speed: km in an hour, minutes: how long. */
export const EMBERS = [
    { from: 1, whole: [10, 10, 10, 8, 9] },
    { from: 2, each: [2, 5, 10], far: [2, 10] },
    { from: 3, each: [3, 4, 6, 7, 8, 9], far: [3, 9], back: true },
    { from: 5, speed: [60, 90, 120, 180, 240], minutes: [10, 15, 20, 30, 40, 45, 50] },
];

/** The two trains, another every day. art: public/art/station/ (scripts/cut-engine.py), with -glow what shines in it; wide, high: metres; seat: where a dragon rides, metres from the middle of the train and up from the rail. */
export const TRAINS = [
    { art: 'arrow', wide: 6.9, high: 2.23, seat: { x: 0.12, y: 1.09 } },
    { art: 'stream', wide: 6.9, high: 2.66, seat: { x: 0.06, y: 1.18 } },
];

/** The ways to the market. legs: on foot it is one short piece of a game, another every day; from: the grade it can be played from (games/games.js). */
export const WAYS = {
    ask: 'Wie kommen wir zum Markt?',
    train: { name: 'Mit dem Zug', art: 'station/arrow' },
    foot: { name: 'Zu Fuß', legs: [{ id: 'path', from: 2 }, { id: 'builder', from: 1 }, { id: 'ride', from: 2 }] },
};

export const STATION = {
    name: 'Bahnhof',
    board: 'Zum Markt', leaves: 'ab', arrives: 'an',
    hello: 'Mit dem Glutzug zum Markt!',
    aboard: 'Alles einsteigen!',
};
