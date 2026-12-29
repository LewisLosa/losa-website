// Custom elements, so the parts also start when a sheet inserts their HTML later.

import { isModifiedClick } from '../../lib/sheet';

class ServiceMapElement extends HTMLElement {
	#observer: IntersectionObserver | null = null;

	connectedCallback() {
		this.#observer = new IntersectionObserver(([entry]) =>
			this.toggleAttribute('data-offscreen', !entry.isIntersecting),
		);
		this.#observer.observe(this);
	}

	disconnectedCallback() {
		this.#observer?.disconnect();
	}
}

class ServiceExplorerElement extends HTMLElement {
	#tabs: HTMLButtonElement[] = [];
	#panels: HTMLElement[] = [];
	#paths: HTMLElement[] = [];

	connectedCallback() {
		if (this.dataset.ready !== undefined) return;
		const tablist = this.querySelector<HTMLElement>('[data-tablist]');
		this.#tabs = [...this.querySelectorAll<HTMLButtonElement>('[data-tab]')];
		this.#panels = [...this.querySelectorAll<HTMLElement>('[data-panel]')];
		this.#paths = [...this.querySelectorAll<HTMLElement>('[data-path]')];
		if (!tablist || this.#tabs.length === 0) return;

		tablist.hidden = false;
		tablist.setAttribute('role', 'tablist');
		this.#tabs.forEach((tab) => tab.setAttribute('role', 'tab'));
		this.#panels.forEach((panel) => {
			panel.setAttribute('role', 'tabpanel');
			panel.tabIndex = 0;
		});
		const start = this.#tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
		this.#select(Math.max(0, start), false);
		this.dataset.ready = '';

		tablist.addEventListener('click', (event) => {
			const tab = (event.target as Element).closest<HTMLButtonElement>('[data-tab]');
			if (tab) this.#select(this.#tabs.indexOf(tab), false);
		});
		tablist.addEventListener('keydown', (event) => {
			const current = this.#tabs.indexOf(document.activeElement as HTMLButtonElement);
			if (current < 0) return;
			const last = this.#tabs.length - 1;
			const next =
				event.key === 'ArrowRight' || event.key === 'ArrowDown'
					? (current + 1) % this.#tabs.length
					: event.key === 'ArrowLeft' || event.key === 'ArrowUp'
						? (current + last) % this.#tabs.length
						: event.key === 'Home'
							? 0
							: event.key === 'End'
								? last
								: -1;
			if (next < 0) return;
			event.preventDefault();
			this.#select(next, true);
		});
	}

	#select(index: number, focus: boolean) {
		this.#tabs.forEach((tab, i) => {
			const selected = i === index;
			tab.setAttribute('aria-selected', String(selected));
			tab.tabIndex = selected ? 0 : -1;
		});
		this.#panels.forEach((panel, i) => (panel.hidden = i !== index));
		this.#paths.forEach((path, i) =>
			i === index ? path.setAttribute('aria-current', 'true') : path.removeAttribute('aria-current'),
		);
		if (focus) this.#tabs[index].focus();
	}
}

class OverlayElement extends HTMLElement {
	#dialog: HTMLDialogElement | null = null;
	#opener: HTMLElement | null = null;
	#root: Document | ShadowRoot | null = null;

	connectedCallback() {
		this.#dialog = this.querySelector('dialog');
		if (!this.#dialog) return;
		this.#root = this.getRootNode() as Document | ShadowRoot;
		this.#root.addEventListener('click', this.#onDocumentClick as EventListener);
		this.#dialog.addEventListener('click', this.#onDialogClick);
		this.#dialog.addEventListener('close', this.#onClose);
	}

	disconnectedCallback() {
		this.#root?.removeEventListener('click', this.#onDocumentClick as EventListener);
		this.#dialog?.removeEventListener('click', this.#onDialogClick);
		this.#dialog?.removeEventListener('close', this.#onClose);
		if (this.#dialog?.open) this.#dialog.close();
	}

	#onDocumentClick = (event: MouseEvent) => {
		if (event.defaultPrevented || isModifiedClick(event)) return;
		const opener = (event.target as Element).closest<HTMLElement>('[data-overlay-open]');
		if (!opener || opener.dataset.overlayOpen !== this.dataset.overlay) return;
		event.preventDefault();
		this.open(opener);
	};

	open(opener: HTMLElement) {
		const dialog = this.#dialog;
		if (!dialog || dialog.open) return;
		this.#opener = opener;
		dialog.showModal();
		this.#play();
	}

	#play() {
		const video = this.#dialog?.querySelector('video');
		if (!video) return;
		const media = video.parentElement!;
		delete media.dataset.playing;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		video.preload = 'auto';
		video.currentTime = 0;
		video.addEventListener('playing', () => (media.dataset.playing = ''), { once: true });
		video.play().catch(() => delete media.dataset.playing);
	}

	#onDialogClick = (event: MouseEvent) => {
		const target = event.target as Element;
		if (target.closest('[data-overlay-close]')) {
			this.#dialog!.close();
			return;
		}
		if (target.closest('.overlay__media')) {
			this.#play();
			return;
		}
		this.#dialog!.close();
	};

	#onClose = () => {
		const video = this.#dialog?.querySelector('video');
		video?.pause();
		if (video) delete video.parentElement!.dataset.playing;
		this.#opener?.focus();
		this.#opener = null;
	};
}

const define = (name: string, element: CustomElementConstructor) => {
	if (!customElements.get(name)) customElements.define(name, element);
};

define('project-service-map', ServiceMapElement);
define('project-service-explorer', ServiceExplorerElement);
define('project-overlay', OverlayElement);
