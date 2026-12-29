// Things that are painted for the game anyway and are known at a glance: a dragon shows one and asks which word it is ("Was ist das?", tasks/german-1-4.js).
// public/art/<picture>.webp | word | as one says it | two words that look like it when they are written. A * before the word: it could be said of other pictures, too, so it is
// never a wrong answer to them. Numbers behind it all: things that share one could be taken for each other (the honey is in a pot) and never stand side by side.
const ROWS = `goods/apple | Apfel | ein Apfel | Ampel Affe
    goods/bread | Brot | ein Brot | Brett Boot
    goods/butter | Butter | Butter | Mutter Futter | 3
    goods/carrot | Karotte | eine Karotte | Krawatte Karte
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
    things/bowl | Schüssel | eine Schüssel | Schlüssel Rüssel | 1
    things/lantern | Laterne | eine Laterne | Leiter Latte
    things/map | Karte | eine Karte | Katze Kasten
    things/nest | Nest | ein Nest | Netz Rest | 1
    things/pot | Topf | ein Topf | Kopf Zopf | 12
    things/spoon | Löffel | ein Löffel | Löwe Waffel
    things/room-teddy | Teddy | ein Teddy | Teller Tee
    things/toy-ball | Ball | ein Ball | Fall Bett
    things/supply-cheese | Käse | Käse | Käfer Hase | 3
    things/supply-honey | Honig | Honig | König Hose | 1
    things/supply-pumpkin | Kürbis | ein Kürbis | Kübel Küche
    things/ice | *Eis | Eis | Ei Reis
    things/flame | *Feuer | Feuer | Feder Fenster
    things/log | *Holz | Holz | Hals Hose
    things/wagon-wheel | Rad | ein Rad | Bad Rabe
    things/stone-1 | *Stein | ein Stein | Stern Bein
    things/slate | Tafel | eine Tafel | Gabel Tanne
    farm/bucket-full | Eimer | ein Eimer | Eier Eisen | 1
    farm/well | Brunnen | ein Brunnen | Brille Bruder
    encounter/cactus | Kaktus | ein Kaktus | Kakao Kasse
    encounter/flowers | *Blumen | Blumen | Bäume Blusen
    encounter/bush | *Busch | ein Busch | Bus Tisch
    encounter/cloud-wide | Wolke | eine Wolke | Wolle Welle
    garden/things/bench-wood | Bank | eine Bank | Band Tank
    garden/things/bridge-red | Brücke | eine Brücke | Mücke Lücke
    garden/things/house-red | Haus | ein Haus | Maus Hase
    garden/things/ladder-wood | Leiter | eine Leiter | Reiter Leder
    garden/things/swing-red | Schaukel | eine Schaukel | Schaufel Schnecke
    garden/things/tree-green | *Baum | ein Baum | Raum Bauch
    garden/things/fence-wood | Zaun | ein Zaun | Zahn Raum
    garden/things/flag-sky | Fahne | eine Fahne | Sahne Fahrrad
    school/bag-front | Tasche | eine Tasche | Flasche Tasse`;

const SEVERAL = ['Kirschen', 'Blumen'];
export const PICTURES = ROWS.split('\n').map((row) => {
    const [picture, name, said, like, group = ''] = row.trim().split(' | '), word = name.replace('*', '');
    return { picture, word, forms: [word, ...like.split(' ')], says: `${SEVERAL.includes(word) ? 'Das sind' : 'Das ist'} ${said}.`, group, beside: name === word };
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
