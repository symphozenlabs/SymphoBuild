/**
 * Scrubs the construction film: `seek(time)` is called with the film time for the current scroll
 * position, and the player glides the picture there.
 *
 * Two copies of the film are stacked. The preview (a lighter 720p) loads a step ahead, so the
 * picture moves with the page from the first scroll. The HD copy sits on top and is what visitors
 * see as soon as a part has downloaded; the preview only fills in while HD is still on its way or
 * falls far behind a very fast scroll. Each copy is a set of stage-sized segments, one
 * <video> per segment, downloaded into memory so a seek never waits on the network.
 */
import {
	type FilmVariant,
	SEGMENTS,
	loadOrder,
	pickFilmVariant,
	previewSrc,
	segmentAt,
	segmentSrc,
	segmentTime
} from './hero-film';

/** Time constant of the glide towards the scroll position (ms). */
const EASE_MS = 90;
/** Jump instead of gliding when the page moved further than this (anchor links, End key). */
const JUMP = 8;
/** Half a frame: closer than this counts as showing the right frame. */
const EXACT = 1 / 48;
/** HD appears once it is this close to the right frame, and stays until it falls this far behind.
 *  Generous on purpose: a sharp frame a moment late looks better than a soft one on time. */
const HD_IN = 0.2;
const HD_OUT = 0.6;

type Layer = {
	videos: HTMLVideoElement[];
	/** Segments that can be seeked. */
	ready: boolean[];
	/** Segments downloaded, downloading or given up on. */
	claimed: boolean[];
	/** Time of the frame each video is actually showing (currentTime runs ahead during a seek). */
	at: number[];
	/** Segment on screen, -1 = none. */
	shown: number;
	/** Fade in over this many ms. */
	fade: number;
};

export type FilmPlayer = {
	/** Glide to a film time. */
	seek(time: number): void;
	/** Stop decoding and downloading while the story is off screen. */
	setVisible(visible: boolean): void;
	destroy(): void;
};

export function createFilmPlayer(opts: {
	preview: HTMLVideoElement[];
	hd: HTMLVideoElement[];
	/** Film time to start from. */
	start: number;
	/** True while the part of the film needed has not downloaded yet (show a still meanwhile). */
	onwaiting: (waiting: boolean) => void;
}): FilmPlayer {
	const layer = (videos: HTMLVideoElement[], fade: number): Layer => ({
		videos,
		ready: [],
		claimed: [],
		at: [],
		shown: -1,
		fade
	});
	const preview = layer(opts.preview, 0);
	const hd = layer(opts.hd, 180);
	const connection = (navigator as Navigator & { connection?: { effectiveType?: string } })
		.connection;
	const slow = /2g|3g/.test(connection?.effectiveType ?? '');
	// iOS only paints seeked frames once the element has played; nothing else needs priming.
	const touch = navigator.maxTouchPoints > 0;

	let target = opts.start;
	let shown = opts.start;
	let visible = true;
	let disposed = false;
	let waiting = true;
	let raf = 0;
	let last = 0;
	let variant: FilmVariant | undefined;
	const urls: string[] = [];
	const aborter = new AbortController();
	const { signal } = aborter;

	/* ── Picture ──────────────────────────────────────────────────────────────── */

	function show(l: Layer, seg: number) {
		if (l.shown === seg) return;
		const before = l.videos[l.shown];
		const next = l.videos[seg];
		// Fade only from nothing: segment changes are continuous footage and must not dip.
		if (next) {
			next.style.transition = l.fade && !before ? `opacity ${l.fade}ms ease-out` : 'none';
			next.style.opacity = '1';
		}
		if (before) {
			before.style.transition = 'none';
			before.style.opacity = '0';
		}
		l.shown = seg;
	}

	/** Ask a layer for the frame at `shown`; returns how far off its current frame is. */
	function chase(l: Layer, seg: number, move: boolean): number {
		const v = l.videos[seg];
		if (!l.ready[seg] || !v) return Infinity;
		const t = segmentTime(shown, seg);
		// One seek at a time: queued seeks are what make scrubbing lag.
		if (move && !v.seeking && Math.abs(v.currentTime - t) > EXACT / 2) v.currentTime = t;
		return Math.abs((l.at[seg] ?? Infinity) - t);
	}

	/** Park the next segment on its joining frame as a boundary approaches. */
	function parkNeighbour(l: Layer, seg: number) {
		const { start, end } = SEGMENTS[seg];
		const near = shown > end - 0.8 ? seg + 1 : shown < start + 0.8 ? seg - 1 : -1;
		const v = l.videos[near];
		if (!v || !l.ready[near] || v.seeking) return;
		const join = near > seg ? 0 : segmentTime(Infinity, near);
		if (Math.abs(v.currentTime - join) > EXACT) v.currentTime = join;
	}

	function tick(now: number) {
		raf = 0;
		if (!visible || disposed) return;
		const dt = Math.min(now - last, 50);
		last = now;
		const gap = target - shown;
		shown =
			Math.abs(gap) < EXACT || Math.abs(gap) > JUMP
				? target
				: shown + gap * (1 - Math.exp(-dt / EASE_MS));
		const seg = segmentAt(shown);

		// With HD on screen the preview rests, leaving the decoder to HD.
		const previewOff = chase(preview, seg, hd.shown !== seg || Math.abs(target - shown) > 0.8);
		const hdOff = chase(hd, seg, true);

		// A segment takes over once it is near the right frame, then holds through its own seeks.
		const previewOk = preview.shown === seg || previewOff < 0.25;
		const hdOk = preview.ready[seg]
			? hdOff < (hd.shown === seg ? HD_OUT : HD_IN)
			: hd.ready[seg] && (hd.shown === seg || hdOff < 0.25);
		if (preview.ready[seg] && previewOk) show(preview, seg);
		if (hdOk) {
			show(hd, seg);
			if (!preview.ready[seg]) show(preview, -1);
		} else if (preview.shown === seg) show(hd, -1);

		parkNeighbour(preview, seg);
		parkNeighbour(hd, seg);

		const onScreen = preview.shown === seg || hd.shown === seg;
		const loaded = preview.ready[seg] || hd.ready[seg];
		if (onScreen || !loaded) setWaiting(!onScreen);

		const off = hd.ready[seg] ? hdOff : previewOff;
		if (shown !== target || (loaded && off > EXACT / 2)) wake();
		pump();
	}

	function wake() {
		if (raf || !visible || disposed) return;
		raf = requestAnimationFrame(tick);
	}

	function setWaiting(next: boolean) {
		if (next === waiting) return;
		waiting = next;
		opts.onwaiting(next);
	}

	/* ── Downloads ────────────────────────────────────────────────────────────── */

	/*
	 * Two lanes run side by side: the preview, and HD for the parts around the visitor. HD waits
	 * until the preview is ready here and one part ahead, and an HD download for a part the
	 * visitor has already left is dropped, so a fast scroll never outruns the picture.
	 */
	let previewBusy = false;
	let hdJob: { seg: number; aborter: AbortController } | undefined;

	function pump() {
		if (disposed) return;
		const order = loadOrder(target);
		const near = order.slice(0, 2);
		if (!previewBusy) {
			const seg = order.find((i) => !preview.claimed[i] && !hd.ready[i]);
			if (seg !== undefined) void loadPreview(seg);
		}
		if (hdJob && !near.includes(hdJob.seg)) hdJob.aborter.abort();
		// HD is heavy: only fetch it on a decent connection, while the story is on screen.
		if (hdJob || slow || !visible) return;
		if (!near.every((i) => preview.claimed[i] || hd.ready[i])) return;
		const seg = (preview.claimed.filter(Boolean).length === SEGMENTS.length ? order : near).find(
			(i) => !hd.claimed[i]
		);
		if (seg !== undefined) void loadHd(seg);
	}

	async function loadPreview(seg: number) {
		previewBusy = true;
		preview.claimed[seg] = true;
		const src = await download(previewSrc(seg), signal, 'high');
		previewBusy = false;
		if (disposed) return;
		void attach(preview, seg, src ?? previewSrc(seg));
		pump();
	}

	async function loadHd(seg: number) {
		const job = (hdJob = { seg, aborter: new AbortController() });
		hd.claimed[seg] = true;
		variant ??= await pickFilmVariant();
		const url = segmentSrc(variant, seg);
		const src = await download(url, job.aborter.signal, 'low');
		hdJob = undefined;
		if (disposed) return;
		if (src) void attach(hd, seg, src);
		// Dropped on purpose: fetch it again if the visitor comes back. Failed: stream it instead.
		else if (job.aborter.signal.aborted) hd.claimed[seg] = false;
		else void attach(hd, seg, url);
		pump();
	}

	/** Download a file into memory; undefined if that fails. */
	async function download(
		url: string,
		abort: AbortSignal,
		priority: 'high' | 'low'
	): Promise<string | undefined> {
		try {
			const res = await fetch(url, { signal: abort, priority });
			if (!res.ok || !res.body) throw new Error(`film ${res.status}`);
			// Read the body as a stream: some browsers fail one-shot reads of large bodies.
			const reader = res.body.getReader();
			const chunks: BlobPart[] = [];
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				chunks.push(value as Uint8Array<ArrayBuffer>);
			}
			const blob = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
			urls.push(blob);
			return blob;
		} catch {
			return undefined;
		}
	}

	async function attach(l: Layer, seg: number, src: string) {
		const v = l.videos[seg];
		if (!v) return;
		await new Promise<void>((resolve) => {
			v.addEventListener('loadeddata', () => resolve(), { once: true, signal });
			v.addEventListener('error', () => resolve(), { once: true, signal });
			v.preload = 'auto';
			v.src = src;
		});
		if (disposed || v.error) return;
		if (touch) {
			// Never wait on play() alone: browsers can leave it pending for a video nobody sees yet.
			const played = v.play();
			played?.catch(() => {});
			await Promise.race([played, new Promise((r) => setTimeout(r, 400))]).catch(() => {});
			if (disposed) return;
			v.pause();
		}
		l.at[seg] = v.currentTime;
		v.addEventListener(
			'seeked',
			() => {
				l.at[seg] = v.currentTime;
				wake();
			},
			{ signal }
		);
		l.ready[seg] = true;
		// Phones get 720p, which seeks quickly by itself: free the preview's decoder and memory.
		if (l === hd && variant?.startsWith('720') && preview.ready[seg]) retirePreview(seg);
		wake();
	}

	/** Drop a preview segment once its HD version is on screen (or not needed right now). */
	function retirePreview(seg: number) {
		const drop = () => {
			if (disposed) return;
			if (preview.shown === seg && hd.shown !== seg) return void setTimeout(drop, 400);
			preview.ready[seg] = false;
			if (preview.shown === seg) show(preview, -1);
			unload(preview.videos[seg]);
		};
		setTimeout(drop, 400);
	}

	function unload(v: HTMLVideoElement | undefined) {
		if (!v) return;
		v.removeAttribute('src');
		v.load();
	}

	pump();

	return {
		seek(time) {
			target = time;
			if (!raf) last = performance.now();
			wake();
		},
		setVisible(next) {
			visible = next;
			if (next) {
				last = performance.now();
				wake();
				pump();
			}
		},
		destroy() {
			disposed = true;
			cancelAnimationFrame(raf);
			aborter.abort();
			hdJob?.aborter.abort();
			for (const v of [...preview.videos, ...hd.videos]) unload(v);
			for (const url of urls) URL.revokeObjectURL(url);
		}
	};
}
