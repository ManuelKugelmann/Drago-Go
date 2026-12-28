// A leg: one short piece of a game that lies on a way (to the market on foot or with the cart: src/station/trip.js). The frame of the games (games/shell.js)
// plays it without an end page: done, the dragon says where the way goes on; not done, it is played again.
export const LEG = {
    there: 'Da vorn ist der Markt!', // what the dragon says when the piece is done
    stays: 2400, // ms that line stands before the way goes on; a tap goes on earlier
    path: 'Hier geht es über den Teich!', // Zahlenweg: one board
    // Reihen-Rutsch: so much of a whole ride's hill (about 25 s), and the right numbers it takes. Who knows the row is there in five rides of six,
    // who only rides along in one of four or five (tests/games-legs.test.mjs)
    ride: { share: 0.3, needed: 2, waits: 2600 }, // waits: ms at the top before it rides off by itself, to read which row it is
};
