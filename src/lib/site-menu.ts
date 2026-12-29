// Menu inspired by brandonyasin.com.
import { rememberedUrl } from './collection-view';
import { finishIntro } from './intro';
import { DESKTOP_SCALE, FULL, MIN_CUT, layouts, type Mode, type Pose } from './menu-layout';
import { animateTo, createRoll, slideY, type MenuRoll, type RollSide } from './menu-roll';
import { createStrip } from './menu-strip';
import { cancelTweens, reduceMq, tween } from './menu-tween';
import { isModifiedClick } from './sheet';

type State = 'closed' | 'opening' | 'open' | 'closing' | 'selecting';

const DURATION = 1300;
const STAGGER = 60;
const SELECT_DELAY = 68;
const AUTO_SELECT = 900; // wordmark: Home starts growing while the cards still settle
const MOBILE_PAN = 750;
const MOBILE_HOLD = 100;
const NAME_INSET = 14; // px kept free after the longest name
const HOVER_GUARD = 150; // ms in which a still pointer fires mouseenter after closing

const desktopMq = matchMedia('(min-width: 1025px)');
const fineMq = matchMedia('(hover: hover) and (pointer: fine)');

let closedAt = -Infinity;

function initLinkRoll() {
	for (const link of document.querySelectorAll<HTMLElement>('[data-roll]')) {
		const labels = [...link.querySelectorAll<HTMLElement>('.link-inner > span')];
		let animations: Animation[] = [];
		link.addEventListener('mouseenter', () => {
			if (!fineMq.matches || reduceMq.matches || performance.now() - closedAt < HOVER_GUARD) return;
			if (animations[0]?.playState === 'running') return;
			animations.forEach((animation) => animation.cancel());
			animations = labels.map((label) =>
				label.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], {
					duration: 400,
					easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
					fill: 'forwards',
				}),
			);
		});
	}
}

function initMenu(shell: HTMLElement, overlay: HTMLElement, toggle: HTMLButtonElement) {
	const root = document.documentElement;
	const skipLink = document.querySelector<HTMLElement>('.skip-link');
	const brand = document.querySelector<HTMLAnchorElement>('[data-menu-home]');
	// Stands over the shrunken page, which is inert while the menu is open.
	const currentCard = overlay.querySelector<HTMLElement>('[data-menu-current]');
	const tiles = [...overlay.querySelectorAll<HTMLElement>('[data-menu-tile]')];
	const items = currentCard ? [currentCard, ...tiles] : tiles;
	const pageCards = currentCard ? [shell, currentCard] : [shell];
	const pageTitle = shell.querySelector<HTMLElement>('[data-menu-title]');
	const tileTitles = tiles.map((tile) => tile.querySelector<HTMLElement>('[data-menu-title]'));

	const strip = createStrip([shell, ...items], tiles.length);
	const poses = new WeakMap<HTMLElement, Pose>();
	const rolls = new Map<HTMLElement, MenuRoll>();
	const naming = new Map<HTMLElement, Promise<void>>();

	let state: State = 'closed';
	let mode: Mode = 'desktop';
	let cut = MIN_CUT;
	let moveId = 0; // a newer move ends the one still waiting
	let savedScroll = 0;
	let closeWhenOpen = false;
	let selectWhenOpen: HTMLElement | null = null;
	let goingHome = false; // wordmark: only Escape interrupts it
	let previewsBuilt = false;
	let ignoreClick = false;

	const isUp = () => state === 'open' || state === 'opening';

	/* Cards */

	const transformOf = ({ x, scale }: Pose) => `translateX(${x}%) scale(${scale})`;
	const clipOf = (pose: Pose) => `inset(0 ${100 - pose.cut}% 0 0)`;

	function setPose(card: HTMLElement, pose: Pose) {
		poses.set(card, pose);
		card.style.transform = transformOf(pose);
		card.style.clipPath = clipOf(pose);
		card.style.setProperty('--cut', `${pose.cut}%`);
	}

	// Separate animations: one with a clip-path would leave the compositor and make the text jump.
	async function movePose(card: HTMLElement, to: Pose, delay = 0) {
		const from = poses.get(card) ?? FULL;
		if (reduceMq.matches) return setPose(card, to);
		poses.set(card, to);
		card.style.setProperty('--cut', `${to.cut}%`);
		await Promise.all([
			animateTo(card, { transform: transformOf(from) }, { transform: transformOf(to) }, DURATION, delay),
			from.cut !== to.cut && animateTo(card, { clipPath: clipOf(from) }, { clipPath: clipOf(to) }, DURATION, delay),
		]);
	}

	function freeze(card: HTMLElement) {
		const style = getComputedStyle(card);
		const matrix = new DOMMatrix(style.transform);
		const hidden = parseFloat(style.clipPath.split(' ')[1]) || 0;
		card.getAnimations().forEach((animation) => animation.cancel());
		setPose(card, { x: (matrix.e / card.offsetWidth) * 100, scale: matrix.a, cut: 100 - hidden });
	}

	function fitCut() {
		let right = 0;
		for (const title of [pageTitle, ...tileTitles]) {
			if (!title) continue;
			const range = document.createRange();
			range.selectNodeContents(title);
			right = Math.max(right, range.getBoundingClientRect().right);
		}
		return Math.max(MIN_CUT, ((right + NAME_INSET) / innerWidth) * 100);
	}

	/* Names */

	/** For cards whose heading is not in view. */
	const titleOf = (card: HTMLElement) => (card === shell ? pageTitle : tileTitles[tiles.indexOf(card)]);

	async function showName(card: HTMLElement, side: RollSide, delay = 0) {
		const roll = rolls.get(card);
		const title = roll?.inPlace ? null : titleOf(card);
		if (reduceMq.matches) {
			roll?.set(side);
			if (title) title.style.transform = side === 'name' ? 'none' : '';
			return;
		}
		const [from, to] = side === 'name' ? [100, 0] : [0, -100];
		await Promise.all([roll?.play(side, delay), title && slideY(title, from, to, DURATION, delay)]);
	}

	/* Previews */

	const tileUrl = (tile: HTMLElement) => rememberedUrl(tile.dataset.href ?? '/');

	function addRoll(tile: HTMLElement) {
		const page = tile.querySelector<HTMLIFrameElement>('iframe[data-menu-preview-ready]')?.contentDocument;
		if (page?.readyState !== 'complete') return;
		const roll = createRoll(page, tile.getAttribute('aria-label')!, cut / 100);
		void roll.showRest(false, false);
		rolls.set(tile, roll);
		return roll;
	}

	function onPreviewLoad(tile: HTMLElement, preview: HTMLIFrameElement) {
		const page = preview.contentDocument;
		if (!page?.querySelector('[data-site-shell]')) return;
		// Load the covers in the first screen now, not when the card slides in.
		for (const img of page.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) {
			const box = img.getBoundingClientRect();
			if (box.width && box.top < innerHeight) img.loading = 'eager';
		}
		preview.dataset.menuPreviewReady = '';
		if (!isUp() || rolls.has(tile)) return;
		// If the preview can show its own name, retire the fallback in the same frame.
		const roll = addRoll(tile);
		roll?.set('name');
		const title = titleOf(tile);
		if (title && roll?.inPlace) {
			title.getAnimations().forEach((animation) => animation.cancel());
			title.style.removeProperty('transform');
		}
	}

	function buildPreviews() {
		if (previewsBuilt) return;
		previewsBuilt = true;
		for (const tile of tiles) {
			const preview = document.createElement('iframe');
			preview.src = tileUrl(tile);
			preview.title = `${tile.getAttribute('aria-label')} preview`;
			preview.tabIndex = -1;
			preview.inert = true;
			preview.setAttribute('aria-hidden', 'true');
			preview.addEventListener('load', () => onPreviewLoad(tile, preview));
			tile.prepend(preview);
		}
	}

	/* Open, close, select */

	function setOpen(open: boolean) {
		root.classList.toggle('is-menu-open', open);
		overlay.classList.toggle('is-open', open);
		shell.inert = open;
		if (skipLink) skipLink.inert = open;
		toggle.setAttribute('aria-expanded', String(open));
		for (const item of items) item.tabIndex = open ? 0 : -1;
	}

	/** Takes the page out of the flow without moving what is on screen. */
	function pinPage() {
		savedScroll = window.scrollY;
		// Classic scrollbars: keep the strip as a gutter, so the content width does not change.
		const hasScrollbar = innerWidth > root.clientWidth;
		Object.assign(shell.style, {
			position: 'fixed',
			top: '0',
			left: '0',
			width: '100%',
			height: '100dvh',
			overflow: 'hidden',
			scrollbarGutter: hasScrollbar ? 'stable' : '',
			zIndex: '1',
			transformOrigin: '50% 50%',
		});
		shell.style.setProperty('--menu-page-scroll', `${savedScroll}px`);
		shell.scrollTo({ top: savedScroll, behavior: 'instant' });
	}

	async function open(fromKeyboard: boolean) {
		if (state !== 'closed') return;
		finishIntro();
		state = 'opening';
		const id = ++moveId;
		mode = desktopMq.matches ? 'desktop' : 'mobile';
		cut = mode === 'desktop' ? fitCut() : 100;
		const layout = layouts[mode];

		const pageRoll = createRoll(document, pageTitle?.textContent ?? '', cut / 100);
		rolls.set(shell, pageRoll);
		tiles.forEach(addRoll);
		pinPage();

		pageCards.forEach((card) => setPose(card, FULL));
		tiles.forEach((tile, i) => {
			tile.style.zIndex = String(3 + i);
			setPose(tile, layout.start(i, cut));
		});
		strip.reset(mode, cut);
		setOpen(true);
		(fromKeyboard && tiles[0] ? tiles[0] : overlay).focus({ preventScroll: true });
		strip.start();

		tiles.forEach((tile, i) => naming.set(tile, showName(tile, 'name', STAGGER * (i + 1))));
		const opening = Promise.all([
			...pageCards.map((card) => movePose(card, layout.page(cut))),
			...tiles.map((tile, i) => movePose(tile, layout.end(i, cut), mode === 'desktop' ? STAGGER * (i + 1) : 0)),
			showName(shell, 'name'),
			pageRoll.showRest(false, !reduceMq.matches),
			...naming.values(),
		]);
		// Full page previews are only needed once a visitor actually uses the menu.
		buildPreviews();
		await opening;
		if (id !== moveId) return;
		state = 'open';
		if (closeWhenOpen) {
			closeWhenOpen = false;
			void close();
		} else if (selectWhenOpen) {
			void select(selectWhenOpen);
		}
	}

	async function close() {
		if (state === 'opening') {
			closeWhenOpen = true;
			selectWhenOpen = null;
			return;
		}
		if (state !== 'open') return;
		state = 'closing';
		const id = ++moveId;
		cancelTweens(); // a snap still running would pull the strip back
		strip.stop();
		await Promise.all([
			...pageCards.map((card) => movePose(card, FULL)),
			...tiles.map((tile, i) => movePose(tile, layouts[mode].start(i, cut))),
			showName(shell, 'own'),
			rolls.get(shell)?.showRest(true, !reduceMq.matches),
			...tiles.map((tile) => showName(tile, 'own')),
			strip.tweenTo(0, DURATION),
		]);
		if (id === moveId) finishClosing();
	}

	function finishClosing() {
		strip.stop();
		closeWhenOpen = false;
		selectWhenOpen = null;
		const opener = goingHome && brand ? brand : toggle;
		goingHome = false;
		for (const roll of rolls.values()) roll.clear();
		rolls.clear();
		setOpen(false);
		for (const el of [shell, ...items, pageTitle, ...tileTitles]) {
			el?.getAnimations().forEach((animation) => animation.cancel());
			el?.removeAttribute('style');
		}
		window.scrollTo({ top: savedScroll, left: 0, behavior: 'instant' });
		state = 'closed';
		closedAt = performance.now();
		opener.focus({ preventScroll: true });
	}

	/** Breakpoint change while open, or page restored from the back/forward cache. */
	function closeAtOnce() {
		if (state === 'closed') return;
		moveId++;
		cancelTweens();
		finishClosing();
	}

	async function select(tile: HTMLElement) {
		const early = goingHome && state === 'opening';
		if (state === 'opening' && !early) {
			selectWhenOpen = tile;
			closeWhenOpen = false;
			return;
		}
		if (state !== 'open' && !early) return;
		const href = tileUrl(tile);
		if (reduceMq.matches) {
			location.assign(href);
			return;
		}
		state = 'selecting';
		const id = ++moveId;
		if (!early) cancelTweens();
		strip.stop();
		// Below 1025 px the cards settle by themselves while the strip pans.
		if (early && mode === 'desktop') [...pageCards, ...tiles].forEach(freeze);
		tile.style.zIndex = '50';

		const selected = tiles.indexOf(tile);
		const others = [
			...pageCards.map((card) => ({ card, offset: -1 - selected })),
			...tiles.map((card, i) => ({ card, offset: i - selected })),
		].filter(({ card }) => card !== tile);
		const moves: Promise<unknown>[] = [];

		if (mode === 'desktop') {
			const scale = DESKTOP_SCALE * 1.15;
			for (const { card, offset } of others) {
				const distance = 73.4 + (Math.abs(offset) - 1) * 34.86;
				moves.push(movePose(card, { x: Math.sign(offset) * distance + (50 - cut / 2) * scale, scale, cut }));
			}
			moves.push(movePose(tile, FULL, SELECT_DELAY), strip.tweenTo(0, DURATION));
		} else {
			if (await strip.bringToFront(selected + 1, MOBILE_PAN)) {
				await tween(() => {}, MOBILE_HOLD);
				if (id !== moveId) return;
			}
			const { x } = poses.get(tile) ?? FULL;
			for (const { card, offset } of others) {
				moves.push(movePose(card, { x: x + 130.64 * offset, scale: 0.85, cut: 100 }));
			}
			moves.push(movePose(tile, { x, scale: 1, cut: 100 }));
		}
		moves.push(Promise.resolve(naming.get(tile)).then(() => showName(tile, 'own')));
		const roll = rolls.get(tile);
		if (roll) moves.push(roll.showRest(true, true, mode === 'desktop' ? SELECT_DELAY : 0));
		await Promise.all(moves);
		if (id === moveId) location.assign(href);
	}

	/* Events */

	toggle.addEventListener('click', (event) => {
		strip.setPointer(event.clientX || null);
		void open(event.detail === 0);
	});

	const homeTile = tiles.find((tile) => tile.dataset.href === brand?.getAttribute('href'));
	if (brand && homeTile) {
		brand.addEventListener('click', async (event) => {
			if (isModifiedClick(event) || reduceMq.matches) return;
			event.preventDefault();
			if (state !== 'closed') return;
			goingHome = true;
			void open(false);
			await tween(() => {}, AUTO_SELECT);
			if (goingHome && !closeWhenOpen) void select(homeTile);
		});
	}

	overlay.addEventListener('click', (event) => {
		if (ignoreClick || goingHome) return;
		if (state === 'opening' && event.detail > 1) return; // double click on Menu
		const tile = (event.target as Element).closest<HTMLElement>('[data-menu-tile]');
		if (tile) void select(tile);
		else void close();
	});

	document.addEventListener('keydown', (event) => {
		if (state === 'closed') return;
		if (goingHome && event.key !== 'Escape') {
			event.preventDefault();
			return;
		}
		const index = items.indexOf(document.activeElement as HTMLElement);
		const focusItem = (next: number) => items.at(next % items.length)?.focus({ preventScroll: true });
		switch (event.key) {
			case 'Escape':
				void close();
				break;
			case 'ArrowRight':
			case 'ArrowDown':
				focusItem(index + 1);
				break;
			case 'ArrowLeft':
			case 'ArrowUp':
				focusItem(Math.max(index, 0) - 1);
				break;
			case 'Tab':
				focusItem(event.shiftKey ? Math.max(index, 0) - 1 : index + 1);
				break;
			case 'Home':
				focusItem(0);
				break;
			case 'End':
				focusItem(-1);
				break;
			case 'Enter':
			case ' ':
				if (index < 0) return;
				if (items[index] === currentCard) void close();
				else void select(items[index]);
				break;
			default:
				return;
		}
		event.preventDefault();
	});

	// Keyboard only: after a pointer press the snap would fight the drag.
	for (const item of items) {
		item.addEventListener('focus', () => {
			if (!isUp() || !item.matches(':focus-visible')) return;
			strip.reveal(tiles.indexOf(item) + 1, (poses.get(item) ?? FULL).x);
		});
	}

	overlay.addEventListener('pointermove', (event) => {
		if (goingHome || mode !== 'desktop' || event.pointerType !== 'mouse' || !isUp()) return;
		strip.followPointer(event.clientX);
	});

	overlay.addEventListener(
		'wheel',
		(event) => {
			if (goingHome || mode !== 'desktop' || !isUp()) return;
			event.preventDefault();
			strip.scrollBy(-(Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY));
		},
		{ passive: false },
	);

	overlay.addEventListener('pointerdown', (event) => {
		if (goingHome || mode !== 'mobile' || state !== 'open' || !event.isPrimary) return;
		moveId++;
		cancelTweens();
		strip.startDrag(event);
	});
	window.addEventListener(
		'pointermove',
		(event) => {
			if (event.pointerType === 'mouse') strip.setPointer(event.clientX);
			if (event.isPrimary) strip.drag(event);
		},
		{ passive: true },
	);
	for (const type of ['pointerup', 'pointercancel'] as const) {
		window.addEventListener(type, () => {
			if (!strip.endDrag()) return;
			ignoreClick = true;
			setTimeout(() => (ignoreClick = false), 0);
		});
	}

	desktopMq.addEventListener('change', closeAtOnce);
	window.addEventListener('pageshow', (event) => {
		if (!event.persisted) return;
		closeAtOnce();
		// The list view may have changed since this page was left.
		for (const tile of tiles) {
			const preview = tile.querySelector('iframe')?.contentWindow;
			const url = new URL(tileUrl(tile), location.href).href;
			if (preview && preview.location.href !== url) preview.location.replace(url);
		}
	});
}

if (window.top === window.self) {
	const shell = document.querySelector<HTMLElement>('[data-site-shell]');
	const overlay = document.querySelector<HTMLElement>('[data-site-menu]');
	const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
	if (shell && overlay && toggle) initMenu(shell, overlay, toggle);
	initLinkRoll();
}
