#!/usr/bin/env node
/*
  Glad We Prepared: build the search-friendly pages from the guide data.

  Reads GUIDES, SITS and HISTORY from prepared/app.js (the single place where
  guide words live) and writes plain HTML that search engines and AI tools can
  read without running JavaScript:

    prepared/guides/<slug>.html   one page per how-to guide
    prepared/guides/index.html    a list of every guide, by situation
    prepared/sitemap.xml          every page, for Google and Bing
    prepared/llms.txt             a plain-text map of the site for AI tools
    prepared/robots.txt           lets search and AI crawlers in

  Run it after changing any guide:  node .github/scripts/gwp_pages.js
  (A GitHub Action also runs it on every change to prepared/app.js.)

  INDEXABLE stays false while the site lives at assistantready.com/prepared/.
  Set it to true when the site moves to gladweprepared.com, so the pages tell
  search engines they may list them.
*/
'use strict';
const fs = require('fs');
const path = require('path');

const SITE = 'https://gladweprepared.com';
const INDEXABLE = false;
const CHECKED = 'December 2026';
const CHECKED_ISO = '2026-12-17';

// The site folder: prepared/ inside AssistantReady, or the repository root on gladweprepared.com.
const REPO = path.resolve(__dirname, '..', '..');
const ROOT = fs.existsSync(path.join(REPO, 'prepared', 'app.js')) ? path.join(REPO, 'prepared') : REPO;

// Short, readable web addresses for each guide. New guides without an entry
// get one made from their id.
const SLUGS = {
  car: 'charge-phone-laptop-from-car',
  generator: 'generator-well-pump-propane',
  freezer: 'fridge-freezer-food-safety-power-outage',
  water: 'make-water-safe-to-drink',
  heat: 'stay-warm-without-power',
  medical: 'medical-needs-power-outage',
  cook: 'cook-without-power',
  flood: 'flooded-basement-safety',
  evacuate: 'evacuate-with-family-and-pets',
  tornado: 'tornado-warning-where-to-shelter',
  quake: 'earthquake-what-to-do',
  cash: 'cards-and-atms-not-working',
  contact: 'stay-in-touch-when-phones-are-down',
  cool: 'stay-cool-without-air-conditioning',
  smoke: 'wildfire-smoke-protect-your-lungs',
  freeze: 'freeze-your-credit-all-3-bureaus',
  idtheft: 'identity-stolen-what-to-do',
  scammed: 'money-stolen-online-what-to-do',
  locked: 'locked-out-of-email-or-social-media',
  travel: 'disaster-while-traveling',
  wikipedia: 'keep-wikipedia-offline'
};

function loadData() {
  const src = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const start = src.indexOf('const SITS');
  const end = src.indexOf('class Component');
  if (start < 0 || end < 0) throw new Error('Could not find the guide data in app.js');
  const code = src.slice(start, end) + '\n;return { SITS, HISTORY, GUIDES };';
  return new Function(code)();
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = (g) => SLUGS[g.id] || g.id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const robots = INDEXABLE ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex, nofollow';
const json = (o) => JSON.stringify(o, null, 1).replace(/</g, '\\u003c');

function head({ title, desc, canonical, depth, type, ld }) {
  const up = depth ? '../' : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- Built by .github/scripts/gwp_pages.js from prepared/app.js. Edit the guide there, not here. -->
  <meta name="robots" content="${robots}">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${type || 'website'}">
  <meta property="og:site_name" content="Glad We Prepared">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary">
  <meta name="theme-color" content="#ffffff">
  <link rel="icon" href="${up}icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${up}prepared.css?v=5">
  <link rel="stylesheet" href="${up}ai.css?v=1">
  <link rel="stylesheet" href="${up}guides.css?v=1">
  <script type="application/ld+json">${json(ld)}</script>
</head>
<body>
<header class="ai-header">
  <div class="ai-wrap ai-header-row">
    <a class="ai-brand" href="${up}index.html"><span class="ai-logo">★</span><span>Glad We <span class="ai-grad">Prepared</span></span></a>
    <a class="ai-back" href="${up}guides/index.html">All step-by-step how-tos</a>
  </div>
</header>
`;
}

function foot(depth) {
  const up = depth ? '../' : '';
  return `<footer class="ai-wrap ai-footer gd-foot">
  <nav aria-label="Site"><a href="${up}index.html">Home</a> · <a href="${up}guides/index.html">Step-by-step how-tos</a> · <a href="${up}ai.html">AI or not AI</a> · <a href="${up}news.html">AI news</a> · <a href="${up}about.html">About</a> · <a href="${up}privacy.html">Privacy</a></nav>
  <p>General safety information, not professional advice. In an emergency, call 911. Small steps. Less worry.</p>
  <p>We never collect or sell your personal data.</p>
</footer>
<script>
(function () {
  var b = document.getElementById('gd-copy'); if (!b) return;
  b.addEventListener('click', function () {
    var u = b.getAttribute('data-url');
    var done = function () { b.textContent = 'Link copied'; };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, function () { prompt('Copy this link:', u); });
    else prompt('Copy this link:', u);
  });
  var p = document.getElementById('gd-print'); if (p) p.addEventListener('click', function () { window.print(); });
})();
</script>
</body>
</html>
`;
}

const linkFor = (url, bySlug) => {
  const m = /^#guide-([a-z]+)$/.exec(url);
  return m && bySlug[m[1]] ? bySlug[m[1]] + '.html' : url;
};

function guidePage(g, data, bySlug) {
  const slug = slugOf(g);
  const url = `${SITE}/guides/${slug}.html`;
  const sits = g.sits.map((s) => (data.SITS.find((x) => x[0] === s) || [s, s])[1]);
  const fact = data.HISTORY[g.fact];
  const shareText = `This short guide could help us: "${g.title}." ${url}`;
  const steps = g.now.map((t, i) => ({ '@type': 'HowToStep', position: i + 1, name: t.split(/(?<=\.)\s/)[0], text: t }));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#article', headline: g.title, description: g.summary, url, inLanguage: 'en-US',
      dateModified: CHECKED_ISO, isAccessibleForFree: true, about: sits,
      publisher: { '@type': 'Organization', name: 'Glad We Prepared', url: SITE + '/' },
      citation: g.sources.filter((s) => /^https?:/.test(s[1])).map((s) => ({ '@type': 'CreativeWork', name: s[0], url: s[1] })) },
    { '@type': 'HowTo', name: g.title, description: g.summary, totalTime: 'PT' + (parseInt(g.time, 10) || 3) + 'M', step: steps },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Glad We Prepared', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Step-by-step how-tos', item: SITE + '/guides/' },
      { '@type': 'ListItem', position: 3, name: g.title, item: url }] }
  ] };

  const list = (items) => items.map((t) => `<li>${esc(t)}</li>`).join('\n      ');
  return head({ title: `${g.title} | Glad We Prepared`, desc: g.summary, canonical: url, depth: 1, type: 'article', ld }) + `<main class="ai-wrap gd-main">
  <nav class="gd-crumbs ai-small" aria-label="Breadcrumb"><a href="../index.html">Home</a> › <a href="index.html">Step-by-step how-tos</a></nav>
  <article>
    <p class="ai-kicker">Step-by-step how-to · ${esc(g.time)}</p>
    <h1 class="gd-title">${esc(g.title)}</h1>
    <p class="ai-lead gd-lead">${esc(g.summary)}</p>
    <p class="gd-sits">${sits.map((s) => `<span>${esc(s)}</span>`).join(' ')}</p>
    <section class="gd-now" aria-labelledby="now">
      <h2 id="now">Do this now</h2>
      <ol>
      ${list(g.now)}
      </ol>
    </section>
${g.sections.map((s, i) => `    <section class="ai-card" aria-labelledby="s${i}">
      <h2 id="s${i}">${esc(s.h)}</h2>
      <ul>
      ${list(s.items)}
      </ul>
    </section>`).join('\n')}
    <section class="gd-warn" aria-labelledby="safe">
      <h2 id="safe">Stay safe</h2>
      <ul>
      ${list(g.warn)}
      </ul>
    </section>
${fact ? `    <aside class="ai-card gd-fact" aria-label="This happened before">
      <p class="ai-kicker">This happened before · ${esc(fact.yr)}</p>
      <h2>${esc(fact.h)}</h2>
      <p>${esc(fact.t)}</p>
      <p class="ai-small">Source: <a href="${esc(fact.url)}">${esc(fact.src)}</a></p>
    </aside>` : ''}
    <section class="ai-card" aria-labelledby="src">
      <h2 id="src">Sources</h2>
      <ul>
      ${g.sources.map((s) => `<li><a href="${esc(linkFor(s[1], bySlug))}">${esc(s[0])}</a></li>`).join('\n      ')}
      </ul>
      <p class="ai-small">Facts checked ${CHECKED}.</p>
    </section>
    <section class="ai-card gd-share" aria-labelledby="share">
      <h2 id="share">Share this guide with family</h2>
      <p>
        <a class="ai-btn" href="sms:?&amp;body=${encodeURIComponent(shareText)}">Text message</a>
        <a class="ai-btn ai-btn-o" href="mailto:?subject=${encodeURIComponent(g.title)}&amp;body=${encodeURIComponent(shareText)}">Email</a>
        <button type="button" class="ai-btn ai-btn-o" id="gd-copy" data-url="${url}">Copy link</button>
        <button type="button" class="ai-btn ai-btn-o" id="gd-print">Print</button>
      </p>
      <p class="ai-small"><a href="../index.html#guide-${esc(g.id)}">Open this guide in the full Glad We Prepared planner</a></p>
    </section>
  </article>
</main>
` + foot(1);
}

function guideIndex(data, bySlug) {
  const url = `${SITE}/guides/`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'How-to guides for power outages, storms and shortages', url,
    hasPart: data.GUIDES.map((g) => ({ '@type': 'Article', headline: g.title, url: `${SITE}/guides/${slugOf(g)}.html` })) };
  const groups = data.SITS.filter((s) => s[0] !== 'all').map((s) => [s[1], data.GUIDES.filter((g) => g.sits.includes(s[0]))]).filter((x) => x[1].length);
  return head({ title: 'How-to guides for outages, storms and shortages | Glad We Prepared', desc: `${data.GUIDES.length} short, sourced guides: what to do first, then step by step. Power outages, winter storms, tornadoes, earthquakes, floods, heat, smoke, scams and more.`, canonical: url, depth: 1, ld }) + `<main class="ai-wrap gd-main">
  <h1 class="gd-title">Step-by-step how-tos: for natural or cyber disasters</h1>
  <p class="ai-lead gd-lead">Each guide starts with what to do right now, then the steps, with sources from the CDC, FEMA, Ready.gov and other official agencies.</p>
  <section class="ai-card">
    <h2>All ${data.GUIDES.length} guides</h2>
    <ul class="gd-list">
    ${data.GUIDES.map((g) => `<li><a href="${slugOf(g)}.html">${esc(g.title)}</a><br><span class="ai-small">${esc(g.summary)}</span></li>`).join('\n    ')}
    </ul>
  </section>
${groups.map(([name, gs]) => `  <section class="ai-card">
    <h2>${esc(name)}</h2>
    <ul>
    ${gs.map((g) => `<li><a href="${slugOf(g)}.html">${esc(g.title)}</a></li>`).join('\n    ')}
    </ul>
  </section>`).join('\n')}
</main>
` + foot(1);
}

function sitemap(data) {
  const pages = ['', 'guides/', 'ai.html', 'news.html', 'about.html', 'privacy.html']
    .concat(data.GUIDES.map((g) => `guides/${slugOf(g)}.html`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}/${p}</loc><lastmod>${p === 'news.html' ? new Date().toISOString().slice(0, 10) : CHECKED_ISO}</lastmod></url>`).join('\n')}
</urlset>
`;
}

function llms(data) {
  return `# Glad We Prepared

> Free, plain-language preparedness guides for the U.S. public: what to do first, then step by step, when the systems we all rely on falter (long power outages, winter storms, tornadoes, earthquakes, floods, heat, wildfire smoke, bank or internet outages, scams and identity theft). Every guide cites official sources such as the CDC, FEMA, Ready.gov, EPA, CPSC, FTC and the U.S. State Department. Tone: calm and practical. "Small steps. Less worry."

Each guide opens with a "Do this now" list, then detailed steps, safety warnings, a short historical example and its sources. Facts checked ${CHECKED}. No accounts and no personal data collected.

## How-to guides

${data.GUIDES.map((g) => `- [${g.title}](${SITE}/guides/${slugOf(g)}.html): ${g.summary}`).join('\n')}

## Other sections

- [All guides by situation](${SITE}/guides/): guides grouped by power outage, winter storm, tornado, earthquake, hurricane or flood, heat wave, wildfire smoke, bank or internet outage, scams and travel.
- [AI or not AI](${SITE}/ai.html): a 10-level, both-sides guide to the debate about artificial intelligence, with sourced quotes.
- [AI news and AI Fear Index](${SITE}/news.html): daily AI headlines from established outlets and a daily gauge of AI-related scam and cyberattack news.
- [About Glad We Prepared](${SITE}/about.html): how the advice is chosen and checked.
`;
}


function simplePage(file, title, desc, h1, body, data) {
  const url = `${SITE}/${file}`;
  const ld = { '@context': 'https://schema.org', '@type': file === 'about.html' ? 'AboutPage' : 'WebPage', name: title, url, description: desc,
    dateModified: CHECKED_ISO, publisher: { '@type': 'Organization', name: 'Glad We Prepared', url: SITE + '/' } };
  const html = head({ title: `${title} | Glad We Prepared`, desc, canonical: url, depth: 0, ld })
    .replace(/="\.\.\//g, '="') + `<main class="ai-wrap gd-main">
  <h1 class="gd-title">${esc(h1)}</h1>
${body}
  <p class="ai-small">Last updated ${CHECKED}.</p>
</main>
` + foot(0);
  fs.writeFileSync(path.join(ROOT, file), html);
}

const ABOUT = `  <p class="ai-lead gd-lead">Glad We Prepared is a free, calm, practical guide to getting ready for the disruptions that really happen: long power outages, winter storms, tornadoes, earthquakes, floods, heat waves, wildfire smoke, bank or internet outages, scams and identity theft.</p>
  <section class="ai-card">
    <h2>Why it exists</h2>
    <p>Most preparedness advice online is either too thin ("have a kit") or too frightening. We wanted something in between: small, sensible steps that help in everyday emergencies, explained in plain language, without fear or sales pressure. Most preparation never gets used, and that is a good thing.</p>
  </section>
  <section class="ai-card">
    <h2>Where the advice comes from</h2>
    <ul>
      <li>Official U.S. sources come first: Ready.gov and FEMA, the CDC, EPA, the Consumer Product Safety Commission, the National Weather Service, the FTC, the FBI and the State Department, plus the American Red Cross.</li>
      <li>Every guide lists its sources, so you can check them yourself.</li>
      <li>Where independent experts go further than the official advice, we say so and rate the tip: matches the evidence, a reasonable step further, use caution, or conflicts with the evidence.</li>
      <li>We rate individual tips, never people.</li>
    </ul>
  </section>
  <section class="ai-card">
    <h2>How we keep it accurate</h2>
    <p>Facts are checked against the linked sources and re-checked regularly. Each page shows when it was last checked. If you spot a mistake or something out of date, please <a href="mailto:jeff@assistantready.com?subject=Glad%20We%20Prepared%20correction">tell us</a> and we will fix it.</p>
  </section>
  <section class="ai-card">
    <h2>Not professional advice</h2>
    <p>These guides are general safety information. Follow local officials during an emergency, ask a licensed electrician, doctor or other professional about your own situation, and call 911 when lives are at risk.</p>
  </section>
  <section class="ai-card">
    <h2>Start here</h2>
    <p><a href="guides/index.html">See all how-to guides</a> or <a href="index.html">build your own plan</a>.</p>
  </section>`;

const PRIVACY = `  <p class="ai-lead gd-lead">Short version: we never collect or sell your personal data. Your plan stays on your device.</p>
  <section class="ai-card">
    <h2>What we do not collect</h2>
    <ul>
      <li>No accounts and no sign-in.</li>
      <li>No advertising or tracking cookies, and no analytics that follow you around the web.</li>
      <li>We do not sell, rent or share personal information.</li>
    </ul>
  </section>
  <section class="ai-card">
    <h2>What stays on your device</h2>
    <p>Your checklist progress and plan are saved in your own web browser (its "local storage"). They never reach us. Clearing your browser data removes them. The "Save or move my plan" code is created on your device, and you decide where it goes.</p>
  </section>
  <section class="ai-card">
    <h2>If you contact us</h2>
    <p>If you email us, we use your message and address only to reply. If you buy something from us, the payment company handles your payment details, and we receive only what we need to deliver your order.</p>
  </section>
  <section class="ai-card">
    <h2>Other websites</h2>
    <p>Our guides link to official agencies and other trusted sites. Those sites have their own privacy policies.</p>
  </section>`;

const ROBOTS = `# Glad We Prepared welcomes search engines and AI assistants.
User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

function main() {
  const data = loadData();
  const bySlug = {};
  data.GUIDES.forEach((g) => { bySlug[g.id] = slugOf(g); });
  const outDir = path.join(ROOT, 'guides');
  fs.mkdirSync(outDir, { recursive: true });
  const keep = new Set(['index.html']);
  data.GUIDES.forEach((g) => {
    const f = slugOf(g) + '.html';
    keep.add(f);
    fs.writeFileSync(path.join(outDir, f), guidePage(g, data, bySlug));
  });
  // Remove pages for guides that no longer exist.
  fs.readdirSync(outDir).filter((f) => f.endsWith('.html') && !keep.has(f)).forEach((f) => fs.unlinkSync(path.join(outDir, f)));
  fs.writeFileSync(path.join(outDir, 'index.html'), guideIndex(data, bySlug));
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap(data));
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llms(data));
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), ROBOTS);
  simplePage('about.html', 'About', 'Why Glad We Prepared exists, where its advice comes from, and how it is checked.', 'About Glad We Prepared', ABOUT, data);
  simplePage('privacy.html', 'Privacy', 'Glad We Prepared never collects or sells your personal data. Your plan stays on your device.', 'Privacy', PRIVACY, data);
  // Plain links to every guide inside the home page's <noscript>, for readers and crawlers without JavaScript.
  const ip = path.join(ROOT, 'index.html');
  const ih = fs.readFileSync(ip, 'utf8');
  const links = '<ul>\n' + data.GUIDES.map((g) => `<li><a href="guides/${slugOf(g)}.html">${esc(g.title)}</a></li>`).join('\n') + '\n</ul>\n';
  const ih2 = ih.replace(/(<!-- gwp-guides:start[^>]*-->\n)[\s\S]*?(<!-- gwp-guides:end -->)/, (m, a, b) => a + links + b);
  if (ih2 !== ih) fs.writeFileSync(ip, ih2);
  console.log(`Built ${data.GUIDES.length} guide pages, guides/index.html, sitemap.xml, llms.txt, robots.txt, about.html, privacy.html`);
}

main();
