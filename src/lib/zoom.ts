// Full-screen image viewer (src/components/ImageZoom.astro).
// Wheel, pinch and tap zoom. One finger zooms from the fitted size (up: in) and pans once zoomed.

const IMAGES = [
	'.project-image__img',
	'.project-phones__item img',
	'.project-note__art img',
	'.prose img',
	'.about-portrait__img',
	'.cv__page',
].join();

const MAX_SCALE = 6;
const TAP_SCALE = 2.5;
const TAP_SLOP = 8; // px
const SWIPE_DISTANCE = 180; // px of finger travel per factor e
const PAN_STEP = 80; // px

interface Point {
	x: number;
	y: number;
}

interface Source {
	src: string;
	full: string;
	alt: string;
	width: number;
	height: number;
}

/** Call again for HTML inserted later. Images inside links keep the link's action. */
export function markZoomable(root: ParentNode) {
	for (const image of root.querySelectorAll<HTMLImageElement>(IMAGES)) {
		if (image.closest('a, button')) continue;
		image.dataset.zoomOpen = '';
		image.tabIndex = 0;
		image.setAttribute('role', 'button');
		image.setAttribute('aria-haspopup', 'dialog');
	}
}

function sourceOf(opener: HTMLElement): Source {
	if (opener instanceof HTMLAnchorElement) {
		const { zoomAlt = '', zoomWidth, zoomHeight } = opener.dataset;
		return {
			src: opener.href,
			full: opener.href,
			alt: zoomAlt,
			width: Number(zoomWidth),
			height: Number(zoomHeight),
		};
	}
	const image = opener as HTMLImageElement;
	const src = image.currentSrc || image.src;
	let full = src;
	let width = 0;
	for (const [, url, w] of image.srcset.matchAll(/(\S+)\s+(\d+)w/g)) {
		if (Number(w) > width) [full, width] = [url, Number(w)];
	}
	const [attrWidth, attrHeight] = [Number(image.getAttribute('width')), Number(image.getAttribute('height'))];
	width ||= attrWidth;
	return { src, full, alt: image.alt, width, height: (width * attrHeight) / attrWidth };
}

function setup(dialog: HTMLDialogElement) {
	const stage = dialog.querySelector<HTMLElement>('[data-zoom-stage]')!;
	const image = stage.querySelector('img')!;
	const pointers = new Map<number, Point>();
	let opener: HTMLElement | null = null;
	let scale = 1;
	let x = 0;
	let y = 0;
	let start: Point = { x: 0, y: 0 };
	let moved = false;
	let swiping = false;

	function render(animate: boolean) {
		// Keep the image over the stage; centre it on an axis where it fits.
		const limitX = Math.max(0, (image.offsetWidth * scale - stage.clientWidth) / 2);
		const limitY = Math.max(0, (image.offsetHeight * scale - stage.clientHeight) / 2);
		x = Math.min(limitX, Math.max(-limitX, x));
		y = Math.min(limitY, Math.max(-limitY, y));
		stage.toggleAttribute('data-animate', animate);
		stage.toggleAttribute('data-zoomed', scale > 1);
		image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
	}

	/** The image point under `at` stays there. */
	function zoomTo(next: number, at: Point, animate: boolean) {
		next = Math.min(MAX_SCALE, Math.max(1, next));
		const px = at.x - stage.clientWidth / 2;
		const py = at.y - stage.clientHeight / 2;
		x = px - ((px - x) * next) / scale;
		y = py - ((py - y) * next) / scale;
		scale = next;
		render(animate);
	}

	const centre = (): Point => ({ x: stage.clientWidth / 2, y: stage.clientHeight / 2 });

	function open(from: HTMLElement) {
		const { src, full, alt, width, height } = sourceOf(from);
		opener = from;
		image.src = src;
		image.alt = alt;
		image.style.setProperty('--w', `${width}px`);
		image.style.setProperty('--ratio', String(width / height));
		dialog.setAttribute('aria-label', alt);
		scale = 1;
		x = y = 0;
		dialog.showModal();
		render(false);
		if (full === src) return;
		const large = new Image();
		large.src = full;
		large.decode().then(
			() => {
				if (opener === from) image.src = full;
			},
			() => {}, // keep the size already shown
		);
	}

	document.addEventListener('click', (event) => {
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const target = (event.target as Element).closest<HTMLElement>('[data-zoom-open]');
		if (!target) return;
		event.preventDefault();
		open(target);
	});

	document.addEventListener('keydown', (event) => {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		const target = event.target as HTMLElement;
		if (!target.matches('img[data-zoom-open]')) return;
		event.preventDefault();
		open(target);
	});

	dialog.addEventListener('close', () => {
		pointers.clear();
		image.removeAttribute('src');
		opener?.focus({ preventScroll: true });
		opener = null;
	});
	dialog.querySelector('[data-zoom-close]')!.addEventListener('click', () => dialog.close());
	// Back can close the sheet underneath.
	window.addEventListener('popstate', () => dialog.close());
	window.addEventListener('resize', () => {
		if (dialog.open) render(false);
	});

	dialog.addEventListener(
		'wheel',
		(event) => {
			event.preventDefault();
			const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
			// A trackpad pinch arrives as ctrl + wheel with small deltas.
			const speed = event.ctrlKey ? 0.01 : 0.002;
			zoomTo(scale * Math.exp(-event.deltaY * unit * speed), { x: event.clientX, y: event.clientY }, !event.ctrlKey);
		},
		{ passive: false },
	);

	dialog.addEventListener('keydown', (event) => {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (event.key === '+' || event.key === '=') zoomTo(scale * 1.5, centre(), true);
		else if (event.key === '-') zoomTo(scale / 1.5, centre(), true);
		else if (event.key === '0') zoomTo(1, centre(), true);
		else if (event.key.startsWith('Arrow')) {
			if (event.key === 'ArrowLeft') x += PAN_STEP;
			else if (event.key === 'ArrowRight') x -= PAN_STEP;
			else if (event.key === 'ArrowUp') y += PAN_STEP;
			else y -= PAN_STEP;
			render(true);
		} else return;
		event.preventDefault();
	});

	stage.addEventListener('pointerdown', (event) => {
		if (event.button !== 0) return;
		stage.setPointerCapture(event.pointerId);
		pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (pointers.size === 1) {
			start = { x: event.clientX, y: event.clientY };
			moved = false;
			swiping = event.pointerType === 'touch' && scale === 1;
		} else {
			moved = true;
			swiping = false;
		}
	});

	stage.addEventListener('pointermove', (event) => {
		const last = pointers.get(event.pointerId);
		if (!last) return;
		const now = { x: event.clientX, y: event.clientY };
		if (!moved) {
			if (Math.hypot(now.x - start.x, now.y - start.y) < TAP_SLOP) return;
			moved = true;
		}
		pointers.set(event.pointerId, now);
		if (pointers.size === 1) {
			if (swiping) {
				zoomTo(scale * Math.exp((last.y - now.y) / SWIPE_DISTANCE), start, false);
				return;
			}
			x += now.x - last.x;
			y += now.y - last.y;
			render(false);
		} else if (pointers.size === 2) {
			const other = [...pointers].find(([id]) => id !== event.pointerId)![1];
			const before = Math.hypot(last.x - other.x, last.y - other.y);
			const after = Math.hypot(now.x - other.x, now.y - other.y);
			x += (now.x - last.x) / 2;
			y += (now.y - last.y) / 2;
			if (before > 0) zoomTo((scale * after) / before, { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 }, false);
		}
	});

	const release = (event: PointerEvent) => pointers.delete(event.pointerId);
	stage.addEventListener('pointerup', release);
	stage.addEventListener('pointercancel', release);

	stage.addEventListener('click', (event) => {
		// The second click of a double click would undo the first.
		if (moved || event.detail > 1) return;
		// Pointer capture makes the stage the target, so compare positions.
		const box = image.getBoundingClientRect();
		const { clientX, clientY } = event;
		if (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom) dialog.close();
		else zoomTo(scale > 1 ? 1 : TAP_SCALE, { x: clientX, y: clientY }, true);
	});
}

const dialog = document.querySelector<HTMLDialogElement>('dialog[data-zoom]');
if (dialog) {
	setup(dialog);
	markZoomable(document);
}
