# ★ GOVS Study Guide

Lern-App für die Gouverneure der USA: alle 50 Bundesstaaten, dazu D.C. (Bürgermeisterin) und die 5 bewohnten Territorien (Puerto Rico, Guam, Amerikanische Jungferninseln, Amerikanisch-Samoa, Nördliche Marianen) – 56 Einträge.
Pro Eintrag: Staat mit Kürzel, Hauptstadt, Region, Gouverneur/in, Partei, Amtsantritt, Amtsende und nächste Wahl, Amtszeitbegrenzung, Vize und 2–4 Fakten.
Schwester-App des „POTUS Study Guide“, im gleichen Stil (US-Regierung × Neobrutalismus). Läuft als Web-App (PWA) auf dem iPhone-Homescreen, auch offline.

**Datenstand: 7. Dezember 2026.** Nach der Wahl vom 3. November 2026 zeigt die App bereits die **gewählten** Gouverneure. Wer sein Amt noch nicht angetreten hat, ist mit Datum markiert („ab 18.01.2027“), und im Steckbrief steht, wer bis dahin noch amtiert. Nach dem Amtsantritt springt die Anzeige von selbst um – du musst dafür nichts ändern.

**Zwei Lernthemen** mit getrenntem Fortschritt (Umschalter oben in Start, Karten, Training und Fehleranalyse):
- **Gouverneure**
- **Hauptstädte** (Quizfragen zu Hauptstadt und Region zählen ebenfalls hierfür)

**Lernmodi:**
- **Karteikarten**: Staat → Gouverneur oder Gouverneur → Staat (bzw. Staat ↔ Hauptstadt), Rückseite mit Steckbrief, „Nochmal“/„Gewusst“ (Leitner-System, Level 0–5, schwache Karten kommen öfter)
- **Quiz**: 10 Fragen, 4 Antworten. Themen frei kombinierbar: Staat → Gouverneur, Gouverneur → Staat, Partei, Fakten (Name geschwärzt), Amtsantritt, Hauptstadt, Region. Falsche Antworten kommen bevorzugt aus Nachbarstaaten, der gleichen Region oder deinen eigenen Verwechslungen.
- **Training → Zuordnen**: 4, 5 oder 7 Gouverneure (bzw. Hauptstädte) ihren Staaten zuordnen
- **Training → Marathon**: Staaten alphabetisch oder in Beitrittsreihenfolge (D.C. und Territorien am Schluss). *Durchlauf* mit Stoppuhr, Fehlerzähler, Tipp, Auflösen, Aufgeben und Rekord – oder *Kette*: bei Fehler/„Weiß nicht“ siehst du die nächsten 3, dann geht es von vorne los (Rekord = längste Kette). Der Nachname reicht, wenn er eindeutig ist; sonst kommt der Hinweis „mehrdeutig“. Namensvorschläge lassen sich abschalten.
- **Lexikon**: *Liste* nach Regionen (Suche nach Staat, Kürzel, Name, Partei oder Stichwort; pro Region „Lernen“ und „Quiz“), *Karte* (Kachelkarte, Farbe nach Partei oder Lernstand), *Statistik* (Parteien, Frauenanteil, Alter, Amtsdauer, nächste Wahlen, Amtszeitbegrenzungen, Kurioses)
- **Fehleranalyse**: häufigste Fehler mit Fehlerart und „verwechselt mit …“, häufigste Verwechslungspaare, Fehlerquote je Quiz-Thema und Region, „Quiz nur mit meinen Fehlern“, Einzeltraining (Steckbrief + „Nicht verwechseln“ + 4 Fragen)
- **Abschnitte**: in allen Modi mehrere Regionen gleichzeitig wählbar, dazu „★ Schwächen“ und „Nur D“ / „Nur R“

**Extras:** Intro-Animation (Tippen überspringt) · Gouverneur des Tages · 13 Orden mit je drei Stufen (Bronze, Silber, Gold) · Backup-Code zum Sichern und Wiederherstellen

**Fortschritt:** jeder Eintrag bringt 0–5 Punkte (= Level), 56 × 5 = 280 Punkte = 100 % (alle auf Level 1 = 20 %). Gespeichert wird lokal auf dem Gerät.

---

## Installation über GitHub Pages (geht komplett vom iPhone aus)

### 1. Repository anlegen
1. Auf [github.com](https://github.com) einloggen (oder kostenloses Konto erstellen).
2. Oben rechts **+ → New repository**.
3. Name z. B. `govs`, Sichtbarkeit **Public** (GitHub Pages ist bei kostenlosen Konten nur für öffentliche Repos verfügbar).
4. **Create repository**.

### 2. Dateien hochladen
1. ZIP-Datei in der **Dateien**-App antippen → sie wird automatisch entpackt.
2. Im neuen Repo auf **uploading an existing file** (bzw. **Add file → Upload files**) tippen.
3. **Alle Dateien** aus dem entpackten Ordner auswählen (alle liegen auf einer Ebene, keine Unterordner):
   `index.html, style.css, app.js, data.js, sw.js, manifest.webmanifest, apple-touch-icon.png, icon-192.png, icon-512.png, splash-1206x2622.png, README.md`
4. Unten **Commit changes**.

### 3. GitHub Pages einschalten
1. Im Repo: **Settings → Pages** (am Handy ggf. über das Menü „…“ zu Settings).
2. Bei **Source**: „Deploy from a branch“, Branch **main**, Ordner **/ (root)** → **Save**.
3. 1–2 Minuten warten. Die Adresse lautet dann:
   `https://DEIN-BENUTZERNAME.github.io/govs/`

### 4. Auf den Homescreen
1. Die Adresse in **Safari** öffnen (wichtig: Safari, nicht Chrome).
2. **Teilen-Symbol** (Quadrat mit Pfeil) → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Fertig – die App startet im Vollbild mit eigenem Icon und funktioniert auch offline.

---

## Daten selbst aktualisieren

Alle Inhalte stehen in `data.js`. Oben in der Datei ist jedes Feld erklärt.

1. Eintrag über das Kürzel suchen, z. B. `id:"TX"`.
2. Felder ändern, z. B. `name`, `partei`, `seit`, `vize`, `fakten`.
   Bei einem Wechsel den alten Amtsinhaber als `vorgaenger` eintragen.
3. Ganz oben `const STAND = "…"` auf das heutige Datum setzen.
4. In `sw.js` die Zeile `const CACHE = "govs-v1";` hochzählen (z. B. `govs-v2`).
5. Geänderte Dateien bei GitHub ersetzen (Add file → Upload files), danach die App einmal schließen und neu öffnen.

Der Lernfortschritt hängt am Kürzel, nicht am Namen – ein neuer Gouverneur löscht also keinen Fortschritt.

## Hinweise

- **Fortschritt** liegt nur auf diesem Gerät. Wenn du die App vom Homescreen löschst, ist auch der Fortschritt weg – mach vorher unter **Start → Backup** eine Sicherung (Code in die Notizen kopieren).
- Offen zum Datenstand: Für Iowa und die Nördlichen Marianen steht nur „Januar 2027“ als Amtsantritt (Tag noch nicht bekannt). Bei Holscher (KS), Meyer (DE), Ada (GU) und Pula (AS) fehlt ein gesichertes Geburtsjahr; sie fehlen deshalb in der Alters-Statistik.
- D.C. hat keinen Gouverneur; dort steht die Bürgermeisterin. Puerto Ricos Partei PNP gehört auf Bundesebene zu den Republikanern, wird hier aber als eigene Partei gezählt.
