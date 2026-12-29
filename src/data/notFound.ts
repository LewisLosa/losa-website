import type { Lang } from '../lib/i18n';

export const digit = '4';

const en = {
	title: 'Page not found',
	text: 'This page may have moved or no longer exists.',
	backHome: 'Back home ↗',
};

const tr: typeof en = {
	title: 'Sayfa bulunamadı',
	text: 'Bu sayfa taşınmış ya da artık yok.',
	backHome: 'Ana sayfaya dön ↗',
};

export const notFound: Record<Lang, typeof en> = { en, tr };
