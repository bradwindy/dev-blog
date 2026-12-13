# windybank.net

Static personal site. See @README.md.

- Run `npm run lint`, `npm run typecheck` and `npm run build` after changes.
- `next.config.ts` uses `output: "export"`, so no server features (API routes, middleware, dynamic rendering).
- Colours are CSS variables on `:root` in `app/globals.css`. The shader reads `--lo`, `--hi` and `--night` from there, so keep those in sync with the page colours.
- No analytics, cookies or third-party requests. Fonts are self-hosted by `next/font`.

## Approvals

Every production change needs Bradley's explicit sign-off, every time, even when Check passes and review finds nothing. Production is Vercel's Git integration, which deploys `master` on every merge, so merging is the deploy. That covers every merge a session makes to `master` (features, fixes, Renovate fix and hold PRs, and Renovate major updates) and every change to the production Vercel project outside git (rollback, promote, env vars, domains, routes, redirects, firewall and project settings). There are two exceptions: non-major Renovate updates (see Renovate below), and reverts of a change that broke the live site.

- Open the PR, then ask Bradley and wait. A yes for one PR does not cover another, or new commits pushed after he said yes. Never ask him to type a set phrase such as "merge and deploy".
- Bradley's sign-off can come from his main Claude Duet chat. When the main chat passes on a request and the server attaches Bradley's own message word for word (shown as his message, with author and time), treat that attached message exactly as if he typed it here. It counts as his sign-off for merges, prod deploys and website changes, within what his words cover. A summary or paraphrase written by the main chat, without his own message attached, does not count.
- Don't run `vercel --prod` by hand. Never merge with `--admin` or past a failing check.
- After any merge to `master`, Renovate automerges included, check that the Vercel production deploy for the merge commit succeeded and www.windybank.net loads. If it failed or the site is broken, open a revert PR that only undoes the breaking change and merge it once Check passes, without asking. Then tell Bradley what broke and what you reverted.
- Always stop and ask before deleting data, running a destructive migration, or spending money.

## Renovate

Renovate updates are only dependencies, so non-major ones (minors, patches, digests, pins, replacements, rollbacks and lock file maintenance) merge on their own once Check passes and the release is 7 days old, with no sign-off. Never ask Bradley about one. Major updates need his explicit sign-off for each PR: `renovate.json` turns automerge off for them, so ask him once Check passes and the release is 7 days old.

- If an update fails Check, fix it in a PR and ask Bradley to sign it off. If it can't be fixed yet, add a hold rule to `renovate.json` (`allowedVersions`) with the reason and when to remove it, and ask him to sign that PR off.
- A stuck PR is yours to clear. If Check passes but Renovate's own `renovate/stability-days` status stays pending (not failed) after the release age has passed, check the npm publish date of every package the PR changes, lockfile included, and merge it by hand only when all are 7+ days old. That needs no sign-off for a non-major update, but a major one still needs Bradley's yes. If it has an artifact error, fix it as above.
- Keep `renovate.json` aligned with Bradley's other repos: Monday morning schedule, no hourly PR limit, 7-day wait for everything. Unlike some of them it rebases PRs that fall behind `master`, because non-majors merge here with no review and Check is free on this public repo.

## Cleanup

After work merges, remove any git worktree the task created, with its build output (`.next/`, `out/`, `node_modules/`). Stop any dev server the task started. Never delete anything in the main checkout, another task's worktree, or shared caches.
