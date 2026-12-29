import type { Lang } from '../lib/i18n';
import { cvVisible } from './site';

// Keep this true to worker/contact.js, src/lib/analytics.ts and src/lib/language.ts.
// Change the date with the text.
interface PrivacyText {
	title: string;
	label: string;
	description: string;
	updated: string;
	formNote: string;
	sections: readonly { title: string; paragraphs: readonly string[] }[];
}

export const privacyEmail = 'hello@losa.dev';

export const privacy: Record<Lang, PrivacyText> = {
	en: {
		title: 'Privacy',
		label: 'Privacy',
		description: 'What losa.dev collects, why, and how long it is kept.',
		updated: 'Last updated 29 December 2026',
		formNote: 'I use your details only to reply.',
		sections: [
			{
				title: 'Who is responsible',
				paragraphs: [
					'I’m Eyüp Şengöz. This is my personal site, and I decide what happens to the data described here.',
				],
			},
			{
				title: 'When you write to me',
				paragraphs: [
					'The letter form sends me your name, email address, message and the topics you tick. I use them to read your letter and reply. The legal basis is my legitimate interest in answering people who write to me.',
					'Cloudflare receives the letter and checks whether it was sent by a bot. For that check, it also sees your IP address and technical details about your browser. Resend delivers the letter and Purelymail hosts my mailbox. These services process data outside Türkiye and may keep their own technical records.',
					'The form keeps your draft in the current browser tab, even if you reload the page. It clears the draft once the letter goes through. I delete letters I receive within a year.',
					'If delivery fails after the bot check, I get an alert with the reason, the time and your browser type. The letter itself is not in it.',
				],
			},
			{
				title: 'When you visit',
				paragraphs: [
					'I use Umami to see how the site is used: pages opened, the site you came from, browser, device, language, screen size and approximate location. It also counts a few actions, such as finishing an essay, ' +
						(cvVisible ? 'opening the CV, ' : '') +
						'following a link to another site, changing the language and starting or sending a letter. It never receives what you write.',
					'Umami sets no cookies. It uses your IP address to estimate your location and to create an identifier that changes every month, and does not keep the address in the statistics. I can see up to six months of history. If your browser sends a Do Not Track signal, your visit is not counted.',
					'The legal basis is my legitimate interest in understanding what works on the site. Vercel hosts the site and, like any host, processes your IP address to deliver the pages. Both services process data outside Türkiye.',
				],
			},
			{
				title: 'What stays in your browser',
				paragraphs: [
					'If you choose a language in the footer, a cookie remembers it for a year. An unfinished letter and a few display details stay in the tab and disappear when you close it. None of this is used to follow you.',
				],
			},
			{
				title: 'Your rights',
				paragraphs: [
					'You can ask what I hold about you, have it corrected or deleted, or object to its use. In Türkiye these rights come from Article 11 of Law No. 6698 (KVKK). Write to the address below. If my answer doesn’t settle it, you can complain to your data protection authority.',
				],
			},
		],
	},
	tr: {
		title: 'Gizlilik',
		label: 'Gizlilik',
		description: 'losa.dev hangi verileri topluyor, neden topluyor ve ne kadar süre saklıyor?',
		updated: 'Son güncelleme: 29 Aralık 2026',
		formNote: 'Bilgilerini yalnızca sana cevap yazmak için kullanırım.',
		sections: [
			{
				title: 'Veri sorumlusu',
				paragraphs: [
					'Ben Eyüp Şengöz. Burası kişisel sitem ve burada anlatılan verilerin sorumlusu benim. Bu sayfa, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamındaki aydınlatma metnidir.',
				],
			},
			{
				title: 'Bana yazdığında',
				paragraphs: [
					'Mektup formu bana adını, e-posta adresini, mesajını ve işaretlediğin konuları gönderiyor. Bunları mektubunu okumak ve sana cevap yazmak için kullanıyorum. Bunun hukuki dayanağı, bana yazanlara cevap verme konusundaki meşru menfaatim (KVKK m. 5/2-f).',
					'Cloudflare mektubu alıyor ve bir botun gönderip göndermediğini kontrol ediyor. Bu kontrol için IP adresini ve tarayıcınla ilgili teknik bilgileri de görüyor. Mektubu bana Resend ulaştırıyor, posta kutum da Purelymail’de. Bu servisler verileri yurt dışında işliyor ve kendi teknik kayıtlarını tutabiliyor.',
					'Form, sayfayı yenilesen de kaybolmasın diye taslağını bulunduğun tarayıcı sekmesinde saklıyor. Mektup gönderilince taslak siliniyor. Gelen mektupları en geç bir yıl içinde siliyorum.',
					'Bot denetiminden sonra teslimat başarısız olursa bana hatanın nedenini, saatini ve tarayıcı türünü içeren bir uyarı geliyor. Mektubun kendisi bu uyarıda yer almıyor.',
				],
			},
			{
				title: 'Siteyi gezdiğinde',
				paragraphs: [
					'Sitenin nasıl kullanıldığını Umami ile görüyorum: açılan sayfalar, hangi siteden geldiğin, tarayıcın, cihazın, dilin, ekran boyutun ve yaklaşık konumun. Bir yazıyı bitirmek, ' +
						(cvVisible ? 'CV’yi açmak, ' : '') +
						'başka bir siteye giden bağlantıya tıklamak, dil değiştirmek, mektup yazmaya başlamak ya da mektup göndermek gibi birkaç işlemi de sayıyor. Yazdıkların Umami’ye gitmiyor.',
					'Umami çerez kullanmıyor. IP adresini konumunu tahmin etmek ve her ay değişen bir tanımlayıcı oluşturmak için kullanıyor. Adresi istatistiklerde saklamıyor. En fazla altı aylık geçmişi görebiliyorum. Tarayıcın Do Not Track sinyali gönderiyorsa ziyaretin sayılmıyor.',
					'Bunun hukuki dayanağı, sitede neyin işe yaradığını anlama konusundaki meşru menfaatim (KVKK m. 5/2-f). Site Vercel’de barınıyor. Vercel de her barındırma hizmeti gibi sayfaları sana ulaştırmak için IP adresini işliyor. İki servis de verileri yurt dışında işliyor.',
				],
			},
			{
				title: 'Tarayıcında kalanlar',
				paragraphs: [
					'Sayfanın altından dil seçersen bir çerez bunu bir yıl hatırlıyor. Yarım kalan mektubun ve görünümle ilgili birkaç küçük bilgi sekmede duruyor, sekmeyi kapatınca siliniyor. Hiçbiri seni takip etmek için kullanılmıyor.',
				],
			},
			{
				title: 'Hakların',
				paragraphs: [
					'Hakkında hangi verileri tuttuğumu sorabilir, bu verilerin düzeltilmesini ya da silinmesini isteyebilir, kullanılmalarına itiraz edebilirsin. Haklarının tamamı KVKK’nın 11. maddesinde yazıyor. Aşağıdaki adrese yazman yeterli. Cevabım sorunu çözmezse Kişisel Verileri Koruma Kuruluna şikayette bulunabilirsin.',
				],
			},
		],
	},
};
