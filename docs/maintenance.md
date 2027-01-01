# Maintenance

The rules for approvals and merging are in [CLAUDE.md](../CLAUDE.md). The dependency policy is in the [README](../README.md#dependencies). This page is the how-to.

## Releasing

1. Run `npm ci`, `npm run lint`, `npm run typecheck` and `npm run build`. There is no automated test suite, so check visible changes in a browser too.
2. Open a PR against `master`. The Check workflow runs the same commands on Node 24. Vercel builds a preview, except for `renovate/` branches. Previews need a Vercel sign-in.
3. Squash merge. Every merge to `master` deploys production, even one that only changes documents.
4. Check that the Vercel production deploy for the merge commit succeeded, and that all four pages on www.windybank.net load.

The build downloads the two fonts from Google Fonts, so it needs network access. Visitors get them from the site itself.

## Clearing a stuck Renovate PR

- **`renovate/stability-days` stays pending.** Renovate sometimes never refreshes it, mostly on lockfile and GitHub Actions digest PRs. Check the publish date of every package in the diff, lockfile included, with `npm view <package> time --json`. If all are at least 7 days old, the wait is over.
- **Several PRs at once.** Merging one makes Renovate rebase the rest. Merge one at a time, and check the new head and its Check run before the next.
- **No PRs on a Monday.** See "Awaiting Schedule" on the Dependency Dashboard issue. They normally open the next Monday.
- **Lock file maintenance.** Don't close this PR, because Renovate may not open it again.

## Lockfile error `EALLOWREMOTE`

npm 12 blocks a Tailwind package by mistake, so Renovate used to change `package.json` without the lockfile and `npm ci` failed. `allow-remote=all` in `.npmrc` fixes it. If it comes back:

1. Make the same bump on a new branch from `master`, and run `npm install` with npm 11.10 or later. Older npm ignores the 7-day setting in `.npmrc`.
2. Keep any indirect package at its old version if the new one is under 7 days old.
3. Run the checks, then open a PR that names the Renovate PR it replaces.

## Lifting a hold

| Hold | Lift it when |
|---|---|
| TypeScript below 7 | `npm view typescript-eslint peerDependencies` allows 7 |
| Node and `@types/node` below 25 | the Vercel project's Node version moves past 24 |

Change Node in both workflow files and the Vercel project together.
