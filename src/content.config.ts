import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projectsFrom = (base: string) =>
	defineCollection({
		loader: glob({ pattern: '*.md', base }),
		schema: ({ image }) => {
			/** Entries preserve the author's line breaks. */
			const lines = z.array(z.string()).min(1);

			// MP4 path relative to the entry; a WebM with the same name is picked up too.
			const video = z.string().regex(/^(\.\.\/)+assets\/projects\/.+\.mp4$/);

			const media = z.object({
				src: image(),
				alt: z.string(),
				caption: z.string().optional(),
			});

			// `replay` opens the block's recording, `image` its own image.
			const overlayAction = z.object({
				label: z.string(),
				overlay: z.enum(['replay', 'image']),
				image: media.optional(),
			});

			const story = z.object({
				type: z.literal('story'),
				label: z.string().optional(),
				lead: lines.optional(),
				paragraphs: z.array(z.string()).min(1),
			});

			const gallery = z.object({
				type: z.literal('gallery'),
				layout: z.enum(['single', 'row', 'phones']),
				items: z.array(
					media.extend({
						action: overlayAction.optional(),
					}),
				),
			});

			const replay = z.object({
				type: z.literal('replay'),
				label: z.string(),
				lead: lines,
				paragraphs: z.array(z.string()).min(1),
				trigger: media,
				action: overlayAction,
				still: media,
				recording: z.object({ src: video, alt: z.string(), durationSeconds: z.number() }),
			});

			const flow = z.object({
				type: z.literal('flow'),
				label: z.string(),
				lead: lines,
				paragraphs: z.array(z.string()).min(1),
				steps: z.array(z.object({ title: z.string(), caption: z.string() })).min(2),
			});

			const serviceExplorer = z.object({
				type: z.literal('service-explorer'),
				repository: z.string(),
				services: z
					.array(
						z.object({
							name: z.string(),
							path: z.string(),
							title: z.string(),
							text: z.string(),
						}),
					)
					.min(1),
			});

			const block = z.discriminatedUnion('type', [story, gallery, replay, flow, serviceExplorer]);

			const serviceMap = z.object({
				type: z.literal('service-map'),
				wordmark: z.object({ primary: z.string(), dot: z.string(), secondary: z.string() }),
				hardware: z.string(),
				host: z.string(),
				services: z.array(z.string()).min(1),
				animation: z.object({
					alt: z.string(),
					periodSeconds: z.number(),
				}),
			});

			const heroImage = media.extend({ type: z.literal('image') });

			return z.object({
				title: z.string(),
				year: z.number().int(),
				category: z.enum(['software', 'infrastructure']),
				cover: image(),
				coverAlt: z.string(),
				/** CSS object-position of the cover. */
				coverPosition: z.string().optional(),
				/** Set: shown on Home and Projects. */
				homeOrder: z.number().int().positive().optional(),
				archiveOrder: z.number().int().positive(),
				type: z.string(),
				summary: lines,
				facts: z.array(z.object({ label: z.string(), value: z.string(), href: z.url().optional() })).min(1),
				/** Falls back to the cover. */
				hero: z.discriminatedUnion('type', [heroImage, serviceMap]).optional(),
				blocks: z.array(block).min(1),
				/** False: only an Archive sheet, no standalone project page. */
				hasPage: z.boolean().default(true),
			});
		},
	});

const writingFrom = (base: string) =>
	defineCollection({
		loader: glob({ pattern: '*.{md,mdx}', base }),
		schema: z.object({
			title: z.string(),
			/** The HTML shows the year; RSS uses the full timestamp to order posts. */
			date: z.iso.datetime({ offset: true }),
			/** Last real change to the text. */
			updated: z.iso.date().optional(),
			category: z.string(),
			order: z.number().int().positive(),
			/** `heading` is the exact h2 text it jumps to. */
			contents: z.array(z.object({ label: z.string(), heading: z.string() })).min(1),
			titleLines: z.array(z.string()).optional(),
		}),
	});

export const collections = {
	projects: projectsFrom('./src/content/projects'),
	projectsTr: projectsFrom('./src/content/projects-tr'),
	writing: writingFrom('./src/content/writing'),
	writingTr: writingFrom('./src/content/writing-tr'),
};
