import { getCollection } from 'astro:content';

/** Returns all blog posts, newest first. */
export async function getSortedPosts() {
	return (await getCollection('blog')).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
	);
}
