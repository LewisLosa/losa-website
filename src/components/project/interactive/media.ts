// Content files name the MP4; a WebM with the same name is optional.
const videos = import.meta.glob<string>('/src/assets/projects/**/*.{mp4,webm}', {
	query: '?url',
	import: 'default',
	eager: true,
});

interface VideoSources {
	mp4: string;
	webm?: string;
}

export const videoSources = (src: string): VideoSources => {
	const key = `/src/${src.replace(/^(\.\.\/)+/, '')}`;
	const mp4 = videos[key];
	if (!mp4) throw new Error(`Video not found: ${src} (looked for ${key})`);
	return { mp4, webm: videos[key.replace(/\.mp4$/, '.webm')] };
};

// Keep IDs distinct when the same project appears on the page and in a sheet.
export const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

// Both ReplayMedia parts of a block share one ID.
const shared = new WeakMap<object, string>();
export const sharedId = (key: object, prefix: string) => {
	let id = shared.get(key);
	if (!id) shared.set(key, (id = uid(prefix)));
	return id;
};
