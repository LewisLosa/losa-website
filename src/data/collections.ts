import type { Lang } from '../lib/i18n';

export const formatCount = (count: number) => `(${count})`;

export const byHomeOrder = <T extends { data: { homeOrder?: number } }>(entries: T[]) =>
	entries.filter((e) => e.data.homeOrder !== undefined).sort((a, b) => a.data.homeOrder! - b.data.homeOrder!);
export const byArchiveOrder = <T extends { data: { archiveOrder: number } }>(entries: T[]) =>
	[...entries].sort((a, b) => a.data.archiveOrder - b.data.archiveOrder);

export const essayLead = (entry: { body?: string; data: { title: string } }) =>
	entry.body?.split('\n\n')[0]?.trim() ?? entry.data.title;

const pad = (n: number) => String(n).padStart(2, '0');

const en = {
	filters: [
		{ value: 'all', label: 'All' },
		{ value: 'software', label: 'Software' },
		{ value: 'infrastructure', label: 'Infrastructure' },
	],
	views: [
		{ value: 'index', label: 'Index' },
		{ value: 'grid', label: 'Grid' },
	],
	listStatus: (count: number, view: 'index' | 'grid') => `${count} ${count === 1 ? 'entry' : 'entries'}, ${view} view`,
	projectsTitle: 'Projects',
	archiveTitle: 'Archive',
	writingTitle: 'Writing',
	projectsDescription: 'Selected software and infrastructure projects by Eyüp Şengöz.',
	archiveDescription: 'Archive of projects by Eyüp Şengöz, including the 2025 losa.dev portfolio.',
	writingIntro: ['Notes on software, life at home and the things', 'I make along the way.'],
	sheetLabel: (collection: 'Projects' | 'Archive', index: number, total: number) =>
		collection === 'Projects'
			? `Projects / ${pad(index)} of ${pad(total)}`
			: `Archive    /    ${pad(index)} of ${pad(total)}`,
	sheetNav: (collection: 'Projects' | 'Archive') => `${collection} navigation`,
	sheet: { close: 'Close ×', back: '← Back', next: 'Next ↗' },
	projectPage: { next: 'Next project ↗', all: 'Projects ↗' },
	essayPage: { next: 'Next essay ↗', all: 'All writing ↗', contents: 'In this essay', notes: 'Notes' },
	overlayClose: 'Close ×',
};

const tr: typeof en = {
	filters: [
		{ value: 'all', label: 'Tümü' },
		{ value: 'software', label: 'Yazılım' },
		{ value: 'infrastructure', label: 'Altyapı' },
	],
	views: [
		{ value: 'index', label: 'Liste' },
		{ value: 'grid', label: 'Izgara' },
	],
	listStatus: (count, view) => `${count} kayıt, ${view === 'grid' ? 'ızgara' : 'liste'} görünümü`,
	projectsTitle: 'Projeler',
	archiveTitle: 'Arşiv',
	writingTitle: 'Yazılar',
	projectsDescription: 'Eyüp Şengöz’ün yazılım ve altyapı projelerinden bir seçki.',
	archiveDescription: 'Eyüp Şengöz’ün proje arşivi. 2025’teki losa.dev portfolyosu da burada.',
	writingIntro: ['Yazılım, evdeki hayat ve arada', 'yaptığım şeyler üzerine notlar.'],
	sheetLabel: (collection, index, total) =>
		`${collection === 'Projects' ? 'Projeler' : 'Arşiv'}    ${pad(index)} / ${pad(total)}`,
	sheetNav: (collection) => (collection === 'Projects' ? 'Projeler arasında gezinme' : 'Arşivde gezinme'),
	sheet: { close: 'Kapat ×', back: '← Geri', next: 'Sonraki ↗' },
	projectPage: { next: 'Sonraki proje ↗', all: 'Projeler ↗' },
	essayPage: { next: 'Sonraki yazı ↗', all: 'Tüm yazılar ↗', contents: 'Bu yazıda', notes: 'Notlar' },
	overlayClose: 'Kapat ×',
};

export const collectionText: Record<Lang, typeof en> = { en, tr };

export const noteBackLabel = (n: number) => `[${n}] ↑`;
