# Drago-Go

Ein Drachen-Lernspiel für Android-Handys. Läuft im Browser und lässt sich als App installieren (PWA).

| | Link | Branch |
|---|---|---|
| **Release** | https://manuelkugelmann.github.io/Drago-Go/ | `main` |
| **Dev** | https://manuelkugelmann.github.io/Drago-Go/dev/ | `dev` |
| **Dev, garantiert neu** | https://manuelkugelmann.github.io/Drago-Go/dev/fresh.html | `dev` |

Auf dem Handy in Chrome öffnen und **App installieren** antippen (oder Menü ⋮ → „Zum Startbildschirm hinzufügen“).
Release und Dev lassen sich nebeneinander installieren und haben getrennte Spielstände.

**Zeigt der Browser noch eine alte Version?** Der Link „garantiert neu“ wirft die gespeicherte Kopie des Spiels weg und holt die
neueste. Spielstand und Karten bleiben. Im Testmodus: [`fresh.html?test`](https://manuelkugelmann.github.io/Drago-Go/dev/fresh.html?test).

Am Schreibtisch ausprobieren, ohne GPS: [Dev im Testmodus](https://manuelkugelmann.github.io/Drago-Go/dev/?test) –
man startet in einem Park und läuft, indem man auf die Karte tippt.

## Für Eltern und Lehrkräfte

**Drago-Go ist in Arbeit, und noch nicht alles darin ist geprüft.** Aufgaben, Texte und Erklärungen können Fehler enthalten.
Bitte begleitet die Kinder beim Spielen, schaut die Aufgaben mit an und helft, wo es hakt; im Zweifel gelten Schulbuch und Lehrkraft.
Rückmeldungen sind sehr willkommen: falsche oder unklare Aufgaben, zu leicht, zu schwer, was Spaß macht und was nicht –
als [Issue](https://github.com/manuelkugelmann/Drago-Go/issues), öffentlich, also bitte ohne Namen von Kindern.

## Die Idee

Wer draußen unterwegs ist, trifft auf der Karte Drachen. Sie werden nicht gefangen, sondern kommen freiwillig mit,
wenn man eine Aufgabe löst (Einmaleins, Plus und Minus bis 1000). Danach wollen sie gepflegt werden: füttern und
Aufgaben lösen, damit sie gesund bleiben. Verschiedene Drachenarten (z. B. Eisdrachen, Wüstendrachen) mögen
verschiedene Fächer – Mathe, Deutsch, Englisch, Italienisch. Die Fragen richten sich nach der Jahrgangsstufe
(Lehrplan bayerische Grundschule und Gymnasium).

## Was schon geht

- Karte, die dem eigenen Standort folgt; Drachen tauchen in der Umgebung auf und bleiben etwa 30 Minuten.
- Das Gelände bestimmt die Drachen: am Wasser eher Wasserdrachen, im Park und Wald eher Walddrachen.
- Gemalte Karte mit Bäumen. An Bushaltestellen und Spielplätzen kommen mehr Drachen vorbei.
- An Geschäften und anderen Orten wachsen Beerenbüsche: dort pflückt man Futter für die Drachen.
- Laufen lohnt sich: alle 300 m gibt es eine Beere. Gespeichert wird nur die Zahl der Meter, nie der Weg.
- Wer näher als 60 m ist, kann einen Drachen antippen. Nach drei gelösten Aufgaben kommt er mit.
- Beim ersten Start fragt das Spiel nach der Klasse; danach richten sich die Aufgaben.
- Aufgaben nach dem bayerischen LehrplanPLUS: Mathe für die Klassen 1–13, Deutsch für die Grundschule mit
  Silben, Reimen, Wortarten, Zeitformen und mehr, Englisch ab Klasse 3. Die höheren Klassen in Deutsch,
  Englisch und Italienisch werden gerade ausgebaut.
- Das Lager wandert auf der Karte mit: Drachenhöhle, Gartentor, Tafel mit den Zielen für heute und – nach einem
  Höhlenabenteuer – ein Höhleneingang.
- Drachenhöhle in der Seitenansicht: Futter und Lernen nehmen über Tage ab; füttern und Aufgaben lösen hält die
  Drachen gesund. Mit Sternen gräbt man neue Höhlen frei. Drachen wachsen mit der Zeit (Stufe 1–10).
- 21 Spiele mit den eigenen Drachen. Rechnen: Zahlenmauer, „Was ist mehr?“, Verliebte Zahlen, Rechen-Trio, Uhrenturm, Zahlenweg,
  Rechenhöhle, Drachenküche, Zahlennester, Reihen-Rutsch, Brückenbauer. Sprache: „Wörter sortieren“, Buchstaben-Brücke, Satz-Baumeister.
  Und die längeren: Drachensteine, Drachen-Paare, Drachenflug, Funkenfluss, Schatzkarte, Schneeball-Doppel, Steinschatz.
- Abenteuer: zwei Inseln, ein Wald und drei Höhlen zum Erkunden, überall ein versteckter Glitzerkristall. Der
  kleine Stern Funkel sucht dort die Stücke seiner Sternenkarte; mit allen sechs geht es auf den Sternengipfel.
- Jede Drachenart kann im Abenteuer etwas: Eisdrachen lassen Wasser gefrieren, Feuerdrachen schmelzen Eis …
- Drachenbuch mit allen Arten, Drachengarten zum Ausbauen mit Sternen, drei Ziele für jeden Tag.
- Die Karte zeigt in Bayern echte Bäume, Hausdächer, Gärten und Grundstücksgrenzen; Töne lassen sich abschalten.
- „Über das Spiel“ auf dem Startbildschirm nennt alle Quellen und zeigt, wie flüssig das Spiel auf diesem Gerät läuft.
- Das Spiel passt sich dem Gerät an: Kommt ein Handy nicht mit, malt es in vier Stufen weniger fein. Regen, Schnee und Drachen bleiben.
- Nach dem ersten Besuch läuft alles ohne Internet. Die Karte rund um Fürstenfeldbruck (22 × 22 km) ist im Spiel enthalten.
- Der Standort wird nirgends gespeichert und nicht an uns geschickt. Nur außerhalb davon werden Kartendaten für die
  Umgebung geladen: von OpenFreeMap (Karte), Mapterhorn (Geländerelief) und der Bayerischen
  Vermessungsverwaltung (Bäume, Grundstücksgrenzen). Das echte Wetter kommt von Open-Meteo; dort wird für alle
  Kinder nach denselben Punkten in ganz Bayern gefragt. Es gibt kein Konto, keinen Chat und keine Werbung.

## Entwickeln

```bash
npm install
npm run dev      # http://localhost:8080  (mit ?test ohne GPS)
npm test
npm run build
```

Arbeitsregeln und Aufbau: [`CLAUDE.md`](CLAUDE.md). Aufteilung und Schnittstellen: [`docs/briefing.md`](docs/briefing.md).
Bibliotheken und Kartendaten: [`CREDITS.md`](CREDITS.md).

## Veröffentlichen

Jeder Push wird von [`deploy.yml`](.github/workflows/deploy.yml) getestet, gebaut und auf GitHub Pages veröffentlicht:

- `main` → Release (`/Drago-Go/`)
- `dev` → Dev (`/Drago-Go/dev/`)
- jeder andere Branch → Vorschau unter `/Drago-Go/<branch>/`; wird beim Löschen des Branches von
  [`cleanup.yml`](.github/workflows/cleanup.yml) wieder entfernt

Gearbeitet wird auf `dev`; ein Merge nach `main` ist ein Release.
