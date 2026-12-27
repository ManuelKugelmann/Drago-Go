// What a dragon asks beside the egg: stones, minerals and crystals. HSU 1 to 4 ("Boden, Gesteine"), Natur und Technik and Geographie from 5 on (LehrplanPLUS Bayern).
// The same lists as in nature.js: [question, right, [wrong ones, the nearest first], why], by band.
export const MINERALS = {
    primary: [
        ['Wo findest du runde, glatte Steine?', 'im Bach', ['auf dem Dach', 'im Baum', 'in der Wolke'], 'Das Wasser rollt sie. Dabei schleifen sie sich gegenseitig rund.'],
        ['Womit prüfst du, wie hart ein Stein ist?', 'durch Kratzen', ['durch Anhauchen', 'durch Zählen', 'durch Singen'], 'Ein harter Stein ritzt einen weichen.'],
        ['Womit malst du auf die Straße?', 'mit Kreide', ['mit Granit', 'mit Glas', 'mit Eis'], 'Kreide ist so weich, dass sie beim Malen abreibt.'],
        ['Was ist aus Stein?', 'ein Kiesel', ['ein Tannenzapfen', 'ein Schneckenhaus', 'ein Ast'], 'Ein Kiesel ist ein Stück Fels, das vom Wasser rund geworden ist.'],
        ['Was passiert mit Salz im Wasser?', 'Es löst sich auf.', ['Es schwimmt oben.', 'Es wird zu Sand.', 'Es wird hart.'], 'Du siehst es nicht mehr, aber du schmeckst es.'],
        ['Woraus besteht Sand?', 'aus winzigen Steinen', ['aus Mehl', 'aus altem Laub', 'aus Zucker'], 'Wind und Wasser haben große Steine zu kleinen Körnern zerrieben.'],
    ],
    middle: [
        ['Woraus besteht Granit?', 'Feldspat, Quarz, Glimmer', ['Kalk, Sand, Ton', 'Salz, Eis, Kohle', 'Gold, Silber, Kupfer'], 'Feldspat, Quarz und Glimmer, die vergess ich nimmer: So merkt man es sich.'],
        ['Was ist ein Bergkristall?', 'durchsichtiger Quarz', ['sehr altes Eis', 'gepresstes Glas', 'hartes Salz'], 'Er wächst in Hohlräumen im Fels zu Säulen mit sechs Seiten.'],
        ['Welches ist das härteste Mineral?', 'Diamant', ['Quarz', 'Kalk', 'Gips'], 'Ein Diamant ritzt alle anderen Minerale.'],
        ['Welches Mineral kannst du mit dem Nagel ritzen?', 'Gips', ['Quarz', 'Feldspat', 'Diamant'], 'Gips ist sehr weich. Quarz ritzt sogar Fensterglas.'],
        ['Was tropft und wächst in Höhlen von der Decke?', 'Tropfsteine', ['Eiszapfen aus Glas', 'Wurzeln aus Stein', 'Korallen'], 'Jeder Tropfen lässt ein klein wenig Kalk zurück.'],
        ['Was kommt aus einem Vulkan?', 'flüssiges Gestein', ['flüssiges Eis', 'nasser Sand', 'warme Milch'], 'Im Berg heißt es Magma, draußen heißt es Lava.'],
        ['Welches Gestein schwimmt auf Wasser?', 'Bimsstein', ['Granit', 'Marmor', 'Basalt'], 'Er ist voller Luftblasen, weil er aus schaumiger Lava entstand.'],
    ],
    five: [
        ['Woran erkennt man ein Mineral auch pulverfein?', 'an der Strichfarbe', ['an der Größe', 'am Geruch', 'am Gewicht'], 'Man reibt es über raues Porzellan. Pyrit sieht golden aus, sein Strich ist schwarz.'],
        ['Welches Mineral ritzt Fensterglas?', 'Quarz', ['Kalkspat', 'Gips', 'Talk'], 'Quarz hat die Härte 7, Fensterglas etwa 5 bis 6.'],
        ['Was ist Kochsalz?', 'ein Mineral', ['eine Pflanze', 'ein Metall', 'ein Gestein aus Lava'], 'Steinsalz wächst in Würfeln. Es blieb zurück, als alte Meere verdunsteten.'],
        ['Aus welchem Mineral gewinnt man Eisen?', 'Hämatit', ['Quarz', 'Gips', 'Steinsalz'], 'Hämatit ist ein Eisenerz. Sein Strich ist rot wie Rost.'],
        ['Wie entsteht Sandstein?', 'Sand wird fest gepresst', ['Lava kühlt ab', 'Holz verbrennt', 'Eis schmilzt'], 'Neue Schichten drücken auf den Sand, und Minerale kleben ihn zusammen.'],
        ['Welches Gestein entsteht, wenn Lava abkühlt?', 'Basalt', ['Sandstein', 'Kalkstein', 'Marmor'], 'Basalt ist dunkel und erstarrt oft in sechseckigen Säulen.'],
    ],
    older: [
        ['Welche Härte hat Quarz nach Mohs?', '7', ['5', '9', '3'], 'Die Skala reicht von Talk mit 1 bis Diamant mit 10.'],
        ['Was wird unter Druck und Hitze zu Marmor?', 'Kalkstein', ['Granit', 'Basalt', 'Sandstein'], 'Marmor ist ein Umwandlungsgestein. Seine Kristalle sind neu gewachsen.'],
        ['Warum hat Granit große Kristalle?', 'Er kühlte langsam ab.', ['Er kühlte schnell ab.', 'Er lag im Meer.', 'Er wurde gepresst.'], 'Tief in der Erde dauert das sehr lange, da haben Kristalle Zeit zu wachsen.'],
        ['Woraus besteht ein Diamant?', 'aus Kohlenstoff', ['aus Kalk', 'aus Quarz', 'aus Eisen'], 'Grafit im Bleistift besteht aus demselben Stoff, nur anders angeordnet.'],
        ['Was schäumt, wenn man Essig darauf tropft?', 'Kalkstein', ['Granit', 'Quarz', 'Basalt'], 'Die Säure löst den Kalk, dabei entsteht Kohlenstoffdioxid.'],
        ['Welche Form haben Kristalle aus Steinsalz?', 'Würfel', ['Kugeln', 'Nadeln', 'Sechsecke'], 'Die Teilchen sitzen im Kristall in einem Gitter aus rechten Winkeln.'],
    ],
};
