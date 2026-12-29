// global.css limits the initial hold to 1.5 s if this script doesn't start.
import { maskLines, restOf } from './menu-roll';

const TITLE = '[data-intro-title]';
const FONT_WAIT = 600; // ms; the lines are cut where the real font breaks them
const RISE = 900;
const LINE_STAGGER = 80;
const FADE = 600;
const FADE_DELAY = 350;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const root = document.documentElement;
let stop: (() => void) | null = null;

const holds = () =>
	document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName === 'intro-hold');

/** True while the content is still hidden, so the entrance may play. */
export function takeIntro(): boolean {
	const pending = root.hasAttribute('data-intro') && holds().length > 0;
	root.removeAttribute('data-intro');
	return pending;
}

export function finishIntro() {
	root.removeAttribute('data-intro');
	stop?.();
}

async function start() {
	// An open sheet takes the intro itself.
	if (!root.hasAttribute('data-intro') || document.querySelector('dialog[data-sheet][open]')) return;
	for (const hold of holds()) hold.pause();
	await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, FONT_WAIT))]);
	// Opened in a background tab: play when the reader gets there.
	if (document.hidden) {
		await new Promise((resolve) => document.addEventListener('visibilitychange', resolve, { once: true }));
	}
	// Scrolled already: a text-fragment link, or a reader who did not wait.
	if (!takeIntro() || window.scrollY > 0) return;

	const seen = (el: HTMLElement) => {
		const box = el.getBoundingClientRect();
		return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
	};
	const main = document.querySelector('main');
	const rest = [...restOf(main, TITLE), ...document.querySelectorAll<HTMLElement>('.site-footer')].filter(seen);
	const title = maskLines(document, [...(main?.querySelectorAll<HTMLElement>(TITLE) ?? [])].filter(seen));
	const motion = [
		...title.lines.map(({ own }, i) =>
			own.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], {
				duration: RISE,
				delay: i * LINE_STAGGER,
				easing: EASE,
				fill: 'backwards',
			}),
		),
		...rest.map((el) =>
			el.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: FADE,
				delay: FADE_DELAY,
				easing: 'ease-out',
				fill: 'backwards',
			}),
		),
	];
	stop = () => {
		stop = null;
		window.removeEventListener('resize', finishIntro);
		for (const animation of motion) animation.cancel();
		title.clear();
	};
	window.addEventListener('resize', finishIntro);
	await Promise.allSettled(motion.map((animation) => animation.finished));
	stop?.();
}

void start();
