import type { CollectionEntry } from 'astro:content';

type Post = CollectionEntry<'blog'>;

export interface TagGroup {
	name: string;
	slug: string;
	posts: Post[];
}

/** Converts a tag to its URL segment. Spellings that share a slug are the same tag. */
export function getTagSlug(tag: string): string {
	return tag
		.normalize('NFKC')
		.toLowerCase()
		.replaceAll('#', 'sharp') // Keeps "C", "C#" and "C++" apart.
		.replaceAll('+', 'plus')
		.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
		.replace(/^-|-$/g, '');
}

export function getTagUrl(tag: string): string {
	return `/blog/tags/${encodeURIComponent(getTagSlug(tag))}/`;
}

/** Groups posts by tag, in alphabetical order. Posts keep the order they are passed in. */
export function groupPostsByTag(posts: Post[]): TagGroup[] {
	const groups = new Map<string, TagGroup>();
	for (const post of posts) {
		for (const name of post.data.tags ?? []) {
			const slug = getTagSlug(name);
			const group = groups.get(slug) ?? { name, slug, posts: [] };
			if (!group.posts.includes(post)) group.posts.push(post);
			groups.set(slug, group);
		}
	}
	return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}
