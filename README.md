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

Vercel builds `main` through its GitHub integration. The production build uploads its generated images to R2 before it becomes ready. Vercel’s GitHub Deployment Check then requires the `check` job to pass before the build goes live. Pull requests do not deploy.

## What you can reuse

These files are [AGPL-3.0-only](LICENSES/AGPL-3.0-only.txt):

- `worker/contact.js` and `worker/wrangler.jsonc`
- `src/lib/contact.ts` and `src/lib/turnstile.ts`
- `src/lib/i18n.ts`, `src/lib/language.ts`, and `src/lib/collection-view.ts`

**All rights reserved** for the rest of my work, including the design, animations, page templates, styles, branding, and content. Third-party materials, including the [fonts](public/fonts/), keep their own licenses.
