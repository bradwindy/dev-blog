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

## Renovate

Bradley does not sign off Renovate updates. Every update, majors and 0.x included, merges on its own once Check passes and the release is 7 days old. Never ask him about one or put one on a decision card.

- If an update fails Check, fix it in a PR (pre-approved above). If it can't be fixed yet, add a hold rule to `renovate.json` (`allowedVersions`) with the reason and when to remove it, then merge that.
- A stuck PR is yours to clear. If Check passes but Renovate's own `renovate/stability-days` status stays pending (not failed) after the release age has passed, check the npm publish date of every package the PR changes, lockfile included, and merge it by hand only when all are 7+ days old. If it has an artifact error, fix it as above.
- Keep `renovate.json` aligned with Bradley's other repos: Monday morning schedule, no hourly PR limit, 7-day wait for everything. Unlike some of them it rebases PRs that fall behind `master`, because majors merge here with no review and Check is free on this public repo.

## Cleanup

After work merges, remove any git worktree the task created, with its build output (`.next/`, `out/`, `node_modules/`). Stop any dev server the task started. Never delete anything in the main checkout, another task's worktree, or shared caches.
