import type { CollectionEntry } from 'astro:content';

type Post = CollectionEntry<'blog'>;

const POST_PATH = /^\/blog\/(.+?)\/?$/;
const CODE = /(`{3,}|~{3,})[\s\S]*?\1|`[^`\n]*`/g;
// Inline links `[text](url)`, reference definitions `[ref]: url` and `href="url"`.
const LINK_TARGETS = [/\]\(\s*<?([^\s)>]+)/g, /^\s*\[[^\]]+\]:\s*<?([^\s>]+)/gm, /href=["']([^"']+)["']/g];

function getLinkedIds(post: Post, site: URL): Set<string> {
	const body = (post.body ?? '').replace(CODE, '');
	const base = new URL(`/blog/${post.id}/`, site);
	const ids = new Set<string>();

	for (const pattern of LINK_TARGETS) {
		for (const [, href] of body.matchAll(pattern)) {
			if (!URL.canParse(href, base)) continue;
			const url = new URL(href, base);
			const id = url.origin === site.origin && url.pathname.match(POST_PATH)?.[1];
			if (id && id !== post.id) ids.add(id);
		}
	}
	return ids;
}

/** Finds the posts that `post` links to, and the posts that link to it. */
export function getPostLinks(post: Post, posts: Post[], site: URL) {
	const linkedIds = getLinkedIds(post, site);
	return {
		outgoing: posts.filter(({ id }) => linkedIds.has(id)),
		incoming: posts.filter((other) => getLinkedIds(other, site).has(post.id)),
	};
}
