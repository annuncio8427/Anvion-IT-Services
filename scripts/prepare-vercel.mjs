import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySeo, SEO_PAGES } from './seo.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'public');

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

// Public HTML pages stay at the same URL paths, including /admin/login.html.
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const extension = path.extname(entry.name).toLowerCase();
  const isPublicPage = ['.html', '.htm'].includes(extension);
  const isPublicMetadata = ['metadata.json', 'firebase-applet-config.json', 'site.webmanifest', 'llms.txt'].includes(entry.name);
  const isPublicAsset = ['.css', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.woff', '.woff2'].includes(extension);
  if (isPublicPage || isPublicMetadata || isPublicAsset) {
    fs.copyFileSync(path.join(root, entry.name), path.join(output, entry.name));
  }
}

// Copy only browser-facing assets. Private scripts and server sources are excluded.
for (const directory of ['images', 'js', 'admin', 'solutions']) {
  const source = path.join(root, directory);
  if (fs.existsSync(source) && fs.statSync(source).isDirectory()) {
    fs.cpSync(source, path.join(output, directory), { recursive: true });
  }
}

// Copy CSS files only; the source css/ folder also contains a legacy HTML page.
const cssSource = path.join(root, 'css');
const publicCss = path.join(output, 'css');
if (fs.existsSync(cssSource) && fs.statSync(cssSource).isDirectory()) {
  fs.mkdirSync(publicCss, { recursive: true });
  for (const entry of fs.readdirSync(cssSource, { withFileTypes: true })) {
    if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== '.css') continue;
    fs.copyFileSync(path.join(cssSource, entry.name), path.join(publicCss, entry.name));
  }
}

// Add the shared responsive layer to every public HTML page, including nested portal/admin pages.
function injectMobileStyles(directory) {
  let updated = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      updated += injectMobileStyles(target);
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;
    let html = fs.readFileSync(target, 'utf8');
    if (html.includes('/css/mobile-responsive.css')) continue;
    if (!/<\/head>/i.test(html)) {
      throw new Error('Cannot inject mobile stylesheet: missing </head> in ' + target);
    }
    html = html.replace(
      /<\/head>/i,
      '<link rel="stylesheet" href="/css/mobile-responsive.css">\n</head>'
    );
    fs.writeFileSync(target, html, 'utf8');
    updated += 1;
  }
  return updated;
}

const mobileResponsivePages = injectMobileStyles(output);
console.log('Applied shared mobile layout stylesheet to ' + mobileResponsivePages + ' HTML pages.');


// Install Google Tag Manager on public pages only. Private portal pages are intentionally excluded.
const GTM_ID = 'GTM-55CJC5NS';
const PRIVATE_HTML_PAGES = new Set([
  '404.html',
  'admin.html',
  'admin-login.html',
  'admin/login.html',
  'forgot-password.html',
]);

function injectGoogleTagManager(directory) {
  let updated = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      updated += injectGoogleTagManager(target);
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;

    const relativePath = path.relative(output, target).split(path.sep).join('/');
    if (PRIVATE_HTML_PAGES.has(relativePath) || relativePath.startsWith('admin/')) continue;

    let html = fs.readFileSync(target, 'utf8');
    if (html.includes(GTM_ID)) continue;
    if (!/<\/head>/i.test(html) || !/<body\b[^>]*>/i.test(html)) {
      throw new Error('Cannot inject Google Tag Manager: missing head or body in ' + relativePath);
    }

    const headSnippet = `<!-- Google Tag Manager (interaction/idle-deferred to protect mobile TTI/TBT) -->
<script>window.dataLayer=window.dataLayer||[];(function(){var loaded=false;function loadGtm(){if(loaded)return;loaded=true;(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');}['pointerdown','keydown','touchstart','scroll'].forEach(function(ev){window.addEventListener(ev,loadGtm,{once:true,passive:true});});window.addEventListener('load',function(){setTimeout(loadGtm,4500);},{once:true});})();</script>
<!-- End Google Tag Manager -->`;

    const bodySnippet = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

    html = html.replace(/<\/head>/i, headSnippet + '\n</head>');
    html = html.replace(/(<body\b[^>]*>)/i, '$1\n' + bodySnippet);
    fs.writeFileSync(target, html, 'utf8');
    updated += 1;
  }
  return updated;
}

const googleTagManagerPages = injectGoogleTagManager(output);
console.log('Installed Google Tag Manager on ' + googleTagManagerPages + ' public HTML pages.');

function resolveClarityProjectId() {
  const fromEnv = (process.env.MICROSOFT_CLARITY_ID || '').trim();
  if (/^[a-z0-9]{6,24}$/i.test(fromEnv)) return fromEnv;

  const envPath = path.join(root, '.env');
  if (!fs.existsSync(envPath)) return '';
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of envContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || !line.startsWith('MICROSOFT_CLARITY_ID=')) continue;
    const candidate = line.slice('MICROSOFT_CLARITY_ID='.length).trim().replace(/^['"]|['"]$/g, '');
    if (/^[a-z0-9]{6,24}$/i.test(candidate)) return candidate;
  }
  return '';
}

function injectMicrosoftClarity(directory, clarityId) {
  if (!clarityId) return 0;
  let updated = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      updated += injectMicrosoftClarity(target, clarityId);
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;

    const relativePath = path.relative(output, target).split(path.sep).join('/');
    if (PRIVATE_HTML_PAGES.has(relativePath) || relativePath.startsWith('admin/')) continue;

    let html = fs.readFileSync(target, 'utf8');
    if (html.includes('clarity.ms/tag/')) continue;

    const claritySnippet = `<!-- Microsoft Clarity (interaction/idle-deferred to protect mobile performance) -->
<script>(function(){var loaded=false;function loadClarity(){if(loaded)return;loaded=true;(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");}['pointerdown','keydown','touchstart','scroll'].forEach(function(ev){window.addEventListener(ev,loadClarity,{once:true,passive:true});});window.addEventListener('load',function(){setTimeout(loadClarity,4500);},{once:true});})();</script>
<!-- End Microsoft Clarity -->`;

    html = html.replace(/<\/head>/i, claritySnippet + '\n</head>');
    fs.writeFileSync(target, html, 'utf8');
    updated += 1;
  }
  return updated;
}

const clarityId = resolveClarityProjectId();
const clarityPages = injectMicrosoftClarity(output, clarityId);
if (clarityPages > 0) {
  console.log('Installed Microsoft Clarity (' + clarityId + ') on ' + clarityPages + ' public HTML pages.');
} else {
  console.log('Microsoft Clarity skipped (set MICROSOFT_CLARITY_ID in env or enable via GTM container).');
}


function rewriteInternalLinksToCleanUrls(directory) {
  const publicPages = new Set(Object.keys(SEO_PAGES));
  let filesVisited = 0;
  let linksRewritten = 0;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      const nested = rewriteInternalLinksToCleanUrls(target);
      filesVisited += nested.filesVisited;
      linksRewritten += nested.linksRewritten;
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;

    let html = fs.readFileSync(target, 'utf8');
    html = html.replace(/(<a\b[^>]*\bhref=["'])([^"']+)(["'])/gi, (match, before, href, after) => {
      if (/^(?:https?:|mailto:|tel:|javascript:|data:|#|\/\/)/i.test(href)) return match;
      const urlMatch = href.match(/^(?:\.\/|\/)?([^?#]+\.html?)([?#].*)?$/i);
      if (!urlMatch || !publicPages.has(urlMatch[1])) return match;
      const canonicalPath = urlMatch[1] === 'index.html' ? '/' : '/' + urlMatch[1].replace(/\.html?$/i, '');
      linksRewritten += 1;
      return before + canonicalPath + (urlMatch[2] || '') + after;
    });
    fs.writeFileSync(target, html, 'utf8');
    filesVisited += 1;
  }

  return { filesVisited, linksRewritten };
}

function injectImagePerformanceHints(directory) {
  let updatedImages = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      updatedImages += injectImagePerformanceHints(target);
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;

    let html = fs.readFileSync(target, 'utf8');
    const heroMainIdx = html.search(/<main\b/i);
    const heroSectionEnd = heroMainIdx !== -1 ? html.indexOf('</section>', heroMainIdx) : -1;
    const eagerCutoff = heroSectionEnd !== -1 ? heroSectionEnd : html.indexOf('</header>');
    let mainHeroImgSet = false;

    html = html.replace(/<img\b[^>]*>/gi, (tag, offset) => {
      let next = tag;
      if (!/\bdecoding\s*=/.test(next)) {
        next = next.endsWith('/>') ? next.slice(0, -2) + ' decoding="async" />' : next.slice(0, -1) + ' decoding="async">';
      }
      const inAboveFold = eagerCutoff !== -1 && offset <= eagerCutoff;
      if (inAboveFold) {
        next = next.replace(/\s*\bloading=["']lazy["']/gi, '');
        if (heroMainIdx !== -1 && offset > heroMainIdx && !mainHeroImgSet && !/\bfetchpriority\s*=/.test(next)) {
          next = next.endsWith('/>') ? next.slice(0, -2) + ' fetchpriority="high" />' : next.slice(0, -1) + ' fetchpriority="high">';
          mainHeroImgSet = true;
        }
      } else if (!/\bloading\s*=/.test(next)) {
        next = next.endsWith('/>') ? next.slice(0, -2) + ' loading="lazy" />' : next.slice(0, -1) + ' loading="lazy">';
      }
      updatedImages += 1;
      return next;
    });

    if (!html.includes('rel="preconnect" href="https://fonts.googleapis.com"')) {
      html = html.replace(/<head\b[^>]*>/i, (head) => head +
        '\n<link rel="preconnect" href="https://fonts.googleapis.com">' +
        '\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
    }

    fs.writeFileSync(target, html, 'utf8');
  }
  return updatedImages;
}

function injectConversionTracking(directory) {
  const privatePages = new Set([
    '404.html', 'admin.html', 'admin-login.html', 'admin/login.html', 'forgot-password.html',
  ]);
  let updated = 0;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      updated += injectConversionTracking(target);
      continue;
    }
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue;

    const relativePath = path.relative(output, target).split(path.sep).join('/');
    if (privatePages.has(relativePath) || relativePath.startsWith('admin/')) continue;

    let html = fs.readFileSync(target, 'utf8');
    if (html.includes('/js/seo-conversions.js')) continue;
    if (!/<\/head>/i.test(html)) {
      throw new Error('Cannot inject conversion tracking: missing </head> in ' + relativePath);
    }
    html = html.replace(/<\/head>/i,
      '<script src="/js/seo-conversions.js" defer></script>\n</head>');
    fs.writeFileSync(target, html, 'utf8');
    updated += 1;
  }
  return updated;
}

const linkRewriteSummary = rewriteInternalLinksToCleanUrls(output);
const performanceHintImages = injectImagePerformanceHints(output);
const conversionTrackingPages = injectConversionTracking(output);
console.log('Rewrote ' + linkRewriteSummary.linksRewritten + ' internal links across ' + linkRewriteSummary.filesVisited + ' HTML pages to canonical clean URLs.');
console.log('Added asynchronous image decoding and lazy loading hints to ' + performanceHintImages + ' images.');
console.log('Installed conversion event tracking on ' + conversionTrackingPages + ' public pages.');

const seoSummary = applySeo(output);
console.log('Prepared public website assets in ./public');
console.log('Applied SEO metadata to ' + seoSummary.pageCount + ' public pages; marked ' + seoSummary.noindexCount + ' private pages noindex.');
