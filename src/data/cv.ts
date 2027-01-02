import type { Lang } from '../lib/i18n';

const en = {
	pageTitle: 'CV',
	description: 'Curriculum vitae of Eyüp Şengöz.',
	title: 'Curriculum vitae',
	previewAlt: 'Eyüp Şengöz’s CV in English.',
	download: 'Download ↗',
	close: 'Close ×',
};

const tr: typeof en = {
	pageTitle: 'CV',
	description: 'Eyüp Şengöz’ün özgeçmişi.',
	title: 'Özgeçmiş',
	previewAlt: 'Eyüp Şengöz’ün özgeçmişinin ilk sayfası.',
	download: 'İndir ↗',
	close: 'Kapat ×',
};

export const cv: Record<Lang, typeof en> = { en, tr };
