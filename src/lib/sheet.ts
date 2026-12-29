// A sheet opened with `url` pushes one history entry, so Back closes it and Forward reopens it.
// One rendered open on a direct visit closes to `data-close-href` instead.

import { takeIntro } from './intro';

interface OpenOptions {
	trigger?: HTMLElement | null;
	url?: string;
	state?: Record<string, unknown>;
	instant?: boolean;
}

export interface SheetPopstateDetail {
	state: Record<string, unknown>;
	/** Handlers may set where focus returns. */
	trigger?: HTMLElement | null;
	/** Wait for content before making a restored sheet visible. */
	ready?: Promise<boolean>;
}

interface SheetElement extends HTMLDialogElement {
	_sheetTrigger?: HTMLElement | null;
	_sheetTimer?: number;
}

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';

const sheets = new Set<SheetElement>();

/** Paths this document can show without a sheet. */
const ownPaths = new Set([location.pathname, document.querySelector<HTMLElement>('[data-collection]')?.dataset.base]);

const historyState = (): Record<string, unknown> =>
	history.state && typeof history.state === 'object' ? (history.state as Record<string, unknown>) : {};

function riseMs(dialog: SheetElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
	const value = getComputedStyle(dialog).getPropertyValue('--sheet-duration').trim();
	return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000) || 0;
}

const emit = <T>(dialog: SheetElement, name: string, detail?: T) =>
	dialog.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true }));

export function isSheetOpen(dialog: HTMLDialogElement) {
	return dialog.open && dialog.dataset.state !== 'leave';
}

export function openSheet(dialog: HTMLDialogElement, options: OpenOptions = {}) {
	const sheet = dialog as SheetElement;
	initSheet(sheet);
	if (options.trigger !== undefined) sheet._sheetTrigger = options.trigger;
	// A second tap while the content loads must not add a second entry.
	if (options.url !== undefined && !(historyState().sheet === sheet.id && location.pathname === options.url)) {
		history.pushState({ ...options.state, sheet: sheet.id, pushed: true }, '', options.url);
	}
	if (isSheetOpen(sheet)) return;

	window.clearTimeout(sheet._sheetTimer);
	const paper = sheet.querySelector<HTMLElement>('[data-sheet-paper]');
	if (paper) paper.style.clipPath = ''; // reopened during the fall
	if (sheet.open) sheet.close();
	if (options.instant) delete sheet.dataset.state;
	else sheet.dataset.state = 'enter';
	// WebKit scrolls the focused paper a little later: hold the top until then or until the reader scrolls.
	sheet.showModal();
	paper?.focus({ preventScroll: true });
	sheet.scrollTop = 0;
	void sheet.offsetHeight; // commit the start position before the rise
	const hold = () => {
		if (sheet.scrollTop !== 0) sheet.scrollTop = 0;
	};
	const release = () => {
		sheet.removeEventListener('scroll', hold);
		for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const)
			sheet.removeEventListener(type, release);
	};
	sheet.addEventListener('scroll', hold);
	for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const)
		sheet.addEventListener(type, release, { passive: true });
	emit(sheet, 'sheet:open');
	requestAnimationFrame(() => {
		hold();
		if (sheet.dataset.state === 'enter') delete sheet.dataset.state;
	});
	sheet._sheetTimer = window.setTimeout(release, Math.max(riseMs(sheet), 600) + 20);
}

/** Leaves history alone. */
function closeSheet(dialog: HTMLDialogElement) {
	const sheet = dialog as SheetElement;
	if (!sheet.open || sheet.dataset.state === 'leave') return;
	window.clearTimeout(sheet._sheetTimer);
	// An overlay left open inside a closed sheet is invisible but still modal: it would block the page.
	for (const inner of sheet.querySelectorAll<HTMLDialogElement>('dialog[open]')) inner.close();
	const trigger = sheet._sheetTrigger;
	// On a scrolled sheet, cut off what is above the viewport, so the rest leaves at the usual speed.
	const paper = sheet.querySelector<HTMLElement>('[data-sheet-paper]');
	const above = paper ? -paper.getBoundingClientRect().top : 0;
	if (paper && above > 0) paper.style.clipPath = `inset(${above}px -100vw -100vh)`;
	sheet.dataset.state = 'leave';
	const finish = () => {
		if (sheet.dataset.state !== 'leave') return;
		delete sheet.dataset.state;
		if (paper) paper.style.clipPath = '';
		sheet.close();
		if (trigger?.isConnected) trigger.focus({ preventScroll: true });
		emit(sheet, 'sheet:closed');
	};
	// A timer could cut off the last frames.
	const motion = [...sheet.getAnimations(), ...(paper?.getAnimations() ?? [])];
	void Promise.allSettled(motion.map((animation) => animation.finished)).then(finish);
}

function requestClose(dialog: HTMLDialogElement) {
	const sheet = dialog as SheetElement;
	const state = historyState();
	if (state.sheet === sheet.id) {
		if (state.pushed) {
			history.back();
			return;
		}
		const { sheet: _s, pushed: _p, ...rest } = state;
		history.replaceState(rest, '', sheet.dataset.closeHref || location.pathname);
	}
	closeSheet(sheet);
}

export function replaceSheetEntry(dialog: HTMLDialogElement, url: string, state: Record<string, unknown> = {}) {
	const current = historyState();
	const ownEntry = current.sheet === dialog.id;
	history.replaceState({ ...current, ...state, sheet: dialog.id, pushed: ownEntry ? current.pushed : false }, '', url);
	const paper = dialog.querySelector<HTMLElement>('[data-sheet-paper]');
	dialog.scrollTop = 0;
	if (paper) paper.scrollTop = 0;
}

function trapTab(sheet: SheetElement, event: KeyboardEvent) {
	const items = [...sheet.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
		(el) => !el.closest('[inert], [hidden]') && el.getClientRects().length > 0 && !el.closest('dialog:not([open])'),
	);
	if (items.length === 0) {
		event.preventDefault();
		return;
	}
	const first = items[0];
	const last = items[items.length - 1];
	const active = document.activeElement as HTMLElement | null;
	const inside = active ? sheet.contains(active) : false;
	if (event.shiftKey && (!inside || active === first || active?.dataset.sheetPaper !== undefined)) {
		event.preventDefault();
		last.focus();
	} else if (!event.shiftKey && (!inside || active === last)) {
		event.preventDefault();
		first.focus();
	}
}

export function initSheet(dialog: HTMLDialogElement) {
	const sheet = dialog as SheetElement;
	if (sheets.has(sheet)) return;
	sheets.add(sheet);
	sheet.dataset.sheetReady = '';

	sheet.addEventListener('click', (event) => {
		const target = event.target as Element;
		// The dialog fills the viewport: a click on it is outside the paper.
		if (target === sheet) {
			requestClose(sheet);
			return;
		}
		const close = target.closest<HTMLElement>('[data-sheet-close]');
		if (close && close.closest('dialog') === sheet && !isModifiedClick(event)) {
			event.preventDefault();
			requestClose(sheet);
		}
	});

	sheet.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			if (event.defaultPrevented || (event.target as Element).closest('dialog') !== sheet) return;
			event.preventDefault();
			requestClose(sheet);
		} else if (event.key === 'Tab') {
			if ((event.target as Element).closest('dialog') !== sheet) return;
			trapTab(sheet, event);
		} else if (event.key === ' ' && (event.target as Element).matches('a[data-sheet-close]')) {
			// These links are announced as buttons, so Space works like Enter.
			event.preventDefault();
			requestClose(sheet);
		}
	});

	// Escape can skip keydown (close watcher).
	sheet.addEventListener('cancel', (event) => {
		event.preventDefault();
		requestClose(sheet);
	});

	for (const link of sheet.querySelectorAll<HTMLElement>('a[data-sheet-close]')) link.setAttribute('role', 'button');

	if (sheet.open) {
		const state = historyState();
		if (state.sheet !== sheet.id) history.replaceState({ ...state, sheet: sheet.id, pushed: false }, '');
		sheet.close();
		openSheet(sheet, { instant: !takeIntro() }); // first page of a visit: the paper rises
	}
}

/** Leave these to the browser: new tab, download. */
export const isModifiedClick = (event: MouseEvent) =>
	event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

export function initSheets(root: ParentNode = document) {
	for (const dialog of root.querySelectorAll<HTMLDialogElement>('dialog[data-sheet]')) initSheet(dialog);
}

window.addEventListener('popstate', (event) => {
	const state: Record<string, unknown> = event.state && typeof event.state === 'object' ? event.state : {};
	// Entries from before a reload can belong to another page: load them.
	if (!ownPaths.has(location.pathname) && ![...sheets].some((sheet) => sheet.id === state.sheet)) {
		location.reload();
		return;
	}
	for (const sheet of sheets) {
		if (state.sheet === sheet.id) {
			const detail: SheetPopstateDetail = { state, trigger: undefined };
			emit(sheet, 'sheet:popstate', detail);
			const options = detail.trigger !== undefined ? { trigger: detail.trigger } : {};
			if (detail.ready) {
				const target = location.href;
				void detail.ready.then((ready) => {
					if (ready && location.href === target) openSheet(sheet, options);
				});
			} else openSheet(sheet, options);
		} else if (sheet.open) {
			closeSheet(sheet);
		}
	}
});
