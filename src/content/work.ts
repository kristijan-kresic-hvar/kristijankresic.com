export type CaseStudy = {
  slug: string;
  client: string;
  title: string;
  tagline: string;
  /** The search-result and share-card description of the case study: 110 to 160 characters, naming the role and the project. */
  description: string;
  /** One line for image captions on the landing wall. */
  short?: string;
  period: string;
  role: string;
  context: string;
  location: string;
  url?: string;
  /** The designer of the project, credited by name with a link to their site. */
  design?: { name: string; href: string };
  stack: string[];
  summary: string;
  highlights: string[];
  outcome?: string;
  /** The screenshot. Absent while a study has none: its page and the links to it then show no picture. */
  image?: { src: string; alt: string; width: number; height: number };
  /** Hotspots on the hero image, in percent of width/height, with the note on what they point at. */
  annotations: Annotation[];
  /**
   * Extra screens for the case-study page, as the alt text of each: `screens[N - 1]` says what
   * /images/work/<slug>-screen-N.webp shows. None of them repeats the opening picture.
   */
  screens: string[];
  /** A picture of what the product replaced, at /images/work/<slug>-before.webp: shown first among the screens, under its label. */
  before?: { alt: string; label: string };
  /** The screens are whole phone captures: shown uncropped, in portrait. */
  phone?: boolean;
  /** A 16:10 plate exists at /images/work/<slug>-plate.webp beside the image. Every featured study has one. */
  plate?: boolean;
  featured: boolean;
};

export type Annotation = { x: number; y: number; title: string; text: string };

export const WORK: CaseStudy[] = [
  {
    slug: 'biocirv',
    client: 'BioCirV',
    title: 'BioCirV Data Portal',
    tagline: 'A public biomass-discovery platform, built from scratch on Next.js 16 / React 19.',
    description: 'Frontend lead on the BioCirV Data Portal, a public biomass-discovery site whose frontend I built from scratch on Next.js 16, React 19 and TypeScript.',
    short: 'Next.js 16 data portal, from scratch',
    period: 'Feb 2026 – Jul 2026',
    role: 'Frontend lead (via Agilno)',
    context: 'Public data platform for the bio-circular economy',
    location: 'California, US',
    url: 'https://biocirv.beamcircular.org',
    design: { name: 'Jaime Miralles', href: 'https://jaimemiralles.ca/' },
    stack: ['Next.js 16 (App Router)', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'TanStack Query', 'React Hook Form', 'Zod', 'Recharts', 'Django REST API'],
    summary:
      'BioCirV is a five-year research initiative in which six institutions collect biomass data in California’s North San Joaquin Valley. The portal makes that data public, so researchers and companies can find feedstocks and compare their properties. I built the discovery UI from a blank repo: search with autocomplete, faceted filters, biomass profiles and analytics dashboards over a Django REST API. I worked with a designer and a backend developer.',
    highlights: [
      'Built the TanStack Query data layer with URL-synced filter state, so every search is a shareable link and results stay cached across navigation.',
      'As the only frontend developer, owned the foundation: the component system, typed forms (React Hook Form + Zod), the Figma-to-code workflow, commit conventions and QA handoff. I also reviewed the frontend work my mentor and the backend developer did.',
      'Responsive and accessible by default: semantic HTML, keyboard navigation, Recharts dashboards with readable fallbacks.',
      'Started the build before the designs were signed off, with the components first.',
    ],
    outcome: 'Shipped as the public face of the platform. The team still builds on that foundation.',
    image: { src: '/images/work/biocirv.webp', alt: 'BioCirV Data Portal discovery page with biomass cards and filters, and the almond hulls biomass profile laid over it: annual production, sugar, moisture and ash figures above two donut charts', width: 1600, height: 1000 },
    annotations: [
      { x: 43, y: 37.5, title: 'Search that suggests as you type', text: 'I built the search as a debounced autocomplete over the Django REST API: it waits for a pause in typing before asking the server, then lists the matching biomass types.' },
      { x: 4.5, y: 36.2, title: 'Every filtered view is a link', text: 'Any search and filter combination can be copied as a link and opens the same results. The state lives in the URL, with TanStack Query caching results and no global store.' },
      { x: 35.75, y: 60, title: 'Component system I owned as lead', text: 'As frontend lead I owned the component system this card comes from, plus typed forms, the Figma-to-code workflow and QA handoff. The team still builds on it.' },
    ],
    screens: [
      'BioCirV almond hulls profile with a photo, key figures and analysis charts',
      'BioCirV discovery results as a sortable table with three filters applied',
      'BioCirV search autocomplete: typing “all” suggests seven biomass types with the matching letters in bold',
      'BioCirV filter panel open beside the results: county, production and composition ranges, with a table and two biomass cards',
      'BioCirV advanced search panel with three groups of criteria: regional production, characterization data and conversion data',
      'BioCirV conversion data: bioconversion with a choice of microbe, enzyme and pre-treatment above a bar chart, and gasification by reactor type above a temperature chart',
      'BioCirV discovery page on a phone: search and filters, biomass cards, then the pagination and footer',
      'BioCirV landing page with a biomass search above a preview of the discovery results',
      'BioCirV landing page further down: the About section beside a map of San Joaquin, Stanislaus and Merced counties',
    ],
    featured: true,
  },
  {
    slug: 'oncallable',
    client: 'OnCallable',
    title: 'OnCallable',
    tagline: 'A hard-coded marketing site moved onto Sanity in about two weeks, so editors publish without a developer.',
    description: 'Frontend developer on OnCallable: I moved a hard-coded marketing site onto Sanity CMS in about two weeks, so editors publish pages without a developer.',
    short: 'Sanity replatform in about two weeks',
    period: 'Jan 2026 – Jul 2026',
    role: 'Frontend developer (via Agilno)',
    context: 'Marketplace connecting customers with service professionals',
    location: 'Canada',
    url: 'https://oncallable.com',
    design: { name: 'Katie Proulx', href: 'https://katieproulx.com/' },
    stack: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Sanity CMS'],
    summary:
      'The marketing site was hard-coded, so every copy change needed a developer deploy. It had around 10 landing pages and 2 legal pages (policy and privacy). I moved it onto Sanity, set up with its own schema types and live-editing preview plugin, so the marketer I worked with ships pages, sections, popups, redirects and A/B tests without a developer. The team was a designer and me.',
    highlights: [
      // \u00a0 (no-break space) keeps the last line from being one word on a wide column.
      'Moved the whole site onto Sanity CMS in about two weeks without a content\u00a0freeze.',
      // \u2060 (word joiner) keeps the code from breaking at its hyphen on narrow columns.
      'Set up search engine optimisation (SEO) and answer-engine optimisation: structured FAQ data (JSON-\u2060LD), per-page metadata and clean URLs.',
      'Zero developer deploys for content since launch.',
    ],
    image: { src: '/images/work/oncallable.webp', alt: 'OnCallable marketing site home page', width: 1600, height: 1000 },
    annotations: [
      { x: 33.5, y: 26, title: 'Hard-coded site, moved in two weeks', text: 'Every line here used to need a developer deploy. I moved the whole site onto Sanity in about two weeks, without a content freeze. Editors have published on their own since launch.' },
      { x: 55, y: 18, title: 'Sections you can reorder and A/B test', text: 'This hero is one of the blocks editors build pages from. Each block is a Sanity schema type with variants, so marketing runs A/B tests, popups and redirects without a developer.' },
      { x: 61.5, y: 6.5, title: 'Set up for search and answer engines', text: 'I gave every page in this menu its own metadata and a clean URL, and published the FAQ as structured data (JSON-\u2060LD).' },
    ],
    screens: [
      'OnCallable page for professionals with four benefits and a map of jobs',
      'OnCallable home page: the frequently asked questions and the eight Ontario cities it serves',
      'OnCallable customer page with a map of professionals and three profile cards',
      'OnCallable home page section with three app screens: booking a job, the fixed price and the matched professional',
      'OnCallable customer page on a phone: the top of the page, the list of services and the app download section',
    ],
    featured: true,
  },
  {
    slug: 'suello',
    client: 'Suello',
    title: 'Suello companion app',
    tagline: 'A React Native app for a Bluetooth smart planter, built from scratch.',
    description: 'Mobile developer on Suello: a React Native app for a Bluetooth smart planter, built from scratch, with a Bluetooth Low Energy connection to a test device.',
    short: 'React Native and a Bluetooth connection',
    period: 'Apr 2025 – Nov 2025',
    role: 'Mobile developer (via Agilno)',
    context: 'IoT startup building a Bluetooth-connected smart planter',
    location: 'Toronto, Canada',
    url: 'https://www.linkedin.com/company/suello/',
    design: { name: 'Jaime Miralles', href: 'https://jaimemiralles.ca/' },
    stack: ['React Native 0.78', 'TypeScript', 'Bluetooth Low Energy'],
    summary:
      'I was the only app developer, working with a designer and a backend developer. I built the companion app from scratch: the Bluetooth Low Energy connection to a test device, authentication, and onboarding with custom animations. The project ended before a hardware prototype was ready, so the app never ran on a real planter.',
    highlights: [
      'Bluetooth Low Energy connection, tested against a test device.',
      'Email and password sign-in and account flows wired to the backend.',
      'Onboarding screens with custom animations.',
    ],
    image: { src: '/images/work/suello.webp', alt: 'Three Suello app screens: adding a plant, the home screen showing a planter as connected, and a plant’s sensor readings', width: 1600, height: 1000 },
    annotations: [
      { x: 52, y: 18.5, title: 'Sign-in and account flows', text: 'The home screen greets a signed-in user. I built authentication and the account flows in React Native and wired them to the backend.' },
      { x: 95.5, y: 72, title: 'Screens built ahead of the hardware', text: 'I built the app’s screens from the designs, and onboarding with custom animations. The sensor tiles show sample readings: the project ended before a hardware prototype was ready.' },
      { x: 49.5, y: 74, title: 'Bluetooth layer, built from scratch', text: 'I built the app’s Bluetooth Low Energy connection and tested it against a test device. It never connected to a real planter.' },
    ],
    screens: [
      'Suello profile screen with settings and help menus',
      'Suello plant screen scrolled down: an insight with Done and Remind me later, care tips by topic and the connected planter',
      'Suello plant screen with a “Needs more light” badge and sensor readings',
    ],
    phone: true,
    featured: true,
  },
  {
    slug: 'vetster',
    client: 'Vetster',
    title: 'Vetster',
    tagline: 'A chat-style Find a vet page and seven public pages on a 24/7 pet-telehealth platform with 100k+ app users.',
    description: 'Full-stack developer on Vetster, a 24/7 pet-telehealth platform with 100k+ app users: a chat-style Find a vet page fed from Laravel and seven public pages.',
    short: 'Vue.js and Laravel, 100k+ app users',
    period: 'Jul 2024 – Apr 2025',
    role: 'Full-stack developer (via Agilno)',
    context: 'Pet-telehealth marketplace',
    location: 'Toronto, Canada',
    url: 'https://vetster.com',
    design: { name: 'Katie Proulx', href: 'https://katieproulx.com/' },
    stack: ['Vue.js', 'Laravel', 'PHP'],
    summary:
      'Vetster connects pet owners with licensed vets over video. I built the Find a vet page, where you pick from offered items such as a category and the page replies like a chat. I wired it to data from the Laravel backend. I also built seven public pages from the designs, with dynamic forms in Vue.js on some of them, and some of the Laravel behind my pages. On my pages I worked with a designer.',
    highlights: [
      'Find a vet page on a live platform with 100k+ app users: a chat-style picker where you choose from offered items, such as a category, and it replies. I wired it to data from the Laravel backend.',
      'Public marketing pages built from the designs: For Vets, Vetster Plus, VetsterRx, Unlimited, offers, Get the app and the page for employers.',
      'Dynamic forms in Vue.js on some of the pages, and some of the Laravel behind my pages.',
      'Worked inside an established codebase with code review.',
    ],
    image: { src: '/images/work/vetster.webp', alt: 'Vetster Find a vet page: a chat-style picker asking what kind of pet needs help, with buttons for dog, cat, bird and other species, and the Vetster Plus page with two plan cards laid over it', width: 1600, height: 1000 },
    annotations: [
      { x: 39.5, y: 43, title: 'Find a vet, a chat-style picker', text: 'On the Find a vet page you pick from offered items, such as a category, and the page replies like a chat. I\u00a0wired it to data from the Laravel backend.' },
      { x: 68.3, y: 63.3, title: 'Seven public pages on a live platform', text: 'I built the Vetster Plus page and six more marketing pages from the designs, inside an established codebase with code review. The platform has 100k+ app users.' },
      { x: 78.6, y: 82.4, title: 'Plan prices for Canada and the US', text: 'The plan prices on this page are dynamic. I\u00a0wired them so they differ for Canada and the US.' },
    ],
    screens: [
      'Vetster Plus page: two pricing cards over a photo and what both ways of paying include',
      'VetsterRx page: partner pharmacies and three steps from the appointment to picking up a prescription',
      'Vetster Unlimited page: a chat between a pet owner and a vet, three plans and a list of benefits',
      'Vetster offers page with six cards of deals and coupons',
      'Vetster Get the app page: a QR code, the app on a phone and a list of what it does',
      'Vetster page for employers: partner company logos, testimonials, four benefits and three app screens',
    ],
    featured: true,
  },
  {
    slug: 'naitur',
    client: 'Naitur',
    title: 'Naitur',
    tagline: 'React frontend features for a psilocybin-therapy platform under HIPAA (US health-privacy law).',
    description: 'Frontend developer on Naitur, a psilocybin-therapy platform under HIPAA: e-signature flows in React, and magic-link sign-in and clinical forms with a teammate.',
    short: 'HIPAA (US health law), e-signing, magic links',
    period: 'Aug 2023 – Jul 2024',
    role: 'Frontend developer (via Agilno)',
    context: 'Platform for licensed psilocybin-therapy clinics and facilitators',
    location: 'Oregon, US',
    url: 'https://naitur.ai',
    design: { name: 'Katie Proulx', href: 'https://katieproulx.com/' },
    stack: ['React', 'TypeScript', 'REST API', 'HIPAA-compliant infrastructure'],
    summary:
      'Clinics and facilitators run screening, sessions and follow-ups on Naitur. I built the multi-party e-signature flows of the responsive frontend, and with a teammate the JWT magic-link authentication, data tables, export and analytics, on HIPAA-compliant infrastructure. I worked with another frontend developer, a designer and a backend developer.',
    highlights: [
      'Multi-party e-signature flows for consent documents, and JWT magic-link authentication built with a teammate.',
      'Clinical forms (standard scales), response views, data tables and CSV export, built with a teammate. The forms handle over a dozen question formats through one form renderer.',
    ],
    outcome: '100+ facilitators and 15+ clinics onboarded in the platform’s first week.',
    image: { src: '/images/work/naitur.webp', alt: 'Naitur forms list with the sign-in screen laid over it: standard clinical scales, each with a category and a Send action, and an email field with a Get Sign In Link button', width: 1600, height: 1000 },
    annotations: [
      { x: 92, y: 73.5, title: 'Sign-in without a password', text: 'A teammate and I built the frontend of the magic-link sign-in: enter an email and get a link carrying a JSON Web Token (JWT). There is no password field on this screen.' },
      { x: 15.5, y: 34.6, title: 'Consent documents signed in the app', text: 'Consent documents need signatures from more than one party. I built those multi-party e-signature flows in the frontend. They are not pictured here.' },
      { x: 52, y: 36.3, title: 'Clinical forms, answers and tables', text: 'Each row is a standard clinical scale such as the CEQ. With a teammate I built the forms, the answer views and the data tables with sorting, search, paging and CSV export.' },
    ],
    screens: [
      'Naitur response view: a questionnaire answered on a five-point agreement scale',
      'Naitur client journey dashboard: activities by phase, a pending document and a scheduled session, built together with another developer',
      'Naitur journey details panel: the clients in a journey and its activities, each tagged with its phase, built together with another developer',
    ],
    featured: true,
  },
  {
    slug: 'buddyins',
    client: 'BuddyIns',
    title: 'BuddyIns',
    tagline: 'A Next.js frontend for a long-term-care insurance platform, over a Django REST API with PayPal subscription payments.',
    description: 'Frontend developer on BuddyIns: the Next.js frontend of a long-term-care insurance platform, with plan comparison charts and PayPal subscription payments.',
    short: 'Next.js over Django, PayPal subscriptions',
    period: 'Jan 2023 – Jul 2023',
    role: 'Frontend developer (via Agilno)',
    context: 'Long-term-care insurance platform',
    location: 'US',
    url: 'https://buddyins.com',
    design: { name: 'Katie Proulx', href: 'https://katieproulx.com/' },
    stack: ['Next.js', 'React', 'Recharts', 'Django REST API', 'PayPal API'],
    summary:
      'BuddyIns ran everything by hand in Excel. We moved all of it into a web app where insurance agents manage clients and plans. I built the Next.js frontend over the Django REST API: the Benefit Buddy plan comparison, authentication flows, PayPal subscription checkout, CRUD (create, read, update, delete) screens, data tables and CSV export. I worked with a designer and a backend developer, and a second frontend developer joined later.',
    highlights: [
      'Benefit Buddy: the Excel model rebuilt as a side-by-side plan comparison, with a question wizard that prefills a base plan. Each input change calls the Django REST API and the Recharts charts redraw from the response.',
      'PayPal subscription checkout integrated end to end with the Django REST API.',
      'Authentication flows, CRUD screens and data tables with export for agents.',
    ],
    image: { src: '/images/work/buddyins.webp', alt: 'Benefit Buddy comparing a Self-Funding plan with Cost of Care: plan inputs, a pie chart and a bar chart', width: 1600, height: 1000 },
    annotations: [
      { x: 22, y: 14.8, title: 'An Excel model, rebuilt for the web', text: 'BuddyIns compared its plans by hand in Excel. I built the frontend that replaced it: the + and − buttons add and remove plan modules.' },
      { x: 27, y: 75.2, title: 'Every input goes to the API', text: 'Changing an age, a state or an assumption sends the plan to the Django REST API, and the Recharts charts redraw from the response. The frontend only shows what comes back.' },
      { x: 68, y: 14.8, title: 'A wizard fills in the first plan', text: 'Agents can start from a question wizard I built. Its answers prefill a base plan and its chart, like this one. The wizard is in the gallery below.' },
    ],
    screens: [
      'Benefit Buddy wizard: questions with sliders on the left, the plan and its chart they prefill on the right',
      'Benefit Buddy comparing Traditional LTCi with Hybrid, with an age-input error shown as a toast above the charts',
      'Benefit Buddy tax-savings table with yearly premiums, cost of care and self-funding',
      'Benefit Buddy plans page with a table of plans and case-study templates',
      'BuddyIns agent dashboard with activity feed, announcements and an onboarding checklist',
    ],
    before: { alt: 'The Excel model BuddyIns used before the web app: plan inputs in cells and two pie charts comparing plans', label: 'Before: the Excel model' },
    featured: true,
  },
  {
    slug: 'carcatcher',
    client: 'amondi GmbH',
    title: 'Car Catcher',
    tagline: 'An online car-auction platform: I built its create-auction flow in React, with content from a content management system (CMS).',
    description: 'Frontend web developer on Car Catcher, an online car-auction platform: I built the create-auction flow in React, run from a content management system.',
    period: 'Apr 2022 – Oct 2022',
    role: 'Frontend web developer',
    context: 'Media & IT development agency',
    location: 'Zagreb, Croatia (hybrid)',
    stack: ['React', 'JavaScript', 'CSS', 'Headless CMS'],
    summary:
      'car-catcher.de is a used-car auction platform: listings with vehicle data and damage reports, and a step-by-step flow for putting a car up for auction. I built the create-auction flow in React, and the listing screens together with another frontend developer, all from CMS content. The team was the two of us and a backend developer.',
    highlights: [
      // \u00a0 (no-break space) keeps the last line from being one word on a 360px phone.
      'Built the create-auction steps: the vehicle-data form and damage marking on a car\u00a0diagram.',
      'Vehicle listing and auction-list screens from CMS content, built together with another developer.',
    ],
    image: { src: '/images/work/carcatcher.webp', alt: 'car-catcher.de create-auction step 4: a car outline with + markers for damage, and the reported entries below', width: 1600, height: 1000 },
    plate: true,
    annotations: [
      { x: 13, y: 7, title: 'The whole create-auction flow', text: 'I built this flow in React, on content from the CMS: six steps from auction data to an overview of the listing before it is published. Every step is in the gallery below.' },
      { x: 25.7, y: 45.8, title: 'Damage marked on the car', text: 'I built the damage marking: each + is a spot on the car outline, and pressing one opens a form for photos and a description of that damage.' },
      { x: 17, y: 86, title: 'Photos and a description per damage', text: 'Each entry keeps the pictures and description from its form, which takes drag-and-drop uploads. Saved entries are listed here with their photo and can be removed.' },
    ],
    screens: [
      'car-catcher.de create-auction step 1: auction data with start and end times and the instant-purchase price',
      'car-catcher.de create-auction step 2: the vehicle-data form in two columns',
      'car-catcher.de create-auction step 3: equipment tags and a tyre set with one picker per wheel',
      'car-catcher.de create-auction step 4 with the damage entry form open: picture upload and damage description',
      'car-catcher.de create-auction step 5: drag-and-drop picture upload with the list of uploaded files',
      'car-catcher.de create-auction step 6: the overview of the listing before it is published',
      'car-catcher.de vehicle listing with the bidding panel, built together with another developer',
    ],
    featured: false,
  },
  {
    slug: 'buildmycareer',
    client: 'amondi GmbH',
    title: 'BuildMyCareer',
    tagline: 'A careers portal and the job-pipeline dashboard behind it, built in React.',
    description: 'Frontend web developer on BuildMyCareer: the React frontend of a careers portal and the job-pipeline dashboard behind it, with content from a CMS.',
    period: 'Nov 2022',
    role: 'Frontend web developer',
    context: 'Media & IT development agency',
    location: 'Zagreb, Croatia (hybrid)',
    stack: ['React', 'JavaScript', 'CSS', 'Headless CMS'],
    summary:
      'buildmycareer.de is a careers portal with a large job-pipeline dashboard behind it, where admins managed jobs and the applications coming in for them. I built the React frontend, with the portal content managed in a content management system (CMS). I worked with another frontend developer and a backend developer.',
    highlights: ['Job-pipeline dashboard where admins managed jobs and applications.', 'Careers portal frontend with CMS-managed content.'],
    annotations: [],
    screens: [],
    featured: false,
  },
  {
    slug: 'agrivi',
    client: 'Reroot (contract)',
    title: 'Agrivi marketing site',
    // \u00a0 (no-break space) keeps the next-project block from ending on one word on the desktop.
    tagline: 'WordPress rebuild of the marketing site of a farm-management\u00a0SaaS.',
    description: 'Web developer on the Agrivi marketing site: a multilingual WordPress rebuild for a farm-management software company, adapting a bought theme to the design.',
    period: 'Jul 2020 – Mar 2021',
    role: 'Web developer (contract)',
    context: 'Farm-management software',
    location: 'Remote',
    url: 'https://www.agrivi.com',
    stack: ['WordPress', 'PHP', 'Multilingual'],
    summary: 'I rebuilt Agrivi’s multilingual marketing site on WordPress, adapting a purchased theme to the designer’s design.',
    highlights: ['Purchased WordPress theme adapted to the design, multilingual content, performance pass.'],
    image: { src: '/images/work/agrivi.webp', alt: 'Agrivi marketing site home page: the headline "Digital Agriculture Platform" over a field photo, above a diagram of five product modules', width: 1600, height: 1000 },
    annotations: [],
    screens: [
      'Agrivi industries page with six round photo tiles, from farms to input manufacturers',
      'Agrivi contact page with the language menu open over a form split by department',
      'Agrivi blog listing with a search box, topic filters and a grid of twelve articles',
    ],
    featured: false,
  },
  {
    slug: 'robinson',
    client: 'Robinson Restaurant',
    title: 'Robinson Restaurant',
    tagline: 'A custom WordPress theme for a beach restaurant; the owner reported enquiries up by about 200%.',
    description: 'Freelance web developer for Robinson Restaurant on Hvar: a custom WordPress theme I built from scratch. The owner reported enquiries up by about 200%.',
    period: '2019 – 2021',
    role: 'Freelance web developer',
    context: 'Island beach restaurant',
    location: 'Hvar, Croatia',
    url: 'https://robinson-hvar.com',
    stack: ['WordPress', 'PHP', 'JavaScript'],
    summary: 'I built the restaurant’s site from scratch as a custom WordPress theme, with reservations and a photo-led layout.',
    highlights: ['The owner reported enquiries up by about 200% after launch.'],
    image: { src: '/images/work/robinson.webp', alt: 'Robinson Restaurant home page over a photo of a pebble cove seen through pine trees', width: 1600, height: 1000 },
    annotations: [],
    screens: [
      'Robinson Restaurant gallery page with a grid of photos and category filters',
      'Robinson Restaurant menu page: main courses and a wine list with prices',
      'Robinson Restaurant “Our restaurant” section beside a photo of its painted sign',
    ],
    featured: false,
  },
];

export const FEATURED = WORK.filter((w) => w.featured);
/** Whether the study's lead picture is its plate (the hero's crop) and not the plain screenshot. */
export const hasPlate = (w: CaseStudy) => w.image !== undefined && (w.featured || w.plate === true);
export const EARLIER = WORK.filter((w) => !w.featured);

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return WORK.find((w) => w.slug === slug);
}
