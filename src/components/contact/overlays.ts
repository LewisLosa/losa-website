// If fetching the standalone dialog fails, the link navigates normally.
import { initSheet, isModifiedClick, openSheet } from '../../lib/sheet';

type OverlayId = 'contact' | 'cv';

const loading = new Map<OverlayId, Promise<HTMLDialogElement>>();

const assets: Record<OverlayId, () => Promise<unknown>> = {
	contact: () =>
		Promise.all([import('../../styles/sheet.css'), import('../../styles/contact.css'), import('./contact-letter')]),
	cv: () => Promise.all([import('../../styles/sheet.css'), import('../../styles/cv.css')]),
};

async function lift(id: OverlayId, href: string): Promise<HTMLDialogElement> {
	const existing = document.getElementById(id);
	if (existing instanceof HTMLDialogElement) return existing;
	const [response] = await Promise.all([fetch(href, { headers: { Accept: 'text/html' } }), assets[id]()]);
	if (!response.ok) throw new Error(`${href}: ${response.status}`);
	const page = new DOMParser().parseFromString(await response.text(), 'text/html');
	const source = page.getElementById(id);
	if (!(source instanceof HTMLDialogElement)) throw new Error(`${href}: no #${id} sheet`);
	source.removeAttribute('open');
	const dialog = document.adoptNode(source);
	document.body.append(dialog);
	initSheet(dialog);
	return dialog;
}

function load(id: OverlayId, href: string) {
	let pending = loading.get(id);
	if (!pending) {
		pending = lift(id, href);
		pending.catch(() => loading.delete(id));
		loading.set(id, pending);
	}
	return pending;
}

const isOverlayId = (value: string | undefined): value is OverlayId => value === 'contact' || value === 'cv';

function overlayTrigger(target: EventTarget | null): { trigger: HTMLAnchorElement; id: OverlayId } | null {
	if (!(target instanceof Element)) return null;
	const trigger = target.closest<HTMLAnchorElement>('a[data-overlay]');
	const id = trigger?.dataset.overlay;
	if (!trigger || !isOverlayId(id) || location.pathname === trigger.pathname) return null;
	return { trigger, id };
}

document.addEventListener('click', async (event) => {
	if (isModifiedClick(event)) return;
	const hit = overlayTrigger(event.target);
	if (!hit) return;
	event.preventDefault();
	let dialog: HTMLDialogElement;
	try {
		dialog = await load(hit.id, hit.trigger.href);
	} catch {
		location.assign(hit.trigger.href);
		return;
	}
	openSheet(dialog, { trigger: hit.trigger, url: hit.trigger.pathname });
});

const warm = (event: Event) => {
	const hit = overlayTrigger(event.target);
	if (hit) load(hit.id, hit.trigger.href).catch(() => {});
};
document.addEventListener('pointerover', warm, { passive: true });
document.addEventListener('focusin', warm);
