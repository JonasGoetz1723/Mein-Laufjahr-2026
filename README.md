# Mein Laufjahr 2026

**Interaktive Wrapped-Story über mein Online-Leben 2026: 100 Läufe, 715 Kilometer und 2,8 Millionen Schritte.**

Semesterprojekt im Kurs *Information Design* (HI, Dozent: Fidel Thomet). Aufgabe: *„Create an interactive visualisation of your online life in 2026. Focus on narration, showing insights, graphic design and playful interactions.“*

Die Seite ist eine Single-Page-Anwendung mit Svelte 5 und Vite. Sie ist komplett auf Deutsch.

---

## Worum es geht

Mein Online-Leben 2026 besteht zu großen Teilen aus Bewegung: Jeder Lauf landet bei Strava, jeder Schritt in Apple Health. „Mein Laufjahr 2026“ erzählt dieses Jahr als scrollbare Geschichte mit 20 Screens: vom ersten Lauf am 3. Januar über die Pause im Februar und den 21-km-Lauf im September bis zum 100. Lauf im Dezember.

Die Geschichte folgt einer Heldenreise: Ruf des Abenteuers, Weigerung, Rückkehr, Training, Feuerprobe, entscheidende Prüfung, langer Weg zurück, Comeback. Jedes Kapitel hat eine eigene Aussage, die sich aus den Daten ableiten lässt, zum Beispiel: *Fortschritt ist keine Gerade.*

### Gestaltung

Clean und modern, zwischen On und Nike, im Stil von Spotify Wrapped: füllende Farbflächen, riesige Zahlen in kondensierter Schrift (Barlow Condensed), ruhige Texte (Inter), runde Karten.

Die **Farben folgen den Schuhen des Jahres**. Wer scrollt, sieht den Schuhwechsel an der Farbwelt:

| Zeitraum | Schuhe | Farbwelt |
|---|---|---|
| Januar bis März | Adidas, schwarz-weiß | Schwarz und Weiß |
| April bis Juni | Nike, neongelb-weiß | Neongelb mit orangefarbenem Akzent |
| Juli bis September | Nike, pink | Pink |
| Oktober bis Dezember | Nike, weiß | Weiß, Lila und Pfirsich |

Hell und dunkel wechseln sich ab, damit sich die Geschichte wie eine Folge von Karten anfühlt.

### Interaktionen

- **Tipp-Spiel:** Zu Beginn schätzt man die Kilometer des Jahres. Im Finale gibt es die Auflösung mit Abweichung in Prozent.
- **Zähler 001 → 100:** Beim Scrollen läuft ein großer Zähler durch alle 100 Läufe, hält bei 25, 50, 75 und 100 und färbt sich mit dem Schuh. Der Kilometerzähler am Bildschirmrand läuft synchron mit.
- **Stadionrunden:** 250 Punkte füllen eine Laufbahn, passend zu den ersten 100 Kilometern.
- **Routen:** Mini-Karten der Läufe, dazu der Vorher-Nachher-Vergleich zwischen dem ersten und dem längsten Lauf.
- **Lauf nachverfolgen:** Regler und „Lauf abspielen“ bewegen einen Punkt über die Route des 21-km-Laufs. Dazu gibt es Zeit, Pace, Höhe und Höhenprofil.
- **Wie weit ist das eigentlich?** Vier Tabs vergleichen die Strecken mit Luftlinien (Stuttgart, Zürich, Salzburg, Paris, Berlin), mit Radfahren und mit der Zugspitze.
- **Körper-Kapitel mit Apple Health:** Laufmechanik, Herz und Motor (VO₂max, Ruhepuls, HRV), Workouts nach Sportart.
- **Schritt-Duell:** Man tippt im Takt der eigenen Laufschritte. Der Takt wird aus Schrittlänge und Laufgeschwindigkeit berechnet.
- **Schuhregal:** Vier Paare zum Auswählen, jeweils mit Läufen, Kilometern, Pace und längstem Lauf der Phase.
- **Monatsexplorer:** Zwölf Monate mit je 13 Kennzahlen.
- **Poster-Generator:** Eigener Titel, vier Schuhfarben, Export als PNG.
- **Navigation:** Segmentleiste oben (anklickbar), Weiter-Button, „Story überspringen“, per Tastatur bedienbar, reduzierte Bewegung bei `prefers-reduced-motion`.
- **Konfetti-Klick** in den Farben der aktuellen Phase.

### Datenanalyse und Erkenntnisse

Alle Kennzahlen werden im Browser aus den Rohdaten berechnet (`src/lib/story.js`). Ein paar Ergebnisse:

- 100 Läufe, 715,22 km, 77,6 h Bewegungszeit, Ø-Pace 6:31 min/km, 1.632 m Anstieg
- Längster Lauf: 21,12 km am 6. September
- 35 Tage Pause zwischen 26. Januar und 2. März
- Im März +715 % Laufkilometer gegenüber dem Januar
- Juni war mit 114,19 km der stärkste Monat
- VO₂max-Schätzwert: 34,5 (11. Januar) → 41,8 (8. Juni), das sind rund +21 %
- 8 Lauftage in Folge im Dezember (40,66 km)
- Heißester Lauf 33,4 °C, kältester −0,6 °C
- 2,85 Mio. Schritte (Ø 8.332 pro Tag), an 42 % davon lief ich
- Lieblingstag Montag, Lieblingsstunde 16 Uhr (lokale Zeit)

Wo Strava und Apple Health sich überschneiden (zum Beispiel Läufe und Workouts), steht das als Hinweis auf der Seite. Der Pause-Screen erfindet keine Gründe, und Gesundheitswerte werden nicht bewertet.

---

## Starten (mit Zugang zum Repository)

**Voraussetzungen:** [Node.js](https://nodejs.org) ab Version 20.19 (empfohlen 22) und Git.

```bash
# 1. Repository klonen (Adresse aus dem Repository kopieren)
git clone <repository-url>
cd <ordnername>

# 2. Abhängigkeiten installieren
npm install

# 3. Entwicklungsserver starten
npm run dev
```

Der Terminal zeigt danach eine Adresse, meist **http://localhost:5173**. Im Browser öffnen, fertig. Änderungen im Code erscheinen sofort.

In **VS Code** geht es genauso: Ordner öffnen, Terminal öffnen (`Strg` + `Ö` oder *Terminal → Neues Terminal*), die Befehle 2 und 3 ausführen und `Strg` + Klick auf die Adresse.

Weitere Befehle:

```bash
npm run build     # Produktionsversion nach dist/ bauen
npm run preview   # gebaute Version lokal testen
```

Läuft `npm run dev` nicht, hilft meist: Node-Version prüfen (`node -v`), danach den Ordner `node_modules` löschen und `npm install` wiederholen.

---

## Online stellen (GitHub Pages)

1. Repository auf GitHub pushen (Branch `main`).
2. Auf GitHub: *Settings → Pages → Source: GitHub Actions*.
3. Der Workflow `.github/workflows/deploy.yml` baut die Seite bei jedem Push und veröffentlicht sie unter `https://<nutzername>.github.io/<repository>/`.

Die Seite benutzt relative Pfade (`base: './'`), funktioniert also in jedem Unterordner.

---

## Projektaufbau

```
├── index.html
├── public/
│   ├── data.json          # 100 Läufe mit gekürzten Routen (aus Strava)
│   ├── health.json        # aggregierte Apple-Health-Werte
│   └── shoes/             # Fotos der vier Schuhpaare
├── scripts/
│   ├── extract.py         # Strava-Export → public/data.json
│   ├── health.py          # Apple-Health-CSVs → public/health.json
│   └── requirements.txt   # pandas, fitparse
└── src/
    ├── main.js            # lädt Daten, startet die App
    ├── App.svelte         # baut alle Kennzahlen, rendert die 20 Screens
    ├── app.css            # Design-System: Themes je Schuhphase, Typografie, Karten
    ├── lib/
    │   ├── story.js       # alle Berechnungen aus den Rohdaten
    │   ├── era.js         # Schuhphasen: Farben, Zuordnung der Screens
    │   ├── util.js        # Formatierung (Deutsch), Geometrie
    │   └── …              # Bausteine: Screen, Nav, Odo, Route, RouteScrub,
    │                      #   Tapper, Shelf, Cover, Count, Bars, Trip, Tip
    └── screens/           # S01Intro … S20Finale, ein Screen pro Kapitel
```

Schriften werden lokal über `@fontsource` eingebunden. Die Seite fragt keine externen Dienste an.

---

## Daten neu erzeugen

Die fertigen Dateien `public/data.json` und `public/health.json` sind bereits im Repository. Wer die Daten neu erzeugen will:

```bash
pip install -r scripts/requirements.txt

# Strava-Export entpacken nach scripts/data/ (activities.csv und Ordner activities/ mit *.fit.gz)
python3 scripts/extract.py

# Apple-Health-CSVs in einen Ordner entpacken
python3 scripts/health.py <ordner-mit-apple-health-csvs>
```

- **Strava:** Export unter *Einstellungen → Mein Konto → Daten herunterladen oder Konto löschen*. Das Skript liest nur Aktivitäten der Art „Lauf“, rechnet UTC in Europe/Berlin um, filtert GPS-Sprünge und kürzt jede Route an Start und Ende um 500 m.
- **Apple Health:** Das Skript fasst die CSV-Exporte zu Tageswerten, Workouts und Mittelwerten zusammen. Datenstand ist der 8. Dezember 2026.

---

## Datenschutz

- Von den Routen sind Start und Ende um je 500 m entfernt. Die Streckenformen bleiben aber sichtbar. Vor einer öffentlichen Veröffentlichung prüfen.
- Apple Health: nur aggregierte Werte. Gewicht und BMI sind bewusst nicht enthalten.
- Die Roh-Exporte (ZIP, FIT-Dateien, CSVs) stehen in der `.gitignore` und gehören nicht ins Repository.
- Die Schuhfotos in `public/shoes/` stammen aus externen Quellen. Vor einer öffentlichen Veröffentlichung die Rechte klären oder durch eigene Fotos ersetzen (gleiche Dateinamen `a.jpg`, `v.jpg`, `p.jpg`, `w.jpg`).

---

## Entstehung

Das Projekt ist in fünf Versionen gewachsen:

1. **Strava-Wrapped als einzelne HTML-Seite:** erste Idee mit Daten und Routen.
2. **Svelte-Projekt auf GitHub:** saubere Struktur, Datenpipeline, aktualisierter Export mit 100 Läufen.
3. **Storyboard-Version:** 20 statt 30 Screens, storybasiert, Apple Health eingebunden, nur Deutsch.
4. **Comic-Heldenreise:** mehr Interaktionen, Heldenreise als Erzählrahmen.
5. **Wrapped in Schuhfarben (diese Version):** cleaner und moderner, Farben nach den getragenen Schuhen, Schuhregal und Poster-Generator.

Das Design-Diary mit den einzelnen Entscheidungen wird separat abgegeben.

### Hinweis zur Nutzung von KI

Die Aufgabe weist darauf hin, dass KI optional ist. Für dieses Projekt wurden Code, Texte und Gestaltungsvorschläge mit Unterstützung von Claude (Anthropic) erarbeitet. Idee, Daten, Storyboard, Auswahl der Schuhe und alle Gestaltungsentscheidungen kamen vom Autor. Alle Zahlen wurden gegen die Rohdaten geprüft.

---

## Bewertungskriterien

| Kriterium | Umsetzung |
|---|---|
| Visual quality | Wrapped-Look, Schuhfarben als Dramaturgie, durchgängiges Design-System |
| Implementation quality | Svelte 5 (Runes), Datenpipeline in Python, alle Kennzahlen im Browser berechnet, barrierearm (Tastatur, reduzierte Bewegung) |
| Creativity & novelty | Farbwelt folgt den Schuhen, Heldenreise als Erzählung, Schritt-Duell, Poster-Generator |
| Storytelling | 20 Screens in acht Kapiteln, ehrlich erzählte Pausen und Rückschläge |
| Data analysis & insights | Strava und Apple Health verbunden, Vergleiche, Phasenauswertung mit Einordnung |

---

## Technik

Svelte 5 · Vite 8 · Barlow Condensed und Inter (`@fontsource`) · Python (pandas, fitparse) für die Datenaufbereitung.
