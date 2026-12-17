/**
 * Sample Instagram posts, built from the client's project photos, so the footer site journal
 * can be previewed in demo mode and local development before the account is connected. Never
 * used once INSTAGRAM_ACCESS_TOKEN is set, nor in a production build without one.
 */
import { PHOTOS } from './seed/photos';
import type { PhotoName } from './seed/photos';
import type { InstagramFeed, InstagramPost } from '$lib/types';

const SAMPLES: [image: PhotoName, kind: InstagramPost['kind']][] = [
	['curved_guitar', 'image'],
	['house_slate_front', 'image'],
	['kitchen_rose', 'album'],
	['marble_stair', 'image'],
	['curved_pillar', 'video'],
	['office_floor', 'image'],
	['door_teak', 'image'],
	['curved_living_ceiling', 'image'],
	['wardrobe_sage', 'album'],
	['site_rings', 'image'],
	['curved_kitchen_hall', 'video'],
	['pooja_lotus', 'image'],
	['kitchen_yellow', 'image'],
	['niche_wall', 'image']
];

const POSTS: InstagramPost[] = Array.from({ length: 21 }, (_, i) => {
	const [image, kind] = SAMPLES[i % SAMPLES.length];
	return {
		id: `demo-${i + 1}`,
		kind,
		image: `/work/${image}-800.jpg`,
		caption: PHOTOS[image].caption,
		permalink: 'https://www.instagram.com/spacecraft_associates/',
		timestamp: new Date(Date.UTC(2026, 10, 20) - i * 3.5 * 86_400_000).toISOString()
	};
});

export function demoInstagramFeed({
	after,
	limit
}: {
	after?: string;
	limit: number;
}): InstagramFeed {
	const from = Number(after) || 0;
	const posts = POSTS.slice(from, from + limit);
	return {
		status: 'demo',
		profile: after
			? null
			: {
					username: 'spacecraft_associates',
					name: 'Spacecraft Associates',
					posts: 128,
					followers: 2460
				},
		posts,
		next: from + limit < POSTS.length ? String(from + limit) : null
	};
}
