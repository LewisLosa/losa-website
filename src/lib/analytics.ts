// Umami Cloud runs without cookies; see src/data/privacy.ts for what it collects.
// Exclude menu iframes so previews don't count as visits.
const SCRIPT = 'https://cloud.umami.is/script.js';
const WEBSITE_ID = 'a0059889-9369-44f2-9e07-1c238126dffb';
const HOSTS = ['losa.dev', 'www.losa.dev'];

type EventName =
	'essay-read' | 'cv-download' | 'outbound' | 'language' | 'letter-start' | 'letter-sent' | 'letter-failed';
type EventData = Record<string, string>;

declare global {
	interface Window {
		umami?: { track(name: string, data?: EventData): void };
	}
}

const active = HOSTS.includes(location.hostname) && window.top === window.self;
const early: [EventName, EventData?][] = [];

export function track(name: EventName, data?: EventData): void {
	if (!active) return;
	if (window.umami) window.umami.track(name, data);
	else early.push([name, data]);
}

/** ?stats=off leaves this browser out of the statistics, ?stats=on undoes it. */
function applyOwnerChoice() {
	const choice = new URLSearchParams(location.search).get('stats');
	if (choice !== 'off' && choice !== 'on') return;
	try {
		if (choice === 'off') localStorage.setItem('umami.disabled', '1');
		else localStorage.removeItem('umami.disabled');
		alert(choice === 'off' ? 'Statistics are off in this browser.' : 'Statistics are on in this browser.');
	} catch {
		alert('This browser does not allow saving the choice.');
	}
}

if (active) {
	applyOwnerChoice();

	const script = document.createElement('script');
	script.src = SCRIPT;
	script.async = true;
	script.dataset.websiteId = WEBSITE_ID;
	script.dataset.excludeSearch = 'true';
	script.dataset.excludeHash = 'true';
	script.dataset.doNotTrack = 'true';
	script.onload = () => {
		for (const [name, data] of early.splice(0)) window.umami?.track(name, data);
	};
	document.head.append(script);

	document.addEventListener('click', (event) => {
		const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
		if (!link) return;
		if (link.dataset.langChoice) track('language', { to: link.dataset.langChoice });
		else if ('cvDownload' in link.dataset) track('cv-download');
		else if (link.protocol === 'https:' && link.host !== location.host) track('outbound', { to: link.hostname });
	});

	// An essay counts as read when its last block comes into view.
	const end = document.querySelector('.essay .prose > :last-child');
	if (end) {
		const observer = new IntersectionObserver((entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			observer.disconnect();
			track('essay-read');
		});
		observer.observe(end);
	}
}
