// Things that are painted for the game anyway and are known at a glance: a dragon shows one and asks which word it is ("Was ist das?", tasks/german-1-4.js).
// public/art/<picture>.webp | word | as one says it | two words that look like it when they are written. A * before the word: it could be said of other pictures, too, so it is
// never a wrong answer to them. A number behind it all: things of one number could be taken for each other and never stand side by side.
const ROWS = `goods/apple | Apfel | ein Apfel | Ampel Affe
    goods/bread | Brot | ein Brot | Brett Boot
    goods/butter | Butter | Butter | Mutter Futter
    goods/carrot | Karotte | eine Karotte | Krawatte Karte
    goods/cherry | Kirschen | Kirschen | Kirchen Kissen
    goods/egg | Ei | ein Ei | Eis Eule
    goods/juice | Saft | Saft | Sand Salz
    goods/lemon | Zitrone | eine Zitrone | Melone Zirkus
    goods/milk | Milch | Milch | Mehl Molch
    goods/mushroom | Pilz | ein Pilz | Pelz Filz
    goods/onion | Zwiebel | eine Zwiebel | Zwerg Ziege
    goods/pan | Pfanne | eine Pfanne | Kanne Tanne
    goods/pear | Birne | eine Birne | Biene Birke
    goods/balance | Waage | eine Waage | Wagen Nase
    things/basket | Korb | ein Korb | Kopf Kork | 1
    things/bell | Glocke | eine Glocke | Locke Flocke
    things/book-red | Buch | ein Buch | Tuch Bach
    things/bowl | Schüssel | eine Schüssel | Schlüssel Rüssel | 1
    things/lantern | Laterne | eine Laterne | Leiter Latte
    things/map | Karte | eine Karte | Katze Kasten
    things/nest | Nest | ein Nest | Netz Rest | 1
    things/pot | Topf | ein Topf | Kopf Zopf | 1
    things/spoon | Löffel | ein Löffel | Löwe Waffel
    things/room-teddy | Teddy | ein Teddy | Teller Tee
    things/toy-ball | Ball | ein Ball | Fall Bett
    things/supply-cheese | Käse | Käse | Käfer Hase
    things/supply-honey | Honig | Honig | König Hose
    things/supply-pumpkin | Kürbis | ein Kürbis | Kübel Küche
    things/food-nut | Nuss | eine Nuss | Fluss Kuss
    things/ice | *Eis | Eis | Ei Reis
    things/flame | *Feuer | Feuer | Feder Fenster
    things/log | *Holz | Holz | Hals Hose
    things/wagon-wheel | Rad | ein Rad | Bad Rabe
    things/wagon | Wagen | ein Wagen | Waage Magen
    things/stone-1 | *Stein | ein Stein | Stern Bein
    things/slate | Tafel | eine Tafel | Gabel Tanne
    farm/bucket-full | Eimer | ein Eimer | Eier Eisen | 1
    farm/well | Brunnen | ein Brunnen | Brille Bruder
    encounter/cactus | Kaktus | ein Kaktus | Kakao Kasse
    encounter/flowers | *Blumen | Blumen | Bäume Blusen
    encounter/bush | *Busch | ein Busch | Bus Tisch
    encounter/cloud-high | Wolke | eine Wolke | Wolle Welle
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
    const [picture, name, said, like, group = null] = row.trim().split(' | '), word = name.replace('*', '');
    return { picture, word, forms: [word, ...like.split(' ')], says: `${SEVERAL.includes(word) ? 'Das sind' : 'Das ist'} ${said}.`, group, beside: name === word };
});
