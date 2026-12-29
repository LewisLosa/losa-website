// When /contact/ or /cv/ is opened directly, closing the sheet loads the page behind it.
export function closeToTarget(id: string) {
	const dialog = document.getElementById(id);
	if (!(dialog instanceof HTMLDialogElement)) return;
	dialog.addEventListener('sheet:closed', () => {
		location.replace(dialog.dataset.closeHref || '/');
	});
}
