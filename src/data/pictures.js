// Things that are painted for the game anyway and are known at a glance: a dragon shows one and asks which word it is ("Was ist das?", tasks/german-1-4.js).
// public/art/<picture>.webp | word | as one says it | two words that look like it when they are written. A * before the word: it could be said of other pictures, too, so it is
// never a wrong answer to them. A ~ before it: many people have a second word for it (Möhre, Flagge), so it can be picked out of three, but not asked for without them (`clear`). Numbers behind it all: things that share one could be taken for each other (the honey is in a pot) and never stand side by side.
const ROWS = `goods/apple | Apfel | ein Apfel | Ampel Affe
    goods/bread | Brot | ein Brot | Brett Boot
    goods/butter | Butter | Butter | Mutter Futter | 3
    goods/carrot | ~Karotte | eine Karotte | Krawatte Karte
    goods/cherry | Kirschen | Kirschen | Kirchen Kissen | 2
    goods/egg | Ei | ein Ei | Eis Eule
    goods/juice | Saft | Saft | Sand Salz
    goods/lemon | Zitrone | eine Zitrone | Melone Zirkus
    goods/milk | Milch | Milch | Mehl Molch
    goods/mushroom | Pilz | ein Pilz | Pelz Filz
    goods/onion | Zwiebel | eine Zwiebel | Zwerg Ziege
    goods/pan | Pfanne | eine Pfanne | Kanne Tanne
    goods/pear | Birne | eine Birne | Biene Birke
    goods/balance | Waage | eine Waage | Wagen Nase | 1
    things/basket | Korb | ein Korb | Kopf Korn | 1
    things/bell | Glocke | eine Glocke | Locke Flocke
    things/book-red | Buch | ein Buch | Tuch Bach
    things/bowl | ~Schüssel | eine Schüssel | Schlüssel Rüssel | 1
    things/lantern | ~Laterne | eine Laterne | Leiter Latte
    things/map | Karte | eine Karte | Katze Kasten
    things/nest | Nest | ein Nest | Netz Rest | 1
    things/pot | ~Topf | ein Topf | Kopf Zopf | 12
    things/spoon | Löffel | ein Löffel | Löwe Waffel
    things/room-teddy | Teddy | ein Teddy | Teller Tee
    things/toy-ball | Ball | ein Ball | Fall Bett
    things/supply-cheese | Käse | Käse | Käfer Hase | 3
    things/supply-honey | Honig | Honig | König Hose | 1
    things/supply-pumpkin | Kürbis | ein Kürbis | Kübel Küche
    things/ice | *~Eis | Eis | Ei Reis
    things/flame | *~Feuer | Feuer | Feder Fenster
    things/log | *~Holz | Holz | Hals Hose
    things/wagon-wheel | Rad | ein Rad | Bad Rabe
    things/stone-1 | *~Stein | ein Stein | Stern Bein
    things/slate | Tafel | eine Tafel | Gabel Tanne
    farm/bucket-full | Eimer | ein Eimer | Eier Eisen | 1
    farm/well | Brunnen | ein Brunnen | Brille Bruder
    encounter/cactus | Kaktus | ein Kaktus | Kakao Kasse
    encounter/flowers | *Blumen | Blumen | Bäume Blusen
    encounter/bush | *~Busch | ein Busch | Bus Tisch
    encounter/cloud-wide | Wolke | eine Wolke | Wolle Welle
    garden/things/bench-wood | Bank | eine Bank | Band Tank
    garden/things/bridge-red | Brücke | eine Brücke | Mücke Lücke
    garden/things/house-red | Haus | ein Haus | Maus Hase
    garden/things/ladder-wood | Leiter | eine Leiter | Reiter Leder
    garden/things/swing-red | Schaukel | eine Schaukel | Schaufel Schnecke
    garden/things/tree-green | *Baum | ein Baum | Raum Bauch
    garden/things/fence-wood | Zaun | ein Zaun | Zahn Raum
    garden/things/flag-sky | ~Fahne | eine Fahne | Sahne Fahrrad
    school/bag-front | ~Tasche | eine Tasche | Flasche Tasse`;

// Which article a word has; of the two others more than one is seen.
const ARTICLES = {
    der: 'Apfel Saft Pilz Korb Topf Löffel Teddy Ball Käse Honig Kürbis Stein Eimer Brunnen Kaktus Busch Baum Zaun',
    die: 'Butter Karotte Zitrone Milch Zwiebel Pfanne Birne Waage Glocke Schüssel Laterne Karte Tafel Wolke Bank Brücke Leiter Schaukel Fahne Tasche',
    das: 'Brot Ei Buch Nest Eis Feuer Holz Rad Haus',
};
const articleOf = (word) => Object.keys(ARTICLES).find((article) => ARTICLES[article].split(' ').includes(word)) ?? null;
export const PICTURES = ROWS.split('\n').map((row) => {
    const [picture, name, said, like, group = ''] = row.trim().split(' | '), word = name.replace(/[*~]/g, '');
    return { picture, word, forms: [word, ...like.split(' ')], says: `${articleOf(word) ? 'Das ist' : 'Das sind'} ${said}.`, article: articleOf(word), group, beside: !name.includes('*'), clear: !name.includes('~') };
});

// Short sentences about what is seen: the word | what it says | the word that is true | two that are not.
export const PICTURE_SENTENCES = `Apfel | Der Apfel ist ___. | rot blau schwarz
    Zitrone | Die Zitrone ist ___. | gelb blau rot
    Birne | Die Birne ist ___. | grün rot blau
    Karotte | Die Karotte ist ___. | orange blau weiß
    Kürbis | Der Kürbis ist ___. | orange blau lila
    Brot | Das Brot ist ___. | braun blau grün
    Saft | Der Saft ist ___. | rot blau grün
    Milch | Die Milch ist ___. | weiß rot grün
    Fahne | Die Fahne ist ___. | blau rot gelb
    Brücke | Die Brücke ist ___. | rot blau grün
    Blumen | Die Blumen sind ___. | bunt leer schwarz
    Kirschen | Da sind ___ Kirschen. | zwei drei vier
    Ball | Der Ball ist ___. | rund eckig spitz
    Rad | Das Rad ist ___. | rund eckig weich
    Teddy | Der Teddy ___. | sitzt steht läuft
    Glocke | Die Glocke ___. | hängt sitzt schläft
    Laterne | Die Laterne ___. | leuchtet singt schläft
    Haus | Das Dach ist ___. | rot blau grün
    Brunnen | Der Brunnen hat ein ___. | Dach Bett Bein
    Pfanne | Die Pfanne hat einen ___. | Griff Bart Hut
    Kaktus | Der Kaktus hat ___. | Stacheln Federn Räder
    Baum | Der Baum hat viele ___. | Blätter Federn Schuhe
    Käse | Im Käse sind ___. | Löcher Kerzen Haare
    Eimer | Im Eimer ist ___. | Wasser Sand Brot
    Topf | Im Topf ist ___. | Suppe Sand Eis
    Stein | Auf dem Stein wächst ___. | Moos Brot Geld
    Karte | Auf der Karte ist ein ___. | Kreuz Löwe Schuh
    Nest | Das Nest ist ___. | leer voll bunt
    Korb | Der Korb ist ___. | leer voll nass
    Buch | Das Buch ist ___. | zu offen nass
    Tasche | Die Tasche ist ___. | zu offen blau
    Leiter | Die Leiter ist aus ___. | Holz Glas Papier
    Bank | Die Bank ist aus ___. | Holz Stein Eis
    Zaun | Der Zaun ist aus ___. | Holz Glas Stein
    Feuer | Das Feuer ist ___. | heiß kalt nass
    Eis | Das Eis ist ___. | kalt heiß weich`.split('\n').map((row) => {
    const [thing, text, forms] = row.trim().split(' | ');
    return { picture: PICTURES.find(({ word }) => word === thing).picture, text, forms: forms.split(' ') };
});

// The same things in English and Italian: word | English | Italian, "-" where a language has no word of its own for it or the picture shows several. A + before the word: from class 4 on.
const ABROAD = `Apfel | apple | mela
    Brot | bread | pane
    Butter | - | burro
    Karotte | carrot | carota
    Ei | egg | uovo
    Saft | juice | succo
    Zitrone | lemon | limone
    Milch | milk | latte
    +Pilz | mushroom | fungo
    +Zwiebel | onion | cipolla
    +Pfanne | pan | padella
    Birne | pear | pera
    +Waage | - | bilancia
    Korb | basket | cesto
    Glocke | bell | campana
    Buch | book | libro
    +Schüssel | bowl | ciotola
    +Laterne | lantern | lanterna
    Karte | map | mappa
    +Nest | - | nido
    +Topf | pot | pentola
    Löffel | spoon | cucchiaio
    +Teddy | - | orsacchiotto
    Ball | - | palla
    Käse | cheese | formaggio
    Honig | honey | miele
    Kürbis | pumpkin | zucca
    Eis | ice | ghiaccio
    Feuer | fire | fuoco
    Holz | wood | legno
    +Rad | wheel | ruota
    +Stein | stone | pietra
    Tafel | board | lavagna
    +Eimer | bucket | secchio
    +Brunnen | well | pozzo
    +Busch | bush | cespuglio
    Wolke | cloud | nuvola
    +Bank | bench | panchina
    Brücke | bridge | ponte
    Haus | house | casa
    +Leiter | ladder | scala
    +Schaukel | swing | altalena
    Baum | tree | albero
    +Zaun | fence | recinto
    Fahne | flag | bandiera
    Tasche | bag | borsa`.split('\n').map((row) => row.trim().split(' | '));
const abroad = (at) => ABROAD.filter((row) => row[at] !== '-').map((row) => {
    const german = row[0].replace('+', ''), { picture, group, beside } = PICTURES.find(({ word }) => word === german);
    return { picture, word: row[at], forms: [row[at]], german, group, beside, ...(row[0] === german ? {} : { from: 4 }) };
});
export const PICTURES_ENGLISH = abroad(1), PICTURES_ITALIAN = abroad(2);

// The sentences once more in English and Italian: the word | the sentence | what is true | two that are not. Each says the same as the German one, which helps after the first miss.
const sentencesAbroad = (rows) => rows.split('\n').map((row) => {
    const [thing, text, forms] = row.trim().split(' | '), { picture } = PICTURES.find(({ word }) => word === thing), german = PICTURE_SENTENCES.find((one) => one.picture === picture);
    return { picture, text, forms: forms.split(' '), open: german.text, german: german.text.replace('___', german.forms[0]) };
});
export const SENTENCES_ENGLISH = sentencesAbroad(`Apfel | The apple is ___. | red blue black
    Zitrone | The lemon is ___. | yellow blue red
    Birne | The pear is ___. | green red blue
    Karotte | The carrot is ___. | orange blue white
    Kürbis | The pumpkin is ___. | orange blue purple
    Brot | The bread is ___. | brown blue green
    Saft | The juice is ___. | red blue green
    Milch | The milk is ___. | white red green
    Fahne | The flag is ___. | blue red yellow
    Brücke | The bridge is ___. | red blue green
    Kirschen | There are ___ cherries. | two three four
    Ball | The ball is ___. | round square long
    Rad | The wheel is ___. | round square soft
    Teddy | The teddy is ___. | sitting standing running
    Glocke | The bell is ___. | hanging sitting sleeping
    Laterne | The lantern is ___. | shining singing sleeping
    Haus | The roof is ___. | red blue green
    Brunnen | The well has a ___. | roof bed leg
    Pfanne | The pan has a ___. | handle beard hat
    Baum | The tree has many ___. | leaves feathers shoes
    Käse | There are ___ in the cheese. | holes candles shoes
    Eimer | There is ___ in the bucket. | water sand bread
    Topf | There is ___ in the pot. | soup sand ice
    Karte | There is a ___ on the map. | cross lion shoe
    Nest | The nest is ___. | empty full red
    Korb | The basket is ___. | empty full wet
    Buch | The book is ___. | closed open wet
    Tasche | The bag is ___. | closed open blue
    Leiter | The ladder is made of ___. | wood glass paper
    Bank | The bench is made of ___. | wood stone ice
    Zaun | The fence is made of ___. | wood glass stone
    Feuer | The fire is ___. | hot cold wet
    Eis | The ice is ___. | cold hot soft`);
export const SENTENCES_ITALIAN = sentencesAbroad(`Apfel | La mela è ___. | rossa blu nera
    Zitrone | Il limone è ___. | giallo blu rosso
    Birne | La pera è ___. | verde rossa blu
    Karotte | La carota è ___. | arancione blu bianca
    Kürbis | La zucca è ___. | arancione blu viola
    Brot | Il pane è ___. | marrone blu verde
    Saft | Il succo è ___. | rosso blu verde
    Milch | Il latte è ___. | bianco rosso verde
    Brücke | Il ponte è ___. | rosso blu verde
    Kirschen | Ci sono ___ ciliegie. | due tre quattro
    Ball | La palla è ___. | rotonda quadrata lunga
    Rad | La ruota è ___. | rotonda quadrata morbida
    Haus | Il tetto è ___. | rosso blu verde
    Brunnen | Il pozzo ha un ___. | tetto letto piede
    Baum | L’albero ha molte ___. | foglie piume scarpe
    Käse | Nel formaggio ci sono ___. | buchi candele capelli
    Eimer | Nel secchio c’è ___. | acqua sabbia pane
    Nest | Il nido è ___. | vuoto pieno rosso
    Korb | Il cesto è ___. | vuoto pieno bagnato
    Buch | Il libro è ___. | chiuso aperto bagnato
    Tasche | La borsa è ___. | chiusa aperta blu
    Leiter | La scala è di ___. | legno vetro carta
    Bank | La panchina è di ___. | legno pietra ghiaccio
    Zaun | Il recinto è di ___. | legno vetro pietra
    Feuer | Il fuoco è ___. | caldo freddo bagnato
    Eis | Il ghiaccio è ___. | freddo caldo morbido`);
