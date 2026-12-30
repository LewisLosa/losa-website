// @ts-check
import { readdir, readFile } from 'node:fs/promises';
import { extname } from 'node:path';

/** @type {Record<string, string>} */
export const imageTypes = {
	avif: 'image/avif',
	webp: 'image/webp',
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	png: 'image/png',
};

/** @param {string} name */
function requiredEnv(name) {
	const value = process.env[name];
	if (!value) throw new Error(`Set ${name} in the Vercel production environment.`);
	return value;
}

/** @returns {import('astro').AstroIntegration} */
export function publishImagesToR2() {
	const endpoint = requiredEnv('R2_ENDPOINT_URL');
	const bucket = requiredEnv('R2_BUCKET');
	const credentials = {
		accessKeyId: requiredEnv('R2_ACCESS_KEY_ID'),
		secretAccessKey: requiredEnv('R2_SECRET_ACCESS_KEY'),
	};

	return {
		name: 'r2-images',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const { S3Client, PutObjectCommand, S3ServiceException, paginateListObjectsV2 } =
					await import('@aws-sdk/client-s3');
				const prefix = '_astro/';
				const directory = new URL(prefix, dir);
				const files = new Map();
				for (const file of await readdir(directory, { withFileTypes: true })) {
					const type = imageTypes[extname(file.name).slice(1)];
					if (file.isFile() && type) files.set(prefix + file.name, type);
				}
				const total = files.size;
				if (!total) throw new Error('The production build did not generate any CDN images.');

				const client = new S3Client({
					endpoint,
					credentials,
					region: 'auto',
					forcePathStyle: true,
					requestChecksumCalculation: 'WHEN_REQUIRED',
				});
				for await (const page of paginateListObjectsV2({ client }, { Bucket: bucket, Prefix: prefix })) {
					for (const { Key } of page.Contents ?? []) if (Key) files.delete(Key);
					if (!files.size) break;
				}

				let uploaded = 0;
				/** @type {Promise<void>[]} */
				const batch = [];
				for (const [key, type] of files) {
					const upload = async () => {
						const body = await readFile(new URL(encodeURIComponent(key.slice(prefix.length)), directory));
						try {
							await client.send(
								new PutObjectCommand({
									Bucket: bucket,
									Key: key,
									Body: body,
									ContentType: type,
									CacheControl: 'public, max-age=31536000, immutable',
									IfNoneMatch: '*',
								}),
							);
							uploaded++;
						} catch (error) {
							// Another build may have uploaded this immutable image after the listing.
							if (!(error instanceof S3ServiceException && error.$metadata.httpStatusCode === 412)) throw error;
						}
					};
					batch.push(upload());
					if (batch.length === 8) {
						await Promise.all(batch);
						batch.length = 0;
					}
				}
				await Promise.all(batch);
				logger.info(`R2 images ready: ${uploaded} uploaded, ${total - uploaded} already present.`);
			},
		},
	};
}
