/**
 * The client's projects, built from the pictures they supplied. Only what the pictures show is
 * stated: locations, dates, areas and prices are left out until the client provides them.
 */
import { body, img, k, p, refs, seo, slug } from './helpers.ts';
import type { PhotoName, SeedDoc } from './helpers.ts';

const gallery = (...names: PhotoName[]) => names.map((name) => ({ ...img(name), _key: k() }));

/** Keeps the left edge (the firm's mark) when a dusk view is slightly wider than its day view. */
const DUSK_HOTSPOT = { _type: 'sanity.imageHotspot', x: 0, y: 0.5, width: 0.5, height: 1 };

type ProjectInput = {
	id: string;
	title: string;
	/** Whether the pictures are design views (renders) or photographs of finished work. */
	mediaKind: 'design' | 'built';
	status?: 'upcoming' | 'ongoing' | 'completed' | 'ready';
	propertyType: 'apartment' | 'villa' | 'gatedCommunity' | 'commercial' | 'plotted';
	featured?: boolean;
	order: number;
	tagline: string;
	overview: string[];
	highlights: string[];
	cover: PhotoName;
	dusk?: PhotoName;
	gallery: PhotoName[];
	related: string[];
};

function project(i: ProjectInput): SeedDoc {
	return {
		_id: `project.${i.id}`,
		_type: 'project',
		title: i.title,
		slug: slug(i.id),
		mediaKind: i.mediaKind,
		...(i.status ? { status: i.status } : {}),
		propertyType: i.propertyType,
		featured: i.featured ?? false,
		order: i.order,
		tagline: i.tagline,
		overview: body(...i.overview.map((text) => p(text))),
		highlights: i.highlights,
		coverImage: img(i.cover),
		...(i.dusk ? { coverDusk: { ...img(i.dusk), hotspot: DUSK_HOTSPOT } } : {}),
		gallery: gallery(...i.gallery),
		showInventory: false,
		relatedProjects: refs(i.related.map((id) => `project.${id}`)),
		seo: seo(`${i.title} — Spacecraft Associates`, i.tagline)
	};
}

export const projects: SeedDoc[] = [
	project({
		id: 'dr-ramya-residence',
		title: 'Dr. Ramya Residence',
		mediaKind: 'design',
		propertyType: 'villa',
		featured: true,
		order: 1,
		tagline:
			'A white corner home with slate and timber outside, and a double-height living room at its centre.',
		overview: [
			'The street face is a composition of white planes, slate cladding and timber panels, with a deep balcony over the entrance.',
			'Inside, a double-height living room links both floors. A glass-railed stair and upper gallery look down on it, under coved ceilings finished in timber.'
		],
		highlights: [
			'Double-height living room with an upper gallery',
			'Glass and timber staircase',
			'Slate, timber and white render facade',
			'Coved ceilings with timber insets'
		],
		cover: 'ramya_exterior_day',
		dusk: 'ramya_exterior_dusk',
		gallery: [
			'ramya_living_tall',
			'ramya_gallery',
			'ramya_living_stair',
			'ramya_bedroom_tv',
			'ramya_bedroom',
			'ramya_guest_tv',
			'ramya_guest',
			'ramya_exterior_dusk'
		],
		related: ['ramanan-residence', 'vijay-residence', 'double-height-home']
	}),
	project({
		id: 'ramanan-residence',
		title: 'Ramanan Residence',
		mediaKind: 'design',
		propertyType: 'villa',
		featured: true,
		order: 2,
		tagline:
			'A terraced villa of vertical louvres and planted edges, with bedrooms and dining studied in several finishes.',
		overview: [
			'Terraces step back across the front of the house, screened by vertical louvres and softened with planting. An entrance court in patterned paving leads to a covered porch.',
			'The interiors were studied in more than one finish: walnut and oak for the bedrooms, and three treatments of the dining wall.'
		],
		highlights: [
			'Stacked terraces with planted edges',
			'Window seats built into the wardrobes',
			'Three studied finishes for the dining wall',
			'Pooja unit with lattice screens'
		],
		cover: 'ramanan_exterior',
		gallery: [
			'ramanan_driveway',
			'ramanan_bedroom_walnut',
			'ramanan_dining_timber',
			'ramanan_pooja',
			'ramanan_bedroom_oak',
			'ramanan_tv_wall',
			'ramanan_study',
			'ramanan_window_seat',
			'ramanan_wardrobe_oak',
			'ramanan_dining_texture',
			'ramanan_dining_white'
		],
		related: ['dr-ramya-residence', 'vijay-residence', 'curved-stair-home']
	}),
	project({
		id: 'vijay-residence',
		title: 'Vijay Residence',
		mediaKind: 'design',
		propertyType: 'villa',
		featured: true,
		order: 3,
		tagline:
			'A three-storey home with an open marble hall, a brass-railed stairwell and a different character in every bedroom.',
		overview: [
			'The front is a tall, narrow composition of framed windows around a red jaali panel, lit from the side at night.',
			'The main floor is one open hall: living, dining and stairwell share a marble floor, with timber walls, a lit Ganesha panel and a cascading chandelier marking each part.'
		],
		highlights: [
			'Open living and dining hall',
			'Brass and timber stairwell with a cascading chandelier',
			'Island kitchen with a breakfast counter',
			'Individually designed bedrooms'
		],
		cover: 'vijay_exterior_day',
		dusk: 'vijay_exterior_dusk',
		gallery: [
			'vijay_living',
			'vijay_dining',
			'vijay_kitchen',
			'vijay_living_sofa',
			'vijay_living_tv',
			'vijay_stairwell',
			'vijay_ganesha',
			'vijay_living_wide',
			'vijay_living_dining',
			'vijay_living_corner',
			'vijay_open_plan',
			'vijay_dining_table',
			'vijay_dining_arch',
			'vijay_crockery',
			'vijay_stair_railing',
			'vijay_kitchen_low',
			'vijay_utility',
			'vijay_master',
			'vijay_suite',
			'vijay_suite_bed',
			'vijay_suite_chair',
			'vijay_suite_mirror',
			'vijay_kids',
			'vijay_kids_wardrobe',
			'vijay_kids_desk',
			'vijay_kids_tv',
			'vijay_closet',
			'vijay_bedroom'
		],
		related: ['dr-ramya-residence', 'ramanan-residence', 'curved-stair-home']
	}),
	project({
		id: 'curved-stair-home',
		title: 'Curved-Stair Home',
		mediaKind: 'built',
		status: 'completed',
		propertyType: 'villa',
		order: 4,
		tagline:
			'A home built around a curved glass staircase, with a ceiling shaped like a guitar over one of its bedrooms.',
		overview: [
			'A curved stair in timber, steel and glass rises through a double-height marble hall, with the kitchen opening straight onto it.',
			'Each ceiling was drawn for its room: backlit panels in the living room, a lattice square in one bedroom and an edge-lit timber guitar in another. The photographs below show the work going in and the finished rooms.'
		],
		highlights: [
			'Curved glass and timber staircase',
			'Edge-lit guitar ceiling',
			'Backlit jaali pillar and ceiling panels',
			'Open kitchen on the double-height hall'
		],
		cover: 'curved_kitchen_hall',
		gallery: [
			'curved_guitar',
			'curved_kitchen',
			'curved_pillar',
			'curved_living_ceiling',
			'curved_fan_ceiling',
			'curved_door',
			'curved_room',
			'curved_mirror'
		],
		related: ['double-height-home', 'office-interior', 'vijay-residence']
	}),
	project({
		id: 'double-height-home',
		title: 'Double-Height Home',
		mediaKind: 'built',
		status: 'completed',
		propertyType: 'villa',
		order: 5,
		tagline:
			'Teak, glass and grey marble around a double-height living room, photographed after the family moved in.',
		overview: [
			'A floating granite stair with a glass railing climbs beside a timber-panelled TV wall, up to a bridge that overlooks the living room.',
			'Teak windows and doors, sliding wardrobes and a long modular kitchen carry the same few materials through every room.'
		],
		highlights: [
			'Floating granite stair with glass railing',
			'Teak windows and main door',
			'Modular kitchen with a full-height splashback',
			'Timber-framed lit ceiling coffers'
		],
		cover: 'marble_tv_wall',
		gallery: [
			'marble_living',
			'marble_stair',
			'marble_kitchen',
			'marble_dining',
			'marble_door',
			'marble_bedroom',
			'marble_wardrobe',
			'marble_kitchen_wide',
			'marble_ceiling',
			'marble_void',
			'marble_lights'
		],
		related: ['curved-stair-home', 'dr-ramya-residence', 'ramanan-residence']
	}),
	project({
		id: 'office-interior',
		title: 'Office Interior',
		mediaKind: 'built',
		status: 'completed',
		propertyType: 'commercial',
		order: 6,
		tagline:
			'An open office in green and white with hand-drawn murals, cabins, a meeting room and a visitors’ lounge.',
		overview: [
			'Workstations run the length of an open floor, with painted murals on the walls and colour carried across the beams.',
			'Cabins, a granite-topped meeting table and a leather lounge give the quieter rooms their own warmer palette.'
		],
		highlights: [
			'Open floor of custom workstations',
			'Painted wall graphics throughout',
			'Director’s cabin and meeting room',
			'Visitors’ lounge'
		],
		cover: 'office_floor',
		gallery: [
			'office_cabin',
			'office_meeting',
			'office_passage',
			'office_lounge',
			'office_team_room',
			'office_desk'
		],
		related: ['curved-stair-home', 'double-height-home', 'dr-ramya-residence']
	})
];

/** The same home before and after: the ceilings, wardrobes and stair going in, then finished. */
export const projectUpdates: SeedDoc[] = [
	{
		_id: 'update.curved-stair-1',
		_type: 'projectUpdate',
		project: { _type: 'reference', _ref: 'project.curved-stair-home' },
		title: 'Joinery, stair and ceilings going in',
		date: '2021-12-22',
		stage: 'finishes',
		summary:
			'Wardrobes and units are fixed with their protective film still on, the curved stair is in place and the ceilings are waiting for paint.',
		images: gallery(
			'curved_site_stair',
			'curved_site_wardrobe',
			'curved_site_ceiling',
			'curved_site_tv',
			'curved_site_panel',
			'curved_site_vanity'
		)
	},
	{
		_id: 'update.curved-stair-2',
		_type: 'projectUpdate',
		project: { _type: 'reference', _ref: 'project.curved-stair-home' },
		title: 'Finished and lit',
		date: '2022-02-12',
		stage: 'handover',
		summary: 'The same rooms with the film off, the paint done and every ceiling light on.',
		images: gallery('curved_guitar', 'curved_living_ceiling', 'curved_pillar')
	}
];
