// Who and what the game is built on, shown to players in "Über das Spiel".
// Keep in step with CREDITS.md (that file is for people reading the repository).
export const CREDITS = [
    { what: 'Karte', who: 'OpenFreeMap © OpenMapTiles, Daten von OpenStreetMap', link: 'https://www.openstreetmap.org/copyright', licence: 'ODbL' },
    { what: 'Formen der Häuser rund um Fürstenfeldbruck (vereinfacht)', who: 'Bayerische Vermessungsverwaltung – www.geodaten.bayern.de', link: 'https://www.geodaten.bayern.de', licence: 'CC BY 4.0' },
    { what: 'Bäume und Grundstücksgrenzen in Bayern', who: 'Bayerische Vermessungsverwaltung – www.geodaten.bayern.de', link: 'https://www.geodaten.bayern.de', licence: 'CC BY 4.0' },
    { what: 'Geländerelief', who: 'Mapterhorn', link: 'https://mapterhorn.com/attribution', licence: 'frei mit Namensnennung' },
    { what: 'Wetter', who: 'Weather data by Open-Meteo.com, für die Karte vereinfacht', link: 'https://open-meteo.com/', licence: 'CC BY 4.0' },
    { what: '3D-Karte', who: 'three.js', link: 'https://threejs.org/', licence: 'MIT' },
    { what: 'Kartendaten lesen', who: 'pbf, vector-tile-js und earcut von Mapbox', link: 'https://github.com/mapbox', licence: 'BSD-3-Clause, ISC' },
    { what: 'Dächer', who: 'straight-skeleton, nach der Methode von Streets GL', link: 'https://www.npmjs.com/package/straight-skeleton', licence: 'MIT' },
    { what: 'Bauwerkzeuge', who: 'Vite, vite-plugin-pwa', link: 'https://vite.dev/', licence: 'MIT' },
    { what: 'Gemalte Drachen und Hintergrundbilder', who: 'erzeugt mit FLUX.1 schnell und FLUX.2 klein 4B', link: 'https://replicate.com/black-forest-labs/flux-schnell', licence: 'Modell: Apache-2.0' },
    { what: 'Tiefe in den gemalten Orten', who: 'gefunden mit Depth Anything V2 Small', link: 'https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf', licence: 'Modell: Apache-2.0' },
    { what: 'Drachen aus beweglichen Teilen', who: 'erzeugt mit FLUX.2 dev und FLUX.2 klein 9B', link: 'https://replicate.com/black-forest-labs/flux-2-dev', licence: 'Modell: FLUX Non-Commercial License' }
];

// For parents and teachers. Owner, 2026-12-27: "Disclaimer in reader and credits: not all reviewed. Parental guidance, help, feedback needed."
export const PARENTS = [
    'DraGo ist noch in Arbeit. Noch nicht alle Aufgaben, Texte und Erklärungen hat jemand geprüft. Es können Fehler darin sein.',
    'Bitte begleiten Sie Ihr Kind beim Spielen: Schauen Sie die Aufgaben mit an, helfen Sie, wo es hakt, und verlassen Sie sich im Zweifel auf Schulbuch und Lehrkraft.',
    'Im Schulheft, im Heft über Natur, stehen Kapitel zum Großwerden. „Mein Körper gehört mir“ ist für alle offen: Es sagt Kindern, dass ihr Nein gilt und wo sie Hilfe finden. „Größer werden“, „Vom Ei zum Baby“ und ab Klasse 5 „Erwachsen werden“ (mit Verhütung) öffnen sich erst nach einer schwereren Frage. Kein Drache fragt danach, und keine Antwort wird gespeichert. Lesen Sie sie am besten vorher selbst.',
    'Ihre Rückmeldung hilft sehr: falsche oder unklare Aufgaben, zu leicht, zu schwer, was Spaß macht und was nicht.',
];
export const FEEDBACK = { what: 'Rückmeldung geben', who: 'github.com/manuelkugelmann/Drago-Go/issues', link: 'https://github.com/manuelkugelmann/Drago-Go/issues', licence: 'öffentlich, bitte ohne Namen von Kindern' };

export const ABOUT = [
    'DraGo ist ein Lernspiel: Draußen findest du Drachen. Löst du ihre Aufgaben, kommen sie mit.',
    'Dein Standort bleibt bei dir. Er wird nicht gespeichert und nicht an uns geschickt.',
    'Die Karte rund um Fürstenfeldbruck ist schon im Spiel. Du kannst dort also ohne Internet spielen. Bist du woanders, wird die Karte für deine Umgebung geladen und bleibt auf deinem Handy.',
    'Auf der Karte ist das echte Wetter. Gefragt wird immer nach ganz Bayern, nie nach deinem Ort.',
    'Für ein Drachenfoto kannst du die Kamera einschalten. Das Kamerabild bleibt auf deinem Handy. Ein Foto wird nur gespeichert, wenn du auf den Auslöser tippst.',
    'Beim Zimmeraufräumen siehst nur du das Bild von deinem Zimmer. Es wird nicht gespeichert und ist danach wieder weg.',
    'Liest du einem Drachen vor, hört nur dein Handy zu: Es misst, wie flüssig und lebendig du liest. Deine Stimme wird nicht aufgenommen und nicht verschickt.',
    'Es gibt kein Konto, keine Werbung und nichts zu kaufen. Dein Name im Spiel und dein Spielstand liegen nur auf diesem Gerät. Dort zählt das Spiel auch, wie flüssig es läuft; weitergeben kannst nur du es.'
];
