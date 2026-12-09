# windybank.net

Personal site for Bradley Windybank. A static Next.js export with a WebGL shader that raymarches a shape and dithers it to two colours.

## Commands

- `npm run dev` - local dev server
- `npm run build` - static export to `out/`
- `npm run lint` and `npm run typecheck`

## Layout

- `app/` - the four pages (home, about, projects, contact) and global styles
- `components/shader-stage.tsx` - the WebGL background. Each page morphs it into a different shape, and clicks send ripples across it
- `components/transition-link.tsx` - links that play a dithered wipe between pages
- `vercel.json` - host redirects to www.windybank.net, old blog URLs to the home page, and no Vercel deployments for branches under `renovate/` (CI still checks their pull requests)

## Dependencies

Renovate opens update PRs on Monday mornings (NZ time). Security fixes can open on any day. Every update waits until its release is 7 days old, security fixes included. Minor, patch and lock file updates, and non-major GitHub Actions updates (grouped into one PR), merge on their own once Check passes. Major updates and anything on a 0.x version need a review. npm majors also need approval on the Dependency Dashboard issue.

`.npmrc` sets `min-release-age=7`, so npm also skips indirect packages under 7 days old when it rebuilds the lockfile. Renovate reads this setting (`minimumReleaseAgePackageManagerSync`), which lets lock file maintenance PRs pass their age check. `renovate.json` asks Renovate for npm 11.10 or later, because older npm ignores the setting.
