# 100 Läufe – mein Online-Leben 2026

Interaktive Wrapped-Story aus meinem Strava-Export (100 Läufe, 3. Januar bis 8. Dezember 2026).
Single-Page-App mit **Svelte 5** und **Vite**, ohne Kartenbibliothek und ohne Diagrammbibliothek:
alle Grafiken sind handgebautes SVG.

## Starten

```bash
npm install
npm run dev        # Entwicklungsserver
npm run build      # Produktions-Build nach dist/
npm run preview    # Build lokal ansehen
```

## Auf GitHub Pages veröffentlichen

1. Repository auf GitHub anlegen und den Code nach `main` pushen.
2. Im Repository unter **Settings → Pages → Build and deployment → Source** den Eintrag **GitHub Actions** wählen.
3. Der Workflow `.github/workflows/deploy.yml` baut bei jedem Push und veröffentlicht unter
   `https://<benutzername>.github.io/<repo-name>/`.

`vite.config.js` nutzt `base: './'`, deshalb funktioniert der Build unter jedem Unterpfad.

## Projektaufbau

```
index.html              Vite-Einstieg (Schriften, Meta-Tags)
public/data.json        aufbereitete Daten (siehe unten), wird zur Laufzeit geladen
scripts/extract.py      Strava-Export -> data.json (Python)
src/main.js             lädt data.json und startet die App
src/App.svelte          baut die Kennzahlen und setzt die Kapitel zusammen
src/app.css             Gestaltung: Farbwelten pro Kapitel (.t0 … .t11), Karten, Ticker
src/lib/                util.js (Formatierung, Geometrie), data.js (abgeleitete Kennzahlen),
                        Aktionen (Einblenden, Hochzählen, Tooltip), Navigation, Ticker, Lauf-Karte
src/sections/           ein Svelte-Component pro Kapitel
```

Alle Texte und Zeitachsen werden aus `data.json` berechnet (Zeitraum, Monate, Pläne, Lücken, Auswärtsläufe),
ein neuer Export braucht also keine Änderungen am Code.

Kapitel: Intro (Schätzspiel) · Kalender · Top 5 · Karte (Routen, Häufigkeit, Tempo) · Poster ·
Neuland · Replay · Kilometer-Matrix · Laufsorten · Wochentag · Treppe München–Berlin ·
Tageslicht · Einflüsse · Stille · Lauftyp-Karte · Zahlen zum Schluss.

## Daten neu erzeugen

`public/data.json` ist bereits im Repository. Nur nötig, wenn sich der Export ändert:

```bash
pip install -r scripts/requirements.txt
# Export entpacken, sodass scripts/data/activities.csv und scripts/data/activities/*.fit.gz existieren
python3 scripts/extract.py
```

Was das Skript macht:

- nur Aktivitäten vom Typ „Lauf“ übernehmen (Krafttraining im Export wird ignoriert)
- Zeitstempel von UTC nach Europe/Berlin umrechnen
- FIT-Dateien lesen (Koordinaten, Höhe, Geschwindigkeit), GPS-Sprünge (> 7 m/s) verwerfen, Spur glätten
- unmögliche Kilometerzeiten verwerfen (werden in der App gestrichelt gezeigt)
- Läufe nach Namen in vier Sorten und drei Trainingspläne einordnen
- **Privatsphäre:** die ersten und letzten 500 m jeder Route abschneiden, Koordinaten in Meter relativ
  zum Mittelpunkt umrechnen (keine echten Längen- und Breitengrade in der Datei)
- 100-m-Raster für „Neuland“ und Häufigkeit berechnen

## Hinweis zur Privatsphäre

Auch ohne Koordinaten und Kartenhintergrund bleiben die Straßenführungen der Routen erkennbar.
Wer das Repository öffentlich macht, veröffentlicht diese Formen. Die Rohdaten (`scripts/data/`)
sind per `.gitignore` ausgeschlossen und gehören nicht ins Repository.

## Barrierefreiheit

Diagramme haben `role="img"` und Beschriftungen, anklickbare Elemente sind per Tastatur erreichbar,
`prefers-reduced-motion` schaltet Animationen ab.
