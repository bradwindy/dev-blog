# windybank.net

Personal site for Bradley Windybank. A static Next.js export with a WebGL shader that raymarches a shape and dithers it to two colours.

## Commands

- `npm run dev` - local dev server
- `npm run build` - static export to `out/`
- `npm run lint` and `npm run typecheck`

## Layout

- `app/` - the four pages (home, about, projects, contact) and global styles
- `components/shader-stage.tsx` - the WebGL background. Each page morphs it into a different shape, and clicks send ripples across it. It draws at 30fps while only drifting and at full rate when something is happening. If you change a shape's size, update its radius in `BOUNDS` too, or its edges get cut off
- `components/transition-link.tsx` - links that play a dithered wipe between pages
- `components/fit-screen.tsx` - stops short pages scrolling on phones, so the art stays behind Safari's address bar
- `vercel.json` - host redirects to www.windybank.net, old blog URLs to the home page, and no Vercel deployments for branches under `renovate/` (CI still checks their pull requests)

## More docs

- [docs/background.md](docs/background.md) - how the animated background works, and what is easy to break on phones
- [docs/maintenance.md](docs/maintenance.md) - releasing, stuck Renovate PRs and lifting holds
- [docs/decisions.md](docs/decisions.md) - why things are the way they are

## Dependencies

Renovate opens update PRs on Monday mornings (NZ time), up to 10 at a time with no hourly limit, and rebases a PR that falls behind `master` so its Check runs again before it merges. Security fixes can open on any day. Every update waits until its release is 7 days old, security fixes included. Every non-major update merges on its own once Check passes, with no review or Dependency Dashboard approval. Major updates open as PRs that wait for Bradley's sign-off. Non-major GitHub Actions updates are grouped into one PR. Two holds stay in `renovate.json`, each with its reason: TypeScript below 7 (typescript-eslint does not support it yet) and Node and `@types/node` below 25 (Vercel builds on Node 24). The Renovate config workflow validates `renovate.json` on PRs that change it.

`.npmrc` sets `min-release-age=7`, so npm also skips indirect packages under 7 days old when it rebuilds the lockfile. Renovate reads this setting (`minimumReleaseAgePackageManagerSync`), which lets lock file maintenance PRs pass their age check. `renovate.json` asks Renovate for npm 11.10 or later, because older npm ignores the setting.
