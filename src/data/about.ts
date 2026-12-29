import type { ImageMetadata } from 'astro';
import portraitSource from '../assets/about/portrait.jpg';
import type { Lang } from '../lib/i18n';
import type { RichLine } from './home';

interface AboutSection {
	title: string;
	paragraphs: readonly string[];
	link?: { label: string; href: string };
}

export const portrait: ImageMetadata = portraitSource;

export interface AboutText {
	title: string;
	portraitAlt: string;
	greeting: string;
	intro: readonly RichLine[];
	/** One string per line on wide screens. */
	origin: readonly (readonly string[])[];
	/** Links are written without a language. */
	sections: readonly AboutSection[];
}

export const aboutLead = (lang: Lang) =>
	`${about[lang].greeting} ${about[lang].intro.map((line) => line.map((segment) => segment.text).join('')).join(' ')}`;

export const about: Record<Lang, AboutText> = {
	en: {
		title: 'About',
		portraitAlt: 'Eyüp Şengöz smiling in a striped jumper by a window, with the city behind him.',
		greeting: 'Hi, I’m Eyüp.',
		intro: [
			[{ text: 'I’m a self-taught developer' }],
			[{ text: 'based in Istanbul. ' }, { text: 'It all started', muted: true }],
			[{ text: 'with Minecraft.', muted: true }],
		],
		origin: [
			[
				'Minecraft wouldn’t start. I knew how to install Windows 8.1,',
				'but not a graphics driver. If I remember right, Windows',
				'ended up installing the driver for me.',
			],
			[
				'Once Minecraft finally ran, I wanted my friends to join me.',
				'So I set up a server and used Hamachi to let them in.',
			],
		],
		sections: [
			{
				title: 'School breaks',
				paragraphs: [
					'A Windows Forms tutorial on YouTube got me hooked. I could drag a button onto a window and make it do something. I learned C# that way, then moved on to Python.',
					'In high school, I carried Python and VS Code on a USB stick. The library computers reset after every reboot, so I plugged it in at break time and picked up where I’d left off on my calculator.',
				],
			},
			{
				title: 'At work',
				paragraphs: [
					'I started out as an intern on an IT team. Building software taught me to ask a question I still come back to when I design a form: what does someone actually need to fill in right now?',
					'I still work with that IT team. I’ve built a website, helped people remotely and on site, and managed Microsoft 365 and web hosting.',
				],
			},
			{
				title: 'At home',
				paragraphs: [
					'Seeing other people’s home labs on Reddit made me want one of my own. I bought a ThinkCentre M75q Gen 5, started with Proxmox and later switched to NixOS.',
					'I like having control over my data. I also just like tinkering.',
				],
				link: { label: 'eyups.party ↗', href: '/writing/why-i-run-a-server-at-home/' },
			},
			{
				title: 'Away from the keyboard',
				paragraphs: [
					'Minecraft got me into video editing, too. I learned Premiere to edit my gameplay videos. Now I’ll sometimes find myself taking photos of whatever happens to be on my desk.',
					'I play with my cat, make ramen and take enough photos of it to fill a website. Give me a free evening and I’d love to spend it playing volleyball with friends by the water at sunset.',
					'Online, I’ve gone by LewisLosa for years. That’s where the name losa.dev comes from.',
				],
			},
			{
				title: 'What’s next',
				paragraphs: [
					'I want to work abroad, deepen my expertise and build products of my own. Eventually, I’d like to start a company.',
				],
			},
		],
	},
	tr: {
		title: 'Hakkımda',
		portraitAlt: 'Eyüp Şengöz çizgili kazağıyla pencere kenarında gülümsüyor. Arkasında şehir var.',
		greeting: 'Selam, ben Eyüp.',
		intro: [
			[{ text: 'Yazılımı kendim öğrendim,' }],
			[{ text: 'İstanbul’da yaşıyorum. ' }, { text: 'Her şey', muted: true }],
			[{ text: 'Minecraft’la başladı.', muted: true }],
		],
		origin: [
			[
				'Minecraft açılmıyordu. Windows 8.1 kurmayı biliyordum',
				'ama ekran kartı sürücüsünü nasıl kuracağımı bilmiyordum.',
				'Yanlış hatırlamıyorsam onu da Windows kendisi kurdu.',
			],
			['Minecraft sonunda açılınca arkadaşlarım da gelsin istedim.', 'Bir sunucu kurdum, Hamachi’yle bağlandılar.'],
		],
		sections: [
			{
				title: 'Teneffüsler',
				paragraphs: [
					'YouTube’da bir Windows Forms dersi izleyince kendimi kaptırdım. Pencereye bir buton sürüklüyordum, sonra o butona gerçekten bir şey yaptırabiliyordum. C#’ı böyle öğrendim, sonra Python’a geçtim.',
					'Lisede Python’la VS Code’u USB bellekte taşıyordum. Kütüphanedeki bilgisayarlar her yeniden başlatmada sıfırlanıyordu. Ben de teneffüste belleği takıp yazdığım hesap makinesine kaldığım yerden devam ediyordum.',
				],
			},
			{
				title: 'İşte',
				paragraphs: [
					'Bir IT ekibinde stajyer olarak başladım. Yazılım geliştirirken kendime bir soru sormaya başladım. Bugün de ne zaman bir form tasarlasam aynı şeyi soruyorum: Karşımdaki kişinin şu anda gerçekten neyi doldurması gerekiyor?',
					'Hala o ekiple çalışıyorum. Bir web sitesi yaptım, insanlara uzaktan ve yerinde destek verdim, Microsoft 365’i ve web hosting’i yönettim.',
				],
			},
			{
				title: 'Evde',
				paragraphs: [
					'Reddit’te başkalarının home lab’lerini gördükçe ben de bir tane istedim. ThinkCentre M75q Gen 5 aldım, Proxmox’la başladım, sonra NixOS’a geçtim.',
					'Verilerimin kontrolü bende olsun istiyorum. Bir de kurcalamayı seviyorum.',
				],
				link: { label: 'eyups.party ↗', href: '/writing/why-i-run-a-server-at-home/' },
			},
			{
				title: 'Klavyeden uzakta',
				paragraphs: [
					'Video düzenlemeye de Minecraft sayesinde başladım. Oyun videolarımı düzenlemek için Premiere öğrendim. Şimdi de arada masamda ne varsa onun fotoğrafını çekiyorum.',
					'Kedimle oynuyorum, ramen yapıyorum, sonra o ramenin bir siteyi dolduracak kadar fotoğrafını çekiyorum. Boş bir akşamı gün batımında su kenarında, arkadaşlarla voleybol oynayarak geçirmeyi çok isterim.',
					'İnternette yıllardır LewisLosa adını kullanıyorum. losa.dev de oradan geliyor.',
				],
			},
			{
				title: 'Bundan sonra',
				paragraphs: [
					'Yurt dışında çalışmak, alanımda ilerlemek ve kendi ürünlerimi geliştirmek istiyorum. İleride bir şirket kurmak da istiyorum.',
				],
			},
		],
	},
};
