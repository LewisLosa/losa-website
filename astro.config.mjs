// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const imageCdn = process.env.IMAGE_CDN_ORIGIN ? new URL(process.env.IMAGE_CDN_ORIGIN) : undefined;
if (
	imageCdn &&
	(imageCdn.href !== `${imageCdn.origin}/` ||
		(imageCdn.protocol !== 'https:' &&
			!(imageCdn.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(imageCdn.hostname))))
) {
	throw new Error('IMAGE_CDN_ORIGIN must be an HTTPS origin (HTTP is allowed on loopback for previews).');
}

const imageOrigin = imageCdn?.origin;

/** The sitemap is built outside the content collections, so dates are read from the files. */
const field = (/** @type {string} */ entry, /** @type {string} */ name) =>
	readFileSync(new URL(`./src/content/${entry}.md`, import.meta.url), 'utf8').match(
		new RegExp(`^${name}: "?([^"\\r\\n]+)`, 'm'),
	)?.[1];

export default defineConfig({
	site: 'https://losa.dev',
	trailingSlash: 'always',
	markdown: { syntaxHighlight: false },
	build: {
		assetsPrefix: imageOrigin
			? { avif: imageOrigin, webp: imageOrigin, jpg: imageOrigin, jpeg: imageOrigin, png: imageOrigin, fallback: '/' }
			: undefined,
	},
	security: {
		csp: {
			directives: [
				"default-src 'self'",
				`img-src 'self' data:${imageOrigin ? ` ${imageOrigin}` : ''}`,
				"connect-src 'self' https://gateway.umami.is https://contact.losa.dev",
				"frame-src 'self' https://challenges.cloudflare.com",
				"form-action 'self'",
			],
			scriptDirective: { resources: ["'self'", 'https://cloud.umami.is', 'https://challenges.cloudflare.com'] },
			styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
		},
	},
	integrations: [
		sitemap({
			filter: (page) => {
				// Skip noindex sheet fragments and error pages.
				if (/\/archive\/sheet\/|\/404\//.test(page)) return false;
				// Archive entries with a page of their own point to it.
				const slug = page.match(/\/archive\/([^/]+)\/$/)?.[1];
				return !slug || field(`projects/${slug}`, 'hasPage') === 'false';
			},
			serialize: (item) => {
				const [, tr, slug] = item.url.match(/(\/tr)?\/writing\/([^/]+)\/$/) ?? [];
				if (!slug) return item;
				const entry = `writing${tr ? '-tr' : ''}/${slug}`;
				return { ...item, lastmod: field(entry, 'updated') ?? field(entry, 'date') };
			},
			i18n: { defaultLocale: 'en', locales: { en: 'en', tr: 'tr' } },
		}),
	],
});
