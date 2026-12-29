// Each line mask contains the full text block to preserve wrapping and glyph positions.

export type RollSide = 'own' | 'name';

export interface MenuRoll {
	inPlace: boolean;
	play(to: RollSide, delay?: number): Promise<void>;
	set(to: RollSide): void;
	showRest(show: boolean, animate: boolean, delay?: number): Promise<void>;
	clear(): void;
}

interface Line {
	own: HTMLElement;
	name?: HTMLElement;
	delay: number;
}

const DURATION = 1000;
const LINE_STAGGER = 60;
const MAX_STAGGER = 300; // the last line ends together with the 1.3 s card motion
const REST_OUT = 400;
const REST_IN = 700; // ends together with the card motion
const REST_IN_DELAY = 600;
const KEEP = '.menu-title, [data-menu-heading], [data-menu-roll]';
const ARTWORK = 'img, picture, svg, video, canvas';
const PAGE_SPREAD = 'cubic-bezier(0.46, 0, 0.09, 0.99)';

/** Leaves the end values inline; a cancelled run changes nothing. */
export async function animateTo(
	el: HTMLElement,
	from: Record<string, string>,
	to: Record<string, string>,
	duration: number,
	delay = 0,
): Promise<void> {
	const animation = el.animate([from, to], { duration, delay, easing: PAGE_SPREAD, fill: 'both' });
	try {
		await animation.finished;
	} catch {
		return;
	}
	Object.assign(el.style, to);
	animation.cancel();
}

export const slideY = (el: HTMLElement, from: number, to: number, duration: number, delay = 0) =>
	animateTo(el, { transform: `translateY(${from}%)` }, { transform: `translateY(${to}%)` }, duration, delay);

/** Topmost elements under `root` that neither match `keep` nor contain a match. */
export function restOf(root: Element | null, keep: string): HTMLElement[] {
	const found: HTMLElement[] = [];
	const visit = (el: Element) => {
		if (el.matches(keep)) return;
		if (el.querySelector(keep)) [...el.children].forEach(visit);
		else found.push(el as HTMLElement);
	};
	if (root) [...root.children].forEach(visit);
	return found;
}

export interface MaskedLine {
	host: HTMLElement;
	index: number;
	/** Extra mask height above the line, px. */
	above: number;
	mask: HTMLElement;
	own: HTMLElement;
}

function block(doc: Document, className: string) {
	const el = doc.createElement('span');
	el.className = className;
	return el;
}

function addLine(mask: HTMLElement, nodes: Node[], offset: number) {
	const outer = block(mask.ownerDocument, 'menu-roll__line');
	const inner = block(mask.ownerDocument, 'menu-roll__copy');
	inner.style.top = `${offset}px`;
	inner.append(...nodes);
	outer.append(inner);
	mask.append(outer);
	return outer;
}

export function maskLines(doc: Document, hosts: HTMLElement[]): { lines: MaskedLine[]; clear(): void } {
	const view = doc.defaultView!;
	// Batch layout reads before modifying any block.
	const measured = hosts.map((host) => {
		const style = view.getComputedStyle(host);
		const lineHeight = parseFloat(style.lineHeight);
		// Masks are positioned relative to the padding edge, not the start of the text.
		const padTop = parseFloat(style.paddingTop);
		return {
			host,
			lineHeight,
			padTop,
			fontSize: parseFloat(style.fontSize),
			count: Math.max(1, Math.round((host.offsetHeight - padTop - parseFloat(style.paddingBottom)) / lineHeight)),
			content: [...host.childNodes].map((node) => node.cloneNode(true)),
		};
	});
	const lines: MaskedLine[] = [];
	for (const { host, lineHeight, padTop, fontSize, count, content } of measured) {
		// Room for accents and descenders, without reaching the next line's ink.
		const above = count === 1 ? fontSize * 0.15 : 0;
		const below = fontSize * (count === 1 ? 0.2 : 0.06);
		for (let index = 0; index < count; index++) {
			const mask = block(doc, 'menu-roll__mask');
			mask.setAttribute('aria-hidden', 'true');
			mask.style.top = `${padTop + index * lineHeight - above}px`;
			mask.style.height = `${lineHeight + above + below}px`;
			const own = addLine(
				mask,
				content.map((node) => node.cloneNode(true)),
				above - index * lineHeight,
			);
			lines.push({ host, index, above, mask, own });
			host.append(mask);
		}
		host.dataset.menuRolling = '';
	}
	return {
		lines,
		clear() {
			for (const { mask } of lines) mask.remove();
			for (const host of hosts) delete host.dataset.menuRolling;
		},
	};
}

/** `cut`: visible part of the card from the left, 0–1. */
export function createRoll(doc: Document, label: string, cut: number): MenuRoll {
	const view = doc.defaultView!;
	const visible = (el: HTMLElement) => {
		const box = el.getBoundingClientRect();
		return box.bottom > 0 && box.top < view.innerHeight;
	};
	const heading = doc.querySelector<HTMLElement>('[data-menu-heading]');
	const box = heading?.getBoundingClientRect();
	const inPlace = !!box && box.top >= 0 && box.bottom <= view.innerHeight && box.left < view.innerWidth * cut * 0.5;

	const hosts = [...doc.querySelectorAll<HTMLElement>('[data-menu-roll]')].filter(visible);
	const rest = restOf(doc.querySelector('[data-site-shell]'), `${KEEP}, ${ARTWORK}`).map((el) => ({
		el,
		seen: visible(el),
	}));
	const masked = maskLines(doc, hosts);
	const lines: Line[] = masked.lines.map(({ host, index, above, mask, own }, i) => ({
		own,
		name: host === heading && inPlace && index === 0 ? addLine(mask, [doc.createTextNode(label)], above) : undefined,
		delay: Math.min(MAX_STAGGER, i * LINE_STAGGER),
	}));

	const cancel = () => {
		for (const { own, name } of lines) for (const el of [own, name]) el?.getAnimations().forEach((a) => a.cancel());
	};
	const set = (to: RollSide) => {
		cancel();
		for (const { own, name } of lines) {
			own.style.transform = `translateY(${to === 'own' ? 0 : -100}%)`;
			if (name) name.style.transform = `translateY(${to === 'name' ? 0 : 100}%)`;
		}
	};
	set('own');

	return {
		inPlace,
		set,
		async play(to, delay = 0) {
			await Promise.all(
				lines.flatMap(({ own, name, delay: stagger }) => {
					const [enter, leave] = to === 'own' ? [own, name] : [name, own];
					return [
						enter && slideY(enter, 100, 0, DURATION, delay + stagger),
						leave && slideY(leave, 0, -100, DURATION, delay + stagger),
					];
				}),
			);
		},
		async showRest(show, animate, delay = 0) {
			const to = { opacity: show ? '1' : '0' };
			await Promise.all(
				rest.map(({ el, seen }) => {
					if (animate && seen) {
						const from = { opacity: show ? '0' : '1' };
						return animateTo(el, from, to, show ? REST_IN : REST_OUT, delay + (show ? REST_IN_DELAY : 0));
					}
					el.style.opacity = to.opacity;
				}),
			);
		},
		clear() {
			cancel();
			for (const { el } of rest) {
				el.getAnimations().forEach((a) => a.cancel());
				el.style.removeProperty('opacity');
			}
			masked.clear();
		},
	};
}
