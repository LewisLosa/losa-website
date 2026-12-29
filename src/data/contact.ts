import type { Lang } from '../lib/i18n';
import postmark from '../assets/motion/postmark-simplicity.svg';

export type ContactState = 'empty' | 'required' | 'invalid-email' | 'ready' | 'sending' | 'sent' | 'error';

export type FieldName = 'message' | 'name' | 'email';

interface Field {
	name: FieldName;
	label: string;
	placeholder: string;
	required: string;
	invalid?: string;
}

export interface ContactText {
	title: string;
	description: string;
	close: string;
	place: string;
	salutation: string;
	reply: string;
	topics: { legend: string; options: readonly string[] };
	signOff: string;
	trapLabel: string;
	fields: readonly Field[];
	states: Record<Exclude<ContactState, 'ready'>, { action?: string; status?: string }>;
	errorKept: string;
	noScript: string;
	challengePrompt: string;
	sent: { thanks: string; signOff: string; signature: string; close: string; writeAnother: string };
}

export const brand = 'losa.';
export const emailLink = { label: 'hello@losa.dev ↗', href: 'mailto:hello@losa.dev' } as const;

export const contact: Record<Lang, ContactText> = {
	en: {
		title: 'Contact',
		description: 'Write a letter to Eyüp Şengöz.',
		close: 'Close ×',
		place: 'Istanbul, Türkiye',
		salutation: 'Dear Eyüp,',
		reply: 'Dear {name},',
		topics: {
			legend: 'I’d like to talk about',
			options: ['Website', 'Web application', 'Infrastructure', 'Automation', 'Something else'],
		},
		signOff: 'Best,',
		trapLabel: 'Leave this field empty',
		fields: [
			{
				name: 'message',
				label: 'Message',
				placeholder: 'Write your message here…',
				required: 'Please write a message.',
			},
			{ name: 'name', label: 'Your name', placeholder: 'Your name', required: 'Enter your name.' },
			{
				name: 'email',
				label: 'Email address',
				placeholder: 'Your email address',
				required: 'Enter your email address.',
				invalid: 'Enter a valid email address.',
			},
		],
		states: {
			empty: { action: 'Send letter ↗' },
			required: { status: 'Fill in the three fields marked above.' },
			'invalid-email': { status: 'Check your email address before sending.' },
			sending: { status: 'Sending…' },
			sent: { status: 'Your letter was sent.' },
			error: { action: 'Try again ↗', status: 'Your letter couldn’t be sent.' },
		},
		errorKept: 'Your message is still here.',
		noScript: 'Sending needs JavaScript. You can write to hello@losa.dev instead.',
		challengePrompt: 'Confirm you’re human below to send your letter.',
		sent: {
			thanks: 'Thank you for reaching out. I’ll reply to',
			signOff: 'Best,',
			signature: 'Eyüp',
			close: 'Close letter ×',
			writeAnother: 'Write another letter ↗',
		},
	},
	tr: {
		title: 'İletişim',
		description: 'Eyüp Şengöz’e mektup yaz.',
		close: 'Kapat ×',
		place: 'İstanbul, Türkiye',
		salutation: 'Merhaba Eyüp,',
		reply: 'Merhaba {name},',
		topics: {
			legend: 'Konuşmak istediğim konu',
			options: ['Web sitesi', 'Web uygulaması', 'Altyapı', 'Otomasyon', 'Başka bir şey'],
		},
		signOff: 'Sevgiler,',
		trapLabel: 'Bu alanı boş bırak',
		fields: [
			{ name: 'message', label: 'Mesajın', placeholder: 'Mesajını buraya yaz…', required: 'Bir mesaj yaz.' },
			{ name: 'name', label: 'Adın', placeholder: 'Adın', required: 'Adını yaz.' },
			{
				name: 'email',
				label: 'E-posta adresin',
				placeholder: 'E-posta adresin',
				required: 'E-posta adresini yaz.',
				invalid: 'Geçerli bir e-posta adresi yaz.',
			},
		],
		states: {
			empty: { action: 'Gönder ↗' },
			required: { status: 'Yukarıda işaretli alanları doldur.' },
			'invalid-email': { status: 'Göndermeden önce e-posta adresini kontrol et.' },
			sending: { status: 'Gönderiliyor…' },
			sent: { status: 'Mektubun gönderildi.' },
			error: { action: 'Tekrar dene ↗', status: 'Mektubun gönderilemedi.' },
		},
		errorKept: 'Mesajın hala burada.',
		noScript: 'Mektubu göndermek için JavaScript gerekiyor. İstersen hello@losa.dev adresine yazabilirsin.',
		challengePrompt: 'Mektubu göndermek için aşağıda insan olduğunu doğrula.',
		sent: {
			thanks: 'Yazdığın için teşekkürler. Cevabım şu adrese gelecek:',
			signOff: 'Sevgiler,',
			signature: 'Eyüp',
			close: 'Mektubu kapat ×',
			writeAnother: 'Yeni mektup yaz ↗',
		},
	},
};

export const postmarkImage = { src: postmark, alt: '' } as const;
