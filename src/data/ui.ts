import type { Lang } from '../lib/i18n';

const en = {
	tagline: 'Software and infrastructure',
	ogImageAlt: 'Eyüp Şengöz — Software and infrastructure. Istanbul, Türkiye.',
	feedTitle: 'Writing',
	skip: 'Skip to content',
	menu: 'Menu',
	mainNav: 'Main',
	currentPage: (label: string) => `${label} (current page, closes the menu)`,
	elsewhere: 'Elsewhere',
	language: 'Language',
	newTab: '(opens in a new tab)',
	imageUnavailable: 'Image unavailable',
	filter: 'Filter',
	view: 'View',
	projectNav: 'Project navigation',
	essayNav: 'Essays',
	aboutEssay: 'About this essay',
	note: (n: string) => `Note ${n}`,
	backToNote: (n: string) => `Back to note ${n} in the text`,
	services: 'Services',
	importsIn: (repository: string) => `Imports in ${repository}`,
};

const tr: typeof en = {
	tagline: 'Yazılım ve altyapı',
	ogImageAlt: 'Eyüp Şengöz — Yazılım ve altyapı. İstanbul, Türkiye.',
	feedTitle: 'Yazılar',
	skip: 'İçeriğe geç',
	menu: 'Menü',
	mainNav: 'Ana menü',
	currentPage: (label) => `${label} (bulunduğun sayfa, menüyü kapatır)`,
	elsewhere: 'Diğer bağlantılar',
	language: 'Dil',
	newTab: '(yeni sekmede açılır)',
	imageUnavailable: 'Görsel yüklenemedi',
	filter: 'Filtre',
	view: 'Görünüm',
	projectNav: 'Projeler arasında gezinme',
	essayNav: 'Yazılar arasında gezinme',
	aboutEssay: 'Yazı hakkında',
	note: (n) => `Not ${n}`,
	backToNote: (n) => `Metindeki ${n} numaralı nota dön`,
	services: 'Servisler',
	importsIn: (repository) => `${repository} içindeki import’lar`,
};

export const ui: Record<Lang, typeof en> = { en, tr };
