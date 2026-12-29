export const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');

type Ease = (progress: number) => number;

export const easeOutCubic: Ease = (progress) => 1 - (1 - progress) ** 3;
export const pageSpread = cubicBezier(0.46, 0, 0.09, 0.99);

function cubicBezier(x1: number, y1: number, x2: number, y2: number): Ease {
	const curve = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + 3 * b - 6 * a) * t * t + 3 * a * t;
	return (progress) => {
		if (progress <= 0) return 0;
		if (progress >= 1) return 1;
		let low = 0;
		let high = 1;
		let t = progress;
		for (let i = 0; i < 30; i++) {
			const x = curve(x1, x2, t);
			if (Math.abs(x - progress) < 1e-6) break;
			if (x < progress) low = t;
			else high = t;
			t = (low + high) / 2;
		}
		return curve(y1, y2, t);
	};
}

interface Tween {
	start: number;
	duration: number;
	ease: Ease;
	step: (progress: number) => void;
	done: () => void;
}

let tweens: Tween[] = [];
let frame = 0;

function tick(now: number) {
	frame = 0;
	tweens = tweens.filter((item) => {
		const progress = Math.max(0, (now - item.start) / item.duration);
		item.step(item.ease(Math.min(1, progress)));
		if (progress < 1) return true;
		item.done();
		return false;
	});
	if (tweens.length) frame = requestAnimationFrame(tick);
}

export function tween(step: (progress: number) => void, duration: number, ease = pageSpread): Promise<void> {
	if (reduceMq.matches) {
		step(1);
		return Promise.resolve();
	}
	const { promise, resolve } = Promise.withResolvers<void>();
	tweens.push({ start: performance.now(), duration, ease, step, done: resolve });
	if (!frame) frame = requestAnimationFrame(tick);
	return promise;
}

/** Stops every tween where it is and lets the code waiting for it go on. */
export function cancelTweens() {
	const pending = tweens;
	tweens = [];
	cancelAnimationFrame(frame);
	frame = 0;
	pending.forEach((item) => item.done());
}
