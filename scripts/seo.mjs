import fs from 'node:fs';
import path from 'node:path';

export const SEO_PAGES = {
  'index.html': {
    title: "ANVION IT SERVICES | Web, App & Software Development in Kanyakumari",
    description: "ANVION IT SERVICES is a Govt. of India MSME registered software company in Kanyakumari, Tamil Nadu specializing in web, mobile, and custom desktop development.",
  },
  'about.html': {
    title: "About ANVION IT SERVICES | Karungal, Kanyakumari",
    description: "Meet ANVION IT SERVICES, an MSME-registered digital solutions company based in Karungal, Kanyakumari district, Tamil Nadu.",
  },
  'services.html': {
    title: "Web, Flutter App & AI Software Development in Tamil Nadu | ANVION IT Services",
    description: "Explore custom websites, offline-first Flutter mobile apps, AI workflow automation, Windows desktop tools, and SEO services from MSME-registered ANVION IT SERVICES.",
    changefreq: 'weekly',
    priority: '0.9',
    faqs: [
      {
        question: "How much do websites, billing tools, and Flutter apps cost?",
        answer: "Business websites typically start from Rs 14,999, offline-first retail billing utilities from Rs 24,999, and full-stack web or Flutter mobile apps from Rs 39,999 based on scope. You receive an itemized INR milestone quotation within 2 hours of inquiry with zero hidden SaaS rent.",
      },
      {
        question: "Who owns the source code and intellectual property after delivery?",
        answer: "You receive 100% ownership of all source code, Git repositories, UI design assets, database schemas, and production credentials upon final milestone settlement. ANVION IT SERVICES imposes zero vendor lock-in or mandatory per-seat monthly software licensing fees.",
      },
      {
        question: "Can ANVION build offline-first Flutter mobile and Windows billing apps?",
        answer: "Yes. Using Flutter, SQLite local B-Tree storage, and native Windows x64 toolchains, we build invoice generators, POS counters, and institutional Excel validators that run cleanly offline and sync automatically whenever mobile or office connectivity resumes.",
      },
      {
        question: "How quickly do you start and do you sign an NDA?",
        answer: "We sign mutual non-disclosure agreements before reviewing sensitive business workflows, datasets, or product roadmaps. Standard milestone engagements kick off within 3 to 5 business days after scope approval, with direct engineering access and a 30-day post-launch warranty.",
      },
      {
        question: "Is ANVION an officially registered IT company in India?",
        answer: "Yes. ANVION IT SERVICES is a Govt. of India Ministry of MSME registered Micro Enterprise under Udyam Registration Number UDYAM-TN-09-0098980 (NIC 62011), headquartered in Karungal, Kanyakumari district and serving businesses across Tamil Nadu and India.",
      },
    ],
  },
  'web-development.html': {
    title: "Website Development in Kanyakumari | ANVION",
    description: "ANVION builds responsive business websites, e-commerce sites and web apps for organisations in Kanyakumari, Nagercoil and Tamil Nadu.",
    service: "Website and Web Application Development",
  },
  'mobile-development.html': {
    title: "Flutter App Development in Nagercoil | ANVION",
    description: "Flutter mobile apps for Android and iOS, with custom UI, APIs, Firebase and business workflows from ANVION IT SERVICES in Tamil Nadu.",
    service: "Flutter Mobile Application Development",
  },
  'ai-machine-learning.html': {
    title: "AI & Automation Solutions Tamil Nadu | ANVION",
    description: "Explore AI automation, machine learning and computer vision solutions designed around business workflows by ANVION IT SERVICES.",
    service: "AI and Machine Learning Solutions",
  },
  'cybersecurity.html': {
    title: "Cybersecurity Services Tamil Nadu | ANVION",
    description: "Practical website, application and data-security guidance for businesses seeking safer digital systems from ANVION IT SERVICES in Tamil Nadu.",
    service: "Cybersecurity and Application Security",
  },
  'it-consulting.html': {
    title: "IT Consulting in Kanyakumari | ANVION IT Services",
    description: "Get technology roadmaps, solution architecture and digital transformation guidance for your business from ANVION IT SERVICES in Kanyakumari.",
    service: "IT Consulting and Solution Architecture",
  },
  'projects.html': {
    title: "Software & App Development Projects | ANVION",
    description: "View ANVION IT SERVICES project work across web applications, Flutter apps, desktop software and digital marketing campaigns.",
  },
  'portfolio.html': {
    title: "ANVION Portfolio | Web, Mobile & Software Projects",
    description: "Explore ANVION work in web apps, Flutter mobile development, desktop tools, product design and digital campaigns.",
  },
  'case-studies.html': {
    title: "Client Case Studies | ANVION IT SERVICES",
    description: "Read project case studies by ANVION IT SERVICES, including HOMELUXE, EduVerify, Smart Invoice Builder and St. Joseph College.",
  },
  'contact.html': {
    title: "Contact ANVION IT SERVICES | Kanyakumari",
    description: "Contact ANVION IT SERVICES in Karungal, Kanyakumari to discuss website development, mobile apps, custom software or digital marketing.",
  },
  'careers.html': {
    title: 'Careers at ANVION IT Services | Build With Us',
    description: 'Explore opportunities to learn, collaborate and contribute to web, mobile, software and emerging technology projects at ANVION IT SERVICES.',
  },
  'internships.html': {
    title: 'Web & Flutter IT Internships in Tamil Nadu (MSME Certified) | ANVION',
    description: 'Apply for hands-on student internships in web development, Flutter mobile apps, AI automation, and UI/UX at Govt. MSME registered ANVION IT SERVICES in Tamil Nadu.',
    changefreq: 'weekly',
    priority: '0.9',
    faqs: [
      {
        question: 'Do interns receive a Govt. MSME verified certificate?',
        answer: 'Yes. Every intern who completes their assigned engineering project milestones and code reviews receives an official completion certificate backed by ANVION IT SERVICES Government of India MSME Udyam registration (UDYAM-TN-09-0098980), verifiable for college credits and placements.',
      },
      {
        question: 'Which tech tracks are available in ANVION internships?',
        answer: 'Students can apply across four practical engineering tracks: Full-Stack Web Development (React, Node.js, PostgreSQL), Flutter Mobile Development (Dart, SQLite, REST APIs), AI & Workflow Automation, and UI/UX Product Design using production client workflows.',
      },
      {
        question: 'Can college students attend remotely or from Kanyakumari?',
        answer: 'Yes. We offer flexible remote project cohorts across Tamil Nadu as well as mentored hybrid/in-person guidance near our Karungal, Kanyakumari office so B.E., B.Tech, BCA, and MCA students can collaborate around college semester schedules.',
      },
      {
        question: 'What is the selection process and do interns build real projects?',
        answer: 'Shortlisted applicants complete a concise technical screening exercise reviewed directly by our engineering leads. Selected interns work on production-grade components, maintain their own GitHub commit portfolios, and receive direct reply feedback within 2 business hours of applying.',
      },
    ],
  },
  'pricing.html': {
    title: 'Website & App Development Pricing | ANVION',
    description: 'Estimate website, Flutter app and custom software costs in INR. Explore ANVION project pricing, milestones and quotation options.',
  },
  'blog.html': {
    title: 'Engineering Blog & Technical Insights | ANVION IT SERVICES',
    description: 'Technical deep dives, architectural breakdowns, Flutter engineering, sub-50ms desktop software, and cloud systems by ANVION IT Services.',
  },
  'solution.html': {
    title: 'Business Technology Solutions | ANVION IT SERVICES',
    description: 'Explore ANVION solutions for CRM systems, e-commerce, education technology, applied AI and specialized digital architectures.',
  },
  'solutions/clinics.html': {
    title: 'Clinic & Healthcare Websites, WhatsApp Booking & Billing | ANVION IT SERVICES',
    description: 'Get more direct patient bookings with fast clinic websites, WhatsApp appointment reminders, Google Maps visibility, and simple billing tools in Kanyakumari & Tamil Nadu.',
    service: 'Clinic Website, Patient Booking & Healthcare Billing Tools',
    faqs: [
      { question: 'Do patients have to download an app to book an appointment?', answer: 'No. Patients open your clinic website directly on mobile and tap WhatsApp or your quick booking form in seconds.' },
      { question: 'Can you keep our clinic phone number, doctor timings, and Google reviews in sync?', answer: 'Yes. We align your website with your Google Business Profile so patients see consistent OPD hours, directions, and live reviews.' },
      { question: 'How quickly can a clinic website go live?', answer: 'Most clinic and diagnostic center websites go live within 7 to 12 business days once doctor profiles, services, and photos are shared.' },
    ],
  },
  'solutions/retail-billing.html': {
    title: 'Retail Billing App, Offline Invoicing & Excel Stock Tools | ANVION IT SERVICES',
    description: 'Speed up counter checkout with offline-first billing apps, instant A4/thermal PDF invoices, UPI QR links, WhatsApp receipts, and Excel stock automation in Tamil Nadu.',
    service: 'Offline Retail Billing Apps & Inventory Automation',
    faqs: [
      { question: 'Do we have to pay monthly subscriptions forever?', answer: 'No. You pay one agreed build milestone price and own the application outright with zero forced per-seat SaaS rent.' },
      { question: 'Can the billing app run on Android phones and Windows PCs?', answer: 'Yes. We build both Flutter mobile billing apps and native Windows desktop tools tailored to your counter hardware.' },
      { question: 'Can you customize the invoice format with our logo, HSN/GST fields, and UPI?', answer: 'Yes. Your business header, GST/tax breakdown, customer credit notes, and UPI payment links are matched directly to your bill format.' },
    ],
  },
  'solutions/startups.html': {
    title: 'Startup MVP Website & Mobile App Sprints | ANVION IT SERVICES',
    description: 'Launch your startup web platform or Flutter mobile MVP in 2–5 weeks with transparent INR pricing, direct founder engineering, and 100% code ownership.',
    service: 'Startup MVP Web & Flutter App Development',
    faqs: [
      { question: 'How much does a startup website or MVP app typically cost?', answer: 'Starter landing/waitlist sites start from Rs 14,999, while full-stack web apps and Flutter mobile MVPs start from Rs 39,999 depending on features and integrations.' },
      { question: 'Do we sign an NDA and own the full source code?', answer: 'Yes. We sign NDAs before reviewing sensitive product specs, and 100% of the code, design assets, and deployment keys transfer to you.' },
      { question: "I don't know React or backend databases—can you recommend the right stack?", answer: 'Yes. Tell us what problem your customers have and how your business works; we recommend the simplest reliable stack for your budget and launch timeline.' },
    ],
  },
  'service-details.html': {
    title: 'Digital Solutions & Technology Services | ANVION',
    description: 'Discover ANVION IT SERVICES web development, mobile apps, custom software, UI/UX, AI, cloud, backend and IoT delivery capabilities.',
    canonicalOverride: '/services',
  },
  'start-a-project.html': {
    title: "Start a Website or App Project | ANVION",
    description: "Share your requirements for a website, Flutter app, desktop software or digital marketing project with ANVION IT SERVICES.",
  },
  'project-eduverify.html': {
    title: "EduVerify Desktop Software Case Study | ANVION",
    description: "See how EduVerify helps educational teams merge Excel files, validate spreadsheet data and generate reports in a Windows desktop tool.",
  },
  'project-homeluxe.html': {
    title: "HOMELUXE Real Estate App Case Study | ANVION",
    description: "Explore the HOMELUXE real estate web platform case study, including property discovery, listing workflows and interface design by ANVION.",
  },
  'project-smart-invoice-builder.html': {
    title: "Smart Invoice Builder Case Study | ANVION",
    description: "Explore Smart Invoice Builder, a mobile invoicing case study with A4 PDF output, payment details and WhatsApp sharing workflows.",
  },
  'project-st-joseph.html': {
    title: "St. Joseph College Marketing Case Study | ANVION",
    description: "See the St. Joseph College digital marketing case study, including campaign content, audience reach and admissions communication.",
  },
  'project-task-planner.html': {
    title: "Task Planner Mobile App Case Study | ANVION",
    description: "Explore Task Planner, an offline-first mobile productivity app concept by ANVION IT SERVICES.",
  },
  'custom-desktop-software.html': {
    title: "Custom Software Development Tamil Nadu | ANVION",
    description: "ANVION develops Windows desktop software, Excel automation, data validation and workflow tools for businesses and education teams in Tamil Nadu.",
    service: "Custom Desktop Software Development and Workflow Automation",
    faqs: [{"question":"Can ANVION build Windows desktop software?","answer":"Yes. ANVION develops custom Windows desktop tools for data processing, internal workflows and reporting, with scope and requirements agreed before development."},{"question":"Can you automate repetitive Excel work?","answer":"We can assess spreadsheet tasks, file formats and validation rules, then propose a desktop utility or a more suitable web workflow."},{"question":"Can custom software work offline?","answer":"Offline support can be designed where the workflow and data requirements allow it. Local storage, synchronisation, backup and recovery behaviour are agreed during discovery."}],
  },
  'digital-marketing.html': {
    title: "Digital Marketing & SEO in Kanyakumari | ANVION",
    description: "Improve local visibility and enquiries with SEO, content and digital marketing support from ANVION IT SERVICES in Kanyakumari and Tamil Nadu.",
    service: "Digital Marketing and Search Engine Optimization",
    faqs: [{"question":"Do you guarantee first-page Google rankings?","answer":"No responsible SEO provider can guarantee a specific ranking. We work on crawlability, useful service content, local relevance and measurement, then report progress using Search Console and agreed KPIs."},{"question":"Can ANVION support businesses in Nagercoil and Kanyakumari?","answer":"ANVION is based in Karungal and can discuss digital marketing projects for organisations in Kanyakumari district, Nagercoil and the wider Tamil Nadu market."},{"question":"What do you need to begin a digital marketing project?","answer":"We begin with your website, services, target customers and locations, current enquiry channels and access to Search Console or Analytics where available."}],
  },
  'branding-ui-ux.html': {
    title: "Branding & UI/UX Design in Tamil Nadu | ANVION",
    description: "Create a consistent brand identity and user-friendly digital products with branding, UI design and UX support from ANVION IT SERVICES.",
    service: "Brand Identity and UI/UX Design",
    faqs: [{"question":"What is included in brand identity design?","answer":"A project can include logo direction, colour and typography, layout rules, brand assets and practical usage guidance. The exact deliverables are agreed before work begins."},{"question":"Do you design website and mobile app interfaces?","answer":"Yes. We can plan user journeys, wireframes, responsive screen layouts and reusable UI patterns for websites and mobile applications."},{"question":"Can you improve an existing logo or website design?","answer":"Yes. We can review your current identity and interfaces, identify usability or consistency issues and propose a focused refresh around your goals."}],
  },
  'privacy-policy.html': {
    title: "Privacy Policy | ANVION IT SERVICES",
    description: "Read how ANVION IT SERVICES collects, uses and protects information when you browse the website or contact the team.",
  },
  'terms-of-service.html': {
    title: "Terms of Service | ANVION IT SERVICES",
    description: "Review the terms for using the ANVION IT SERVICES website and engaging its digital and software services.",
  },
  'refund-policy.html': {
    title: "Refund & Cancellation Policy | ANVION IT SERVICES",
    description: "Read ANVION IT SERVICES cancellation, milestone billing, third-party fee, and payment gateway refund processing policy.",
  },
};

const NOINDEX_PAGES = [
  '404.html',
  'admin.html',
  'admin-login.html',
  'admin/login.html',
  'forgot-password.html',
];

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const escapeJsonForHtml = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

function buildOrganizationSchema(metadata, siteUrl, organizationId, includeContext = true) {
  const schema = {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': organizationId,
    name: 'ANVION IT SERVICES',
    alternateName: ['Anvion', 'Anvion IT Services'],
    legalName: 'ANVION IT SERVICES',
    url: siteUrl + '/',
    logo: siteUrl + '/anvion-it-services-logo.webp',
    image: siteUrl + '/images/logo.png',
    hasMap: 'https://share.google/EISNUuvcmOfdXeBbe',
    sameAs: [
      'https://www.linkedin.com/in/anvion-it-services-1912163a8',
      'https://www.instagram.com/anvion_it_services',
      'https://github.com/annuncio8427/Anvion-IT-Services',
    ],
    email: 'anvionitservices@gmail.com',
    telephone: '+91-9150270802',
    identifier: 'UDYAM-TN-09-0098980',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+91 9150270802',
        email: 'anvionitservices@gmail.com',
        contactType: 'customer enquiries',
        areaServed: 'IN',
        availableLanguage: ['English', 'Tamil'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91 8438464047',
        contactType: 'customer enquiries',
        areaServed: 'IN',
        availableLanguage: ['English', 'Tamil'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91 9042836927',
        contactType: 'customer enquiries',
        areaServed: 'IN',
        availableLanguage: ['English', 'Tamil'],
      },
    ],
    description: metadata.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Door No. 7-69D, Maria Rose Franco, Mangantruvillai, Mangalakuntu, Vilavancode PO',
      addressLocality: 'Karungal',
      addressRegion: 'Tamil Nadu',
      postalCode: '629178',
      addressCountry: 'IN',
    },
    areaServed: ['Tamil Nadu', 'India'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'IT and Digital Services',
      itemListElement: [
        { '@type': 'OfferCatalog', name: 'Website and Web Application Development' },
        { '@type': 'OfferCatalog', name: 'Flutter Mobile App Development' },
        { '@type': 'OfferCatalog', name: 'Custom Desktop Software Development' },
        { '@type': 'OfferCatalog', name: 'Digital Marketing and SEO' },
        { '@type': 'OfferCatalog', name: 'Branding and UI/UX Design' },
        { '@type': 'OfferCatalog', name: 'IT Consulting and Solution Architecture' },
      ],
    },
    knowsAbout: [
      'Website development',
      'Mobile application development',
      'Custom desktop software',
      'Digital marketing and search engine optimization',
      'Brand identity and UI/UX design',
      'AI and workflow automation',
      'Cloud and backend development',
      'IT consulting',
    ],
  };
  if (includeContext) schema['@context'] = 'https://schema.org';
  return schema;
}

function buildWebSiteSchema(siteUrl, websiteId, organizationId) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId,
    url: siteUrl + '/',
    name: 'ANVION IT SERVICES',
    alternateName: 'Anvion',
    publisher: { '@id': organizationId },
    inLanguage: 'en-IN',
  };
}

function buildStructuredData(file, metadata, canonical, siteUrl) {
  const organizationId = siteUrl + '/#organization';
  const websiteId = siteUrl + '/#website';
  const isHome = file === 'index.html';
  const webPage = {
    '@type': 'WebPage',
    '@id': canonical + '#webpage',
    url: canonical,
    name: metadata.title,
    description: metadata.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': websiteId },
    publisher: { '@id': organizationId },
  };

  if (isHome) {
    return [
      buildOrganizationSchema(metadata, siteUrl, organizationId, true),
      buildWebSiteSchema(siteUrl, websiteId, organizationId),
      { '@context': 'https://schema.org', ...webPage },
    ];
  }

  const graph = [
    buildOrganizationSchema(metadata, siteUrl, organizationId, false),
    webPage,
  ];

  if (metadata.service) {
    graph.push({
      '@type': 'Service',
      name: metadata.service,
      description: metadata.description,
      provider: { '@id': organizationId },
      areaServed: ['Kanyakumari district', 'Nagercoil', 'Tamil Nadu', 'India'],
      url: canonical,
    });
  }

  if (Array.isArray(metadata.faqs) && metadata.faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': canonical + '#faq',
      mainEntity: metadata.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' },
      { '@type': 'ListItem', position: 2, name: metadata.title, item: canonical },
    ],
  });

  return [{ '@context': 'https://schema.org', '@graph': graph }];
}
function applyPageSeo(publicDir, siteUrl, file, metadata) {
  const target = path.join(publicDir, file);
  if (!fs.existsSync(target)) {
    throw new Error('SEO page is missing from public output: ' + file);
  }

  let html = fs.readFileSync(target, 'utf8');
  // Use extensionless canonical URLs because Vercel cleanUrls redirects .html paths.
  const canonicalPath = metadata.canonicalOverride || (file === 'index.html' ? '/' : '/' + file.replace(/\.html?$/i, ''));
  const canonical = siteUrl + canonicalPath;

  // Remove prior managed tags so builds remain idempotent.
  const managedTags = [
    /<meta\b[^>]*\bname=["']description["'][^>]*>/gi,
    /<meta\b[^>]*\bname=["']robots["'][^>]*>/gi,
    /<meta\b[^>]*\bproperty=["']og:[^"']+["'][^>]*>/gi,
    /<meta\b[^>]*\bname=["']twitter:[^"']+["'][^>]*>/gi,
    /<link\b[^>]*\brel=["']canonical["'][^>]*>/gi,
    /<link\b[^>]*\brel=["'](?:icon|apple-touch-icon|manifest)["'][^>]*>/gi,
    /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
  ];
  for (const pattern of managedTags) html = html.replace(pattern, '');

  const tags = [
    '<meta name="description" content="' + escapeHtml(metadata.description) + '">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<link rel="icon" type="image/png" sizes="48x48" href="/favicon.png">',
    '<link rel="icon" type="image/x-icon" href="/favicon.ico">',
    '<link rel="apple-touch-icon" href="/images/logo.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    '<link rel="canonical" href="' + escapeHtml(canonical) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="ANVION IT SERVICES">',
    '<meta property="og:title" content="' + escapeHtml(metadata.title) + '">',
    '<meta property="og:description" content="' + escapeHtml(metadata.description) + '">',
    '<meta property="og:url" content="' + escapeHtml(canonical) + '">',
    '<meta property="og:locale" content="en_IN">',
    '<meta property="og:image" content="' + escapeHtml(siteUrl + '/images/logo.png') + '">',
    '<meta property="og:image:alt" content="ANVION IT SERVICES logo">',
    '<meta name="twitter:image" content="' + escapeHtml(siteUrl + '/images/logo.png') + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:url" content="' + escapeHtml(canonical) + '">',
    '<meta name="twitter:title" content="' + escapeHtml(metadata.title) + '">',
    '<meta name="twitter:description" content="' + escapeHtml(metadata.description) + '">',
    '<meta name="theme-color" content="#0d0e12">',
    ...buildStructuredData(file, metadata, canonical, siteUrl).map(
      (schema) => '<script type="application/ld+json">' + escapeJsonForHtml(schema) + '</script>'
    ),
  ].join('\n');

  if (/<title\b[^>]*>[\s\S]*?<\/title>/i.test(html)) {
    html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, '<title>' + escapeHtml(metadata.title) + '</title>');
  } else {
    html = html.replace(/<\/head>/i, '<title>' + escapeHtml(metadata.title) + '</title>\n</head>');
  }

  if (!/<meta\b[^>]*\bcharset=/i.test(html.slice(0, html.indexOf('</head>')))) {
    html = html.replace(/<head\b[^>]*>/i, (head) => head + '\n<meta charset="utf-8">');
  }

  if (/<html\b[^>]*\blang=/i.test(html)) {
    html = html.replace(/(<html\b[^>]*\blang=["'])[^"']*(["'])/i, '$1en-IN$2');
  } else {
    html = html.replace(/<html\b/i, '<html lang="en-IN"');
  }

  html = html.replace(/<\/head>/i, tags + '\n</head>');
  fs.writeFileSync(target, html, 'utf8');
  const defaultPriority = file === 'index.html'
    ? '1.0'
    : file.startsWith('privacy-') || file.startsWith('terms-') || file.startsWith('refund-')
      ? '0.5'
      : file === 'services.html' || file === 'internships.html' || file.startsWith('solutions/')
        ? '0.9'
        : '0.8';
  return {
    loc: canonical,
    includeInSitemap: !metadata.canonicalOverride,
    changefreq: metadata.changefreq || (file === 'index.html' ? 'weekly' : 'monthly'),
    priority: metadata.priority || defaultPriority,
  };
}

function applyNoindex(publicDir, file) {
  const target = path.join(publicDir, file);
  if (!fs.existsSync(target)) return;
  let html = fs.readFileSync(target, 'utf8');
  html = html.replace(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi, '');
  html = html.replace(/<\/head>/i, '<meta name="robots" content="noindex,nofollow">\n</head>');
  fs.writeFileSync(target, html, 'utf8');
}

export function applySeo(publicDir, siteUrl = process.env.VERCEL_ENV === 'production' ? 'https://www.anvionitservices.in' : process.env.SITE_URL || 'https://www.anvionitservices.in') {
  siteUrl = siteUrl.replace(/\/+$/, '');
  const seoEntries = [];

  for (const [file, metadata] of Object.entries(SEO_PAGES)) {
    seoEntries.push(applyPageSeo(publicDir, siteUrl, file, metadata));
  }

  for (const file of NOINDEX_PAGES) applyNoindex(publicDir, file);

  const lastmod = new Date().toISOString().slice(0, 10);
  const sitemapEntries = seoEntries.filter((entry) => entry.includeInSitemap);
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(
      (entry) =>
        `  <url>\n    <loc>${entry.loc.replaceAll('&', '&amp;')}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap, 'utf8');

  const robots = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'Sitemap: ' + siteUrl + '/sitemap.xml',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8');

  return { pageCount: seoEntries.length, sitemapCount: sitemapEntries.length, noindexCount: NOINDEX_PAGES.length, siteUrl };
}
