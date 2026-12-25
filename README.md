# Valor Strength mockups

Double-click `Open Valor mockups.bat` (needs Node.js). It opens the page where you choose between the three designs.

| Mockup | Folder | Edit it in |
| --- | --- | --- |
| A, Underground | `mockups/a-underground` | the same folder |
| B, Four plates, one bar | `mockups/b-four-plates` (built files) | `valor_b_site`, then export again |
| C, Find your strength | `mockups/c-find-your-strength` | the same folder |

Facts and open questions are in `VALOR_BRIEF.md`. Original photos and clips are in `valor_media`.

## Mockup A

- Page: `mockups/a-underground/index.html`. Owner's dashboard: `mockups/a-underground/admin.html`.
- The dashboard is a demo. It saves in the browser you use it in, so other visitors do not see the changes. The live site needs a login, a database and hosting.
- Default content (classes, workouts, coaches, plans, gallery) is in `js/content.js`.
- Clips in `clips` are cut from Valor's own public reels. Each one is used in one place only.
- Reviews and member numbers stay hidden until real ones are entered in the dashboard.
- The location map is drawn from `js/streets.js`, taken from OpenStreetMap. Keep the "© OpenStreetMap contributors" credit on the page.
