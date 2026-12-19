# Drago-Go

Ein Drachen-Lernspiel für Android-Handys. Läuft im Browser und lässt sich als App installieren (PWA).

| | Link | Branch |
|---|---|---|
| **Release** | https://manuelkugelmann.github.io/Drago-Go/ | `main` |
| **Dev** | https://manuelkugelmann.github.io/Drago-Go/dev/ | `dev` |

Auf dem Handy in Chrome öffnen und **App installieren** antippen (oder Menü ⋮ → „Zum Startbildschirm hinzufügen“).
Release und Dev lassen sich nebeneinander installieren.

## Die Idee

Wer draußen unterwegs ist, trifft auf der Karte Drachen. Sie werden nicht gefangen, sondern kommen freiwillig mit,
wenn man eine Aufgabe löst (Einmaleins, Plus und Minus bis 1000). Danach wollen sie gepflegt werden: füttern und
Aufgaben lösen, damit sie gesund bleiben. Verschiedene Drachenarten (z. B. Eisdrachen, Wüstendrachen) mögen
verschiedene Fächer – Mathe, Deutsch, Englisch, Italienisch. Die Fragen richten sich nach der Jahrgangsstufe
(Lehrplan bayerische Grundschule und Gymnasium).

Im Moment gibt es nur das Startbild.

## Entwickeln

```bash
npm install
npm run dev      # http://localhost:8080
npm test
npm run build
```

## Veröffentlichen

Jeder Push wird von [`deploy.yml`](.github/workflows/deploy.yml) getestet, gebaut und auf GitHub Pages veröffentlicht:

- `main` → Release (`/Drago-Go/`)
- `dev` → Dev (`/Drago-Go/dev/`)
- jeder andere Branch → Vorschau unter `/Drago-Go/<branch>/`; wird beim Löschen des Branches von
  [`cleanup.yml`](.github/workflows/cleanup.yml) wieder entfernt

Gearbeitet wird auf `dev`; ein Merge nach `main` ist ein Release.
