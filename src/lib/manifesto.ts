// .manifesto__word in index.astro reads --lit.
const START = 0.85; // top of the sentence, fraction of the window height
const END = 0.45; // middle of the sentence
const SPREAD = 3; // words that change at the same time

const text = document.querySelector<HTMLElement>('[data-manifesto]');
if (text) initManifesto(text);

function initManifesto(text: HTMLElement) {
	const words = [...text.querySelectorAll<HTMLElement>('.manifesto__word')];
	const reduce = matchMedia('(prefers-reduced-motion: reduce)');
	let frame = 0;

	function update() {
		frame = 0;
		// The menu scales the page and would skew the scroll measurement.
		if (document.documentElement.classList.contains('is-menu-open')) return;
		if (reduce.matches) {
			for (const word of words) word.style.removeProperty('--lit');
			return;
		}
		const box = text.getBoundingClientRect();
		const start = window.innerHeight * START;
		const end = window.innerHeight * END - box.height / 2;
		const head = ((start - box.top) / (start - end)) * (words.length - 1 + SPREAD);
		words.forEach((word, i) => {
			const lit = Math.min(1, Math.max(0, (head - i) / SPREAD)).toFixed(3);
			if (word.style.getPropertyValue('--lit') !== lit) word.style.setProperty('--lit', lit);
		});
	}
	const schedule = () => {
		frame ||= requestAnimationFrame(update);
	};

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	reduce.addEventListener('change', schedule);
	update();
}
