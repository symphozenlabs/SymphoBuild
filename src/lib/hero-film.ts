/**
 * Timeline of the home-page construction film (static/hero): a two-storey street-front house,
 * centred in frame, from Spacecraft.mp4 (720p, scaled to 1080p for the larger versions).
 * Wireframe design on the empty plot → plot marked out → footings and concrete frame → brick
 * walls → finishes and a push-in to the balcony → dusk, lights on (aftercare) → the family
 * walks up to the gate (handover). Scrolling through the process steps scrubs it; each step's `stage` (set in
 * Sanity) picks its window below.
 */

/** Bump when the film files are re-encoded so browsers and CDNs fetch the new versions. */
const VERSION = '2026-12-28';
const PREVIEW_VERSION = '2026-12-28';

export const FILM = {
	duration: 47.625,
	width: 1920,
	height: 1080,
	poster: '/hero/hero-poster.jpg'
} as const;

const FPS = 24;
/** Segment boundaries (frame numbers); must match CUTS in assets-src/hero-video/segments.sh. */
const CUTS = [0, 174, 246, 468, 720, 888, 984, 1143];

/**
 * The film in stage-aligned pieces (keyframe every 16 frames). Each is downloaded on its own,
 * in order, so the first stages scrub within seconds; later pieces arrive while the visitor
 * reads the first stages.
 */
export const SEGMENTS = CUTS.slice(0, -1).map((from, i) => ({
	start: from / FPS,
	end: CUTS[i + 1] / FPS
}));

/**
 * The film in four encodes (static/hero/film/<id>/<n>.mp4, made by segments.sh), all visually
 * identical at the size they are shown (VMAF ≈ 97+ against the master). Each visitor gets the
 * smallest one their screen and browser can use: 720p where the film is drawn no wider than a
 * phone shows it (about a third of the 1080p bytes with AV1), and AV1 only where the device
 * decodes it in hardware (28–32% smaller than H.264), else H.264, which plays everywhere.
 * Software AV1 decodes fine for playback but takes 5–8× longer per seek than H.264 (measured:
 * ~340 ms vs ~70 ms per frame step at 1080p), which would make scrubbing visibly choppy.
 */
export const VARIANTS = [
	{ id: '720-av1', height: 720, type: 'video/mp4; codecs="av01.0.05M.08"', mbps: 4.5 },
	{ id: '720-avc', height: 720, type: 'video/mp4; codecs="avc1.640028"', mbps: 6.5 },
	{ id: '1080-av1', height: 1080, type: 'video/mp4; codecs="av01.0.08M.08"', mbps: 11 },
	{ id: '1080-avc', height: 1080, type: 'video/mp4; codecs="avc1.640032"', mbps: 14 }
] as const;
export type FilmVariant = (typeof VARIANTS)[number]['id'];

export const segmentSrc = (variant: FilmVariant, index: number) =>
	`/hero/film/${variant}/${index + 1}.mp4?v=${VERSION}`;

/**
 * The preview copy: 1280×720, compressed harder than the HD versions, a keyframe every 6 frames
 * (made by assets-src/hero-video/preview.sh). It downloads a step ahead of HD, so the film follows
 * the scroll from the start, and it stands in only for parts whose HD version is still on its way.
 */
export const previewSrc = (index: number) =>
	`/hero/film/preview/${index + 1}.mp4?v=${PREVIEW_VERSION}`;

/** Widest the film is drawn, in device pixels, at which 720p still looks as sharp as 1080p. */
const MAX_720_WIDTH = 1400;

/**
 * The resolution to use for a screen. Landscape screens show the film full-bleed (cover), so
 * it is drawn at least as wide as the viewport and as wide as 16:9 of its height; portrait
 * screens letterbox it to the viewport width.
 */
export function filmHeightFor(screen: {
	width: number;
	height: number;
	dpr: number;
	landscape: boolean;
}): 720 | 1080 {
	const drawn = screen.landscape ? Math.max(screen.width, (screen.height * 16) / 9) : screen.width;
	return drawn * screen.dpr <= MAX_720_WIDTH ? 720 : 1080;
}

/** The version for this visitor (browser only). */
export async function pickFilmVariant(): Promise<FilmVariant> {
	const height = filmHeightFor({
		width: window.innerWidth,
		height: window.innerHeight,
		dpr: window.devicePixelRatio || 1,
		landscape: window.matchMedia('(min-aspect-ratio: 5/4)').matches
	});
	const [av1, avc] = VARIANTS.filter((v) => v.height === height);
	return (await decodesInHardware(av1)) ? av1.id : avc.id;
}

async function decodesInHardware(variant: (typeof VARIANTS)[number]): Promise<boolean> {
	if (!document.createElement('video').canPlayType(variant.type)) return false;
	try {
		const info = await navigator.mediaCapabilities.decodingInfo({
			type: 'file',
			video: {
				contentType: variant.type,
				width: (variant.height * 16) / 9,
				height: variant.height,
				framerate: 24,
				bitrate: variant.mbps * 1_000_000
			}
		});
		// powerEfficient means a hardware decoder: fast seeks, and no drain on phone batteries.
		return info.supported && info.smooth && info.powerEfficient;
	} catch {
		return false;
	}
}

/** Index of the segment that holds a film time. */
export function segmentAt(time: number): number {
	for (let i = SEGMENTS.length - 1; i > 0; i--) if (time >= SEGMENTS[i].start) return i;
	return 0;
}

/** Time within its segment for a film time, clamped to the segment's last frame. */
export function segmentTime(time: number, index: number): number {
	const { start, end } = SEGMENTS[index];
	return Math.min(Math.max(time - start, 0), end - start - 1 / (2 * FPS));
}

/** Download order: the segment needed now first, then onwards, then any earlier ones. */
export function loadOrder(time: number): number[] {
	const first = segmentAt(time);
	const all = SEGMENTS.map((_, i) => i);
	return [...all.slice(first), ...all.slice(0, first).reverse()];
}

/** Seconds of film that play while the hero and the process introduction scroll past. */
export const HERO_SPAN = 3;

/** Film window (seconds) for each Sanity process stage. */
export const STAGE_WINDOWS: Record<string, readonly [number, number]> = {
	design: [HERO_SPAN, 7.25], // the wireframe house standing on the empty plot
	approvals: [7.25, 10.25], // wireframe fades, the plot is marked out
	foundation: [10.25, 12.5], // footings and ground-floor columns
	structure: [10.25, 19.5], // footings → full concrete frame (includes foundation unless that has its own step)
	envelope: [19.5, 30], // brick walls go up
	finishes: [30, 37], // cladding, louvers, gates; the camera moves in to the balcony
	aftercare: [37, 41], // pull back to dusk as the lights come on
	handover: [41, FILM.duration] // the family walks up to the gate, then the finished house
};

/** Stills taken from the film, used for reduced motion / data saver instead of scrubbing. */
export const STILLS = [
	{ src: '/hero/stage-0.jpg', at: 0.5 },
	{ src: '/hero/stage-1.jpg', at: 6 },
	{ src: '/hero/stage-2.jpg', at: 9.5 },
	{ src: '/hero/stage-3.jpg', at: 19 },
	{ src: '/hero/stage-4.jpg', at: 29.5 },
	{ src: '/hero/stage-5.jpg', at: 36.5 },
	{ src: '/hero/stage-6.jpg', at: 40.5 },
	{ src: '/hero/stage-7.jpg', at: 42.5 }
] as const;

export type FilmWindow = readonly [number, number];

/**
 * Film windows for the process steps, in order. Each step starts where its stage starts in
 * STAGE_WINDOWS and runs until the next step begins, so the film plays continuously even when
 * Sanity leaves a stage out (e.g. no Aftercare step: Finishes plays on through the dusk
 * scene instead of the film jumping to the handover). The first step picks up where the hero
 * leaves off. Steps without a known stage, or in an order that would run the film backwards,
 * share the film evenly. When a separate "foundation" step exists, "structure" starts after it.
 */
export function stepWindows(stages: readonly (string | undefined)[]): FilmWindow[] {
	const n = stages.length;
	if (!n) return [];
	const even = (i: number) => HERO_SPAN + (i * (FILM.duration - HERO_SPAN)) / n;
	const hasFoundation = stages.includes('foundation');
	const known = (s: string | undefined) => (s && STAGE_WINDOWS[s] ? STAGE_WINDOWS[s] : undefined);
	let starts = stages.map((s, i) =>
		s === 'structure' && hasFoundation ? STAGE_WINDOWS.foundation[1] : (known(s)?.[0] ?? even(i))
	);
	const ordered = starts.every((t, i) => i === 0 || t > starts[i - 1]);
	if (!ordered) starts = stages.map((_, i) => even(i));
	starts[0] = HERO_SPAN;
	// The last step ends where its own stage ends (Finishes stops before dusk), or at
	// the end of the film.
	const last = (ordered && known(stages[n - 1])?.[1]) || FILM.duration;
	return starts.map((a, i) => [a, i + 1 < n ? starts[i + 1] : Math.max(last, a)]);
}

/** A scroll position (px from the top of the document) and the film time it shows. */
export type Anchor = readonly [y: number, time: number];

/**
 * Pins the film to the page: the top of the story shows the first frame, each step starts its
 * window as it reaches the reading line, and the film ends just as the stage scrolls away. The
 * film moves steadily in between, so every bit of scrolling through the story moves the picture.
 */
export function scrollAnchors(layout: {
	/** Scroll position where the story starts. */
	top: number;
	/** Scroll position of the last frame: where the sticky stage lets go. */
	end: number;
	/** Scroll position at which each step becomes the active one. */
	steps: readonly number[];
	windows: readonly FilmWindow[];
}): Anchor[] {
	const { top, steps, windows } = layout;
	const anchors: Anchor[] = [[top, 0]];
	steps.forEach((y, i) => {
		if (windows[i]) anchors.push([Math.max(y, anchors[i][0] + 1), windows[i][0]]);
	});
	const last = windows.at(-1)?.[1] ?? HERO_SPAN;
	anchors.push([Math.max(layout.end, anchors[anchors.length - 1][0] + 1), last]);
	return anchors;
}

/** Film time (seconds) at a scroll position. */
export function filmTimeAt(y: number, anchors: readonly Anchor[]): number {
	if (y <= anchors[0][0]) return anchors[0][1];
	for (let i = 1; i < anchors.length; i++) {
		const [y1, t1] = anchors[i];
		if (y < y1) {
			const [y0, t0] = anchors[i - 1];
			return t0 + ((t1 - t0) * (y - y0)) / (y1 - y0);
		}
	}
	return anchors[anchors.length - 1][1];
}

/** The still closest to a film time. */
export function stillAt(time: number): string {
	let best: (typeof STILLS)[number] = STILLS[0];
	for (const s of STILLS) if (Math.abs(s.at - time) < Math.abs(best.at - time)) best = s;
	return best.src;
}
