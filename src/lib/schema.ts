// One @id for the person connects the essays and projects to their author.
import type { CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import { portrait } from '../data/about';
import { home } from '../data/home';
import { person } from '../data/profile';
import { brand, socials } from '../data/site';
import { localize, type Lang } from './i18n';

const site = import.meta.env.SITE;
const url = (lang: Lang, path: string) => new URL(localize(lang, path), site).href;
const personId = new URL('/#person', site).href;
const websiteId = new URL('/#website', site).href;
const author = (lang: Lang) => ({ '@type': 'Person', '@id': personId, name: person.name, url: url(lang, '/about/') });

async function fullPerson(lang: Lang) {
	const image = await getImage({ src: portrait, width: 1200, format: 'jpg' });
	return {
		'@type': 'Person',
		'@id': personId,
		...person,
		description: home[lang].heroIntroText,
		url: url(lang, '/about/'),
		image: new URL(image.src, site).href,
		homeLocation: { '@type': 'City', name: lang === 'tr' ? 'İstanbul' : 'Istanbul' },
		sameAs: socials.filter(({ href }) => href.startsWith('https:')).map(({ href }) => href),
	};
}

export const homeSchema = async (lang: Lang) => ({
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'@id': websiteId,
			name: person.name,
			alternateName: [brand, 'losa.dev'],
			url: new URL('/', site).href,
			inLanguage: ['en', 'tr'],
			publisher: { '@id': personId },
		},
		await fullPerson(lang),
	],
});

export const aboutSchema = async (lang: Lang) => ({
	'@context': 'https://schema.org',
	'@type': 'ProfilePage',
	url: url(lang, '/about/'),
	inLanguage: lang,
	mainEntity: await fullPerson(lang),
});

export const essaySchema = (lang: Lang, essay: CollectionEntry<'writing'>, description: string, image?: string) => ({
	'@context': 'https://schema.org',
	'@type': 'BlogPosting',
	headline: essay.data.title,
	description,
	url: url(lang, `/writing/${essay.id}/`),
	mainEntityOfPage: url(lang, `/writing/${essay.id}/`),
	image: image && new URL(image, site).href,
	datePublished: essay.data.date,
	dateModified: essay.data.updated ?? essay.data.date,
	articleSection: essay.data.category,
	inLanguage: lang,
	author: author(lang),
	isPartOf: { '@id': websiteId },
});

export const projectSchema = (
	lang: Lang,
	project: CollectionEntry<'projects'>,
	description: string,
	image?: string,
) => ({
	'@context': 'https://schema.org',
	'@type': 'CreativeWork',
	name: project.data.title,
	description,
	url: url(lang, `/projects/${project.id}/`),
	image: image && new URL(image, site).href,
	dateCreated: String(project.data.year),
	genre: project.data.type,
	inLanguage: lang,
	creator: author(lang),
	isPartOf: { '@id': websiteId },
});
