# Mein Laufjahr 2026 · V4 · Die Heldenreise

Interaktive Comic-Scroll-Story (Svelte 5 + Vite) über 100 Läufe, 715 Kilometer und ein Jahr Bewegung, auf Basis eines Strava-Exports und von Apple-Health-Daten. 20 Screens, nur Deutsch. Gestaltet wie ein Superhelden-Comic der alten Schule, mit einer eigenen Figur: **Käpt’n Kilometer**.

## Starten

```bash
npm install
npm run dev      # Entwicklung
npm run build    # Produktion -> dist/
```

## Interaktionen

- **Käpt’n Kilometer** läuft beim Scrollen, kommentiert jedes Kapitel in einer Sprechblase und reagiert auf Antippen.
- **Lautmalerei:** Ein Klick irgendwo erzeugt ein „POW!“, „WUMM!“ oder „ZACK!“.
- **Level-System:** Der Kilometerzähler schaltet Heldenstufen frei („Level up!“).
- **Heldenkarten:** 14 Sammelkarten mit echten Zahlen, freigeschaltet durch das Lesen der Kapitel, im Album umdrehbar.
- **Lauf nachverfolgen:** Regler und Autolauf entlang der Route des längsten Laufs mit Zeit, Pace, Höhe und Höhenprofil.
- **Schritt-Duell:** Tippe im Takt der Laufschritte (aus Apple-Health-Schrittlänge und -Geschwindigkeit berechnet).
- **Tipp-Spiel** am Anfang mit Auflösung im Finale, **Zähler 001 → 100** per Scroll, Tabs, Monatsexplorer.
- **Heftcover-Generator:** eigener Titel, vier Farbwelten, Export als PNG.
- **Tusche-Modus:** schaltet auf Schwarz-Weiß wie vor der Kolorierung.

## Aufbau

- `src/screens/S01…S20`: ein Screen pro Kapitel der Heldenreise
- `src/lib/story.js`: alle Kennzahlen werden im Browser aus den Rohdaten berechnet
- `src/lib/Hero.svelte`, `heroSvg.js`, `Hud.svelte`, `Album.svelte`, `Cover.svelte`, `Tapper.svelte`, `RouteScrub.svelte`: neue Comic-Bausteine
- `src/app.css`: Design-System (Vierfarb-Palette, Panels, Rasterpunkte, Sprechblasen)
- `public/data.json`: 100 Läufe inkl. gekürzter Routen (Strava)
- `public/health.json`: aggregierte Apple-Health-Werte

Schriften (lokal über `@fontsource`, keine Google-Anfrage): Bangers, Comic Neue, Space Mono.

## Daten neu erzeugen

```bash
pip install -r scripts/requirements.txt
# Strava-Export entpacken nach scripts/data/ (activities.csv + activities/*.fit.gz)
python3 scripts/extract.py
python3 scripts/health.py <ordner-mit-apple-health-csvs>
```

## Online stellen (GitHub Pages)

Repository auf GitHub pushen, unter *Settings → Pages* die Quelle „GitHub Actions“ wählen. Der Workflow `.github/workflows/deploy.yml` baut und veröffentlicht bei jedem Push auf `main`.

## Datenschutz

- Routen sind an Start und Ende um 500 m gekürzt, die Streckenformen bleiben aber sichtbar. Vor dem Veröffentlichen prüfen.
- Apple Health: nur aggregierte Werte, Gewicht und BMI sind nicht enthalten.
- Rohdaten-Exporte stehen in `.gitignore`.
- Datenstand: 8. Dezember 2026.
- Käpt’n Kilometer ist eine eigene Figur, keine bekannte Comicfigur.
