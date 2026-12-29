// Insets preserve screenshot ratios without cropping.
import type { ImageMetadata } from 'astro';

export interface Frame {
	bg?: string;
	ratio: string;
	ratioSm?: string;
	insetSm?: string;
	inset?: string;
	radius?: string;
	shadow?: string;
	fit?: 'contain' | 'cover';
}

const shadow = '0 10px 24px 0 rgb(15 36 26 / 0.08)';
const frames: Record<string, Frame> = {
	// Bilgo
	home: { bg: 'oklch(82.5% 0.054 241)', ratio: '1760 / 1162.378', inset: '7.19% 5.75%' },
	'contact-form-still': { bg: 'oklch(92.7% 0.019 238)', ratio: '1165.33 / 788', inset: '6.35% 3.82% 6.34% 3.79%' },
	'service-directory': { bg: 'oklch(92.7% 0.019 238)', ratio: '868 / 537.081', inset: '4.59% 5.99% 4.52% 5.98%' },
	'managed-it-support': { bg: 'oklch(92.7% 0.019 238)', ratio: '868 / 537.081', inset: '4.59% 5.99% 4.52% 5.98%' },
	'lighthouse-mobile': { bg: 'oklch(92.7% 0.019 238)', ratio: '868 / 804.324', inset: '3.87% 3.97% 3.87% 3.96%' },
	'lighthouse-desktop': { bg: 'oklch(92.7% 0.019 238)', ratio: '868 / 804.324', inset: '3.87% 3.97% 3.87% 3.96%' },
	// Mentalita
	cover: { ratio: '1760 / 1082.523', fit: 'cover' },
	'appointment-calendar': {
		insetSm: '6.58% 5.42% 6.58% 6.77%',
		bg: 'oklch(95.2% 0.006 138)',
		ratio: '580 / 363.502',
		ratioSm: '348 / 221.049',
		inset: '6.58% 6.68%',
		radius: '4px',
		shadow,
	},
	'payment-details': {
		insetSm: '6.58% 5.42% 6.58% 6.77%',
		bg: 'oklch(93.5% 0.007 160)',
		ratio: '580 / 363.502',
		ratioSm: '348 / 221.049',
		inset: '6.58% 6.68%',
		radius: '4px',
		shadow,
	},
	'client-record': {
		bg: 'oklch(95.2% 0.006 138)',
		ratio: '1165.33 / 788',
		inset: '2.79% 5.52% 2.73% 5.49%',
		radius: '8px',
		shadow,
	},
	'finance-overview': { bg: 'oklch(93.5% 0.007 160)', ratio: '868 / 638', inset: '5.89% 4.84%', radius: '8px', shadow },
	'operational-report': {
		bg: 'oklch(95.2% 0.006 138)',
		ratio: '868 / 638',
		inset: '5.89% 4.84%',
		radius: '8px',
		shadow,
	},
};

/** "/_astro/home.Ab12.png" → "home" */
export const assetName = (image: ImageMetadata) => image.src.split('/').pop()!.split(/[.?]/)[0];

export const frameFor = (image: ImageMetadata): Frame =>
	frames[assetName(image)] ?? { ratio: `${image.width} / ${image.height}` };

export const widthsFor = (image: ImageMetadata, candidates = [400, 700, 1000, 1400, 1800, 2400]) => {
	const widths = candidates.filter((w) => w < image.width);
	return [...widths, image.width];
};
