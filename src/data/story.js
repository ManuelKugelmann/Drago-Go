// The story that runs through the adventure: Funkel, a small star, tumbled down from the sky. Every place but the outings
// (`extra` in islands.js) holds one piece of the star map (Sternenkarte) that shows the way home; with all pieces the finale opens (FINALE in islands.js).
// Lines are for first-graders: two sentences at most, common words. `start` is read when a place is entered for
// its piece, `end` when the piece is found. Keys are level ids.
export const STORY = {
    keepsake: 'star-lantern', // what the child keeps after the finale (storage key `keepsakes`, event 'keepsake:earned')
    places: {
        'four-stones': { start: 'Funkel, der kleine Stern, ist vom Himmel gepurzelt. „Hilfst du mir, meine Sternenkarte zu finden?“', end: 'Funkel freut sich: „Ein Stück der Sternenkarte!“ Sie zeigt den Weg nach Hause.' },
        sea: { start: 'Funkel staunt: „Das Wasser glitzert wie der Himmel!“ Hier liegt ein Stück der Karte.', end: 'Funkel hüpft vor Freude. „Schon wieder ein Stück!“' },
        cavern: { start: 'Funkel leuchtet dir im Dunkeln. „Hier ist bestimmt ein Stück der Karte!“', end: 'Funkel ruft: „Gefunden!“ Die Karte wird größer.' },
        crystal: { start: 'Funkel sagt: „Die Kristalle funkeln wie meine Geschwister!“ Wo ist das Stück der Karte?', end: 'Funkel dreht sich im Kreis. „Danke, das ist das Stück!“' },
        forest: { start: 'Die Bäume flüstern leise. Funkel hört zu: „Sie wissen, wo das Stück liegt!“', end: 'Funkel sagt: „Der Wald hat gut aufgepasst.“ Noch ein Stück für die Karte!' },
        snow: { start: 'Funkel sagt: „Hier oben bin ich dem Himmel ganz nah!“ Im Schnee liegt ein Stück der Karte.', end: 'Funkel strahlt: „Noch ein Stück für die Sternenkarte!“ Bald geht es nach Hause.' },
        oasis: { start: 'Funkel pustet: „Puh, ist das warm hier!“ Zwischen den Palmen glühen Glutkristalle.', end: 'Funkel planscht im Wasser. „Danke, das war ein schöner Ausflug!“' },
        summit: { start: 'Die Sternenkarte zeigt den Weg auf den Berg. Funkel fragt: „Kommst du mit bis ganz nach oben?“', end: 'Funkel hüpft zurück an den Himmel und winkt. „Danke, meine Laterne ist für dich!“' },
    },
};
