// SPDX-License-Identifier: AGPL-3.0-only

/** Kept for the tab session, so menu previews and links open the same view. */
export type View = 'index' | 'grid';

const key = (base: string) => `losa:view:${base}`;

export function rememberView(base: string, view: View) {
	try {
		sessionStorage.setItem(key(base), view);
	} catch {
		// Storage blocked: the choice still lives in the URL.
	}
}

export function rememberedUrl(base: string): string {
	try {
		return sessionStorage.getItem(key(base)) === 'grid' ? `${base}?view=grid` : base;
	} catch {
		return base;
	}
}
