import { DESKTOP_SCALE, MOBILE_STEP, layouts, type Mode } from './menu-layout';
import { easeOutCubic, pageSpread, reduceMq, tween } from './menu-tween';

const SNAP_MS = 900;
const POINTER_REACH = 0.25; // pointer travel for the full pan, fraction of the width
const POINTER_MARGIN = 24; // px before the window edge
const LEFT_ROOM = 0.085; // fraction of the width

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function createStrip(cards: HTMLElement[], tileCount: number) {
	let mode: Mode = 'desktop';
	let cut = 100;

	let position = 0;
	let target = 0;
	let scrollShift = 0; // wheel and keyboard
	let pointerShift = 0;
	let pointerX: number | null = null;
	let originX: number | null = null;

	let gliding = false;
	let glideFrame = 0;
	let lastFrame = 0;
	let drag: { startX: number; startPosition: number; x: number; time: number; speed: number; moved: boolean } | null =
		null;

	const mobileStep = () => (MOBILE_STEP * innerWidth) / 100;

	// Pan with `translate` without replacing each card's animated `transform`.
	function moveTo(x: number) {
		position = x;
		const translate = x ? `${x}px 0` : '';
		for (const card of cards) card.style.translate = translate;
	}

	function range() {
		if (mode === 'mobile') return { min: -tileCount * mobileStep(), max: 0 };
		const max = LEFT_ROOM * innerWidth;
		const lastTile = layouts.desktop.end(tileCount - 1, cut).x / 100;
		const end = innerWidth * (0.125 + lastTile + (cut / 100) * DESKTOP_SCALE);
		return { min: -Math.max(max, end - innerWidth * 0.875), max };
	}

	function clampToRange(x: number) {
		const { min, max } = range();
		return clamp(x, min, max);
	}

	function updateTarget() {
		target = clampToRange(scrollShift + pointerShift);
		if (reduceMq.matches) moveTo(target);
		else scheduleGlide();
	}

	function scrollBy(delta: number) {
		scrollShift = clampToRange(scrollShift + pointerShift + delta) - pointerShift;
		updateTarget();
	}

	function scheduleGlide() {
		if (gliding && !glideFrame && position !== target) glideFrame = requestAnimationFrame(glide);
	}

	function glide(now: number) {
		glideFrame = 0;
		const remaining = target - position;
		if (Math.abs(remaining) <= 0.1) {
			if (remaining) moveTo(target);
			lastFrame = 0;
			return;
		}
		const elapsed = lastFrame ? now - lastFrame : 16;
		lastFrame = now;
		moveTo(position + remaining * (1 - Math.exp(-elapsed / 140)));
		scheduleGlide();
	}

	function tweenTo(x: number, duration: number, ease = pageSpread) {
		const from = position;
		target = x;
		return tween((progress) => moveTo(from + (x - from) * progress), duration, ease);
	}

	const snapTo = (index: number) => tweenTo(-index * mobileStep(), SNAP_MS, easeOutCubic);

	return {
		tweenTo,
		scrollBy,

		reset(nextMode: Mode, nextCut: number) {
			mode = nextMode;
			cut = nextCut;
			scrollShift = pointerShift = target = 0;
			originX = pointerX;
			moveTo(0);
		},

		start() {
			if (mode !== 'desktop') return;
			gliding = true;
			scheduleGlide();
		},

		stop() {
			gliding = false;
			cancelAnimationFrame(glideFrame);
			glideFrame = lastFrame = 0;
			drag = null;
		},

		setPointer(x: number | null) {
			pointerX = x;
		},

		// Menu sits at the right edge, so the origin moves to the middle once the pointer goes left
		// or the strip is fully panned.
		followPointer(x: number) {
			const middle = innerWidth / 2;
			originX ??= x;
			if (x < originX && originX > middle) originX = Math.max(x, middle);
			const distance = x - originX;
			const room = (distance > 0 ? innerWidth - originX : originX) - POINTER_MARGIN;
			const travel = clamp(distance / Math.max(1, Math.min(innerWidth * POINTER_REACH, room)), -1, 1);
			if (travel === 1) originX = Math.min(originX, middle);
			const { min, max } = range();
			const amount = Math.abs(travel) ** 1.4;
			pointerShift = travel > 0 ? amount * min : amount * max;
			updateTarget();
		},

		/** Brings a focused card into view; `index` counts the current page as 0. */
		reveal(index: number, cardX: number) {
			if (mode === 'mobile') {
				void snapTo(index);
				return;
			}
			const left = innerWidth * (0.125 + cardX / 100) + target;
			const right = left + innerWidth * (cut / 100) * DESKTOP_SCALE;
			if (right > innerWidth * 0.96) scrollBy(innerWidth * 0.96 - right);
			else if (left < innerWidth * 0.04) scrollBy(innerWidth * 0.04 - left);
		},

		/** Pans to the card on narrow screens; false when it is already in front. */
		async bringToFront(index: number, duration: number) {
			const x = -index * mobileStep();
			if (Math.abs(position - x) <= 1) return false;
			await tweenTo(x, duration);
			return true;
		},

		startDrag(event: PointerEvent) {
			const { clientX: x, timeStamp: time } = event;
			drag = { startX: x, startPosition: position, x, time, speed: 0, moved: false };
		},

		drag(event: PointerEvent) {
			if (!drag) return;
			const { clientX: x, timeStamp: time } = event;
			const distance = x - drag.startX;
			if (Math.abs(distance) > 6) drag.moved = true;
			drag.speed = (x - drag.x) / Math.max(1, time - drag.time);
			drag.x = x;
			drag.time = time;
			const wanted = drag.startPosition + distance;
			const bounded = clampToRange(wanted);
			moveTo(bounded + (wanted - bounded) * 0.35);
		},

		/** Snaps to the nearest card; true when the pointer really dragged. */
		endDrag() {
			if (!drag) return false;
			const { moved, speed } = drag;
			drag = null;
			void snapTo(clamp(Math.round(-(position + speed * 200) / mobileStep()), 0, tileCount));
			return moved;
		},
	};
}
