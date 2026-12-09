# MaguSpace

A responsive family web hub built with vanilla HTML, CSS, and JavaScript, Cloudflare Pages Functions, and D1.

## Features

- First-time setup with a setup key and initial administrator profile
- Login and logout with hashed passwords and server-side sessions
- Personal and shared spaces
- Theme, accent color, and widget selection for each space
- Drag-and-drop widget ordering, saved separately for every space
- Midnight, Cloud, Ocean, and Forest themes
- Accent colors for buttons, widget icons, highlights, focus states, and other interface elements
- Weather widget powered by Open-Meteo, with no API key required
- Awake log with daily check-ins, available only in the Main Space
- WebVault and private notes
- Responsive layout and PWA foundation

## Cloudflare Pages setup

1. Create a D1 database named `maguspace-db`.
2. Check `wrangler.toml` and add the database ID.
3. Configure the Cloudflare Pages D1 binding with the variable name `DB`.
4. Set the `MAGUSPACE_SETUP_KEY` secret.
5. Set the build output directory to `public`. Leave the build command empty. Keep `functions/` in the project root.

## Database

For a fresh installation:

```bash
npx wrangler d1 execute maguspace-db --remote --file=./schema.sql
```

For an existing installation with tables already created:

```bash
npx wrangler d1 execute maguspace-db --remote --file=./migrations/0002_awake_logs.sql
```

Alternatively, run the SQL in `migrations/0002_awake_logs.sql` from the D1 console. This migration only adds the table and index used by the Awake log; it does not change existing entries.

## First-time setup

Open the site, choose **Open first-time setup**, and enter the family name, display name, username, password, and Cloudflare setup key. Setup is then locked.

## Weather

The weather widget uses Open-Meteo geocoding and forecast endpoints. Enter a city in the widget or in settings. It does not request the device location automatically and does not require an API key.

## Awake log

The Awake log is available only in the Main Space. The API also verifies server-side that a request belongs to the authenticated user's Main Space. One entry is stored per day and can be updated later.

## Project structure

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

## MaguSpace extensions

The three standalone tools are available from the horizontally scrolling navigation after sign-in:

- **API Lab** (`/tools/api-lab/`): choose HTTP methods, configure headers and request bodies, inspect status and timing, and format JSON responses. Requests run directly in the browser. External servers must send appropriate CORS headers. Credentials are not saved in MaguSpace.
- **ColorLab** (`/tools/colorlab/`): convert HEX, RGB, and HSL values, preview colors, run a WCAG contrast check, and maintain a local palette. Palettes are stored only in browser local storage.
- **Audio Studio** (`/tools/audio/`): select local audio files, preview tracks, trim the first track, adjust volume, and combine multiple tracks into one WAV file. Processing happens locally through Web Audio. No audio files are uploaded. Supported input formats depend on the browser.

The extensions use the existing MaguSpace session for access control and do not need additional D1 tables or secrets.

## Map status, language, and wallpaper

- Family members can share status posts with text and an optional image. Location and coordinates are voluntary and are shared only after explicit browser permission.
- Posts can be viewed in the feed without a map or on OpenStreetMap tiles with markers and popups. The D1 migration `migrations/0007_map_status.sql` is required.
- OpenStreetMap does not require a key. The map loads Leaflet and map tiles from public endpoints, so the visitor's IP address is shared with the relevant services when the map is opened. Choose a tile provider with suitable terms for larger or public deployments.
- English and German are available on the sign-in screen and in settings, and the selection is saved locally in the browser. No external translation API or API key is required.
- A custom photo wallpaper and blur setting are saved per space in D1 and loaded on other devices.
- Uploaded status images are resized and stored as image data in D1. For large or public deployments, move image storage to Cloudflare R2.

## Photo wallpaper and assistant

- Custom photo wallpapers and blur settings are saved per space in D1. The `migrations/0008_space_wallpapers.sql` migration is required. Apply it to an existing database after earlier migrations:

```bash
npx wrangler d1 execute maguspace-db --remote --file=./migrations/0008_space_wallpapers.sql
```

- The assistant uses the Workers AI binding `AI` with the `@cf/zai-org/glm-4.7-flash` model. Chat settings for name, personality, online search, and language are saved in the space configuration.
- Optional online search uses Wikimedia search and does not require an API key.
- Cloudflare Pages must have the Workers AI binding `AI`, and the project must be redeployed after adding it. Workers AI currently includes a free allowance. Usage beyond that allowance is billed according to the account plan. See https://developers.cloudflare.com/workers-ai/platform/pricing/.
- The assistant disables the GLM model's thinking mode so short questions receive a visible answer directly and output budget is not consumed by internal reasoning.

## Customizability

- You can easily add new APIs or Widgets to your own Maguspace copy
- If you want to have your code in the source-code you can fork the repository or clone it locally and create a pull request from your fork to our 'main' branch and we will see if we merge it to our main branch (if so, you will be notified)

## Screenshots
Login:
<img width="1599" height="899" alt="grafik" src="https://github.com/user-attachments/assets/83e3bbc1-1ba6-4e4c-a129-5f2331842fb7" />
Dashboard:
<img width="1599" height="734" alt="grafik" src="https://github.com/user-attachments/assets/2621b9e3-9bdb-4ee3-9dcd-03d7a3bb2a17" />
API Lab:
<img width="1595" height="811" alt="grafik" src="https://github.com/user-attachments/assets/ba76275e-9e0f-4f82-998d-c3fb18baaf64" />
Color Lab:
<img width="1599" height="853" alt="grafik" src="https://github.com/user-attachments/assets/1c85a3fb-b2b3-4c4a-802c-bab22b0392b0" />
Audio:
<img width="1599" height="886" alt="grafik" src="https://github.com/user-attachments/assets/634b8952-32ad-4d74-936d-943ab5403bd9" />
