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

## Sicherheitshinweise
- `MAGUSPACE_SETUP_KEY` niemals in Git committen.
- D1 nicht öffentlich zugänglich machen.
- Admin-Zugriff nur an vertrauenswürdige Personen vergeben.
- Vor produktiver Nutzung sind zusätzliche Rate-Limits, strengere Origin-/CSRF-Prüfungen, Backups und Passwort-Reset empfehlenswert.
