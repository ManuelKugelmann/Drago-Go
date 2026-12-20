// What each kind of dragon can do in the adventure: one gentle ability per category (see CATEGORIES in dragons.js).
// A level marks spots for abilities (sign P, see islands.js). The right dragon opens a shortcut or finds a few
// berries there; every other dragon reads which kind could help. No spot is ever the only way.
//   can:    one line that tells the child what this kind of dragon is good at (chooser, Drachenbuch)
//   ground: what lies under the spot ('river' or 'grass')
//   who:    the kind of dragon, as the hint names it
//   see:    what the child reads at the spot      use: what happens ({name} is the dragon)      done: afterwards
export const ABILITIES = {
    ice: { can: 'Eisdrachen lassen Wasser gefrieren.', ground: 'river', who: 'ein Eisdrache', see: 'Hier ist das Wasser ganz still.', use: '{name} pustet kalte Luft. Das Wasser friert zu einer Eisbrücke!', done: 'Die Eisbrücke glitzert.' },
    fire: { can: 'Feuerdrachen schmelzen Eis.', ground: 'grass', who: 'ein Feuerdrache', see: 'Ein dicker Eisblock steht im Weg.', use: '{name} pustet warme Luft. Der Eisblock schmilzt!', done: 'Hier ist nur noch eine Pfütze.' },
    water: { can: 'Wasserdrachen finden den Weg durchs Wasser.', ground: 'river', who: 'ein Wasserdrache', see: 'Hier ist das Wasser flach, aber es zieht stark.', use: '{name} schwimmt voraus und zeigt dir die Furt!', done: 'Durch die Furt kommst du hinüber.' },
    forest: { can: 'Walddrachen lassen Gestrüpp zur Seite rollen.', ground: 'grass', who: 'ein Walddrache', see: 'Dichtes Gestrüpp versperrt den Weg.', use: '{name} summt leise. Das Gestrüpp rollt sich zur Seite!', done: 'Das Gestrüpp hat Platz gemacht.' },
    desert: { can: 'Wüstendrachen graben sich durch Sand.', ground: 'grass', who: 'ein Wüstendrache', see: 'Ein Haufen Sand und Geröll liegt im Weg.', use: '{name} buddelt flink einen Gang hindurch!', done: 'Der Gang ist frei.' },
    mountain: { can: 'Bergdrachen schieben schwere Felsen weg.', ground: 'grass', who: 'ein Bergdrache', see: 'Ein schwerer Felsbrocken liegt im Weg.', use: '{name} stemmt sich dagegen. Der Felsbrocken rollt zur Seite!', done: 'Der Felsbrocken liegt jetzt neben dem Weg.' },
};
