import type { ContactState, FieldName } from '../../data/contact';
import { track } from '../../lib/analytics';
import { deliverLetter, firstName, validate, type FieldProblem, type Letter } from '../../lib/contact';
import { challenge } from '../../lib/turnstile';

const ORDER: readonly FieldName[] = ['message', 'name', 'email'];
const DRAFT_KEY = 'losa:contact-draft';

type Control = HTMLInputElement | HTMLTextAreaElement;

class ContactLetterElement extends HTMLElement {
	#form!: HTMLFormElement;
	#controls!: Record<FieldName, Control>;
	#action!: HTMLButtonElement;
	#status!: HTMLElement;
	#challengeBox!: HTMLElement;
	// The challenge only gets its size after it turns interactive.
	#challengeResize = new ResizeObserver(() => {
		if (this.#challengeBox.hasAttribute('data-active')) this.#challengeBox.scrollIntoView({ block: 'nearest' });
	});
	#sentPanel!: HTMLElement;
	#salutation!: HTMLElement;
	#sending = false;
	#started = false;
	// After a failed submit, show each error until its field is fixed.
	#showErrors = false;
	#abort = new AbortController();

	connectedCallback() {
		const form = this.querySelector('form');
		if (!form) return;
		this.#abort = new AbortController();
		const { signal } = this.#abort;
		this.#form = form;
		this.#controls = {
			message: this.#control('message'),
			name: this.#control('name'),
			email: this.#control('email'),
		};
		this.#action = form.querySelector<HTMLButtonElement>('.cl__action')!;
		this.#status = form.querySelector<HTMLElement>('.cl__status')!;
		this.#challengeBox = form.querySelector<HTMLElement>('.cl__challenge')!;
		this.#sentPanel = this.querySelector<HTMLElement>('.cl-sent')!;
		this.#salutation = this.querySelector<HTMLElement>('.cl__salutation')!;

		this.#restoreDraft();
		this.#refresh();
		this.#challengeResize.observe(this.#challengeBox);

		form.addEventListener('submit', (event) => this.#submit(event), { signal });
		form.addEventListener('input', () => this.#onInput(), { signal });
		form.addEventListener('focusin', (event) => this.#keepVisible(event.target), { signal });
		this.querySelector('[data-write-another]')?.addEventListener('click', () => this.#writeAnother(), { signal });
		window.visualViewport?.addEventListener('resize', () => this.#keepVisible(document.activeElement), { signal });
		this.#action.disabled = false;
	}

	disconnectedCallback() {
		this.#abort.abort();
		this.#challengeResize.disconnect();
	}

	#control(name: FieldName): Control {
		return this.querySelector<Control>(`[name="${name}"]`)!;
	}

	#letter(): Letter {
		const topics = [...this.#form.querySelectorAll<HTMLInputElement>('input[name="topic"]:checked')].map(
			(box) => box.value,
		);
		return {
			topics,
			message: this.#controls.message.value,
			name: this.#controls.name.value,
			email: this.#controls.email.value,
			reference: this.#form.querySelector<HTMLInputElement>('[name="reference"]')!.value,
		};
	}

	#setState(state: ContactState) {
		this.dataset.state = state;
	}

	#refresh() {
		const problems = validate(this.#letter());
		for (const name of ORDER) this.#showProblem(name, this.#showErrors ? problems[name] : undefined);
		const remaining = ORDER.filter((name) => problems[name]);
		if (this.#showErrors && remaining.length) {
			const onlyInvalid = remaining.every((name) => problems[name] === 'invalid');
			this.#setState(onlyInvalid ? 'invalid-email' : 'required');
			this.#announce(onlyInvalid ? this.#status.dataset.invalid! : this.#status.dataset.required!);
			return;
		}
		this.#showErrors = false;
		this.#setState(remaining.length ? 'empty' : 'ready');
		this.#announce('');
	}

	#showProblem(name: FieldName, problem: FieldProblem | undefined) {
		const control = this.#controls[name];
		const error = this.querySelector<HTMLElement>(`#contact-${name}-error`)!;
		const text = problem === 'invalid' ? control.dataset.invalid : problem ? control.dataset.required : '';
		if (problem) {
			error.textContent = text ?? '';
			error.hidden = false;
			control.setAttribute('aria-invalid', 'true');
			control.setAttribute('aria-describedby', error.id);
		} else {
			error.textContent = '';
			error.hidden = true;
			control.removeAttribute('aria-invalid');
			control.removeAttribute('aria-describedby');
		}
	}

	#announce(text: string) {
		if (this.#status.textContent !== text) this.#status.textContent = text;
	}

	#onInput() {
		if (this.#sending) return;
		if (!this.#started) track('letter-start');
		this.#started = true;
		this.#saveDraft();
		if (this.dataset.state === 'error') {
			// Keep the retry message until the next attempt.
			return;
		}
		this.#refresh();
	}

	async #submit(event: SubmitEvent) {
		event.preventDefault();
		if (this.#sending) return;
		const letter = this.#letter();
		const problems = validate(letter);
		const first = ORDER.find((name) => problems[name]);
		if (first) {
			this.#showErrors = true;
			this.#refresh();
			this.#controls[first].focus();
			return;
		}

		this.#saveDraft(letter);
		this.#sending = true;
		this.#setState('sending');
		this.#setBusy(true);
		this.#announce(this.#action.dataset.labelSending!);
		const token = await challenge(this.#challengeBox, (active) => this.#showChallenge(active)).catch(() => '');
		this.#showChallenge(false);
		const result = token ? await deliverLetter(letter, token) : ({ ok: false, reason: 'challenge' } as const);
		this.#sending = false;
		this.#setBusy(false);

		if (result.ok) {
			track('letter-sent');
			this.#showSent(letter);
			return;
		}
		track('letter-failed', { reason: result.reason });
		this.#setState('error');
		this.#action.textContent = this.#action.dataset.labelRetry!;
		this.#announce(`${this.#status.dataset.error}\n${this.#status.dataset.errorKept}`);
		this.#action.focus();
	}

	#showChallenge(active: boolean) {
		this.#challengeBox.toggleAttribute('data-active', active);
		this.#announce(active ? this.#status.dataset.challenge! : this.#action.dataset.labelSending!);
	}

	#setBusy(busy: boolean) {
		this.#form.setAttribute('aria-busy', String(busy));
		this.#action.setAttribute('aria-disabled', String(busy));
		this.#action.textContent = busy ? this.#action.dataset.labelSending! : this.#action.dataset.labelSend!;
		for (const control of Object.values(this.#controls)) control.readOnly = busy;
		for (const box of this.#form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
			box.setAttribute('aria-disabled', String(busy));
			box.onclick = busy ? (event) => event.preventDefault() : null;
		}
	}

	#showSent(letter: Letter) {
		this.#setState('sent');
		this.#clearDraft();
		this.#salutation.textContent = this.#salutation.dataset.reply!.replace('{name}', () => firstName(letter.name));
		this.querySelector<HTMLElement>('[data-sent-email]')!.textContent = letter.email.trim();
		this.#form.hidden = true;
		this.#sentPanel.hidden = false;
		this.#sentPanel.querySelector<HTMLElement>('#contact-sent-title')!.focus();
	}

	#writeAnother() {
		this.#form.reset();
		this.#showErrors = false;
		this.#salutation.textContent = this.#salutation.dataset.salutation ?? '';
		this.#sentPanel.hidden = true;
		this.#form.hidden = false;
		this.#action.textContent = this.#action.dataset.labelSend!;
		this.#refresh();
		this.#controls.message.focus();
	}

	// Keep focused fields above the on-screen keyboard.
	#keepVisible(target: EventTarget | Element | null) {
		if (!(target instanceof HTMLElement) || !this.contains(target) || !target.matches('input, textarea')) return;
		const viewport = window.visualViewport;
		if (!viewport) return;
		const rect = target.getBoundingClientRect();
		const top = viewport.offsetTop;
		const bottom = top + viewport.height;
		if (rect.bottom + 24 > bottom || rect.top < top) {
			requestAnimationFrame(() => target.scrollIntoView({ block: 'center', inline: 'nearest' }));
		}
	}

	#saveDraft({ topics, message, name, email } = this.#letter()) {
		try {
			sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ topics, message, name, email }));
		} catch {
			// Storage blocked: the draft still lives in the form.
		}
	}

	#clearDraft() {
		try {
			sessionStorage.removeItem(DRAFT_KEY);
		} catch {
			// Storage may be blocked.
		}
	}

	#restoreDraft() {
		let raw: string | null = null;
		try {
			raw = sessionStorage.getItem(DRAFT_KEY);
		} catch {
			return;
		}
		if (!raw) return;
		let draft: unknown;
		try {
			draft = JSON.parse(raw);
		} catch {
			return;
		}
		if (!draft || typeof draft !== 'object') return;
		const saved = new Map(Object.entries(draft));
		for (const name of ORDER) {
			const value = saved.get(name);
			if (typeof value === 'string') this.#controls[name].value = value;
		}
		const topics = 'topics' in draft && Array.isArray(draft.topics) ? draft.topics : [];
		for (const box of this.#form.querySelectorAll<HTMLInputElement>('input[name="topic"]')) {
			box.checked = topics.includes(box.value);
		}
	}
}

if (!customElements.get('contact-letter')) customElements.define('contact-letter', ContactLetterElement);
