// The story that runs through the adventure (owner, 2026-12-29: no stars; ember crystals to collect, dragons to free, the void to fight): the void has put out
// the great ember fire on the summit, and Funkel, a small ember spark, is all that is left of it. In every place but the outings (`extra` in islands.js) the void
// holds a dragon; when the place is done an ember light burns there again, on a piece of the map (src/data/emberMap.js). With all lights the way to the summit
// opens (FINALE in islands.js), where the great fire is lit again.
// Lines are for first-graders: two sentences at most, common words. `start` is read when a place is entered for
// its light, `end` when the light burns. Keys are level ids.
export const STORY = {
    keepsake: 'star-lantern', // what the child keeps after the finale: the ember lantern, under the name it was first stored with (storage key `keepsakes`, event 'keepsake:earned')
    places: {
        'four-stones': { start: 'Die Leere hat das große Feuer gelöscht. Funkel, der kleine Funke, bittet: „Hilfst du mir?“', end: 'Ein Glutlicht brennt wieder! Funkel freut sich: „Es zeigt uns den Weg zum großen Feuer.“' },
        sea: { start: 'Funkel staunt: „Das Wasser glitzert wie tausend Funken!“ Auch hier wartet ein Glutlicht.', end: 'Funkel hüpft vor Freude. „Schon wieder ein Glutlicht!“' },
        cavern: { start: 'Funkel leuchtet dir im Dunkeln. „Hier ist bestimmt ein Glutlicht!“', end: 'Funkel ruft: „Geschafft!“ Die Karte wird heller.' },
        crystal: { start: 'Funkel sagt: „Die Kristalle glühen wie meine Geschwister!“ Wo ist das Glutlicht?', end: 'Funkel wiegt sich hin und her. „Danke, jetzt brennt es wieder!“' },
        forest: { start: 'Die Bäume flüstern leise. Funkel hört zu: „Sie wissen, wo das Glutlicht ist!“', end: 'Funkel sagt: „Der Wald hat gut aufgepasst.“ Noch ein Glutlicht für die Karte!' },
        snow: { start: 'Funkel sagt: „Hier oben ist das große Feuer schon ganz nah!“ Im Schnee wartet ein Glutlicht.', end: 'Funkel strahlt: „Noch ein Glutlicht!“ Bald brennt das große Feuer wieder.' },
        oasis: { start: 'Funkel pustet: „Puh, ist das warm hier!“ Zwischen den Palmen glühen Glutkristalle.', end: 'Funkel ruht sich im Schatten aus. „Danke, das war ein schöner Ausflug!“' },
        summit: { start: 'Alle Glutlichter zeigen den Weg auf den Berg. Funkel fragt: „Kommst du mit bis ganz nach oben?“', end: 'Das große Glutfeuer brennt wieder! Funkel winkt: „Danke, meine Laterne ist für dich!“' },
    },
};
