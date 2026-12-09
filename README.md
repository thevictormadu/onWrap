# onWrap

onWrap is a GitHub year-in-review app. The root keeps the 2025 edition; the redesigned 2026 preview is at `/2026`.

## Run locally

Use Node 22 LTS (`>=22.13`). Install the locked dependencies and start Next.js:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/2026` and choose **Try an example** to test without credentials.

For the live public recap, configure `ONWRAP_PUBLIC_GITHUB_TOKEN` in a git-ignored environment file. Use a dedicated public-read credential; do not give the app private repo or write access. Set `NEXT_PUBLIC_BASE_URL` to the HTTPS origin for deployed metadata, sitemap and social previews. See [2026 preview notes](ONWRAP-2026.md) for data scope, sharing, and the disabled-by-default local AI experiment.

```sh
npm run lint
npm test
npm run build
```
