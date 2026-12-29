import type { ImageMetadata } from 'astro';
import { localize, type Lang } from './i18n';

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/og/**/*.png', { eager: true });

export const ogImageFor = (lang: Lang, id: string) =>
	images[`../assets/og${localize(lang, `/${id}.png`)}`]?.default.src;
