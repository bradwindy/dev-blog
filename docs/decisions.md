# Decisions

Why the site is the way it is. Add a line when a choice would be hard to work out from the code.

| When | Decision | Why |
|---|---|---|
| Nov 2026 | Replaced the blog with four static pages. The blog, RSS feed, Bluesky posting, analytics and share images went. | A small site with no server, cookies or trackers. Old blog links go to the home page. |
| Nov 2026 | No Vercel deploys for `renovate/` branches. | They made over half of all deployments and used up storage. CI still checks them. The cost is no preview on those PRs. |
| Nov 2026 | Renovate merges through PRs, not straight to the branch. | Check has to pass on the PR first. |
| Nov 2026 | `allow-remote=all` in `.npmrc`. | Works around an npm 12 bug ([npm/cli#9548](https://github.com/npm/cli/issues/9548)). Remove it once npm fixes that. |
| Nov 2026 | NZ Images and the NZ MCP collection link to their windybank.net addresses. | iolab.nz has shut down, so never link to it. The GitHub repos kept their old names. |
| Dec 2026 | Every update waits 7 days, security fixes included. | npm's own age setting would refuse a newer release anyway, and the PR would fail. |
| Dec 2026 | Non-major updates merge on their own. Majors wait for sign-off. | Non-majors are low risk and Check covers them. Majors briefly merged on their own too, and that was reversed the same day. |
| Dec 2026 | Renovate rebases PRs that fall behind `master`. | Nobody reviews non-majors, so each one is checked against the latest code. |
| Dec 2026 | Phones show the art without a blur, and behind Safari's address bar. | See [background.md](background.md). Solid text blocks, a tint on every page, and plain pages with art only at the end were tried and passed over. |
| Dec 2026 | The background draws at 30fps when idle and skips rays that miss the shape. | It was nearly all of the site's CPU and GPU cost. |
