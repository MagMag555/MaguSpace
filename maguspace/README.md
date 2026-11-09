# MaguSpace – Cloudflare Pages Starter

Ein responsiver Familien-Web-Hub als Vanilla-HTML/CSS/JS + Cloudflare Pages Functions + D1.

## Enthalten
- Erstinstallation mit Setup-Schlüssel und erstem Admin-Profil
- Login/Logout mit gehashten Passwörtern und serverseitigen Sessions
- Admin kann weitere Benutzer anlegen
- Persönliche und gemeinsame Spaces
- Pro-Space Theme, Akzentfarbe und Widget-Auswahl
- WebVault für Links
- Private Notes
- Responsive Layout + installierbare PWA-Grundlage

## 1. D1-Datenbank erstellen
Im Cloudflare Dashboard:
1. Workers & Pages → D1 SQL Database → Create database
2. Name: `maguspace-db`
3. Datenbank-ID kopieren.

Oder mit Wrangler:
```bash
npx wrangler d1 create maguspace-db
```

## 2. Datenbank verbinden
Öffne `wrangler.toml` und ersetze:
`PASTE_YOUR_D1_DATABASE_ID_HERE`
mit deiner echten D1 database_id.

Im Cloudflare Pages Projekt muss die D1-Bindung `DB` heißen. Wenn du über das Dashboard bindest:
Settings → Functions → D1 database bindings → Add binding
- Variable name: `DB`
- D1 database: `maguspace-db`

## 3. Tabellen anlegen
Mit Wrangler im Projektordner:
```bash
npx wrangler d1 execute maguspace-db --remote --file=./schema.sql
```
Alternativ im D1 Dashboard den Inhalt von `schema.sql` im SQL Console ausführen.

## 4. Setup-Schlüssel setzen
Im Cloudflare Dashboard:
Workers & Pages → dein Pages-Projekt → Settings → Variables and Secrets.

Lege ein Secret an:
- Name: `MAGUSPACE_SETUP_KEY`
- Value: ein langes, zufälliges Geheimnis, das du selbst festlegst.

Danach Pages neu deployen.

## 5. Auf Cloudflare Pages veröffentlichen
Einfachster Weg:
1. ZIP entpacken.
2. Projekt in ein privates GitHub-Repository hochladen.
3. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
4. Repository auswählen.
5. Framework preset: None.
6. Build command: leer lassen.
7. Build output directory: `public`.
8. Deploy.

`functions/` muss im Projekt-Root neben `public/` liegen. Nicht in `public/` verschieben.

## 6. Ersteinrichtung
1. Deine Pages-Adresse öffnen.
2. „Erste Einrichtung öffnen“ anklicken.
3. Familienname, Anzeigename, Benutzername und Passwort ausfüllen.
4. Das Secret `MAGUSPACE_SETUP_KEY` eintragen.
5. MaguSpace erstellt den ersten Administrator und einen Main Space.
6. Als Admin anmelden und unter „Benutzer“ weitere Familienprofile anlegen.

WICHTIG: Das Setup funktioniert nur, solange noch kein Benutzer in der D1-Datenbank existiert. Danach ist der Setup-Endpunkt gesperrt.

## 7. Lokaler Test (optional)
Mit Wrangler:
```bash
npx wrangler pages dev public
```
Lokale D1-Bindings und Secrets müssen dafür ebenfalls eingerichtet sein. Für den ersten Test ist ein Cloudflare-Preview-Deployment oft einfacher.

## Projektstruktur
```text
maguspace/
├── public/             # Frontend und PWA
├── functions/          # Pages Functions API
├── schema.sql          # D1 Tabellen
└── wrangler.toml       # Pages-/D1-Konfiguration
```

## Aktueller MVP-Umfang / bekannte Grenzen
- Ein Familien-Hub pro Deployment/Datenbank.
- Admins legen Benutzer an; öffentliche Selbstregistrierung gibt es absichtlich nicht.
- Derzeit gibt es keine Benutzerlöschung, Passwort-Zurücksetzung oder E-Mail-Verifikation.
- Bookmarks werden aktuell im ersten eigenen Space des Benutzers gespeichert.
- Gemeinsame Spaces sind für Familienmitglieder sichtbar; Notizen sind derzeit privat.
- R2-Dateiablage, Kalender, Wetter-API, echtes Drag-and-drop-Widget-Layout, Echtzeit-Sync und erweitertes Rollen-/Freigabesystem sind nächste Ausbaustufen.
- PWA-Caching betrifft nur statische Dateien. API-Daten werden nicht offline gespeichert.
- Vor produktiver Nutzung sollten Rate-Limits für Login, strengere CSRF-/Origin-Prüfungen, Audit-Logs, Backup-Routine und Passwort-Reset ergänzt werden.

## Sicherheitshinweise
- `MAGUSPACE_SETUP_KEY` niemals in Git committen.
- D1 niemals öffentlich zugänglich machen.
- Admin-Zugriff nur an vertrauenswürdige Personen vergeben.
- Für einen öffentlichen Betrieb Login-Rate-Limits und Passwort-Reset ergänzen.
- Der erste MVP speichert keine sensiblen Dokumente und ist als Entwicklungsstarter gedacht, nicht als geprüfter Sicherheitsstandard.
