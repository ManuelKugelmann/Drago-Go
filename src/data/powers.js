// What each kind of dragon can do in a mini-game: one small power per category (see CATEGORIES in dragons.js), in the
// spirit of the abilities of the adventure (abilities.js). The child earns it with right answers and sets it off when
// it likes; a power that is never used is no loss, and no game can be won with it alone.
//   word: what is called out when it starts      can: one line that tells the child what this kind of dragon does
// What a power does in one game, and how strong it is there, stands with that game's data (ember.js: EMBER_POWERS).
export const POWERS = {
    ice: { word: 'Eishauch', can: 'Eisdrachen lassen alles kurz stillstehen.' },
    fire: { word: 'Feuerkraft', can: 'Feuerdrachen machen jeden Funken stärker.' },
    water: { word: 'Wasserwelle', can: 'Wasserdrachen schicken eine Welle überallhin.' },
    forest: { word: 'Rankengriff', can: 'Walddrachen halten mit Ranken etwas fest.' },
    desert: { word: 'Wüstenwind', can: 'Wüstendrachen pusten alles Leichte weg.' },
    sky: { word: 'Sternenregen', can: 'Himmelsdrachen lassen Sterne regnen, wo Hilfe fehlt.' },
    mountain: { word: 'Felsenschild', can: 'Bergdrachen stellen einen Felsen als Schutz hin.' },
};
