import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import { collectionText, essayLead } from '../../data/collections';
import { ui } from '../../data/ui';
import { essaysIn } from '../../lib/content';
import { langOf, langPaths, localize } from '../../lib/i18n';

export const getStaticPaths = langPaths;

export async function GET(context: APIContext) {
	const lang = langOf(context.url.pathname);
	const essays = (await essaysIn(lang)).sort((a, b) => b.data.date.localeCompare(a.data.date));
	return rss({
		title: `Eyüp Şengöz — ${ui[lang].feedTitle}`,
		description: collectionText[lang].writingIntro.join(' '),
		site: new URL(localize(lang, '/'), context.site),
		items: essays.map((essay) => ({
			title: essay.data.title,
			description: essayLead(essay),
			link: localize(lang, `/writing/${essay.id}/`),
			pubDate: new Date(essay.data.date),
		})),
		customData: `<language>${lang}</language>`,
	});
}
