import type { Lang } from '../lib/i18n';
import preview from '../assets/cv/cv-preview.png';
import { cvDownloadUrl } from './site';

export const previewImage = preview;
export const downloadHref = cvDownloadUrl;

const en = {
	pageTitle: 'CV',
	description: 'Curriculum vitae of Eyüp Şengöz.',
	title: 'Curriculum vitae',
	previewAlt: 'First page of Eyüp Şengöz’s CV, in Turkish.',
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
