// SPDX-License-Identifier: AGPL-3.0-only

// Remembers the choice in a cookie; vercel.json then stops picking the language from the browser.
import { basePath, localize, type Lang } from './i18n';

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-lang-choice]')) {
	const lang = link.dataset.langChoice as Lang;
	const choose = (event: MouseEvent) => {
		if (event.button > 1) return; // auxclick also reports the right button
		document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax`;
		link.href = localize(lang, basePath(location.pathname)) + location.search;
	};
	link.addEventListener('click', choose);
	link.addEventListener('auxclick', choose);
}
