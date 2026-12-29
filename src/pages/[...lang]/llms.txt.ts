import type { APIContext } from 'astro';
import { langOf, langPaths } from '../../lib/i18n';
import { llmsTxt } from '../../lib/markdown';

export const getStaticPaths = langPaths;

export const GET = async ({ url }: APIContext) =>
	new Response(await llmsTxt(langOf(url.pathname)), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
