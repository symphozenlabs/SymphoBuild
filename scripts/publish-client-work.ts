/**
 * Publishes the client's projects and photos from the bundled content
 * (src/lib/server/demo/seed + static/work) to the Sanity dataset in `.env`.
 *
 *   node --env-file=.env scripts/publish-client-work.ts            # show what would change
 *   node --env-file=.env scripts/publish-client-work.ts --apply    # back up, upload, publish
 *
 * It replaces all projects, construction updates and gallery images, and sets only the
 * fields listed in FIELDS on other documents. Contact details, leads, testimonial text and
 * everything else stay as they are. All document changes go through in one transaction.
 */
import { createReadStream, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@sanity/client';
import { seedDocuments } from '../src/lib/server/demo/seed/index.ts';

type Doc = { _id: string; _type: string; _rev?: string; [key: string]: unknown };

/** Documents replaced as a whole; ones that are no longer in the bundled content are deleted. */
const REPLACED = ['project', 'projectUpdate', 'galleryItem'];
/** Single documents to delete: a post about a sample project. */
const REMOVED = ['post.tamarind-court-slab-nine'];
/** Fields taken from the bundled content on documents that are otherwise left alone. */
const FIELDS: Record<string, string[]> = {
	siteSettings: ['seo'],
	navigation: ['main'],
	homePage: [
		'hero',
		'about',
		'projectsHeading',
		'projectsIntro',
		'featuredProjects',
		'workHeading',
		'workIntro'
	],
	teamMember: ['photo'],
	testimonial: ['project'],
	service: ['heroImage', 'relatedProjects'],
	blogPost: ['coverImage'],
	'post.cross-ventilation-in-apartments': ['coverImage', 'body'],
	'page.projects': ['hero', 'seo'],
	'page.gallery': ['hero', 'seo'],
	'page.about': ['hero', 'sections'],
	'page.quality-and-specifications': ['hero'],
	'page.for-landowners': ['hero', 'sections']
};

const apply = process.argv.includes('--apply');
const root = resolve(import.meta.dirname, '..');
const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!projectId || !token)
	throw new Error('Set PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN');
const client = createClient({
	projectId,
	dataset: process.env.PUBLIC_SANITY_DATASET || 'production',
	apiVersion: '2025-01-01',
	token,
	useCdn: false,
	perspective: 'raw'
});

const wanted = seedDocuments as Doc[];
const live = await client.fetch<Doc[]>(
	`*[!(_type match "system.*") && !(_type in ["lead", "secret"]) && !(_id in path("secrets.**"))]`
);
const liveById = new Map(live.map((d) => [d._id, d]));

const replaced = wanted.filter((d) => REPLACED.includes(d._type));
const keep = new Set(replaced.map((d) => d._id));
const deleted = live
	.filter(
		(d) =>
			(REPLACED.includes(d._type) && !keep.has(d._id)) ||
			REMOVED.includes(d._id.replace(/^drafts\./, ''))
	)
	.map((d) => d._id);
const patched = wanted.flatMap((d) => {
	const fields = FIELDS[d._id] ?? FIELDS[d._type];
	const current = liveById.get(d._id);
	return fields && current ? [{ doc: d, fields, rev: current._rev! }] : [];
});
const drafts = live.filter(
	(d) => d._id.startsWith('drafts.') && patched.some((p) => `drafts.${p.doc._id}` === d._id)
);

/** Every bundled photo used by the documents that will be written. */
const photoNames = new Set<string>();
const PHOTO = /^image-demo([A-Za-z0-9_]+)-\d+x\d+-jpg$/;
function walk(value: unknown, visit: (asset: { _ref: string }) => void) {
	if (!value || typeof value !== 'object') return;
	const asset = (value as { asset?: { _ref?: string } }).asset;
	if (asset?._ref) visit(asset as { _ref: string });
	Object.values(value).forEach((v) => walk(v, visit));
}
const outgoing = structuredClone([
	...replaced,
	...patched.map(({ doc, fields }) => Object.fromEntries(fields.map((f) => [f, doc[f]])))
]);
walk(outgoing, (a) => {
	const name = a._ref.match(PHOTO)?.[1];
	if (name) photoNames.add(name);
});

console.log(`Dataset ${projectId}/${client.config().dataset}`);
console.log(`Upload   ${photoNames.size} photos`);
console.log(`Write    ${replaced.length} documents (${REPLACED.join(', ')})`);
console.log(`Delete   ${deleted.length}: ${deleted.join(', ')}`);
for (const { doc, fields } of patched) console.log(`Update   ${doc._id}: ${fields.join(', ')}`);
if (drafts.length)
	console.log(
		`Note     unpublished drafts left as they are: ${drafts.map((d) => d._id).join(', ')}`
	);

if (!apply) {
	console.log('\nNothing was changed. Run again with --apply to publish.');
	process.exit(0);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '').slice(0, 17);
const backup = resolve(root, `assets-src/sanity-backup-before-client-work-${stamp}.json`);
mkdirSync(resolve(root, 'assets-src'), { recursive: true });
writeFileSync(backup, JSON.stringify(live, null, '\t'));
console.log(`\n✓ Backup: ${backup}`);

// Uploading the same file twice returns the same asset, so a failed run can simply be repeated.
const assetIds = new Map<string, string>();
for (const name of photoNames) {
	const asset = await client.assets.upload(
		'image',
		createReadStream(resolve(root, `static/work/${name}.jpg`)),
		{ filename: `${name}.jpg` }
	);
	assetIds.set(name, asset._id);
}
console.log(`✓ Uploaded ${assetIds.size} photos`);

walk(outgoing, (a) => {
	const name = a._ref.match(PHOTO)?.[1];
	if (name) a._ref = assetIds.get(name)!;
});
const tx = client.transaction();
for (const doc of outgoing.slice(0, replaced.length)) tx.createOrReplace(doc as Doc);
patched.forEach(({ doc, fields, rev }, i) => {
	const values = outgoing[replaced.length + i] as Record<string, unknown>;
	const set = Object.fromEntries(
		fields.filter((f) => values[f] != null).map((f) => [f, values[f]])
	);
	const unset = fields.filter((f) => values[f] == null);
	// Fails instead of overwriting if someone edits the document in Studio meanwhile.
	tx.patch(doc._id, { ifRevisionID: rev, set, ...(unset.length ? { unset } : {}) });
});
for (const id of deleted) tx.delete(id);
await tx.commit({ visibility: 'sync' });
console.log('✓ Published');

// The generated pictures (and the sample brochure) that the site used until now. Files nobody
// referenced before are left alone: someone may have uploaded them for later.
const used = new Set<string>();
walk(live, (a) => used.add(a._ref));
const old = [...used];
const unused = await client.fetch<string[]>(
	`*[_id in $old && !(_id in $new) && count(*[references(^._id)]) == 0]._id`,
	{ old, new: [...assetIds.values()] }
);
for (const id of unused) await client.delete(id);
console.log(`✓ Removed ${unused.length} unused old files`);
