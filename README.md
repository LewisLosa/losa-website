# losa.dev

I built this site for myself.

## Run it locally

Use Node 26 LTS and the Bun version in `package.json` (`nix develop` sets up both if you use Nix).

```sh
bun install --frozen-lockfile
bun run dev --background
```

Open `http://localhost:4321`. Stop the server with `bun run astro dev stop`.

Email is optional. To enable it, use your own [Cloudflare Worker](worker/wrangler.jsonc), Turnstile widget, and Resend account. Set `PUBLIC_CONTACT_ENDPOINT` and `PUBLIC_TURNSTILE_SITEKEY` at build time.

## Deploy

GitHub Actions deploys only after checks and the site build pass on `main`. The production job builds with Vercel’s production settings, uploads the generated images to R2, then deploys that same build to Vercel. Vercel’s own Git auto-deploy stays off. Pull requests never deploy.

In GitHub, restrict the `production` environment to `main` and configure:

- **Secrets:** `VERCEL_TOKEN` (scoped to the Vercel project), `R2_ACCESS_KEY_ID`, and `R2_SECRET_ACCESS_KEY` (object read/write access to the image bucket only).
- **Variables:** `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` (from `vercel link`), `IMAGE_CDN_ORIGIN` (the bucket’s public HTTPS origin), `R2_ENDPOINT_URL` (the R2 S3 API endpoint), and `R2_BUCKET` (the bucket name).

## What you can reuse

These files are [AGPL-3.0-only](LICENSES/AGPL-3.0-only.txt):

- `worker/contact.js` and `worker/wrangler.jsonc`
- `src/lib/contact.ts` and `src/lib/turnstile.ts`
- `src/lib/i18n.ts`, `src/lib/language.ts`, and `src/lib/collection-view.ts`

**All rights reserved** for the rest of my work, including the design, animations, page templates, styles, branding, and content. Third-party materials, including the [fonts](public/fonts/), keep their own licenses.
