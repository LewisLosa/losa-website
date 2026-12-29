import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';

// Both languages share file names; a missing translation fails the build.
function translated<T extends { id: string }>(originals: T[], translations: { id: string }[]): T[] {
	const byId = new Map(translations.map((entry) => [entry.id, entry as T]));
	return originals.map((entry) => {
		const translation = byId.get(entry.id);
		if (!translation) throw new Error(`No Turkish version of "${entry.id}"`);
		return translation;
	});
}

export async function projectsIn(lang: Lang): Promise<CollectionEntry<'projects'>[]> {
	const originals = await getCollection('projects');
	return lang === 'en' ? originals : translated(originals, await getCollection('projectsTr'));
}

export async function essaysIn(lang: Lang): Promise<CollectionEntry<'writing'>[]> {
	const originals = (await getCollection('writing')).sort((a, b) => a.data.order - b.data.order);
	return lang === 'en' ? originals : translated(originals, await getCollection('writingTr'));
}
