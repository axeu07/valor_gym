# Valor Strength, Dehradun: Mockup B

Website preview for Valor Strength, Shivam Vihar, Kedarpur, Dehradun. Opening Sunday 27 December 2026.

Concept: **Four plates, one bar.** The four values (Courage, Discipline, Power, Determination) are plates that load onto one bar. Four 20 kg plates on a 20 kg bar make 100, which is also the number of founding members.

Next.js 16 static export, GSAP and Lenis. Enquiries open WhatsApp or the phone; there is no backend.

## Run

```bash
npm ci
npm run dev      # http://localhost:3000/b-four-plates
npm run build    # static site in out/
npm run lint
npm run media    # rebuilds public/media (needs ffmpeg and the sibling folders below)
npm run brand    # rebuilds the share image and favicon
```

The build uses the base path `/b-four-plates`, so copy `out/` to `../mockups/b-four-plates` and serve the `mockups` folder. Opening `index.html` directly from disk does not work. The base path can be changed with the `BASE_PATH` environment variable, and the public address with `NEXT_PUBLIC_SITE_URL`.

## Where things are

- **Words and facts:** `src/lib/content.ts`. A value with `confirmed: false` shows a TO CONFIRM tag. Set it to `true` once the gym confirms it.
- **Opening date and countdown:** `opening` in `content.ts`, logic in `src/lib/opening.ts` (India time).
- **Pictures and clips:** `scripts/build-media.mjs` reads `../mockups/shared` and `../valor_media/instagram`, and writes `public/media` and `src/lib/media-manifest.json`.
- **Hero barbell:** a 3D render, made on this computer for free. The words and `20 KG` are part of the picture, so after changing them (or the colours or lights) in `scripts/barbell/config.mjs`, run `npm install`, `node render.mjs --all --force` and `node pack.mjs` in `scripts/barbell`. It writes `public/media/barbell` and `src/lib/barbell.json`.
- **Logo:** `public/brand` (SVG).
- **Colours:** the variables at the top of `src/app/globals.css`.

Facts and open questions are in `BRIEF.md`. Do not add prices, coach names, reviews or timings until the gym supplies them.
