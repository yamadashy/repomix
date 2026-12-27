# Benchmark dashboard

The page at <https://yamadashy.github.io/repomix/dev/bench/>. It shows how long Repomix takes to pack its own repository, commit by commit.

It is a static page. It reads the `data.js` that `perf-benchmark-history.yml` writes to the `gh-pages` branch, so new results appear without a rebuild.

## Develop

```bash
npm ci
mkdir -p public/auto-perf-tuning
git show origin/gh-pages:dev/bench/data.js > public/data.js
git show origin/gh-pages:dev/bench/auto-perf-tuning/data.js > public/auto-perf-tuning/data.js
npm run dev
```

Both `data.js` files are ignored by git.

```bash
npm run lint
npm run test
npm run build
# One file with the data inside, for sharing a preview:
node scripts/buildPreview.mjs preview.html public/data.js public/auto-perf-tuning/data.js
```

`npm run build` copies everything in `public/` to `dist/`, including downloaded data. `publish.sh` only takes the two `index.html` files.

## Publish

`bench-dashboard.yml` publishes changes in this folder after they reach `main`. The build is a single `index.html` with the script and styles inside, so a publish replaces one file and cannot leave a cached page without its assets.

## How the numbers are made

- **Level**: the median of up to 10 commits. The change since the start of a period compares the newest 10 commits with the 10 before the period.
- **Clear change**: at least 3%, and a rank-sum test finds the two groups different. Everything else is shown in grey.
- **Level shift**: found in `src/lib/changePoints.ts` on the whole history of a series. Shifts at about the same commit on several systems are joined into one, because a code or runtime change moves all systems while a different runner moves only one.
- **Releases**: `src/data/releases.json` holds the tags up to v1.19.0. Later ones are found by their `chore(release): Bump version to x.y.z` commit.
- **Node.js versions**: entries before 21 December 2026 did not record a runtime, so bumps are read from the commit titles.
