# MaguSpace

**A shared, customizable home for family life.**

MaguSpace is an open-source family hub with a personal dashboard, shared spaces, and everyday tools. It is built with vanilla HTML, CSS, and JavaScript, and runs on Cloudflare Pages with D1.

## Features

- Personal and shared spaces with customizable widgets, themes, colors, and wallpapers
- Family board, shared tasks, phonebook, status updates, notes, and saved links
- Weather, daily check-ins, and a quiet Relax Hub
- API Lab, ColorLab, and Audio Studio
- English and German interface
- Responsive layout with a Progressive Web App foundation

## Screenshots

<p align="center">
  <img src="https://github.com/user-attachments/assets/83e3bbc1-1ba6-4e4c-a129-5f2331842fb7" alt="MaguSpace sign-in page" width="49%">
  <img src="https://github.com/user-attachments/assets/2621b9e3-9bdb-4ee3-9dcd-03d7a3bb2a17" alt="MaguSpace dashboard" width="49%">
</p>
<p align="center">
  <img src="https://github.com/user-attachments/assets/ba76275e-9e0f-4f82-998d-c3fb18baaf64" alt="API Lab" width="32%">
  <img src="https://github.com/user-attachments/assets/1c85a3fb-b2b3-4c4a-802c-bab22b0392b0" alt="ColorLab" width="32%">
  <img src="https://github.com/user-attachments/assets/634b8952-32ad-4d74-936d-943ab5403bd9" alt="Audio Studio" width="32%">
</p>

## Deploy to Cloudflare Pages

1. Create a D1 database named `maguspace-db`.
2. Connect the repository to Cloudflare Pages. Set the build output directory to `public`, leave the build command empty, and include the root-level `functions/` directory.
3. Set the D1 binding name to `DB`, update the database ID in `wrangler.toml`, and add `MAGUSPACE_SETUP_KEY` as a secret.
4. Initialize the database. For a fresh database, run `schema.sql` and then every SQL file in `migrations/` in numeric order. For an existing database, apply only migrations that have not yet been run.

Example:

```sh
npx wrangler d1 execute maguspace-db --remote --file=./schema.sql
npx wrangler d1 execute maguspace-db --remote --file=./migrations/0002_awake_logs.sql
```

Repeat the migration command for each remaining migration in ascending filename order. The optional assistant requires a Cloudflare Workers AI binding named `AI`.

## Tools

- **API Lab** — Send HTTP requests from your browser and inspect the responses. Requests go directly to the selected server; its CORS policy applies.
- **ColorLab** — Explore HEX, RGB, and HSL colors, check contrast, and save palettes locally in your browser.
- **Audio Studio** — Preview, trim, adjust, and combine local audio files. Processing stays in your browser; supported formats depend on the browser.

## License

[MIT License](LICENSE)
