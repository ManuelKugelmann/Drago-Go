# Briefing for parallel sessions

Read `CLAUDE.md` first. This file says who builds what, and the contracts between the parts.
State: 2026-12-19. The PWA shell and deploy exist. Map + spawning is being built on `dev`.

## How to work in parallel

1. Pick **one** workstream below that nobody has taken (check `git branch -r` – a branch named like
   the workstream means it is taken).
2. Create your own worktree and branch off `dev`:
   ```bash
   git fetch origin
   git worktree add .worktrees/<branch> -b <branch> origin/dev
   cd .worktrees/<branch> && npm ci
   ```
3. Stay inside your workstream's files. If you need a change in someone else's file or in a contract
   below, make the smallest possible change and say so in the commit message.
4. Push your branch often. It deploys to `https://manuelkugelmann.github.io/Drago-Go/<branch>/`.
5. When a step is done and `npm test` + `npm run build` are green: rebase on `origin/dev`, then merge
   into `dev` (fast-forward or merge commit, never force-push `dev`). Never touch `main`.
6. Record decisions you had to make alone under "Open decisions" below, with your default.

## Workstreams

| Branch | Owns | Goal |
| --- | --- | --- |
| `dev` (map session) | `src/karte/`, `src/main.js`, `src/ereignisse.js` | Map, location, dragons appearing, tap → encounter |
| `aufgaben` | `src/aufgaben/`, `tests/aufgaben*.test.mjs` | Task engine: times tables, plus/minus to 1000, by grade; later German/English/Italian |
| `begegnung` | `src/begegnung/` | Meeting a dragon: show it, ask tasks, dragon joins when solved |
| `drachen-daten` | `src/daten/drachen.js` | Categories, species, which subject each species wants, names |
| `drachen-bild` | `src/drachen/` | Code-drawn dragon look: every dragon different, per category |
| `pflege` | `src/pflege/` | Owned dragons: hunger/health over time, feeding, tasks keep them healthy |
| `speicher` | `src/speicher/` | On-device storage (IndexedDB), grade entry on first start |

## Contracts

### Spawn (a dragon on the map) – produced by `src/karte/spawn.js`

```js
{
  id: '17-69794-45466-482113-0', // unique and stable: zoom-x-y-timeslot-index
  lat: 48.15, lon: 11.59,        // WGS84
  seed: 2891336453,              // uint32; drives the individual look – same id => same seed
  wurf: 0.4127,                  // 0..1; drives which species it is
  bis: 1797724800000             // ms timestamp when it leaves the map
}
```

The map turns a spawn into a **Drache** by adding the species (from `src/daten/drachen.js`):

```js
{ ...spawn, art: 'frostling', kategorie: 'eis', fach: 'mathe' }
```

### Data – `src/daten/drachen.js`

```js
export const FAECHER = { mathe: { name: 'Mathe' }, deutsch: …, englisch: …, italienisch: … };
export const KATEGORIEN = { eis: { name: 'Eisdrachen', farbe: '#8fd3ff' }, … };
export const ARTEN = [{ id: 'frostling', name: 'Frostling', kategorie: 'eis', fach: 'mathe' }, …];
export function waehleArt(wurf, kategorie) // -> entry of ARTEN; kategorie optional (from map terrain)
```

### Look – `src/drachen/bild.js`

```js
export function drachenSvg(drache, groesse) // -> SVG markup string, square, transparent background
```

Must be deterministic in `drache.seed` and `drache.art`, cheap (dozens on screen), no network.

### Encounter – `src/begegnung/begegnung.js`

```js
export function starteBegegnung(drache) // -> Promise<{ mitgekommen: boolean }>
```

Opens a full-screen panel over the map, resolves when it closes. On `mitgekommen: true` the map calls
`merkeFreund(drache)` and the dragon disappears from the map.

### Tasks – `src/aufgaben/aufgaben.js` (to be built)

```js
export function neueAufgabe({ fach, stufe, zufall }) // zufall: () => 0..1, injected for tests
// -> { frage: '7 · 8', antwort: '56', eingabe: 'zahl' | 'auswahl', auswahl?: ['54', '56', '63'] }
export function pruefe(aufgabe, eingabe) // -> boolean
```

`stufe` is the school grade 1–13. Arithmetic is generated, never copied from books or sites.

### Storage – `src/speicher/speicher.js`

```js
export async function lade(schluessel, ersatz)   // -> stored value or ersatz
export async function speichere(schluessel, wert) // wert must be JSON-serialisable
```

Keys in use: `freunde` (array of befriended dragons), `stufe` (grade). Currently backed by
`localStorage`; the `speicher` workstream moves it to IndexedDB behind the same two functions.

### Events – `src/ereignisse.js`

```js
sende('freund:neu', drache)   hoere('freund:neu', fn)
```

## Open decisions (defaults in use until the owner rules)

| Topic | Default in use |
| --- | --- |
| Map library and tiles | MapLibre GL + OpenFreeMap "liberty" (free, no key, OSM data) |
| How map data drives spawning | Position from a hash of map tile + time slot; category from the terrain under the dragon (water, wood/park, sand, ice, rock) when there is one, else by chance |
| Categories | Eis, Wüste, Wald, Wasser, Feuer, Berg – first draft, only Eis and Wüste are from the brief |
| Species → subject | Draft table in `src/daten/drachen.js` |
| How close you must be | 60 m |
| How long a dragon stays | 30 minutes per slot, staggered per tile |
| No GPS / permission denied | Test mode: start in a public park, walk by tapping the map |
| What "sick" means, and how fast | Not decided – `pflege` proposes |
| German / English / Italian task content | Not decided – needs an open-licence source or own lists |
| How many tasks until a dragon joins | Not decided – `begegnung` proposes (suggest 3 in a row) |
