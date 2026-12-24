import { describe, expect, it } from 'vitest';
import {
	FILM,
	HERO_SPAN,
	SEGMENTS,
	VARIANTS,
	STAGE_WINDOWS,
	filmHeightFor,
	filmTimeAt,
	loadOrder,
	previewSrc,
	scrollAnchors,
	segmentAt,
	segmentSrc,
	segmentTime,
	stepWindows,
	stillAt
} from './hero-film';

describe('hero film timeline', () => {
	const SEEDED = [
		'design',
		'approvals',
		'structure',
		'envelope',
		'finishes',
		'aftercare',
		'handover'
	];
	// The live Sanity content before the Aftercare step was added: six steps, no aftercare.
	const SIX = ['design', 'approvals', 'structure', 'envelope', 'finishes', 'handover'];

	/**
	 * A story with 900 px screens: the hero and intro, then steps as tall as BuildStory makes
	 * them, 13% of the screen per second of film with at least 90% of a screen each.
	 */
	const layout = (stages: string[]) => {
		const windows = stepWindows(stages);
		const steps: number[] = [];
		let y = 1700;
		for (const [a, b] of windows) {
			steps.push(y);
			y += Math.max(810, (b - a) * 117);
		}
		return { windows, steps, end: y, anchors: scrollAnchors({ top: 0, end: y, steps, windows }) };
	};

	it('shows the first frame at the top and the last one as the stage lets go', () => {
		const { anchors, end } = layout(SEEDED);
		expect(filmTimeAt(-50, anchors)).toBe(0);
		expect(filmTimeAt(0, anchors)).toBe(0);
		expect(filmTimeAt(end, anchors)).toBe(FILM.duration);
		expect(filmTimeAt(end + 500, anchors)).toBe(FILM.duration);
	});

	it('starts each stage as its step becomes active and interpolates within it', () => {
		const { anchors, steps } = layout(SEEDED);
		const [a, b] = STAGE_WINDOWS.envelope;
		expect(filmTimeAt(steps[0], anchors)).toBeCloseTo(HERO_SPAN);
		expect(filmTimeAt(steps[3], anchors)).toBeCloseTo(a);
		expect(filmTimeAt((steps[3] + steps[4]) / 2, anchors)).toBeCloseTo((a + b) / 2);
	});

	it('moves the film with every bit of scrolling: no dead stretches and no jumps', () => {
		for (const stages of [SEEDED, SIX]) {
			const { anchors, end } = layout(stages);
			for (let y = 0; y < end; y += 100) {
				const step = filmTimeAt(y + 100, anchors) - filmTimeAt(y, anchors);
				expect(step).toBeGreaterThan(0.1);
				expect(step).toBeLessThan(1.1);
			}
		}
	});

	it('copes with a story that has no steps', () => {
		const anchors = scrollAnchors({ top: 0, end: 0, steps: [], windows: [] });
		expect(filmTimeAt(0, anchors)).toBe(0);
		expect(filmTimeAt(900, anchors)).toBe(HERO_SPAN);
	});

	it('plays the film continuously from the hero to the last frame', () => {
		for (const stages of [SEEDED, SIX]) {
			const windows = stepWindows(stages);
			expect(windows[0][0]).toBe(HERO_SPAN);
			windows.slice(1).forEach(([a], i) => expect(a).toBe(windows[i][1]));
			expect(windows.at(-1)![1]).toBe(FILM.duration);
		}
	});

	it('plays through a stage Sanity leaves out instead of jumping over it', () => {
		const finishes = stepWindows(SIX)[4];
		expect(finishes).toEqual([STAGE_WINDOWS.finishes[0], STAGE_WINDOWS.handover[0]]);
	});

	it('starts structure after foundation when both steps exist', () => {
		const windows = stepWindows(['design', 'approvals', 'foundation', 'structure', 'envelope']);
		expect(windows[2]).toEqual([STAGE_WINDOWS.foundation[0], STAGE_WINDOWS.foundation[1]]);
		expect(windows[3][0]).toBe(STAGE_WINDOWS.foundation[1]);
		expect(stepWindows(SEEDED)[2]).toEqual(STAGE_WINDOWS.structure);
	});

	it('shares the film evenly between steps without a stage or out of order', () => {
		const [a, b] = stepWindows([undefined, 'unknown'])[0];
		expect(a).toBe(HERO_SPAN);
		expect(b).toBeCloseTo((HERO_SPAN + FILM.duration) / 2);
		expect(stepWindows([undefined, 'unknown'])[1][1]).toBe(FILM.duration);
		const backwards = stepWindows(['handover', 'design']);
		expect(backwards[0][1]).toBeLessThan(backwards[1][1]);
	});

	it('picks the nearest still for reduced motion', () => {
		expect(stillAt(0)).toBe('/hero/stage-0.jpg');
		expect(stillAt(17)).toBe('/hero/stage-3.jpg');
		expect(stillAt(STAGE_WINDOWS.aftercare[1])).toBe('/hero/stage-6.jpg');
		expect(stillAt(FILM.duration)).toBe('/hero/stage-7.jpg');
	});

	it('splits the film into contiguous segments that cover all of it', () => {
		expect(SEGMENTS[0].start).toBe(0);
		expect(SEGMENTS.at(-1)!.end).toBeCloseTo(FILM.duration, 2);
		SEGMENTS.slice(1).forEach((s, i) => expect(s.start).toBe(SEGMENTS[i].end));
	});

	it('finds the segment and local time for a film time', () => {
		expect(segmentAt(0)).toBe(0);
		expect(segmentAt(SEGMENTS[3].start)).toBe(3);
		expect(segmentAt(SEGMENTS[3].start - 0.01)).toBe(2);
		expect(segmentAt(FILM.duration)).toBe(SEGMENTS.length - 1);
		expect(segmentTime(SEGMENTS[2].start + 1, 2)).toBeCloseTo(1);
		// Clamped to the segment's last frame, and to its start for earlier times.
		const last = SEGMENTS.at(-1)!;
		expect(segmentTime(FILM.duration, SEGMENTS.length - 1)).toBeLessThan(last.end - last.start);
		expect(segmentTime(0, 4)).toBe(0);
	});

	it('gives phones 720p and larger screens 1080p', () => {
		const phone = { width: 390, height: 844, dpr: 3, landscape: false };
		const tablet = { width: 820, height: 1180, dpr: 2, landscape: false };
		const laptop = { width: 1440, height: 900, dpr: 1, landscape: true };
		const smallLaptop = { width: 1280, height: 720, dpr: 1, landscape: true };
		const phoneLandscape = { width: 844, height: 390, dpr: 3, landscape: true };
		expect(filmHeightFor(phone)).toBe(720);
		expect(filmHeightFor(smallLaptop)).toBe(720);
		expect(filmHeightFor(tablet)).toBe(1080);
		expect(filmHeightFor(laptop)).toBe(1080);
		expect(filmHeightFor(phoneLandscape)).toBe(1080);
	});

	it('offers an AV1 and an H.264 version at each resolution', () => {
		for (const height of [720, 1080]) {
			const ids = VARIANTS.filter((v) => v.height === height).map((v) => v.id);
			expect(ids).toEqual([`${height}-av1`, `${height}-avc`]);
		}
		expect(segmentSrc('720-av1', 0)).toMatch(/^\/hero\/film\/720-av1\/1\.mp4\?v=/);
		expect(previewSrc(6)).toMatch(/^\/hero\/film\/preview\/7\.mp4\?v=/);
	});

	it('downloads the segment in view first, then onwards, then earlier ones', () => {
		expect(loadOrder(0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
		expect(loadOrder(SEGMENTS[4].start + 0.5)).toEqual([4, 5, 6, 3, 2, 1, 0]);
	});

	it('ends aftercare where the handover scene begins', () => {
		expect(STAGE_WINDOWS.aftercare[1]).toBe(STAGE_WINDOWS.handover[0]);
		expect(STAGE_WINDOWS.handover[1]).toBe(FILM.duration);
	});
});
