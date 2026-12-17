import { describe, expect, it } from 'vitest';
import { fileUrl, imageProps, imageRatio, parseAssetRef } from '$lib/sanity/image';
import { formatArea, formatBedrooms, slugify, toEmbedUrl, whatsappLink } from './utils';

describe('whatsappLink', () => {
	const settings = {
		siteName: 'Spacecraft Associates',
		contact: {
			whatsapp: '+91 90000-00000',
			whatsappMessage: 'Hello, I would like to know more{context}.'
		}
	};
	it('builds a wa.me link with a contextual message', () => {
		const url = whatsappLink(settings, 'Tamarind Court');
		expect(url).toBe(
			`https://wa.me/919000000000?text=${encodeURIComponent('Hello, I would like to know more about Tamarind Court.')}`
		);
	});
	it('omits context cleanly and returns undefined without a number', () => {
		expect(decodeURIComponent(whatsappLink(settings)!.split('text=')[1])).toBe(
			'Hello, I would like to know more.'
		);
		expect(whatsappLink({ siteName: 'x' })).toBeUndefined();
	});
});

describe('formatting', () => {
	it('formats bedrooms and areas', () => {
		expect(formatBedrooms([3, 2])).toBe('2 & 3 BHK');
		expect(formatBedrooms([2, 3, 4])).toBe('2, 3 & 4 BHK');
		expect(formatArea({ min: 1085, max: 1640 })).toBe('1,085 – 1,640 sq ft');
		expect(formatArea({ min: 1200, max: 1200 })).toBe('1,200 sq ft');
	});
	it('slugifies headings for anchors', () => {
		expect(slugify('Why cubes are tested at 7 and 28 days')).toBe(
			'why-cubes-are-tested-at-7-and-28-days'
		);
	});
});

describe('toEmbedUrl', () => {
	it('converts YouTube and Vimeo links to privacy-friendly embeds', () => {
		expect(toEmbedUrl('https://www.youtube.com/watch?v=abc123')).toBe(
			'https://www.youtube-nocookie.com/embed/abc123?rel=0'
		);
		expect(toEmbedUrl('https://youtu.be/abc123')).toBe(
			'https://www.youtube-nocookie.com/embed/abc123?rel=0'
		);
		expect(toEmbedUrl('https://vimeo.com/76979871')).toBe(
			'https://player.vimeo.com/video/76979871?dnt=1'
		);
	});
	it('rejects non-https and invalid URLs', () => {
		expect(toEmbedUrl('javascript:alert(1)')).toBeNull();
		expect(toEmbedUrl('not a url')).toBeNull();
	});
});

describe('image pipeline', () => {
	it('parses Sanity asset refs', () => {
		expect(parseAssetRef('image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg')).toEqual({
			id: 'Tb9Ew8CXIwaY6R1kjMvI0uRR',
			width: 2000,
			height: 3000,
			format: 'jpg'
		});
		expect(parseAssetRef('nonsense')).toBeNull();
	});
	it('serves demo assets locally with intrinsic dimensions', () => {
		const props = imageProps(
			{ alt: 'A house', asset: { _ref: 'image-demoramya_exterior_day-1536x1024-jpg' } },
			{ aspect: 16 / 9 }
		);
		expect(props).toMatchObject({
			src: '/work/ramya_exterior_day.jpg',
			width: 1536,
			height: 864,
			alt: 'A house'
		});
		expect(props?.srcset).toContain('/work/ramya_exterior_day-800.jpg 800w');
	});
	it('knows the ratio of an image, including a crop set in Studio', () => {
		const asset = { _ref: 'image-abc-1000x2000-jpg' };
		expect(imageRatio({ asset })).toBe(0.5);
		expect(imageRatio({ asset, crop: { top: 0.5, bottom: 0, left: 0, right: 0 } })).toBe(1);
		expect(imageRatio(null)).toBe(1.5);
	});
	it('resolves files', () => {
		expect(fileUrl(null, 'https://cdn.sanity.io/files/x/y/z.pdf')).toBe(
			'https://cdn.sanity.io/files/x/y/z.pdf'
		);
	});
});
