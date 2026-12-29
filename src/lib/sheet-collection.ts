// Filter and view live in the query, so reload, Back and sheets return to the same list.
import { collectionText, formatCount } from '../data/collections';
import { langOf } from './i18n';
import { rememberView, type View } from './collection-view';
import { isModifiedClick } from './sheet';

type Filter = 'all' | 'software' | 'infrastructure';

const FILTERS: Filter[] = ['all', 'software', 'infrastructure'];
const VIEWS: View[] = ['index', 'grid'];

function readState(search: string): { filter: Filter; view: View } {
	const params = new URLSearchParams(search);
	const filter = params.get('filter') as Filter;
	const view = params.get('view') as View;
	return { filter: FILTERS.includes(filter) ? filter : 'all', view: VIEWS.includes(view) ? view : 'index' };
}

function setup(root: HTMLElement) {
	const base = root.dataset.base!;
	const count = root.querySelector<HTMLElement>('[data-collection-count]')!;
	const status = root.querySelector<HTMLElement>('[data-collection-status]')!;
	const lists = {
		index: root.querySelector<HTMLElement>('[data-collection-list="index"]')!,
		grid: root.querySelector<HTMLElement>('[data-collection-list="grid"]')!,
	};
	const filterLinks = [...root.querySelectorAll<HTMLAnchorElement>('[data-filter]')];
	const viewLinks = [...root.querySelectorAll<HTMLAnchorElement>('[data-view]')];
	let state = readState(location.search);

	const href = (filter: Filter, view: View) => {
		const params = new URLSearchParams();
		if (filter !== 'all') params.set('filter', filter);
		if (view !== 'index') params.set('view', view);
		const qs = params.toString();
		return qs ? `${base}?${qs}` : base;
	};

	function render(announce: boolean) {
		const { filter, view } = state;
		let visible = 0;
		for (const [name, list] of Object.entries(lists)) {
			list.hidden = name !== view;
			let lastYear: string | undefined;
			for (const item of list.querySelectorAll<HTMLElement>('li[data-category]')) {
				const show = filter === 'all' || item.dataset.category === filter;
				item.hidden = !show;
				if (!show) continue;
				if (name === view) visible++;
				item
					.querySelector('[data-year-label]')
					?.classList.toggle('index-row__year--repeat', item.dataset.year === lastYear);
				lastYear = item.dataset.year;
			}
		}
		count.textContent = formatCount(visible);
		for (const link of filterLinks) {
			const value = link.dataset.filter as Filter;
			link.href = href(value, view);
			if (value === filter) link.setAttribute('aria-current', 'true');
			else link.removeAttribute('aria-current');
		}
		for (const link of viewLinks) {
			const value = link.dataset.view as View;
			link.href = href(filter, value);
			if (value === view) link.setAttribute('aria-current', 'true');
			else link.removeAttribute('aria-current');
		}
		if (announce) status.textContent = collectionText[langOf(location.pathname)].listStatus(visible, view);
	}

	function apply(next: Partial<typeof state>) {
		state = { ...state, ...next };
		render(true);
		rememberView(base, state.view);
		const url = href(state.filter, state.view);
		if (location.pathname === base) history.replaceState({ ...history.state }, '', url);
	}

	root.addEventListener('click', (event) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>('[data-filter], [data-view]');
		if (!link || isModifiedClick(event)) return;
		event.preventDefault();
		if (link.dataset.filter) apply({ filter: link.dataset.filter as Filter });
		else apply({ view: link.dataset.view as View });
	});

	window.addEventListener('popstate', () => {
		if (location.pathname !== base) return;
		const restored = readState(location.search);
		if (restored.filter === state.filter && restored.view === state.view) return;
		state = restored;
		render(false);
	});

	render(false);
}

for (const root of document.querySelectorAll<HTMLElement>('[data-collection]')) setup(root);
