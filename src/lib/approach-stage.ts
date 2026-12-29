// Keep this query in sync with the stage styles in src/pages/[...lang]/index.astro.
const STAGE = '(scripting: enabled) and (min-height: 480px) and (prefers-reduced-motion: no-preference)';

// In stage heights, as in the track of index.astro.
const STEP = 0.7;
const FOLD_START = 0.08;
const FOLD_END = 0.5; // the rest of the step holds the resolved figure

const track = document.querySelector<HTMLElement>('[data-approach-track]');
if (track) initStage(track);

function initStage(track: HTMLElement) {
	const stage = track.firstElementChild as HTMLElement;
	const steps = [...stage.children] as HTMLElement[];
	const bodies = steps.map((step) => step.querySelector<HTMLElement>('[data-approach-body]')!);
	const texts = bodies.map((body) => body.textContent!.trim());
	const mq = matchMedia(STAGE);
	let width = 0;
	let frame = 0;

	function restore() {
		bodies.forEach((body, i) => {
			body.textContent = texts[i];
			delete body.dataset.split;
		});
	}

	function split() {
		restore();
		const lines = bodies.map((body) => {
			const node = body.firstChild as Text;
			const range = document.createRange();
			const found: string[] = [];
			let top = NaN;
			for (const word of node.data.matchAll(/\S+/g)) {
				range.setStart(node, word.index);
				range.setEnd(node, word.index + word[0].length);
				const y = range.getBoundingClientRect().top;
				if (Math.abs(y - top) < 2) found[found.length - 1] += ` ${word[0]}`;
				else found.push(word[0]);
				top = y;
			}
			return found;
		});
		bodies.forEach((body, i) => {
			body.replaceChildren(
				...lines[i].flatMap((text, n) => {
					const mask = document.createElement('span');
					const line = document.createElement('span');
					mask.className = 'principle__line';
					mask.style.setProperty('--line', String(n + 1));
					line.textContent = text;
					mask.append(line);
					return n ? [' ', mask] : [mask];
				}),
			);
			body.dataset.split = '';
		});
	}

	function update() {
		frame = 0;
		// The menu scales the page and would skew the scroll measurement.
		if (!mq.matches || document.documentElement.classList.contains('is-menu-open')) return;
		const progress = -track.getBoundingClientRect().top / stage.offsetHeight;
		const active = Math.min(steps.length - 1, Math.max(0, Math.floor(progress / STEP)));
		const t = Math.min(1, Math.max(0, (progress - active * STEP - FOLD_START) / (FOLD_END - FOLD_START)));
		steps.forEach((step, i) => {
			const state = i === active ? 'active' : i < active ? 'after' : 'before';
			if (step.dataset.step !== state) step.dataset.step = state;
			const fold = i === active ? (t * t * (3 - 2 * t)).toFixed(4) : i < active ? '1' : '0';
			if (step.style.getPropertyValue('--fold') !== fold) step.style.setProperty('--fold', fold);
		});
	}
	const schedule = () => {
		frame ||= requestAnimationFrame(update);
	};

	function layout() {
		if (mq.matches) split();
		else restore();
		update();
	}

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', () => {
		if (window.innerWidth !== width) layout();
		else schedule();
		width = window.innerWidth;
	});
	mq.addEventListener('change', layout);
	width = window.innerWidth;
	void document.fonts.ready.then(layout);
}
