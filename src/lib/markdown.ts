// Markdown versions of the pages and llms.txt, built from the same data as the HTML.
import type { CollectionEntry } from 'astro:content';
import { about, aboutLead } from '../data/about';
import { byArchiveOrder, collectionText, essayLead } from '../data/collections';
import { contact } from '../data/contact';
import { home } from '../data/home';
import { person } from '../data/profile';
import { cvVisible, socials } from '../data/site';
import { ui } from '../data/ui';
import { essaysIn, projectsIn } from './content';
import { langs, localize, type Lang } from './i18n';

type Project = CollectionEntry<'projects'>;
type Essay = CollectionEntry<'writing'>;

const site = import.meta.env.SITE;
const absolute = (path: string) => new URL(path, site).href;
const pageUrl = (lang: Lang, path: string) => absolute(localize(lang, path));
const markdownUrl = (lang: Lang, path: string) => `${pageUrl(lang, path)}index.md`;

const text = {
	en: {
		source: 'Web page',
		by: 'By',
		updated: 'Updated',
		image: 'Image',
		other: 'Türkçe',
	},
	tr: {
		source: 'Web sayfası',
		by: 'Yazan:',
		updated: 'Güncellendi',
		image: 'Görsel',
		other: 'English',
	},
} satisfies Record<Lang, Record<string, string>>;

const projectPath = ({ id, data }: Project) => `/${data.hasPage ? 'projects' : 'archive'}/${id}/`;
const essayPath = ({ id }: Essay) => `/writing/${id}/`;

const join = (parts: (string | undefined | false)[]) => `${parts.filter(Boolean).join('\n\n')}\n`;

/** Convert the inline HTML used in the essays; this is not a general HTML parser. */
function essayBody(lang: Lang, body: string) {
	return body
		.replace(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g, (_, code: string) => {
			const plain = code
				.replace(/<[^>]+>/g, '')
				.replace(/&lt;/g, '<')
				.replace(/&gt;/g, '>')
				.replace(/&quot;/g, '"')
				.replace(/&amp;/g, '&');
			return `\n\`\`\`\n${plain}\n\`\`\`\n`;
		})
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt) => `\n${text[lang].image}: ${alt}\n`)
		.replace(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
		.replace(/<tr><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><\/tr>/g, '- $1: $2')
		.replace(/<blockquote[^>]*>\s*<p>([\s\S]*?)<\/p>\s*<\/blockquote>/g, '> $1')
		.replace(/<\/span><span>/g, ' · ')
		.replace(/<\/?(?:figure|figcaption|table|tbody|p|span)\b[^>]*>/g, '')
		.replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${absolute(path)})`)
		.replace(/^ +(?=\n)/gm, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

function essayDates(lang: Lang, { date, updated }: Essay['data']) {
	const published = date.slice(0, 10);
	return updated ? `${published} · ${text[lang].updated}: ${updated}` : published;
}

function essayMarkdown(lang: Lang, essay: Essay) {
	const { title, category } = essay.data;
	return join([
		`# ${title}`,
		`${text[lang].by} ${person.name} · ${essayDates(lang, essay.data)} · ${category}\n${text[lang].source}: ${pageUrl(lang, essayPath(essay))}`,
		essayBody(lang, essay.body ?? ''),
	]);
}

function projectBlock(block: Project['data']['blocks'][number]) {
	switch (block.type) {
		case 'story':
			return join([block.label && `## ${block.label}`, block.lead?.join(' '), ...block.paragraphs]);
		case 'replay':
			return join([`## ${block.label}`, block.lead.join(' '), ...block.paragraphs, block.recording.alt]);
		case 'flow':
			return join([
				`## ${block.label}`,
				block.lead.join(' '),
				...block.paragraphs,
				block.steps.map((step, i) => `${i + 1}. ${step.title}: ${step.caption}`).join('\n'),
			]);
		case 'gallery':
			return block.items.map(({ alt }) => `- ${alt}`).join('\n');
		case 'service-explorer':
			return block.services.map((service) => `- ${service.name}: ${service.title}. ${service.text}`).join('\n');
	}
}

function projectMarkdown(lang: Lang, project: Project) {
	const { title, summary, facts, hero, blocks } = project.data;
	return join([
		`# ${title}`,
		`> ${summary.join(' ')}`,
		`${text[lang].by} ${person.name}\n${text[lang].source}: ${pageUrl(lang, projectPath(project))}`,
		facts.map(({ label, value, href }) => `- ${label}: ${href ?? value}`).join('\n'),
		hero?.type === 'service-map' && hero.animation.alt,
		...blocks.map((block) => projectBlock(block).trim()),
	]);
}

function aboutMarkdown(lang: Lang) {
	const { origin, sections } = about[lang];
	return join([
		`# ${person.name}`,
		`> ${home[lang].heroIntroText}`,
		`${text[lang].source}: ${pageUrl(lang, '/about/')}`,
		aboutLead(lang),
		...origin.map((lines) => lines.join(' ')),
		...sections.flatMap(({ title, paragraphs, link }) => [
			`## ${title}`,
			...paragraphs,
			link && `[${link.label}](${pageUrl(lang, link.href)})`,
		]),
	]);
}

export async function markdownPages() {
	const pages: { path: string; body: string }[] = [];
	for (const lang of langs) {
		const add = (path: string, body: string) => pages.push({ path: `${localize(lang, path)}index`.slice(1), body });
		add('/about/', aboutMarkdown(lang));
		for (const project of await projectsIn(lang)) add(projectPath(project), projectMarkdown(lang, project));
		for (const essay of await essaysIn(lang)) add(essayPath(essay), essayMarkdown(lang, essay));
	}
	return pages;
}

export async function llmsTxt(lang: Lang) {
	const t = text[lang];
	const { projectsTitle, archiveTitle, writingTitle } = collectionText[lang];
	const other = lang === 'en' ? 'tr' : 'en';
	const link = (label: string, href: string, note?: string) => `- [${label}](${href})${note ? `: ${note}` : ''}`;
	const section = (title: string, items: string[]) => items.length > 0 && `## ${title}\n\n${items.join('\n')}`;

	const projects: string[] = [];
	const archive: string[] = [];
	for (const project of byArchiveOrder(await projectsIn(lang))) {
		const { title, summary, hasPage } = project.data;
		(hasPage ? projects : archive).push(link(title, markdownUrl(lang, projectPath(project)), summary.join(' ')));
	}
	const writing = (await essaysIn(lang)).map((essay) => {
		const note = `${essayDates(lang, essay.data)} — ${essayLead(essay)}`;
		return link(essay.data.title, markdownUrl(lang, essayPath(essay)), note);
	});

	return join([
		`# ${person.name}`,
		`> ${home[lang].heroIntroText}`,
		`## ${about[lang].title}`,
		link(person.name, markdownUrl(lang, '/about/'), aboutLead(lang)),
		section(projectsTitle, projects),
		section(archiveTitle, archive),
		section(writingTitle, writing),
		`## ${ui[lang].elsewhere}`,
		[
			link(contact[lang].title, pageUrl(lang, '/contact/'), contact[lang].description),
			...(cvVisible ? [link('CV', pageUrl(lang, '/cv/'))] : []),
			...socials.filter(({ href }) => href.startsWith('https:')).map(({ label, href }) => link(label, href)),
			link(t.other, pageUrl(other, '/llms.txt')),
		].join('\n'),
	]);
}
