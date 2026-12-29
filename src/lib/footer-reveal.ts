// Plays once per page load; what is already on screen stays as it is.
const RISE = 900;
const FADE = 600;
const LINK_DELAY = 200;
const LINK_STAGGER = 60;
const ROW_DELAY = 300;
const INSET = 80; // px of the block that must be on screen
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** The extra 20% leaves room for descenders. */
const RISE_IN: Keyframe[] = [
	{ transform: 'translateY(120%)', clipPath: 'inset(-20% -10% 100%)' },
	{ transform: 'none', clipPath: 'inset(-20% -10% -20%)' },
];
const FADE_IN: Keyframe[] = [
	{ opacity: 0, transform: 'translateY(12px)' },
	{ opacity: 1, transform: 'none' },
];

const footer = document.querySelector<HTMLElement>('.site-footer');
if (footer && window.top === window.self && !matchMedia('(prefers-reduced-motion: reduce)').matches) initReveal(footer);

function initReveal(footer: HTMLElement) {
	const waiting = new Set<Animation>();

	const hold = (el: Element, frames: Keyframe[], duration: number, delay = 0) => {
		const animation = el.animate(frames, { duration, delay, easing: EASE, fill: 'backwards' });
		animation.pause();
		waiting.add(animation);
		animation.onfinish = () => waiting.delete(animation);
		return animation;
	};
	/** Observe the block, not the children that move. */
	const reveal = (block: Element | null, inset: number, prepare: (block: Element) => Animation[]) => {
		if (!block || block.getBoundingClientRect().top < window.innerHeight) return;
		const animations = prepare(block);
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				for (const animation of animations) if (waiting.has(animation)) animation.play();
			},
			{ rootMargin: `0px 0px -${inset}px` },
		);
		observer.observe(block);
	};

	reveal(footer.querySelector('.site-contact, .site-next > nav'), INSET, (block) => {
		const [lead, ...links] = block.querySelectorAll(
			'.site-contact__cta, .site-social > li, :scope > a:not(.site-contact__cta)',
		);
		return [
			hold(lead, RISE_IN, RISE),
			...links.map((link, i) => hold(link, FADE_IN, FADE, LINK_DELAY + i * LINK_STAGGER)),
		];
	});
	reveal(footer.querySelector('.site-footer__row'), 0, (row) =>
		[...row.children].map((part) => hold(part, FADE_IN, FADE, ROW_DELAY)),
	);

	// Keyboard focus and printing need the finished footer at once.
	const finish = () => {
		for (const animation of waiting) animation.cancel();
		waiting.clear();
	};
	footer.addEventListener('focusin', finish);
	window.addEventListener('beforeprint', finish);
}

export {};
