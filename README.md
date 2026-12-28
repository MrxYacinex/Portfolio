# Portfolio

Personal website of Yacine Tadjine, and home of **NumCS Quest**, a study game for ETH's Numerical Methods for Computer Science course.

Live at <https://ytadjine.com>, hosted on Cloudflare Pages. Pushing to `main` deploys it.

## Development

Needs Node 22.12 or newer (see `.node-version`).

```sh
npm install
npm run dev      # http://localhost:8080
npm test         # pages, demos, login API and progress sync
npm run lint
npm run build    # output in dist/
```

`npm run dev` doesn't run the login API, so the game hides its login button. To run the site with the API and a local database:

```sh
npm run build
npx wrangler pages dev dist --d1 NQ_DB
```

## Where things are

| Path | What |
| --- | --- |
| `src/data/profile.ts` | Education, roles, awards, skills, contact links |
| `src/data/projects.ts` | Texts and links of all projects |
| `src/pages`, `src/components` | The website (React, TypeScript, Tailwind) |
| `src/components/YardMap.tsx`, `src/lib/planner.ts` | The map on the CRATER page and its route planner, a port of [navigation_and_controls](https://github.com/MrxYacinex/navigation_and_controls) |
| `src/data/yard.json`, `public/yard` | Terrain grid, waypoints and rendered maps from that repository's Mars Yard scan |
| `src/components/project` | Interactive demos on the project pages, loaded on demand |
| `public/numcs-quest` | The game: `index.html` (German) and `en.html` (English), with Python running in the browser through Pyodide |
| `public/hero`, `public/work` | Blender renders: the film and stills at the top of the home page, and one picture per project (`<slug>.webp`, `<slug>-s.webp`) |
| `functions/api/nq` | Accounts and progress sync for the game (Cloudflare Pages Function) |
| `src/test` | Tests |

The sync code exists in both `index.html` and `en.html`. Change it in both; the tests run against each.

## Accounts in NumCS Quest

The API needs a Cloudflare D1 database bound to the Pages project as `NQ_DB`. It creates its tables itself. Without the binding, the game works as before and progress stays in the browser.
