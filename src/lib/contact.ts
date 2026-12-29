// SPDX-License-Identifier: AGPL-3.0-only

// Letters go to worker/contact.js, each with a single-use Turnstile token.
import type { FieldName } from '../data/contact';

export interface Letter {
	topics: string[];
	message: string;
	name: string;
	email: string;
	/** Honeypot; should be left blank. */
	reference: string;
}

export type FieldProblem = 'required' | 'invalid';

type DeliveryResult = { ok: true } | { ok: false; reason: 'unconfigured' | 'network' | 'rejected' | 'unverified' };

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function validate(letter: Letter): Partial<Record<FieldName, FieldProblem>> {
	const problems: Partial<Record<FieldName, FieldProblem>> = {};
	if (!letter.message.trim()) problems.message = 'required';
	if (!letter.name.trim()) problems.name = 'required';
	const email = letter.email.trim();
	if (!email) problems.email = 'required';
	else if (!EMAIL.test(email)) problems.email = 'invalid';
	return problems;
}

export function firstName(name: string): string {
	return name.trim().split(/\s+/)[0] ?? '';
}

const endpoint: string = import.meta.env.PUBLIC_CONTACT_ENDPOINT ?? '';

// Only a 2xx response with {"ok":true} counts as sent.
export async function deliverLetter(letter: Letter, token: string): Promise<DeliveryResult> {
	if (!endpoint) return { ok: false, reason: 'unconfigured' };
	let response: Response;
	try {
		response = await fetch(endpoint, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify({
				topics: letter.topics,
				message: letter.message.trim(),
				name: letter.name.trim(),
				email: letter.email.trim(),
				reference: letter.reference,
				token,
			}),
			signal: AbortSignal.timeout(20000),
		});
	} catch {
		return { ok: false, reason: 'network' };
	}
	if (!response.ok) return { ok: false, reason: 'rejected' };
	try {
		const body: unknown = await response.json();
		if (body && typeof body === 'object' && 'ok' in body && body.ok === true) return { ok: true };
	} catch {
		// A proxy can return HTML with a success status.
	}
	return { ok: false, reason: 'unverified' };
}
