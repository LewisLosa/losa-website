import type { Lang } from '../lib/i18n';

interface TextSegment {
	text: string;
	muted?: boolean;
}

export type RichLine = readonly TextSegment[];

interface Principle {
	title: string;
	text: string;
	motion: 'simplicity' | 'ownership' | 'longevity';
}

export interface HomeText {
	heroIntro: readonly RichLine[];
	heroIntroText: string;
	projectsLabel: string;
	approachLabel: string;
	manifesto: readonly string[];
	principles: readonly Principle[];
	getInTouch: string;
}

export const heroName = 'Eyüp Şengöz';

export const home: Record<Lang, HomeText> = {
	en: {
		heroIntro: [
			[
				{ text: 'I', muted: true },
				{ text: ' ' },
				{ text: 'build', muted: true },
				{ text: ' software ' },
				{ text: 'and', muted: true },
				{ text: ' ' },
				{ text: 'run', muted: true },
				{ text: ' infrastructure.' },
			],
			[{ text: 'Based in', muted: true }, { text: ' Istanbul, Türkiye.' }],
		],
		heroIntroText: 'I build software and run infrastructure. Based in Istanbul, Türkiye.',
		projectsLabel: 'Projects',
		approachLabel: 'Approach',
		manifesto: ['Good software is as much about', 'what you leave out as what you put in.'],
		principles: [
			{
				title: 'Simplicity',
				text: 'I keep systems small enough to understand and easy to change.',
				motion: 'simplicity',
			},
			{
				title: 'Ownership',
				text: 'I take responsibility for what I build, from the interface to the infrastructure.',
				motion: 'ownership',
			},
			{
				title: 'Longevity',
				text: 'I build software that others can maintain and adapt as their needs change.',
				motion: 'longevity',
			},
		],
		getInTouch: 'Get in touch ↗',
	},
	tr: {
		heroIntro: [
			[
				{ text: 'Yazılım ' },
				{ text: 'geliştiriyor,', muted: true },
				{ text: ' altyapı ' },
				{ text: 'yönetiyorum.', muted: true },
			],
			[{ text: 'İstanbul’da ' }, { text: 'yaşıyorum.', muted: true }],
		],
		heroIntroText: 'Yazılım geliştiriyor, altyapı yönetiyorum. İstanbul’da yaşıyorum.',
		projectsLabel: 'Projeler',
		approachLabel: 'Yaklaşımım',
		manifesto: ['İyi yazılımı eklediklerin kadar', 'eklemediklerin de belirler.'],
		principles: [
			{
				title: 'Sadelik',
				text: 'Kurduğum sistemler anlaşılacak kadar küçük, değiştirmesi kolay olsun isterim.',
				motion: 'simplicity',
			},
			{
				title: 'Sahiplenme',
				text: 'Arayüzden altyapıya, yaptığım işin sorumluluğunu üstlenirim.',
				motion: 'ownership',
			},
			{
				title: 'Kalıcılık',
				text: 'İhtiyaçlar değişince başkalarının da sürdürebileceği yazılımlar geliştiririm.',
				motion: 'longevity',
			},
		],
		getInTouch: 'Bana yaz ↗',
	},
};
