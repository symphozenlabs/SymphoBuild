import { cta, img, k, seo, stat, feature, refs } from './helpers.ts';
import type { SeedDoc } from './helpers.ts';

export const siteSettings: SeedDoc = {
	_id: 'siteSettings',
	_type: 'siteSettings',
	siteName: 'Spacecraft Associates',
	tagline: 'Design-led construction & real estate',
	logoText: 'Spacecraft Associates',
	contact: {
		phone: '+919000000000',
		phoneDisplay: '+91 90000 00000',
		email: 'hello@spacecraftassociates.example',
		whatsapp: '919000000000',
		whatsappMessage:
			'Hello Spacecraft Associates, I would like to know more{context}. Please get in touch.'
	},
	address: {
		line1: '[Demo] 42 Race Course Road',
		line2: 'Near Arts College Junction',
		city: 'Coimbatore',
		state: 'Tamil Nadu',
		postalCode: '641018',
		country: 'IN',
		lat: 11.0003,
		lng: 76.9748
	},
	businessHours: [
		{ _key: k(), days: 'Monday – Saturday', hours: '9:30 am – 6:30 pm' },
		{ _key: k(), days: 'Sunday', hours: 'Site visits by appointment' }
	],
	serviceAreas: ['Coimbatore', 'Tiruppur', 'Pollachi', 'Erode', 'Chennai (select projects)'],
	social: [
		{ _key: k(), platform: 'instagram', url: 'https://www.instagram.com/spacecraft_associates/' },
		{ _key: k(), platform: 'linkedin', url: 'https://www.linkedin.com/' },
		{ _key: k(), platform: 'youtube', url: 'https://www.youtube.com/' },
		{ _key: k(), platform: 'facebook', url: 'https://www.facebook.com/' }
	],
	organization: {
		legalName: 'Spacecraft Associates Private Limited (demo name)',
		foundingYear: 2008,
		priceRange: '₹₹₹'
	},
	features: { enablePlotSales: true, enableUnitInventory: true, showContactDock: true },
	leadForms: {
		consentText:
			'I agree to be contacted by Spacecraft Associates by phone, WhatsApp or email about this enquiry, and I have read the privacy policy.',
		successTitle: 'Thank you — your enquiry is with us.',
		successMessage:
			'A member of our client team will call you within one working day. If it is urgent, message us on WhatsApp.',
		interestOptions: [
			'Apartment',
			'Villa / independent house',
			'Plot',
			'Commercial space',
			'Build on my land',
			'Architecture & planning',
			'Interior design',
			'Plan approvals',
			'Joint venture / landowner',
			'Something else'
		],
		budgetOptions: [
			'Under ₹50 lakh',
			'₹50 lakh – ₹1 crore',
			'₹1 – ₹2 crore',
			'₹2 – ₹5 crore',
			'Above ₹5 crore',
			'Not decided yet'
		]
	},
	seo: {
		...seo(
			'Spacecraft Associates — Design-led construction & real estate',
			'Apartments, villas, plots and commercial spaces designed, approved and built by one accountable team. Book a consultation or a site visit with Spacecraft Associates.'
		),
		image: img('ramya_exterior_day')
	}
};

export const navigation: SeedDoc = {
	_id: 'navigation',
	_type: 'navigation',
	main: [
		{
			_key: k(),
			label: 'Projects',
			href: '/projects',
			description: 'Homes and workplaces, designed and built',
			children: [
				{ _key: k(), label: 'All projects', href: '/projects' },
				{ _key: k(), label: 'Residences', href: '/projects?type=villa' },
				{ _key: k(), label: 'Commercial interiors', href: '/projects?type=commercial' },
				{ _key: k(), label: 'Photo gallery', href: '/gallery' }
			]
		},
		{
			_key: k(),
			label: 'Services',
			href: '/services',
			description: 'Design, approvals, construction and advisory',
			children: [
				{ _key: k(), label: 'Turnkey construction', href: '/services/turnkey-construction' },
				{ _key: k(), label: 'Architectural planning', href: '/services/architectural-planning' },
				{ _key: k(), label: 'Interior design', href: '/services/interior-design' },
				{ _key: k(), label: 'Plan approvals', href: '/services/plan-approvals' },
				{ _key: k(), label: 'All services', href: '/services' }
			]
		},
		{
			_key: k(),
			label: 'Company',
			href: '/about',
			description: 'Who we are and how we build',
			children: [
				{ _key: k(), label: 'About Spacecraft Associates', href: '/about' },
				{ _key: k(), label: 'Quality & specifications', href: '/quality-and-specifications' },
				{ _key: k(), label: 'For landowners', href: '/for-landowners' },
				{ _key: k(), label: 'Gallery', href: '/gallery' }
			]
		},
		{
			_key: k(),
			label: 'Resources',
			href: '/insights',
			description: 'Guides and notes for buyers',
			children: [
				{ _key: k(), label: 'Insights', href: '/insights' },
				{ _key: k(), label: "Buyer's guide", href: '/buyers-guide' }
			]
		},
		{ _key: k(), label: 'Contact', href: '/contact' }
	],
	headerCta: cta('Book a consultation', '/contact#consultation', 'primary', 'consultation')
};

export const footer: SeedDoc = {
	_id: 'footer',
	_type: 'footer',
	statement:
		'Buildings drawn with care, built with conviction, and handed over with every document in order.',
	columns: [
		{
			_key: k(),
			title: 'Explore',
			links: [
				{ _key: k(), label: 'Projects', href: '/projects' },
				{ _key: k(), label: 'Services', href: '/services' },
				{ _key: k(), label: 'Gallery', href: '/gallery' },
				{ _key: k(), label: 'Insights', href: '/insights' }
			]
		},
		{
			_key: k(),
			title: 'Company',
			links: [
				{ _key: k(), label: 'About', href: '/about' },
				{ _key: k(), label: 'Quality & specifications', href: '/quality-and-specifications' },
				{ _key: k(), label: 'For landowners', href: '/for-landowners' },
				{ _key: k(), label: "Buyer's guide", href: '/buyers-guide' },
				{ _key: k(), label: 'Contact', href: '/contact' }
			]
		}
	],
	legalLinks: [
		{ _key: k(), label: 'Privacy policy', href: '/privacy-policy' },
		{ _key: k(), label: 'Terms of use', href: '/terms' }
	],
	disclaimer:
		'Images, plans and renderings are representative and for illustration only. Project approval and RERA registration numbers are listed on each project page. Prices exclude registration, stamp duty and applicable taxes unless stated.',
	instagram: {
		show: true,
		heading: 'Follow the build, frame by frame',
		intro: 'Pours, walkthroughs and handovers from our sites, posted as they happen.'
	}
};

export const homePage: SeedDoc = {
	_id: 'homePage',
	_type: 'homePage',
	hero: {
		eyebrow: 'Premium residential construction & architectural design',
		headline: 'Thoughtfully designed. Precisely built.',
		intro:
			'We specialize in creating distinctive residences through thoughtful architectural design, engineering expertise, and carefully coordinated construction.',
		primaryCta: cta('Explore residential projects', '/projects', 'primary'),
		secondaryCta: cta(
			'Discuss your dream home',
			'/contact#consultation',
			'secondary',
			'consultation'
		),
		mediaMode: 'scene',
		image: img('ramya_exterior_dusk'),
		coordinatesLabel: '11.0003° N · 76.9748° E'
	},
	about: {
		eyebrow: 'About Spacecraft Associates',
		heading: 'Space for future.',
		intro:
			'From personalized homes to premium villas, we bring design and execution together to create spaces built around your vision.',
		cta: cta('More about us', '/about', 'ghost'),
		focusAreas: [
			{
				_type: 'focusArea',
				_key: k(),
				label: 'Residential',
				title: 'Homes that reflect your vision',
				text: 'Every home deserves a design that is personal, purposeful, and built to last.\n\nAt Spacecraft Associates, we combine architectural creativity with practical construction knowledge to guide your project from concept to completion.',
				image: img('ramanan_exterior'),
				cta: cta('Explore residential projects', '/projects', 'ghost')
			},
			{
				_type: 'focusArea',
				_key: k(),
				label: 'Commercial',
				title: 'Commercial spaces that make an impression',
				text: 'We design distinctive commercial environments that bring together architecture, brand identity, functionality, and visual impact.\n\nFrom retail facades and showrooms to restaurants and interior environments, our work transforms commercial spaces into memorable experiences.',
				image: img('office_meeting'),
				cta: cta('View commercial work', '/projects?type=commercial', 'ghost')
			}
		]
	},
	statsHeading: 'A practice measured in handovers, not hoardings.',
	stats: [
		stat(18, 'Years of practice', '+'),
		stat(1240, 'Homes delivered', '+'),
		stat(3.6, 'Million sq ft built', 'M', '', 1),
		stat(9, 'Active projects on site')
	],
	projectsHeading: 'Homes on our drawing board',
	projectsIntro:
		'Three residences designed by our studio, from the street elevation to the last bedroom.',
	workHeading: 'Built and photographed on site.',
	workIntro:
		'Kitchens, ceilings, stairs and joinery from homes and offices we have finished, as our team photographed them.',
	featuredProjects: refs([
		'project.dr-ramya-residence',
		'project.ramanan-residence',
		'project.vijay-residence'
	]),
	servicesHeading: 'One studio, every stage of the build.',
	servicesIntro:
		'Engage us for a single service or the entire journey. Either way, you deal with one team that carries responsibility across design, approvals and construction.',
	pillarsHeading: 'Why owners choose Spacecraft Associates',
	pillarsIntro:
		'Five commitments written into every agreement — and reviewed at every site meeting.',
	pillars: [
		feature(
			'shield-check',
			'Quality you can inspect',
			'Stage-wise inspections, cube-test records and a quality file handed to every owner at possession.'
		),
		feature(
			'eye',
			'Transparent from the first estimate',
			'Itemised BOQs, clearly scoped packages and a progress log you can open any day — no surprise line items at handover.'
		),
		feature(
			'file-check',
			'Approvals handled end-to-end',
			'Our liaison desk prepares, files and follows up planning, building and utility approvals so paperwork never stalls the site.'
		),
		feature(
			'hard-hat',
			'Safety as a site culture',
			'Daily toolbox talks, PPE audits and barricaded work zones — on every site, for every crew.'
		),
		feature(
			'calendar-check',
			'Delivery on a published schedule',
			'Milestone-linked schedules shared at signing, reviewed fortnightly and reported honestly — including when weather intervenes.'
		)
	],
	process: {
		heading: 'From drawing board to door key.',
		intro:
			'Scroll through the seven stages every Spacecraft Associates project moves through. The same team, the same file, from the first line to the final walkthrough.',
		steps: [
			{
				_key: k(),
				stage: 'design',
				title: 'Discover & design',
				duration: '2–4 weeks',
				description:
					'We study the land, the brief and the budget, then develop concept plans, elevations and a walkthrough you can react to.'
			},
			{
				_key: k(),
				stage: 'approvals',
				title: 'Approvals & estimation',
				duration: '4–10 weeks',
				description:
					'Working drawings, structural design and an itemised BOQ are frozen while our liaison desk files and tracks every approval.'
			},
			{
				_key: k(),
				stage: 'structure',
				title: 'Foundation & structure',
				duration: '4–9 months',
				description:
					'Soil-tested foundations, RCC frames and slabs rise under daily engineer supervision, with every pour logged and cube-tested.'
			},
			{
				_key: k(),
				stage: 'envelope',
				title: 'Envelope & services',
				duration: '3–5 months',
				description:
					'Masonry, waterproofing, windows, plumbing and electrical systems close in the building — and are pressure- and load-tested before they are hidden.'
			},
			{
				_key: k(),
				stage: 'finishes',
				title: 'Finishes & quality audit',
				duration: '2–4 months',
				description:
					'Flooring, joinery, paint and landscape are completed, then checked room by room against a structured snag list.'
			},
			{
				_key: k(),
				stage: 'aftercare',
				title: 'Aftercare',
				duration: 'Ongoing',
				description:
					'A defect-liability programme with a named contact, scheduled check-ins and prompt repairs after you move in.'
			},
			{
				_key: k(),
				stage: 'handover',
				title: 'Handover',
				duration: 'Completion day',
				description:
					"Keys, approvals, warranties and an owner's manual, handed over in person with a walkthrough of your new home."
			}
		]
	},
	testimonialsHeading: 'In their words',
	testimonials: refs(['testimonial.1', 'testimonial.2', 'testimonial.3', 'testimonial.4']),
	insightsHeading: 'Notes from the site',
	insightsIntro:
		'Practical writing on building, buying and owning — from the people doing the work.',
	faqHeading: 'Questions we hear every week',
	faqs: refs([
		'faq.general-1',
		'faq.buying-1',
		'faq.construction-1',
		'faq.buying-2',
		'faq.general-2'
	]),
	cta: {
		eyebrow: 'Site visits every day except Sunday',
		heading: 'Walk the site before you sign anything.',
		text: 'Book a consultation at our studio or a guided visit to any ongoing project. We will bring the drawings, the schedule and straight answers.',
		primaryCta: cta('Book a site visit', '/contact#consultation', 'primary', 'consultation'),
		secondaryCta: cta('Chat on WhatsApp', '/contact', 'secondary', 'whatsapp')
	},
	seo: seo(
		'Spacecraft Associates — Design-led construction & real estate in Coimbatore',
		'Apartments, villas, plots and commercial spaces designed, approved and built by one accountable team. Explore projects or book a site visit.'
	)
};
