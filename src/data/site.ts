import { localize, type Lang } from '../lib/i18n';

export interface Link {
	label: string;
	href: string;
}

const pages: readonly { path: string; label: Record<Lang, string> }[] = [
	{ path: '/', label: { en: 'Home', tr: 'Ana sayfa' } },
	{ path: '/projects/', label: { en: 'Projects', tr: 'Projeler' } },
	{ path: '/archive/', label: { en: 'Archive', tr: 'Arşiv' } },
	{ path: '/writing/', label: { en: 'Writing', tr: 'Yazılar' } },
	{ path: '/about/', label: { en: 'About', tr: 'Hakkımda' } },
];

export const navFor = (lang: Lang): readonly Link[] =>
	pages.map(({ path, label }) => ({ label: label[lang], href: localize(lang, path) }));

export const contactLabel: Record<Lang, string> = { en: 'Contact', tr: 'İletişim' };

export function currentNav(nav: readonly Link[], pathname: string): Link | undefined {
	const path = pathname.replace(/\/?$/, '/');
	return nav.find((item, index) => (index === 0 ? path === item.href : path.startsWith(item.href)));
}

export const socials: readonly Link[] = [
	{ label: 'GitHub', href: 'https://github.com/lewislosa/' },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/sengozeyup' },
	{ label: 'Instagram', href: 'https://www.instagram.com/sengeyup/' },
	{ label: 'Email', href: 'mailto:hello@losa.dev' },
];

// Without an address every link to the CV is left out. For a new CV add src/assets/cv/cv-preview.png,
// rename src/pages/[...lang]/_cv.astro to cv.astro and set the address here.
export const cvDownloadUrl: string | undefined = undefined;
export const cvVisible = cvDownloadUrl !== undefined;

export const brand = 'losa.';
export const copyright = '© 2026 Eyüp Şengöz';
export const backToTop: Record<Lang, string> = { en: 'Back to top ↑', tr: 'Başa dön ↑' };
