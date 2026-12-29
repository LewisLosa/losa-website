# losa.dev

I built this site for myself.

## Run it locally

Use Node 24 and Bun (`nix develop` sets up both if you use Nix).

```sh
bun install --frozen-lockfile
bun run dev --background
```

Open `http://localhost:4321`. Stop the server with `bun run astro dev stop`.

Email is optional. To enable it, use your own [Cloudflare Worker](worker/wrangler.jsonc), Turnstile widget, and Resend account. Set `PUBLIC_CONTACT_ENDPOINT` and `PUBLIC_TURNSTILE_SITEKEY` at build time.

## Deploy

`bun run build` serves images with the site by default. For the R2 setup, build with `IMAGE_CDN_ORIGIN`, upload that build’s generated images to R2, then deploy the same build. Vercel Git auto-deploys are off so the site never goes live before its images.

## What you can reuse

These files are [AGPL-3.0-only](LICENSES/AGPL-3.0-only.txt):

- `worker/contact.js` and `worker/wrangler.jsonc`
- `src/lib/contact.ts` and `src/lib/turnstile.ts`
- `src/lib/i18n.ts`, `src/lib/language.ts`, and `src/lib/collection-view.ts`

**All rights reserved** for the rest of my work, including the design, animations, page templates, styles, branding, and content. Third-party materials, including the [fonts](public/fonts/), keep their own licenses.
