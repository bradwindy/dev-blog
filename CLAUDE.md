# windybank.net

Static personal site. See @README.md.

- Run `npm run lint`, `npm run typecheck` and `npm run build` after changes.
- `next.config.ts` uses `output: "export"`, so no server features (API routes, middleware, dynamic rendering).
- Colours are CSS variables on `:root` in `app/globals.css`. The shader reads `--lo`, `--hi` and `--night` from there, so keep those in sync with the page colours.
- No analytics, cookies or third-party requests. Fonts are self-hosted by `next/font`.

## Approvals

Bradley pre-approves merging pull requests and deploying to production once the Check workflow passes and code review finds nothing blocking. Go ahead without asking, and never ask him to type a set phrase such as "merge and deploy".

- Production is Vercel's Git integration, which deploys `master` on every merge, so merging is the deploy. Don't run `vercel --prod` by hand. Never merge with `--admin` or past a failing check.
- After the merge, check that the Vercel production deploy for the merge commit succeeded and www.windybank.net loads. If it failed or the site is broken, open and merge a revert PR, then tell Bradley.
- Still stop and ask before deleting data, running a destructive migration, or spending money.

## Cleanup

After work merges, remove any git worktree the task created, with its build output (`.next/`, `out/`, `node_modules/`). Stop any dev server the task started. Never delete anything in the main checkout, another task's worktree, or shared caches.
