// Where the cards of the menu stand, in % of the width.
export interface Pose {
	x: number;
	scale: number;
	cut: number; // visible part from the left
}

export type Mode = 'desktop' | 'mobile';

export const MIN_CUT = 37.4;
export const DESKTOP_SCALE = 0.75;
export const MOBILE_STEP = 67.6;
const DESKTOP_STEP = 32.25;
const MOBILE_SCALE = 0.6;

const desktopX = (index: number, cut: number) => (DESKTOP_STEP + (cut - MIN_CUT) * DESKTOP_SCALE) * (index + 1);

export const FULL: Pose = { x: 0, scale: 1, cut: 100 };

interface Layout {
	page(cut: number): Pose;
	start(index: number, cut: number): Pose;
	end(index: number, cut: number): Pose;
}

export const layouts: Record<Mode, Layout> = {
	desktop: {
		page: (cut) => ({ x: -0.5, scale: DESKTOP_SCALE, cut }),
		start: (index, cut) =>
			index < 2
				? { x: [95.6, 101.9][index], scale: [0.9, 1][index], cut }
				: { x: desktopX(index, cut) + 63.5, scale: 1, cut },
		end: (index, cut) => ({ x: desktopX(index, cut) - 0.5, scale: DESKTOP_SCALE, cut }),
	},
	mobile: {
		page: () => ({ x: 0, scale: MOBILE_SCALE, cut: 100 }),
		start: (index) => ({ x: 123.88 * (index + 1), scale: 1, cut: 100 }),
		end: (index) => ({ x: MOBILE_STEP * (index + 1), scale: MOBILE_SCALE, cut: 100 }),
	},
};
