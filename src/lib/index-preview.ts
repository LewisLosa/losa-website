// Wait for a fine pointer before loading covers so touch-only devices don't fetch them.

/** Easing time constant, ms. */
const TAU = 200;
const GAP = 16;
const EDGE = 8;
/** Matches the opacity transition in collection.css. */
const FADE = 300;

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setup(root: HTMLElement) {
	const list = root.querySelector<HTMLElement>('[data-collection-list="index"]')!;
	const preview = root.querySelector<HTMLElement>('[data-index-preview]')!;
	const template = preview.querySelector('template')!;
	let frameEl: HTMLElement;
	let items: Map<string, HTMLElement>;

	let armed = false;
	let shown = false;
	let leaving = false; // from pageswap until the return transition has ended
	let hiddenAt = -Infinity;
	let row: HTMLElement | null = null;
	let active: HTMLElement | undefined;
	let px = 0;
	let py = 0;
	let tx = 0;
	let ty = 0;
	let cx = 0;
	let cy = 0;
	let w = 0;
	let h = 0;
	let textTop = 0;
	let textBottom = 0;
	let raf = 0;
	let last = 0;

	function arm() {
		armed = true;
		preview.append(template.content.cloneNode(true));
		frameEl = preview.querySelector('.index-preview__frame')!;
		items = new Map([...frameEl.querySelectorAll<HTMLElement>('[data-slug]')].map((el) => [el.dataset.slug!, el]));
		preview.dataset.armed = '';
		for (const img of frameEl.querySelectorAll('img')) img.decode().catch(() => {}); // a failed cover keeps the media colour
	}

	function setRow(next: HTMLElement) {
		if (next !== row) {
			row = next;
			const item = items.get(next.dataset.slug!);
			if (item !== active) {
				active?.classList.remove('is-active');
				item?.classList.add('is-active');
				active = item;
			}
		}
		const title = next.querySelector('.index-row__title')!.getBoundingClientRect();
		const arrow = next.querySelector('.index-row__arrow')!.getBoundingClientRect();
		textTop = Math.min(title.top, arrow.top);
		textBottom = Math.max(title.bottom, arrow.bottom);
	}

	/** Below right of the pointer, never over the title or arrow; above it near the bottom. */
	function place() {
		const vw = document.documentElement.clientWidth;
		const vh = document.documentElement.clientHeight;
		tx = Math.max(EDGE, Math.min(px + GAP, vw - w - EDGE));
		ty = Math.max(py + GAP, textBottom + GAP);
		if (ty + h > vh - EDGE) ty = Math.min(py - GAP, textTop - GAP) - h;
		ty = Math.max(EDGE, Math.min(ty, vh - h - EDGE));
	}

	function draw() {
		preview.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
	}

	function tick(now: number) {
		const k = 1 - Math.exp(-Math.max(0, now - last) / TAU);
		last = now;
		cx += (tx - cx) * k;
		cy += (ty - cy) * k;
		if (Math.abs(tx - cx) < 0.5 && Math.abs(ty - cy) < 0.5) {
			cx = tx;
			cy = ty;
			raf = 0;
		} else {
			raf = requestAnimationFrame(tick);
		}
		draw();
	}

	function follow() {
		if (reducedMotion.matches) {
			cancelAnimationFrame(raf);
			raf = 0;
			cx = tx;
			cy = ty;
			draw();
		} else if (!raf) {
			last = performance.now();
			raf = requestAnimationFrame(tick);
		}
	}

	function hide() {
		if (!shown || leaving) return;
		shown = false;
		row = null;
		hiddenAt = performance.now();
		preview.dataset.state = 'hidden';
		cancelAnimationFrame(raf);
		raf = 0;
	}

	function update(next: HTMLElement | null) {
		if (!next) return hide();
		setRow(next);
		if (!shown) {
			w = preview.offsetWidth;
			h = preview.offsetHeight;
			place();
			// Appear where the pointer is, unless the previous fade-out is still visible.
			if (performance.now() - hiddenAt > FADE) {
				cx = tx;
				cy = ty;
				draw();
			}
			shown = true;
			preview.dataset.state = 'visible';
		} else {
			place();
		}
		follow();
	}

	list.addEventListener('pointerenter', (event) => {
		if (!armed && event.pointerType !== 'touch' && finePointer.matches) arm();
	});
	list.addEventListener('pointermove', (event) => {
		if (!armed || event.pointerType === 'touch' || !finePointer.matches) return;
		px = event.clientX;
		py = event.clientY;
		update((event.target as Element).closest<HTMLElement>('.index-row'));
	});
	list.addEventListener('pointerleave', hide);

	// Scrolling under a still pointer: follow the row now under it, or close.
	window.addEventListener(
		'scroll',
		() => {
			if (!shown) return;
			const next = document.elementFromPoint(px, py)?.closest<HTMLElement>('.index-row');
			update(next && list.contains(next) ? next : null);
		},
		{ passive: true },
	);

	new MutationObserver(hide).observe(list, { attributes: true, attributeFilter: ['hidden'], subtree: true });
	document.addEventListener('sheet:open', hide);

	// Leaving fires pointerleave: keep the preview, so on Back the hero can shrink into it.
	window.addEventListener('pageswap', () => (leaving = true));
	window.addEventListener('pagereveal', async (event) => {
		await event.viewTransition?.finished;
		leaving = false;
		if (!list.matches(':hover')) hide();
	});

	// Drop the last cover, so the next one fades in on its own.
	preview.addEventListener('transitionend', (event) => {
		if (event.target !== frameEl || event.propertyName !== 'opacity' || shown) return;
		active?.classList.remove('is-active');
		active = undefined;
	});
}

for (const root of document.querySelectorAll<HTMLElement>('[data-collection]')) {
	if (root.querySelector('[data-index-preview]')) setup(root);
}
