// SPDX-License-Identifier: AGPL-3.0-only

/** English at the root, Turkish under /tr/. */
export const langs = ['en', 'tr'] as const;
export type Lang = (typeof langs)[number];

export const langOf = (pathname: string): Lang => (/^\/tr(\/|$)/.test(pathname) ? 'tr' : 'en');

/** `path` is written without a language. */
export const localize = (lang: Lang, path: string) => (lang === 'en' ? path : `/${lang}${path}`);

export const basePath = (pathname: string) => pathname.replace(/^\/tr(?=\/)/, '');

export const langParam = (lang: Lang) => (lang === 'en' ? undefined : lang);

export const langPaths = () => langs.map((lang) => ({ params: { lang: langParam(lang) } }));
