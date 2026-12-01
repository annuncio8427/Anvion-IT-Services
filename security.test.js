import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const server = read('./server.js');
const auth = read('./src/middleware/auth.js');
const client = read('./js/firebase-client.js');
const rules = read('./firestore.rules');
const database = read('./src/db/index.ts');
const packageJson = JSON.parse(read('./package.json'));
const vercelConfig = JSON.parse(read('./vercel.json'));
const vercelEntry = read('./index.js');
const prepareScript = read('./scripts/prepare-vercel.mjs');
const seoScript = read('./scripts/seo.mjs');
const mobileCss = read('./css/mobile-responsive.css');

test('every admin API route requires administrator authorization', () => {
  const routes = [...server.matchAll(/app\.(?:get|post|patch|delete)\(\s*['"](\/api\/admin[^'"]*)['"]\s*,\s*([A-Za-z_$][\w$]*)/g)];
  assert.ok(routes.length >= 10, `Expected to find all admin API routes, found ${routes.length}`);
  assert.deepEqual(
    routes.filter(([, , middleware]) => middleware !== 'requireAdminAuth'),
    [],
    'An admin API route is missing requireAdminAuth'
  );
});

test('legacy JWT authentication has no built-in fallback secret', () => {
  assert.ok(server.includes('const JWT_SECRET = process.env.ADMIN_JWT_SECRET;'));
  assert.ok(!server.includes('anvion_secure_super_secret_jwt_key_2026'));
  assert.ok(auth.includes('if (!JWT_SECRET) return null;'));
  assert.ok(auth.includes("decoded.role !== 'ADMIN'"));
});

test('client portal endpoints and pages are decommissioned', () => {
  assert.ok(!server.includes('/api/portal/'), 'Client portal API routes should be removed');
  assert.ok(!server.includes('/api/my-enquiries'), 'Legacy client enquiry endpoint should be removed');
  for (const portalFile of ['./dashboard.html', './login.html', './signup.html', './profile.html']) {
    assert.ok(!existsSync(new URL(portalFile, import.meta.url)), `Client portal page should be removed: ${portalFile}`);
  }
});

test('public project and service endpoints expose published content only', () => {
  assert.ok(server.includes("eq(projects.status, 'published')"));
  assert.ok(server.includes("eq(services.status, 'published')"));
});

test('static hosting blocks private uploads and backend source', () => {
  assert.ok(server.includes(String.raw`src|node_modules|uploads`));
  assert.ok(server.includes(String.raw`server\.js`));
});

test('admin fallback checks require the explicit ADMIN role in backend, client and rules', () => {
  assert.ok(auth.includes("isAdmin = adminDoc.exists && adminDoc.data()?.role === 'ADMIN'"));
  assert.ok(client.includes("adminDoc.exists() && adminDoc.data()?.role === 'ADMIN'"));
  assert.ok(rules.includes("get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.role == 'ADMIN'"));
});

test('PostgreSQL connection honors SQL_PORT', () => {
  assert.ok(database.includes('port: Number(process.env.SQL_PORT || 5432)'));
});

test('Vercel uses the root Express app and runs the asset build', () => {
  assert.equal(vercelConfig.buildCommand, 'npm run build');
  assert.ok(vercelEntry.includes("import express from 'express';"));
  assert.ok(vercelEntry.includes("import app from './server.js';"));
  assert.ok(vercelEntry.includes('export default app;'));
  assert.ok(server.includes('if (!process.env.VERCEL)'));
  assert.ok(server.includes('export default app;'));
});

test('Vercel build prepares public pages and browser assets', () => {
  assert.ok(packageJson.scripts.build.includes('npm run prepare:vercel'));
  assert.ok(packageJson.scripts['prepare:vercel'].includes('scripts/prepare-vercel.mjs'));
  assert.ok(prepareScript.includes("['images', 'js', 'admin', 'solutions']"));
  assert.ok(prepareScript.includes("const cssSource = path.join(root, 'css')"));
  assert.ok(prepareScript.includes("path.extname(entry.name).toLowerCase() !== '.css'"));
  assert.ok(prepareScript.includes('injectMobileStyles(output)'));
  assert.ok(prepareScript.includes('firebase-applet-config.json'));
  assert.ok(!prepareScript.includes("'src'"));
});

test('Vercel public output contains the site pages and browser assets, not backend source', () => {
  for (const file of [
    './public/index.html',
    './public/contact.html',
    './public/css/mobile-responsive.css',
    './public/js/firebase-client.js',
    './public/images/annuncio.png',
    './public/admin/login.html',
    './public/firebase-applet-config.json',
  ]) {
    assert.ok(existsSync(new URL(file, import.meta.url)), `Missing expected public asset: ${file}`);
  }

  for (const privateFile of [
    './public/server.js',
    './public/package.json',
    './public/firestore.rules',
    './public/src',
  ]) {
    assert.ok(!existsSync(new URL(privateFile, import.meta.url)), `Private file was copied: ${privateFile}`);
  }
});

test('Vercel serves public HTML through the CDN, not through Express file reads', () => {
  const staticBlock = server.slice(
    server.indexOf('// Vercel publishes public/** through its CDN.'),
    server.indexOf('// Vercel executes the Express app as a serverless function.')
  );
  assert.ok(staticBlock.includes('if (!process.env.VERCEL)'));
  assert.ok(staticBlock.includes('app.use(express.static(publicDir'));
  assert.ok(staticBlock.includes('if (process.env.VERCEL) return res.redirect(308'));
  assert.match(staticBlock, /if \(!process\.env\.VERCEL\)\s*\{\s*app\.get\('\*'/);
});


test('Vercel uses one Express application and serves public assets through its CDN', () => {
  assert.ok(vercelEntry.includes("import app from './server.js';"));
  assert.ok(server.includes('// Vercel publishes public/** through its CDN.'));
  assert.ok(prepareScript.includes("const output = path.join(root, 'public')"));
  assert.ok(!existsSync(new URL('./api/index.js', import.meta.url)));
});


test('SEO build generates unique titles, descriptions, canonical URLs and social metadata', () => {
  const homepage = read('./public/index.html');
  assert.ok(homepage.includes('<title>ANVION IT SERVICES | Web, App &amp; Software Development in Kanyakumari</title>'));
  assert.ok(homepage.includes('<meta name="description" content="ANVION IT SERVICES is a Govt. of India MSME registered software company in Kanyakumari, Tamil Nadu specializing in web, mobile, and custom desktop development.">'));
  assert.ok(homepage.includes('<link rel="canonical" href="https://www.anvionitservices.in/">'));
  assert.ok(homepage.includes('<meta property="og:site_name" content="ANVION IT SERVICES">'));
  assert.ok(homepage.includes('<meta property="og:url" content="https://www.anvionitservices.in/">'));
  assert.ok(homepage.includes('<meta name="twitter:url" content="https://www.anvionitservices.in/">'));
  assert.ok(homepage.includes('<strong>ANVION IT SERVICES</strong>'));

  for (const file of [
    'index.html',
    'about.html',
    'services.html',
    'web-development.html',
    'mobile-development.html',
    'ai-machine-learning.html',
    'cybersecurity.html',
    'it-consulting.html',
    'projects.html',
    'portfolio.html',
    'case-studies.html',
    'contact.html',
    'careers.html',
    'solution.html',
    'service-details.html',
    'start-a-project.html',
    'privacy-policy.html',
    'terms-of-service.html',
  ]) {
    const html = read('./public/' + file);
    assert.ok(html.includes('<title>') && html.includes('</title>'), file + ' should have a title');
    assert.ok(html.includes('<meta name="description" content="'), file + ' should have a meta description');
    assert.ok(html.includes('<link rel="canonical" href="https://'), file + ' should have a canonical URL');
    assert.ok(html.includes('<meta property="og:title" content="'), file + ' should have Open Graph metadata');
    assert.ok(html.includes('<script type="application/ld+json">'), file + ' should have structured data');
  }
});

test('Vercel SEO build publishes the uploaded ANVION logo favicon and web app manifest', () => {
  const homepage = read('./public/index.html');
  assert.ok(homepage.includes('<link rel="icon" type="image/png" sizes="48x48" href="/favicon.png">'));
  assert.ok(homepage.includes('<link rel="icon" type="image/x-icon" href="/favicon.ico">'));
  assert.ok(homepage.includes('<link rel="apple-touch-icon" href="/images/logo.png">'));
  assert.ok(homepage.includes('<link rel="manifest" href="/site.webmanifest">'));

  assert.ok(existsSync(new URL('./public/favicon.png', import.meta.url)), '48px logo favicon should be copied to public output');
  assert.ok(existsSync(new URL('./public/favicon.ico', import.meta.url)), 'ICO fallback should be copied to public output');
  assert.ok(prepareScript.includes("'.ico'") && prepareScript.includes("'.png'"));

  const manifest = JSON.parse(read('./public/site.webmanifest'));
  assert.equal(manifest.name, 'ANVION IT SERVICES');
  assert.equal(manifest.short_name, 'ANVION');
  assert.ok(manifest.icons.some((icon) => icon.src === '/favicon.png' && icon.sizes === '48x48'));
  assert.ok(manifest.icons.some((icon) => icon.src === '/favicon.ico'));
  assert.ok(manifest.icons.some((icon) => icon.src === '/images/logo.png'));
});


test('SEO build publishes the three new service landing pages with local canonical URLs', () => {
  for (const file of ['digital-marketing.html', 'branding-ui-ux.html', 'custom-desktop-software.html']) {
    const html = read('./public/' + file);
    assert.ok(html.includes('<h1'), file + ' should have a main heading');
    assert.ok(html.includes('<meta name="description" content="'), file + ' should have a meta description');
    assert.ok(html.includes('<link rel="canonical" href="https://www.anvionitservices.in/'), file + ' should use the production canonical host');
    assert.ok(html.includes('<script type="application/ld+json">'), file + ' should include structured data');
    assert.ok(html.includes('FAQ'), file + ' should show its FAQ section');
  }
});

test('SEO structured data includes the business location and service identity without review claims', () => {
  const homepage = read('./public/index.html');
  const jsonLdBlocks = [...homepage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const org = jsonLdBlocks.find((b) => Array.isArray(b['@type']) && b['@type'].includes('Organization'));
  const site = jsonLdBlocks.find((b) => b['@type'] === 'WebSite');

  assert.ok(org, 'Homepage should include standalone Organization JSON-LD block');
  assert.equal(org.name, 'ANVION IT SERVICES');
  assert.deepEqual(org.alternateName, ['Anvion', 'Anvion IT Services']);
  assert.equal(org.url, 'https://www.anvionitservices.in/');
  assert.equal(org.logo, 'https://www.anvionitservices.in/anvion-it-services-logo.webp');
  assert.equal(org.hasMap, 'https://share.google/EISNUuvcmOfdXeBbe');
  assert.deepEqual(org.sameAs, [
    'https://www.linkedin.com/in/anvion-it-services-1912163a8',
    'https://www.instagram.com/anvion_it_services',
    'https://github.com/annuncio8427/Anvion-IT-Services',
  ]);
  assert.ok(site, 'Homepage should include standalone WebSite JSON-LD block');
  assert.equal(site.name, 'ANVION IT SERVICES');
  assert.equal(site.alternateName, 'Anvion');
  assert.equal(site.url, 'https://www.anvionitservices.in/');

  assert.ok(homepage.includes('"ProfessionalService"'));
  assert.ok(homepage.includes('Karungal'));
  assert.ok(homepage.includes('629178'));
  assert.ok(homepage.includes('anvionitservices@gmail.com'));
  assert.ok(homepage.includes('+91 9150270802'));
  assert.ok(homepage.includes('+91 9042836927'));
  assert.ok(!homepage.includes('aggregateRating'));
  assert.ok(!homepage.includes('"@type":"Review"'));
});

test('Public build uses clean canonical internal links and conversion event wiring', () => {
  const homepage = read('./public/index.html');
  assert.ok(homepage.includes('href="/web-development"'));
  assert.ok(homepage.includes('href="/digital-marketing"'));
  assert.ok(homepage.includes('href="/branding-ui-ux"'));
  assert.ok(!homepage.includes('href="web-development.html"'));
  assert.ok(homepage.includes('/js/seo-conversions.js'));

  const conversions = read('./public/js/seo-conversions.js');
  assert.ok(conversions.includes('whatsapp_click'));
  assert.ok(conversions.includes('phone_click'));
  assert.ok(conversions.includes('generate_lead'));
  assert.ok(conversions.includes('window.anvionTrackLead'));
});

test('Build helpers rewrite links safely, improve image loading, and inject conversion tracking', () => {
  assert.ok(prepareScript.includes('function rewriteInternalLinksToCleanUrls'));
  assert.ok(prepareScript.includes('const linkRewriteSummary = rewriteInternalLinksToCleanUrls(output)'));
  assert.ok(prepareScript.includes('loading="lazy"'));
  assert.ok(prepareScript.includes('/js/seo-conversions.js'));
  assert.ok(prepareScript.includes('new RegExp') === false);
});

test('Homepage uses local project imagery and outcome-focused hero CTA and trust guarantees', () => {
  const homepage = read('./public/index.html');
  assert.ok(!homepage.includes('images.openai.com'));
  assert.ok(homepage.includes('href="/digital-marketing"'));
  assert.ok(homepage.includes('href="/branding-ui-ux"'));
  assert.ok(homepage.includes('Custom Websites, Billing Tools &amp; Mobile Apps Built for'));
  assert.ok(homepage.includes('Get a Free Quote'));
  assert.ok(homepage.includes('Direct founder reply in under 2 hours'));
  assert.ok(!homepage.includes('marquee-track'), 'Homepage should use static Featured Client Impact cards rather than a repeating marquee');
  assert.ok(homepage.includes('Featured Client Impact'));
  assert.ok(homepage.includes('https://www.linkedin.com/in/anvion-it-services-1912163a8'));
  assert.ok(homepage.includes('https://www.instagram.com/anvion_it_services'));
  assert.ok(homepage.includes('https://share.google/EISNUuvcmOfdXeBbe'));
  assert.ok(homepage.includes('googleReviewsSection'));
  assert.ok(homepage.includes('/js/google-reviews.js'));
  assert.ok(!homepage.includes('Startup Founder'), 'Orphan testimonial footer fragment should be removed');

  for (const formFile of [
    './public/index.html',
    './public/contact.html',
    './public/start-a-project.html',
    './public/pricing.html',
    './public/careers.html',
    './public/internships.html',
    './public/blog.html',
    './public/js/anvion-ai.js',
  ]) {
    const content = read(formFile);
    assert.ok(
      content.includes('Direct founder reply in under 2 hours'),
      formFile + ' should include the response-time guarantee trust line'
    );
  }

  const contactHtml = read('./public/contact.html');
  assert.ok(contactHtml.includes('https://www.linkedin.com/in/anvion-it-services-1912163a8'));
  assert.ok(contactHtml.includes('https://www.instagram.com/anvion_it_services'));
  assert.ok(contactHtml.includes('https://share.google/EISNUuvcmOfdXeBbe'));

  // Quick contact form must stay at strictly 3 fields, while Start a Project retains the 6-step builder
  const contactFormMatch = contactHtml.match(/<form\s+id=["']contactForm["'][^>]*>([\s\S]*?)<\/form>/i);
  assert.ok(contactFormMatch, 'contact.html should include #contactForm');
  const formFields = [...contactFormMatch[1].matchAll(/<(?:input|select|textarea)\b/gi)];
  assert.equal(formFields.length, 3, 'Quick contact form should have strictly 3 fields');
  assert.ok(contactFormMatch[1].includes('id="contactName"'));
  assert.ok(contactFormMatch[1].includes('id="contactPhone"'));
  assert.ok(contactFormMatch[1].includes('id="contactProjectType"'));
  assert.ok(!contactFormMatch[1].includes('<textarea'), 'Quick contact form should omit multi-line textarea');
  assert.ok(!contactFormMatch[1].includes('type="email"'), 'Quick contact form should omit extra email field');
  assert.ok(contactFormMatch[1].includes('href="/start-a-project"'));

  // Sticky mobile action bar assets must include Call Now and WhatsApp
  const aiWidgetJs = read('./public/js/anvion-ai.js');
  assert.ok(aiWidgetJs.includes('anvionMobileActionBar'));
  assert.ok(aiWidgetJs.includes('Call Now'));
  assert.ok(aiWidgetJs.includes('tel:+919150270802'));
  assert.ok(aiWidgetJs.includes('WhatsApp'));
  assert.ok(aiWidgetJs.includes('https://wa.me/919150270802'));
  assert.ok(mobileCss.includes('#anvionMobileActionBar'));

  assert.ok(homepage.includes('href="/contact#contactForm"'), 'Homepage Get a Free Quote CTA should open quick contact form');
  assert.ok(homepage.includes('href="/start-a-project"'), 'Homepage Start a Project link should point to the 6-step builder');
});

test('Lead conversion event only follows successful backend form responses', () => {
  const contactPage = read('./contact.html');
  const projectPage = read('./start-a-project.html');
  assert.ok(contactPage.includes('fetch("/api/contact"'));
  assert.ok(contactPage.includes('if (!response.ok)'));
  assert.ok(contactPage.includes('event: "generate_lead"'));
  assert.ok(projectPage.includes('if (!response.ok)'));
  assert.ok(projectPage.includes('event: "generate_lead"'));
});

test('SEO build marks private account pages noindex and excludes them from sitemap', () => {
  for (const file of ['admin.html', 'admin-login.html', 'admin/login.html', 'forgot-password.html']) {
    const html = read('./public/' + file);
    assert.ok(html.includes('<meta name="robots" content="noindex,nofollow">'), file + ' should be noindex');
  }

  for (const removedFile of ['login.html', 'signup.html', 'profile.html', 'dashboard.html']) {
    assert.ok(!existsSync(new URL('./public/' + removedFile, import.meta.url)), removedFile + ' should not be published');
  }

  const sitemap = read('./public/sitemap.xml');
  assert.ok(sitemap.includes('https://www.anvionitservices.in/'));
  assert.ok(sitemap.includes('https://www.anvionitservices.in/portfolio'));
  assert.ok(sitemap.includes('https://www.anvionitservices.in/contact'));
  assert.ok(sitemap.includes('https://www.anvionitservices.in/project-homeluxe'));
  assert.ok(!sitemap.includes('.html</loc>'), 'sitemap should use Vercel clean canonical URLs');
  assert.ok(!sitemap.includes('/admin'));
  assert.ok(!sitemap.includes('/login'));
  assert.ok(!sitemap.includes('/profile'));
  assert.ok(!sitemap.includes('/dashboard'));
  assert.ok(!sitemap.includes('/portal'));

  const robots = read('./public/robots.txt');
  assert.ok(robots.includes('User-agent: *'));
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes('Sitemap: https://www.anvionitservices.in/sitemap.xml'));
});

test('SEO generator only maps public pages and builds accurate organization/service markup', () => {
  assert.ok(seoScript.includes("'index.html'"));
  assert.ok(seoScript.includes("'portfolio.html'"));
  assert.ok(seoScript.includes("'contact.html'"));
  assert.ok(seoScript.includes("'@type': ['Organization', 'ProfessionalService']"));
  assert.ok(seoScript.includes("'@type': 'WebSite'"));
  assert.ok(seoScript.includes("'@type': 'Service'"));
  assert.ok(seoScript.includes("'@type': 'BreadcrumbList'"));
  assert.ok(seoScript.includes('noindex,nofollow'));
});


test('Vercel serves public pages statically and sends API paths to the catch-all function', () => {
  assert.equal(vercelConfig.outputDirectory, 'public');
  assert.equal(vercelConfig.buildCommand, 'npm run build');
  assert.ok(Array.isArray(vercelConfig.redirects) && vercelConfig.redirects.some((r) => (
    r.source === '/(.*)' &&
    r.destination === 'https://www.anvionitservices.in/$1' &&
    r.permanent === true &&
    r.has?.[0]?.type === 'host' &&
    r.has?.[0]?.value === 'anvion-it-services.vercel.app'
  )));
  assert.ok(existsSync(new URL('./api/[...path].js', import.meta.url)));
  assert.ok(prepareScript.includes("const output = path.join(root, 'public')"));
  assert.ok(server.includes("app.get('/api/health'"));
  assert.ok(server.includes('[ANVION API ERROR]'));
});

test('Express backend starts in Vercel mode and answers the health endpoint', async () => {
  const originalVercel = process.env.VERCEL;
  let app;

  try {
    process.env.VERCEL = '1';
    ({ default: app } = await import('./server.js?vercel-runtime-smoke'));
  } finally {
    if (originalVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = originalVercel;
  }

  const { createServer } = await import('node:http');
  const serverInstance = createServer(app);

  await new Promise((resolve, reject) => {
    serverInstance.once('error', reject);
    serverInstance.listen(0, '127.0.0.1', resolve);
  });

  try {
    const address = serverInstance.address();
    const response = await fetch('http://127.0.0.1:' + address.port + '/api/health');
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal(payload.status, 'healthy');
    assert.ok(payload.timestamp);

    const reviewsRes = await fetch('http://127.0.0.1:' + address.port + '/api/google-reviews');
    const reviewsPayload = await reviewsRes.json();
    assert.equal(reviewsRes.status, 200);
    assert.equal(reviewsPayload.profileUrl, 'https://share.google/EISNUuvcmOfdXeBbe');
    assert.ok(Array.isArray(reviewsPayload.reviews));

    // Verify 3-field quick contact submission succeeds without email/textarea
    const quickContactRes = await fetch('http://127.0.0.1:' + address.port + '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Karungal Traders',
        phone: '+91 9042836927',
        service: 'Billing / Invoicing Tool',
      }),
    });
    const quickContactPayload = await quickContactRes.json();
    assert.equal(quickContactRes.status, 201);
    assert.equal(quickContactPayload.success, true);

    const invalidContactRes = await fetch('http://127.0.0.1:' + address.port + '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Missing Contact' }),
    });
    assert.equal(invalidContactRes.status, 400);

    for (const [route, file] of [
      ['/solutions/clinics', 'solutions/clinics.html'],
      ['/solutions/retail-billing', 'solutions/retail-billing.html'],
      ['/solutions/startups', 'solutions/startups.html'],
      ['/privacy-policy', 'privacy-policy.html'],
      ['/terms-of-service', 'terms-of-service.html'],
      ['/refund-policy', 'refund-policy.html'],
      ['/404', '404.html'],
    ]) {
      const res = await fetch('http://127.0.0.1:' + address.port + route, { redirect: 'manual' });
      if (process.env.VERCEL) {
        assert.equal(res.status, 308, route + ' must redirect cleanly in Vercel mode');
        assert.equal(res.headers.get('location'), '/' + file);
      } else {
        const html = await res.text();
        assert.equal(res.status, 200, route + ' must respond HTTP 200 locally');
        if (route.startsWith('/solutions/')) {
          assert.ok(html.includes('Direct founder reply in under 2 hours'), route + ' must display response guarantee');
        }
        if (route === '/404') {
          assert.ok(html.includes('href="/"') && html.includes('href="/services"') && html.includes('href="/contact"'));
        }
      }
      assert.ok(existsSync(new URL('./public/' + file, import.meta.url)), 'Built file missing: ./public/' + file);
    }
  } finally {
    await new Promise((resolve, reject) => {
      serverInstance.close((error) => error ? reject(error) : resolve());
    });
  }
});


test('Shared responsive stylesheet is injected into every public page family', () => {
  assert.ok(mobileCss.includes('@media (max-width: 767px)'));
  assert.ok(mobileCss.includes('grid-template-columns: minmax(0, 1fr)'));
  assert.ok(mobileCss.includes('overflow-x: auto'));
  assert.ok(mobileCss.includes('#sidebar'));
  assert.ok(mobileCss.includes('#mobileDrawerPanel'));

  for (const file of [
    './public/index.html',
    './public/services.html',
    './public/portfolio.html',
    './public/contact.html',
    './public/admin.html',
    './public/admin/login.html',
  ]) {
    const html = read(file);
    assert.ok(
      html.includes('<link rel="stylesheet" href="/css/mobile-responsive.css">'),
      file + ' should load the shared mobile stylesheet'
    );
  }
});

test('Responsive stylesheet build copies nested CSS assets into Vercel output', () => {
  assert.ok(existsSync(new URL('./public/css/mobile-responsive.css', import.meta.url)));
  assert.ok(!existsSync(new URL('./public/css/index.html', import.meta.url)), 'Legacy HTML inside css/ should not be copied');
});

test('extended admin portal routes strictly enforce requireAdminAuth', () => {
  const extendedAdminPaths = [
    '/api/admin/clients',
    '/api/admin/leads',
    '/api/admin/tasks',
    '/api/admin/payments',
    '/api/admin/audit-logs',
    '/api/admin/website-content'
  ];

  for (const p of extendedAdminPaths) {
    const regex = new RegExp(`app\\.(?:get|post|patch|delete)\\(\\s*['"]` + p.replace('/', '\\/') + `(?:\\/:[a-zA-Z0-9_]+)?['"]\\s*,\\s*([A-Za-z_$][\\w$]*)`);
    const match = server.match(regex);
    assert.ok(match, `Route ${p} should be registered in server.js`);
    assert.equal(match[1], 'requireAdminAuth', `Route ${p} must use requireAdminAuth`);
  }
});

test('public website pages do not expose client portal links', () => {
  for (const file of ['./public/index.html', './public/services.html', './public/contact.html', './public/start-a-project.html']) {
    const html = read(file);
    assert.ok(!html.includes('href="/dashboard"'), file + ' should not link to /dashboard');
    assert.ok(!html.includes('href="dashboard.html"'), file + ' should not link to dashboard.html');
    assert.ok(!html.includes('Client Portal'), file + ' should not display Client Portal button or link');
  }
});

test('task tracking enforces client visibility restrictions in Firestore rules', () => {
  assert.ok(rules.includes("existing().get('isClientVisible', false) == true"), 'Firestore rules must check isClientVisible');
});

test('firestore rules enforce immutable audit logs and prevent role escalation', () => {
  assert.ok(rules.includes("match /adminAuditLogs/{logId}"));
  assert.ok(rules.includes("allow update, delete: if false;"));
  assert.ok(rules.includes("incoming().role == 'USER'"));
  assert.ok(rules.includes("Never allow modifying role or UID"));
});

test('niche landing pages are built, SEO-indexed, and linked across core entry pages', () => {
  const sitemap = read('./public/sitemap.xml');
  const slugs = ['clinics', 'retail-billing', 'startups'];

  for (const slug of slugs) {
    const file = `./public/solutions/${slug}.html`;
    assert.ok(existsSync(new URL(file, import.meta.url)), `Missing built niche page ${file}`);
    const html = read(file);
    assert.ok(html.includes(`https://www.anvionitservices.in/solutions/${slug}`), `${slug} missing canonical URL`);
    assert.ok(html.includes('"@type":"FAQPage"'), `${slug} missing FAQPage schema`);
    assert.ok(html.includes('"@type":"Service"'), `${slug} missing Service schema`);
    assert.ok(sitemap.includes(`https://www.anvionitservices.in/solutions/${slug}`), `sitemap.xml missing /solutions/${slug}`);
  }

  for (const entry of ['./public/index.html', './public/services.html', './public/solution.html']) {
    const html = read(entry);
    for (const slug of slugs) {
      assert.ok(html.includes(`solutions/${slug}.html`) || html.includes(`/solutions/${slug}`), `${entry} must link to /solutions/${slug}`);
    }
  }
});

test('public pages precompile Tailwind CSS, size WebP images, and dial back mobile blurs', () => {
  assert.ok(existsSync(new URL('./public/css/tailwind.min.css', import.meta.url)));
  assert.ok(existsSync(new URL('./public/css/tailwind-classic.min.css', import.meta.url)));

  const builtCustomCss = read('./public/css/custom-styles.css');
  assert.ok(builtCustomCss.includes('@media (max-width: 767px)'));
  assert.ok(builtCustomCss.includes('backdrop-filter: none'));
  assert.ok(mobileCss.includes('.hero-glow'));
  assert.ok(mobileCss.includes('animation: none'));

  const indexHtml = read('./public/index.html');
  assert.ok(indexHtml.includes('"@type":["Organization","ProfessionalService"]'));
  assert.ok(indexHtml.includes('"@type":"WebSite"'));

  for (const file of ['./public/index.html', './public/solutions/clinics.html', './public/contact.html', './public/start-a-project.html']) {
    const html = read(file);
    assert.ok(!html.includes('cdn.tailwindcss.com'), `${file} must not load blocking Tailwind CDN`);
    assert.ok(html.includes('/css/tailwind.min.css'), `${file} must load precompiled Tailwind CSS`);
    const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    assert.ok(imgTags.length > 0, `${file} should contain images`);
    for (const tag of imgTags) {
      assert.ok(/\bwidth="/i.test(tag) && /\bheight="/i.test(tag), `${file} image missing width/height: ${tag}`);
      assert.ok(/\.webp/i.test(tag), `${file} image not converted to WebP: ${tag}`);
    }
  }

  assert.ok(indexHtml.includes('fetchpriority="high"'));
  assert.ok(indexHtml.includes('loading="lazy"'));
  assert.ok(vercelConfig.headers.some((rule) => rule.source === '/images/(.*)'));
});

test('legal compliance pages, custom 404 page, and Microsoft Clarity wiring are complete', () => {
  const sitemap = read('./public/sitemap.xml');
  const envExample = read('./.env.example');

  assert.ok(envExample.includes('MICROSOFT_CLARITY_ID='));
  assert.ok(prepareScript.includes('function injectMicrosoftClarity'));
  assert.ok(prepareScript.includes('clarity.ms/tag/'));

  assert.ok(existsSync(new URL('./public/refund-policy.html', import.meta.url)));
  const refundHtml = read('./public/refund-policy.html');
  assert.ok(refundHtml.includes('https://www.anvionitservices.in/refund-policy'));
  assert.ok(refundHtml.includes('5 to 7 business days'));
  assert.ok(sitemap.includes('https://www.anvionitservices.in/privacy-policy'));
  assert.ok(sitemap.includes('https://www.anvionitservices.in/terms-of-service'));
  assert.ok(sitemap.includes('https://www.anvionitservices.in/refund-policy'));

  for (const file of [
    './public/index.html',
    './public/services.html',
    './public/pricing.html',
    './public/contact.html',
    './public/digital-marketing.html',
    './public/solutions/clinics.html',
    './public/404.html',
  ]) {
    const html = read(file);
    assert.ok(html.includes('/privacy-policy'), `${file} footer must link to /privacy-policy`);
    assert.ok(html.includes('/terms-of-service'), `${file} footer must link to /terms-of-service`);
    assert.ok(html.includes('/refund-policy'), `${file} footer must link to /refund-policy`);
  }

  const notFoundHtml = read('./public/404.html');
  assert.ok(notFoundHtml.includes('href="/"'));
  assert.ok(notFoundHtml.includes('href="/services"'));
  assert.ok(notFoundHtml.includes('href="/contact"'));
  assert.ok(notFoundHtml.includes('src="/anvion-it-services-logo.webp"'));
  assert.ok(notFoundHtml.includes('alt="ANVION IT SERVICES Logo"'));
  assert.ok(server.includes("res.status(404).sendFile(path.join(publicDir, '404.html'))"));
});

test('Phase 1-4 SEO, AEO ProfessionalService/FAQPage, GEO llms.txt, and strict JSON-LD integrity', async () => {
  const { readdirSync } = await import('node:fs');
  const robots = read('./public/robots.txt');
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot']) {
    assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt missing ${bot}`);
  }
  assert.ok(robots.includes('Disallow: /admin'));

  const sitemap = read('./public/sitemap.xml');
  assert.ok(sitemap.includes('<lastmod>'), 'sitemap.xml must include <lastmod>');
  assert.ok(sitemap.includes('<changefreq>'), 'sitemap.xml must include <changefreq>');
  assert.ok(sitemap.includes('<priority>'), 'sitemap.xml must include <priority>');
  assert.ok(!sitemap.includes('/service-details</loc>'), 'Non-canonical /service-details should be excluded from sitemap');

  const serviceDetailsHtml = read('./public/service-details.html');
  assert.ok(serviceDetailsHtml.includes('<link rel="canonical" href="https://www.anvionitservices.in/services">'));

  const servicesHtml = read('./public/services.html');
  assert.ok(servicesHtml.includes('<title>Web, Flutter App &amp; AI Software Development in Tamil Nadu | ANVION IT Services</title>'));
  assert.ok(servicesHtml.includes('"@type":"FAQPage"'));
  assert.ok(servicesHtml.includes('<h3 class="text-sm font-bold text-inherit pr-4">'));

  const internshipsHtml = read('./public/internships.html');
  assert.ok(internshipsHtml.includes('<title>Web &amp; Flutter IT Internships in Tamil Nadu (MSME Certified) | ANVION</title>'));
  assert.ok(internshipsHtml.includes('"@type":"FAQPage"'));
  assert.ok(internshipsHtml.includes('<h3 class="text-sm font-bold text-inherit pr-4">'));

  assert.ok(existsSync(new URL('./public/llms.txt', import.meta.url)));
  const llms = read('./public/llms.txt');
  for (const needle of ['ANVION IT SERVICES', 'UDYAM-TN-09-0098980', '/services', '/internships', '/about', '/contact']) {
    assert.ok(llms.includes(needle), `llms.txt missing ${needle}`);
  }

  for (const caseFile of [
    './public/case-studies.html',
    './public/project-homeluxe.html',
    './public/project-smart-invoice-builder.html',
    './public/project-eduverify.html',
  ]) {
    const html = read(caseFile);
    assert.ok(html.includes('<article') && html.includes('<section'), `${caseFile} missing semantic article/section tags`);
    assert.ok(html.includes('>Problem</h') && html.includes('>Tech Stack</h') && html.includes('>Outcome</h'), `${caseFile} missing Problem/Tech Stack/Outcome headings`);
  }

  // Validate strict JSON-LD syntax on every public built HTML page
  const publicDir = new URL('./public/', import.meta.url);
  const htmlFiles = [
    ...readdirSync(publicDir).filter((f) => f.endsWith('.html') && !f.startsWith('admin') && f !== 'forgot-password.html' && f !== '404.html'),
    ...readdirSync(new URL('./public/solutions/', import.meta.url)).filter((f) => f.endsWith('.html')).map((f) => `solutions/${f}`),
  ];

  for (const rel of htmlFiles) {
    const html = read('./public/' + rel);
    const scripts = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length > 0, `${rel} missing JSON-LD`);
    let hasProfService = false;
    for (const m of scripts) {
      const parsed = JSON.parse(m[1]);
      const jsonStr = JSON.stringify(parsed);
      if (jsonStr.includes('"ProfessionalService"') && jsonStr.includes('UDYAM-TN-09-0098980') && jsonStr.includes('+91-9150270802')) {
        hasProfService = true;
      }
    }
    assert.ok(hasProfService, `${rel} must include complete ProfessionalService schema entity`);
  }

  assert.ok(existsSync(new URL('./public/anvion-it-services-logo.webp', import.meta.url)));
  const home = read('./public/index.html');
  assert.ok(home.includes('<title>ANVION IT SERVICES | Web, App &amp; Software Development in Kanyakumari</title>'));
  assert.ok(home.includes('<link rel="canonical" href="https://www.anvionitservices.in/">'));
  assert.ok(home.includes('ANVION IT SERVICES &bull; Govt. MSME Studio'));
  assert.ok(home.includes('src="/anvion-it-services-logo.webp"') && home.includes('alt="ANVION IT SERVICES Logo"'));
});
