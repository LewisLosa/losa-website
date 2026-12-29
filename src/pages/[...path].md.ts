import type { APIContext } from 'astro';
import { markdownPages } from '../lib/markdown';

export const getStaticPaths = async () =>
	(await markdownPages()).map(({ path, body }) => ({ params: { path }, props: { body } }));

export const GET = ({ props }: APIContext<{ body: string }>) =>
	new Response(props.body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
