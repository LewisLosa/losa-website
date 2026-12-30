// Sheet bodies are fetched once from /archive/sheet/<slug>/.
import projectCss from '../styles/project-sheet.css?url';
import {
	initSheet,
	isModifiedClick,
	isSheetOpen,
	openSheet,
	replaceSheetEntry,
	type SheetPopstateDetail,
} from './sheet';
import { markZoomable } from './zoom';

interface Item {
	slug: string;
	href: string;
	fragment: string;
	label: string;
	layout: 'stack' | 'split';
}

interface Config {
	items: Item[];
	triggers: string;
	current: string | null;
	warmCover: boolean;
}

interface Fragment {
	html: string;
	hero?: { src: string; sizes: string; srcset: string };
}

const fragments = new Map<string, Promise<Fragment>>();
let stylesheet: Promise<void> | undefined;

function loadStyles() {
	if (stylesheet) return stylesheet;
	const { promise, resolve, reject } = Promise.withResolvers<void>();
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = projectCss;
	link.addEventListener('load', () => resolve(), { once: true });
	link.addEventListener(
		'error',
		() => {
			link.remove();
			stylesheet = undefined;
			reject(new Error(`Could not load ${projectCss}`));
		},
		{ once: true },
	);
	stylesheet = promise;
	document.head.append(link);
	return promise;
}

function loadFragment(item: Item) {
	let pending = fragments.get(item.slug);
	if (!pending) {
		pending = fetch(item.fragment, { credentials: 'same-origin' })
			.then((response) => {
				if (!response.ok) throw new Error(`${response.status} ${item.fragment}`);
				return response.text();
			})
			.then((html) => {
				const doc = new DOMParser().parseFromString(html, 'text/html');
				const body = doc.querySelector<HTMLTemplateElement>('template[data-sheet-fragment]');
				if (!body) throw new Error(`No [data-sheet-fragment] in ${item.fragment}`);
				const image = body.content.querySelector<HTMLImageElement>('.project__hero img');
				const src = image?.getAttribute('src');
				return {
					html: body.innerHTML,
					hero: image && src ? { src, sizes: image.sizes, srcset: image.srcset } : undefined,
				};
			});
		pending.catch(() => fragments.delete(item.slug));
		fragments.set(item.slug, pending);
	}
	return pending;
}

const pathOf = (href: string) => new URL(href, location.href).pathname;

const networkNavigator = navigator as Navigator & {
	connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
};

function canWarmCover() {
	const network = networkNavigator.connection;
	return (
		document.visibilityState === 'visible' &&
		navigator.onLine &&
		!network?.saveData &&
		network?.effectiveType === '4g' &&
		(network.downlink ?? 0) >= 5
	);
}

function setup(config: Config, dialog: HTMLDialogElement) {
	initSheet(dialog);
	const body = dialog.querySelector<HTMLElement>('[data-sheet-body]')!;
	const label = dialog.querySelector<HTMLElement>('[data-sheet-label]')!;
	const next = dialog.querySelector<HTMLAnchorElement>('[data-sheet-next]')!;
	let current = config.items.findIndex((item) => item.slug === config.current);
	let request = 0;
	let coverWarmed = false;
	const startingPath = location.pathname;

	function warmCover(item: Item) {
		if (
			!config.warmCover ||
			coverWarmed ||
			document.readyState !== 'complete' ||
			isSheetOpen(dialog) ||
			location.pathname !== startingPath ||
			!canWarmCover()
		)
			return;

		coverWarmed = true;
		void loadFragment(item)
			.then(({ hero }) => {
				if (!hero || location.pathname !== startingPath || !canWarmCover()) return;
				const image = new Image();
				image.fetchPriority = 'low';
				image.sizes = hero.sizes;
				image.srcset = hero.srcset;
				image.src = hero.src;
			})
			.catch(() => {});
	}

	function prepare(item: Item) {
		const fragment = loadFragment(item);
		// Direct archive entries already have these styles from their server-rendered detail.
		return config.current === null ? Promise.all([fragment, loadStyles()]).then(([html]) => html) : fragment;
	}

	const triggerFor = (index: number) =>
		[...document.querySelectorAll<HTMLAnchorElement>(config.triggers)].find(
			(link) => pathOf(link.href) === pathOf(config.items[index].href) && link.getClientRects().length > 0,
		) ?? null;

	async function show(index: number, stillWanted: () => boolean): Promise<boolean> {
		const item = config.items[index];
		const ticket = ++request;
		try {
			const { html } = await prepare(item);
			if (ticket !== request || !stillWanted()) return false;
			body.innerHTML = html;
			markZoomable(body);
		} catch {
			// A failed fragment or stylesheet should not stop the link from navigating.
			if (ticket === request && stillWanted()) location.assign(item.href);
			return false;
		}
		current = index;
		label.textContent = item.label;
		dialog.dataset.layout = item.layout;
		next.href = config.items[(index + 1) % config.items.length].href;
		const titleId = body.querySelector<HTMLElement>('article.project')?.dataset.titleId;
		dialog.setAttribute('aria-labelledby', titleId ?? label.id);
		return true;
	}

	const indexOfHref = (href: string) => config.items.findIndex((item) => pathOf(item.href) === pathOf(href));

	document.addEventListener('click', async (event) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>(config.triggers);
		if (!link || isModifiedClick(event)) return;
		const index = indexOfHref(link.href);
		if (index < 0) return;
		event.preventDefault();
		const from = location.href;
		if (!(await show(index, () => location.href === from))) return;
		openSheet(dialog, { trigger: link, url: config.items[index].href, state: { sheetSlug: config.items[index].slug } });
	});

	const warm = (event: Event) => {
		const network = networkNavigator.connection;
		if (network?.saveData || (network?.effectiveType && network.effectiveType !== '4g')) return;
		const link = (event.target as Element).closest?.<HTMLAnchorElement>(config.triggers);
		const index = link ? indexOfHref(link.href) : -1;
		if (index < 0) return;
		const item = config.items[index];
		void prepare(item).catch(() => {});
		warmCover(item);
	};
	document.addEventListener('pointerover', warm, { passive: true });
	document.addEventListener('focusin', warm);

	if (config.warmCover && typeof requestIdleCallback === 'function') {
		const afterLoad = () => {
			window.setTimeout(() => {
				requestIdleCallback(() => {
					const first = document.querySelector<HTMLAnchorElement>(config.triggers);
					const box = first?.getBoundingClientRect();
					if (box && box.top < innerHeight && box.bottom > 0) warmCover(config.items[0]);
				});
			}, 1500);
		};
		if (document.readyState === 'complete') afterLoad();
		else window.addEventListener('load', afterLoad, { once: true });
	}

	next.addEventListener('click', async (event) => {
		if (isModifiedClick(event) || !isSheetOpen(dialog)) return;
		event.preventDefault();
		const index = (current + 1) % config.items.length;
		const from = location.href;
		if (!(await show(index, () => isSheetOpen(dialog) && location.href === from))) return;
		replaceSheetEntry(dialog, config.items[index].href, { sheetSlug: config.items[index].slug });
		// Focus returns to the entry now shown.
		const trigger = triggerFor(index);
		if (trigger) openSheet(dialog, { trigger });
	});

	dialog.addEventListener('sheet:popstate', (event) => {
		const detail = (event as CustomEvent<SheetPopstateDetail>).detail;
		const index = config.items.findIndex((item) => item.slug === detail.state.sheetSlug);
		if (index < 0) return;
		detail.trigger = triggerFor(index);
		if (index !== current || !body.querySelector('article.project')) {
			const target = location.href;
			detail.ready = show(index, () => location.href === target);
		}
	});

	// Rendered open: the row behind it gets focus back on close.
	if (current >= 0) {
		history.replaceState({ ...history.state, sheetSlug: config.items[current].slug }, '');
		const titleId = body.querySelector<HTMLElement>('article.project')?.dataset.titleId;
		if (titleId) dialog.setAttribute('aria-labelledby', titleId);
		openSheet(dialog, { trigger: triggerFor(current) });
	}
}

for (const script of document.querySelectorAll<HTMLScriptElement>('script[data-project-sheet]')) {
	const dialog = document.getElementById(script.dataset.projectSheet!) as HTMLDialogElement | null;
	if (dialog) setup(JSON.parse(script.textContent!) as Config, dialog);
}
