# onWrap 2026 preview

Run on Node 22 LTS:

```sh
npm ci
npm run dev
node --experimental-strip-types --test tests/recap2026.test.mjs
```

Open **/** for the 2026 recap, or **/2025** for the legacy edition. Try an example without credentials and go from the activity grid to the busiest-month reveal and PNG. The 2026 preview has no audio or auto-advance.

For live lookup, configure **ONWRAP_PUBLIC_GITHUB_TOKEN** server-side in your local environment, with a dedicated public-read-only credential and no private repository access or repository write scope. Never prefix it with NEXT_PUBLIC. The preview does not read the existing OAuth token, fall back to the old credential, or ask users for access. When GitHub’s public calendar includes anonymised private activity, the recap reads the signed-out public calendar directly and labels the activity on the recap and share outputs. It never queries private repository details or adds the restricted count a second time. Do not expose this preview publicly until the public credential, rate limiting, dependency upgrade, and device checks are complete.

Counts follow the GitHub contribution calendar and use a single UTC window up to the last complete day, capped at December 31. The example is synthetic. PNG is rendered client-side from the same self-contained artwork that appears in the preview, without remote fonts or images.

## Optional local AI voice preview

The recap finishes with a playful title and line selected from the actual recap statistics. Zero activity has no joke. It works without an API request. The export includes the title, not the punchline.

For a future operator-approved local model comparison, use `npm run dev` with the server-side environment variables `ONWRAP_AI_PREVIEW=1`, `OPENROUTER_API_KEY`, and optionally `ONWRAP_OPENROUTER_MODEL` (defaults to `openai/gpt-4o-mini`; requires structured output support on an eligible zero-retention provider). This is intentionally disabled in production and the built-in example always works without a call. A single model request writes the nickname, punchline and four optional comments, from anonymous, verified fact sentences. The app supplies the factual opener, then validates and displays the prose. No username, repository names or source code are sent. A timeout or incompatible response falls back to the local choice. Add explicit spend limits and verify provider/model behavior before any broader rollout.

When AI is off, each stat can still have a local line. The rules key off the share of active days, the relative strength or tie of the busiest month, the streak length, and how far the busiest day stood above the median active day. AI can override a line when available; it cannot change the statistic.

## Sharing

On the final slide, **Share** opens **Copy link** and **Download image**. A copied link opens the public recap using the same cutoff date; it re-reads public GitHub data, which can change if GitHub later updates past contributions. The shared page never uses OAuth or calls OpenRouter. The example is image-download only.

The public deployment needs `NEXT_PUBLIC_BASE_URL` set to its HTTPS origin and the public GitHub credential described above. The permalink serves server-rendered Open Graph metadata and a 1200 × 630 PNG for link previews. Localhost cannot be crawled by WhatsApp or other social services. After deployment, verify a pasted link on the actual platforms; if a platform omits a preview, the PNG is still available separately.
