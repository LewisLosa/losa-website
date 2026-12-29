// SPDX-License-Identifier: AGPL-3.0-only

// One challenge per send, shown only when Turnstile needs the visitor. The endpoint checks the token.
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SITE_KEY: string = import.meta.env.PUBLIC_TURNSTILE_SITEKEY ?? '';
const NORMAL_WIDTH = 300;
/** A dropped request would leave the letter on "Sending…". */
const LOAD_TIMEOUT = 15000;

interface TurnstileApi {
	render(
		container: HTMLElement,
		options: {
			sitekey: string;
			action: string;
			theme: 'light';
			size: 'normal' | 'compact';
			appearance: 'interaction-only';
			'response-field': false;
			callback: (token: string) => void;
			'error-callback': (code: string) => boolean;
			'before-interactive-callback': () => void;
			'after-interactive-callback': () => void;
		},
	): string;
	remove(widgetId: string): void;
}

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

let loading: Promise<TurnstileApi> | undefined;

function load(): Promise<TurnstileApi> {
	if (window.turnstile) return Promise.resolve(window.turnstile);
	loading ??= new Promise<TurnstileApi>((resolve, reject) => {
		const script = document.createElement('script');
		script.src = SCRIPT;
		script.async = true;
		/** Forget the attempt so the next send can try again. */
		const fail = (reason: string) => {
			window.clearTimeout(timer);
			script.onload = script.onerror = null;
			script.remove();
			loading = undefined;
			reject(new Error(reason));
		};
		const timer = window.setTimeout(() => fail('Turnstile took too long to load'), LOAD_TIMEOUT);
		script.onload = () => {
			if (!window.turnstile) return fail('Turnstile did not start');
			window.clearTimeout(timer);
			resolve(window.turnstile);
		};
		script.onerror = () => fail('Turnstile did not load');
		document.head.append(script);
	});
	return loading;
}

// `onInteractive` reports when the widget appears for the visitor and when it is done.
export async function challenge(
	container: HTMLElement,
	onInteractive: (active: boolean) => void,
	timeoutMs = 120000,
): Promise<string> {
	if (!SITE_KEY) throw new Error('Turnstile site key is not set');
	const api = await load();
	let widget: string | undefined;
	let timer = 0;
	try {
		return await new Promise<string>((resolve, reject) => {
			timer = window.setTimeout(() => reject(new Error('Turnstile timed out')), timeoutMs);
			widget = api.render(container, {
				sitekey: SITE_KEY,
				action: 'contact',
				theme: 'light',
				size: container.clientWidth < NORMAL_WIDTH ? 'compact' : 'normal',
				appearance: 'interaction-only',
				'response-field': false,
				callback: resolve,
				'error-callback': (code) => {
					reject(new Error(`Turnstile error ${code}`));
					return true;
				},
				'before-interactive-callback': () => onInteractive(true),
				'after-interactive-callback': () => onInteractive(false),
			});
		});
	} finally {
		window.clearTimeout(timer);
		if (widget) api.remove(widget);
	}
}
