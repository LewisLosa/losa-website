// SPDX-License-Identifier: AGPL-3.0-only

// Origin restrictions aren't authentication; verify every submission with Turnstile.
// Keep the recipient fixed so the endpoint can't relay mail.
const TO = 'hello@losa.dev';
/** Must be on the domain verified in Resend. */
const FROM = 'losa.dev contact <contact@losa.dev>';
/** Must be a verified destination address in Cloudflare. */
const ALERT = 'alerts@losa.dev';
const RESEND = 'https://api.resend.com/emails';
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
/** Bytes, including JSON escapes and UTF-8 encoding of the form fields. */
const MAX_BODY = 64_000;
/** Keep the form field limits in sync with ContactLetter.astro. */
const LIMITS = { message: 8000, name: 120, email: 254, topic: 40, topics: 8, token: 2048 };
/** Same rule as src/lib/contact.ts. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Control characters become spaces, so nothing can add mail headers. */
const line = (value, max) =>
	typeof value === 'string'
		? value
				.replace(/[\u0000-\u001f\u007f]+/g, ' ')
				.trim()
				.slice(0, max)
		: '';

/** Alert failures must not change the response to the visitor. */
async function alertOwner(env, request, reason) {
	try {
		if (!(await env.ALERT_LIMITER.limit({ key: 'alerts' })).success) return;
		const time = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Istanbul' });
		const browser = line(request.headers.get('User-Agent'), 300) || 'unknown';
		await env.ALERTS.send({
			from: ALERT,
			to: ALERT,
			subject: 'losa.dev: a letter could not be sent',
			text: `Reason: ${reason}\nTime: ${time} (Istanbul)\nBrowser: ${browser}`,
		});
	} catch (error) {
		console.error('contact: alert not sent', error);
	}
}

async function passedChallenge(token, visitor, secret, hostname) {
	try {
		const response = await fetch(SITEVERIFY, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ secret, response: token, remoteip: visitor || undefined }),
			signal: AbortSignal.timeout(5000),
		});
		const result = await response.json();
		if (response.ok && result.success === true && result.hostname === hostname && result.action === 'contact') {
			return true;
		}
		console.warn('contact: challenge refused');
	} catch {
		console.error('contact: Turnstile unreachable');
	}
	return false;
}

export default {
	/** @param {Request} request */
	async fetch(request, env, ctx) {
		const origin = request.headers.get('Origin') ?? '';
		const allowed = origin !== '' && env.ALLOWED_ORIGINS.split(',').includes(origin);
		const cors = allowed ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };
		const reply = (status, ok) => Response.json({ ok }, { status, headers: { 'Cache-Control': 'no-store', ...cors } });

		if (!allowed) return reply(403, false);
		if (new URL(request.url).pathname !== '/') return reply(404, false);
		if (request.method === 'OPTIONS') {
			return new Response(null, {
				status: 204,
				headers: {
					...cors,
					'Access-Control-Allow-Methods': 'POST',
					'Access-Control-Allow-Headers': 'Content-Type, Accept',
					'Access-Control-Max-Age': '86400',
				},
			});
		}
		if (request.method !== 'POST') return reply(405, false);

		const visitor = request.headers.get('CF-Connecting-IP') ?? '';
		if (!(await env.LIMITER.limit({ key: visitor })).success) return reply(429, false);

		const contentType = request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
		if (contentType !== 'application/json') return reply(415, false);
		if (Number(request.headers.get('Content-Length')) > MAX_BODY) return reply(413, false);
		if (!request.body) return reply(400, false);

		let data;
		try {
			const decoder = new TextDecoder('utf-8', { fatal: true });
			let size = 0;
			let text = '';
			for await (const chunk of request.body) {
				size += chunk.byteLength;
				if (size > MAX_BODY) return reply(413, false);
				text += decoder.decode(chunk, { stream: true });
			}
			data = JSON.parse(text + decoder.decode());
		} catch {
			return reply(400, false);
		}
		if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, false);

		const message = typeof data.message === 'string' ? data.message.trim() : '';
		const name = line(data.name, LIMITS.name);
		const email = line(data.email, LIMITS.email);
		if (!message || message.length > LIMITS.message || !name || !EMAIL.test(email)) return reply(422, false);
		const topics = Array.isArray(data.topics)
			? data.topics
					.map((topic) => line(topic, LIMITS.topic))
					.filter(Boolean)
					.slice(0, LIMITS.topics)
			: [];
		// A filled honeypot is still delivered, marked, so no real letter is lost.
		const suspect = line(data.reference, 1) !== '';

		if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET) {
			console.error('contact: RESEND_API_KEY or TURNSTILE_SECRET is not set');
			return reply(503, false);
		}
		const token = typeof data.token === 'string' && data.token.length <= LIMITS.token ? data.token : '';
		if (!token || !(await passedChallenge(token, visitor, env.TURNSTILE_SECRET, new URL(origin).hostname))) {
			return reply(403, false);
		}

		const deliveryFailed = (reason) => {
			ctx.waitUntil(alertOwner(env, request, reason));
			return reply(502, false);
		};

		let sent;
		try {
			sent = await fetch(RESEND, {
				method: 'POST',
				headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					from: FROM,
					to: [TO],
					reply_to: email,
					subject: `${suspect ? '[bot?] ' : ''}Letter from ${name}`,
					text: [message, '', name, email, topics.length ? `Topics: ${topics.join(', ')}` : ''].join('\n').trimEnd(),
				}),
				signal: AbortSignal.timeout(10_000),
			});
		} catch {
			console.error('contact: Resend unreachable');
			return deliveryFailed('Resend could not be reached');
		}
		if (!sent.ok) {
			console.error('contact: Resend refused', sent.status);
			return deliveryFailed(`Resend refused the letter (${sent.status})`);
		}
		return reply(200, true);
	},
};
