# MaguSpace

Responsiver Familien-Web-Hub mit Vanilla HTML/CSS/JS, Cloudflare Pages Functions und D1.

## Features
- Erstinstallation mit Setup-Schlüssel und erstem Admin-Profil
- Login/Logout mit gehashten Passwörtern und serverseitigen Sessions
- Persönliche und gemeinsame Spaces
- Pro-Space Theme, Akzentfarbe und Widget-Auswahl
- Widgets per Drag-and-drop sortieren (Reihenfolge wird pro Space gespeichert)
- Themes: Midnight (Dark), Cloud (Light), Ocean und Forest
- Akzentfarbe färbt Buttons, Widget-Icons, Hervorhebungen, Fokusrahmen und weitere UI-Elemente
- Wetter-Widget ohne API-Key über Open-Meteo
- Awake-Log mit täglichem Check-in, nur im Main Space
- WebVault und private Notes
- Responsive Layout und PWA-Grundlage

## Cloudflare Pages Setup
1. D1-Datenbank `maguspace-db` erstellen.
2. `wrangler.toml` prüfen und die Datenbank-ID einsetzen.
3. Cloudflare Pages D1 Binding mit Variablenname `DB` konfigurieren.
4. Secret `MAGUSPACE_SETUP_KEY` setzen.
5. Build output directory: `public`; Build command leer lassen. `functions/` muss im Projekt-Root bleiben.

## Datenbank
Für eine frische Installation:
```bash
npx wrangler d1 execute maguspace-db --remote --file=./schema.sql
```

Für eine bestehende Installation mit bereits angelegten Tabellen:
```bash
npx wrangler d1 execute maguspace-db --remote --file=./migrations/0002_awake_logs.sql
```
Alternativ SQL aus `migrations/0002_awake_logs.sql` in der D1 Console ausführen. Diese Migration fügt nur die Tabelle und den Index für Awake-Log hinzu und verändert keine bestehenden Einträge.

## Ersteinrichtung
Seite öffnen → „Erste Einrichtung öffnen“ → Familienname, Anzeigename, Benutzername, Passwort und Cloudflare-Setup-Schlüssel eingeben. Setup ist danach gesperrt.

## Wetter
Das Wetter-Widget nutzt Open-Meteo-Geocoding und Forecast. Du kannst eine Stadt im Widget oder in den Einstellungen angeben; es wird kein Standort automatisch abgefragt und kein API-Key benötigt.

## Awake-Log
Das Awake-Log wird ausschließlich für den Main Space angeboten. Die API prüft zusätzlich serverseitig, ob die Anfrage wirklich den Main Space des angemeldeten Nutzers betrifft. Pro Tag wird ein Eintrag gespeichert bzw. aktualisiert.

## Projektstruktur
```text
maguspace/
├── public/
│   ├── assets/icon.svg
│   ├── css/style.css
│   ├── js/app.js
│   ├── index.html
│   ├── manifest.json
│   └── sw.js
├── functions/
│   ├── _lib.js
│   └── api/...
├── migrations/0002_awake_logs.sql
├── schema.sql
└── wrangler.toml
```

## MaguSpace Extensions
Die drei eigenständigen Werkzeuge sind nach Anmeldung über die horizontal scrollbare Navigation erreichbar:
- **API Lab** (`/tools/api-lab/`): HTTP-Methoden, frei konfigurierbare Header und Request-Bodies, Status/Timing sowie formatierte JSON-Antworten. Requests laufen direkt im Browser; externe Server müssen passende CORS-Header senden. Zugangsdaten werden nicht in MaguSpace gespeichert.
- **ColorLab** (`/tools/colorlab/`): HEX/RGB/HSL-Konvertierung, Farbvorschau, WCAG-Kontrastprüfung und lokale Farbpalette. Paletten werden ausschließlich im Browser-Local-Storage gespeichert.
- **Audio Studio** (`/tools/audio/`): lokale Audio-Dateien auswählen, Vorschau abspielen, den ersten Track zuschneiden, Lautstärke anpassen und mehrere Tracks nacheinander zu einer WAV-Datei verbinden. Die Verarbeitung findet lokal über Web Audio statt; es werden keine Audiodateien hochgeladen. Die unterstützten Eingabeformate hängen vom Browser ab.

Die Extensions verwenden die bestehende MaguSpace-Session zur Zugriffskontrolle und benötigen keine zusätzlichen D1-Tabellen oder Secrets.

## Sicherheitshinweise
- `MAGUSPACE_SETUP_KEY` niemals in Git committen.
- D1 nicht öffentlich zugänglich machen.
- Admin-Zugriff nur an vertrauenswürdige Personen vergeben.
- Vor produktiver Nutzung sind zusätzliche Rate-Limits, strengere Origin-/CSRF-Prüfungen, Backups und Passwort-Reset empfehlenswert.


## Map-Status, Sprache und Wallpaper
- Familienmitglieder können Status-Beiträge mit Text und einem optionalen Bild teilen. Ort und Standortkoordinaten sind freiwillig; Standort wird erst nach ausdrücklicher Browser-Freigabe übernommen.
- Beiträge können im Feed ohne Karte oder auf OpenStreetMap-Kacheln mit Markern und Popups betrachtet und gelikt werden. Dafür ist die D1-Migration `migrations/0007_map_status.sql` erforderlich.
- Es wird kein Schlüssel für OpenStreetMap benötigt. Die Karte lädt Leaflet und OSM-Kacheln von öffentlichen Endpunkten; beim Öffnen der Kartenansicht wird dabei die IP-Adresse an die jeweiligen Dienste übertragen. Für größere öffentliche Nutzung bitte einen Tile-Anbieter mit passenden Nutzungsbedingungen wählen.
- Die Sprachwahl Deutsch/Englisch ist auf dem Login-Bildschirm und in den Einstellungen verfügbar und wird lokal im Browser gespeichert. Eine externe Übersetzungs-API oder ein API-Schlüssel ist nicht erforderlich.
- Ein eigenes Foto-Wallpaper und die Unschärfe werden pro Space in D1 gespeichert und auf weiteren Geräten geladen.
- Hochgeladene Statusbilder werden verkleinert und als Bilddaten im D1-Datensatz abgelegt. Für eine große oder öffentliche Nutzung sollte auf Cloudflare R2 umgestellt werden.


## Foto-Wallpaper und Assistent
- Eigene Foto-Wallpaper und Unschärfe werden pro Space in D1 gespeichert. Dafür ist die Migration `migrations/0008_space_wallpapers.sql` erforderlich. Auf einer bestehenden Datenbank nach den bisherigen Migrationen ausführen: `npx wrangler d1 execute maguspace-db --remote --file=./migrations/0008_space_wallpapers.sql`.
- Der Assistent läuft über das Workers AI Binding `AI` (Modell `@cf/zai-org/glm-4.7-flash`). Die Chat-Einstellungen für Name, Charakter, Online-Recherche und Sprache werden in der Space-Konfiguration gespeichert.
- Die optionale Online-Recherche verwendet die Wikimedia-Suche. Dafür ist kein API-Schlüssel erforderlich.
- Cloudflare Pages muss die Workers-AI-Bindung `AI` haben und nach der Konfiguration neu deployen. Workers AI weist derzeit ein kostenloses Kontingent aus; oberhalb des Kontingents gelten die Kontotarife. Details: https://developers.cloudflare.com/workers-ai/platform/pricing/

- Der Assistent deaktiviert beim GLM-Modell den Thinking-Modus, damit kurze Fragen direkt eine sichtbare Antwort erhalten und das Ausgabe-Budget nicht für internes Reasoning verbraucht wird.
