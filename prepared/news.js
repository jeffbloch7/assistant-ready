/* AI news and AI Fear Index: renders news-data.js (refreshed daily by a GitHub Action). */
(function () {
  'use strict';
  var D = window.GWP_NEWS || {};
  var app = document.getElementById('news-app');
  var filter = 'all';

  var LEVELS = {
    calm: {
      label: 'Calm',
      say: 'News about AI-related cyberattacks and scams is at a normal level.',
      todo: 'A good quiet week to turn on two-step login for your email and bank, if you have not yet.',
      links: [['How to get back into locked accounts', 'index.html#guide-locked']]
    },
    busy: {
      label: 'Busier than usual',
      say: 'There is more news than usual about AI-related cyberattacks and scams. That usually means one or two big stories, not danger to you.',
      todo: 'Take an extra second with unexpected calls, texts and payment requests. If someone urgently asks for money, hang up and call back on a number you already know.',
      links: [['If you think you were scammed', 'index.html#guide-scammed'], ['Freeze your credit', 'index.html#guide-freeze']]
    },
    spike: {
      label: 'Spike',
      say: 'A big jump in news about AI-related cyberattacks and scams. Spikes usually follow one major event and fade within days.',
      todo: 'No need to panic. Read the headlines below, install updates on your phone and computer, and check any urgent money request by calling back on a number you know.',
      links: [['If you think you were scammed', 'index.html#guide-scammed'], ['Freeze your credit', 'index.html#guide-freeze'], ['Get back into locked accounts', 'index.html#guide-locked']]
    }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : '#'; }
  function when(iso) {
    var d = new Date((iso || '').replace(/Z$/, ':00Z'));
    if (isNaN(d)) return '';
    var hours = (Date.now() - d) / 36e5;
    if (hours < 1) return 'Just now';
    if (hours < 24) return Math.round(hours) + (Math.round(hours) === 1 ? ' hour ago' : ' hours ago');
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function dayLabel(ymd) {
    var d = new Date(ymd + 'T12:00:00Z');
    return isNaN(d) ? ymd : d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
  }

  function shareBase() {
    var host = location.hostname || '';
    return /(^|\.)(assistantready\.com|gladweprepared\.com)$/.test(host) ? location.origin + location.pathname : 'https://assistantready.com/prepared/news.html';
  }
  function shareBox() {
    var url = shareBase();
    var title = 'AI news and the daily AI Fear Index';
    var text = title + ': ' + url;
    return '<div class="ai-share"><span class="ai-share-label">Share this page:</span>' +
      '<a class="ai-pill" href="sms:?&body=' + encodeURIComponent(text) + '">Text</a>' +
      '<a class="ai-pill" href="mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text) + '">Email</a>' +
      '<button class="ai-pill" data-copy="' + esc(url) + '">Copy link</button>' +
      '<span class="ai-share-msg" role="status" aria-live="polite"></span></div>';
  }

  // Half-circle gauge: green, amber, red bands with a needle at the score.
  function gauge(score) {
    var cx = 110, cy = 108, r = 90;
    function pt(p, rad) { var a = Math.PI * (1 - p / 100); return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]; }
    function arc(a, b, color) {
      var s = pt(a, r), e = pt(b, r);
      return '<path d="M' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + '" stroke="' + color + '" stroke-width="18" fill="none"/>';
    }
    var n = pt(score, r - 30);
    return '<svg viewBox="0 0 220 120" role="img" aria-label="AI Fear Index ' + score + ' out of 100">' +
      arc(0, 64.5, '#7CC59B') + arc(65.5, 89.5, '#F2B33D') + arc(90.5, 100, '#D9675B') +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + n[0].toFixed(1) + '" y2="' + n[1].toFixed(1) + '" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#1A1A1A"/></svg>';
  }

  function spark(hist) {
    if (!hist || hist.length < 2) return '';
    var w = 600, h = 70, max = Math.max.apply(null, hist.map(function (p) { return p.v; })) || 1;
    var step = w / (hist.length - 1);
    var pts = hist.map(function (p, i) { return (i * step).toFixed(1) + ',' + (h - 4 - (p.v / max) * (h - 10)).toFixed(1); });
    var last = pts[pts.length - 1].split(',');
    return '<div class="nw-spark"><svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="Coverage (3-day average) over the last ' + hist.length + ' days">' +
      '<polyline points="0,' + h + ' ' + pts.join(' ') + ' ' + w + ',' + h + '" fill="#EEF3FE" stroke="none"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#2F6FDF" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4" fill="#1A1A1A"/></svg>' +
      '<div class="nw-spark-cap"><span>' + esc(dayLabel(hist[0].d)) + '</span><span>Last ' + hist.length + ' days</span><span>' + esc(dayLabel(hist[hist.length - 1].d)) + '</span></div></div>';
  }

  function indexCard(ix) {
    if (!ix) return '<section class="ai-card nw-index"><h2>AI Fear Index</h2><p>The first daily reading is not in yet. Check back tomorrow.</p></section>';
    var L = LEVELS[ix.level] || LEVELS.calm;
    var times = ix.vsTypical >= 1.15 ? ' That is about ' + ix.vsTypical.toFixed(1) + ' times a typical day.' : ix.vsTypical <= 0.85 ? ' That is quieter than a typical day.' : ' That is close to a typical day.';
    var h = '<section class="ai-card nw-index" id="index"><p class="ai-kicker">Daily reading for ' + esc(dayLabel(ix.day)) + '</p><h2>AI Fear Index</h2>' +
      '<div class="nw-index-top"><div class="nw-gauge">' + gauge(ix.score) + '<div class="nw-score">' + ix.score + '<small>/100</small></div>' +
      '<span class="nw-level nw-' + esc(ix.level) + '">' + esc(L.label) + '</span></div>' +
      '<div><p><strong>' + esc(L.say) + '</strong></p><p>The last three days were busier than ' + ix.score + '% of the past 90 days.' + esc(times.replace('a typical day', 'a typical stretch')) + '</p>' +
      '<p class="nw-what"><strong>What to do:</strong> ' + esc(L.todo) + '</p>' +
      '<p class="ai-small">' + L.links.map(function (l) { return '<a href="' + l[1] + '">' + esc(l[0]) + '</a>'; }).join(' · ') + '</p></div></div>';
    h += spark(ix.history);
    if (ix.headlines && ix.headlines.length) {
      h += '<h3 style="margin-top:16px">Stories behind today\'s reading</h3><ul class="nw-heads">' + ix.headlines.map(function (a) {
        return '<li><a href="' + esc(safeUrl(a.url)) + '">' + esc(a.title) + '</a><span class="ai-small">' + esc(a.outlet) + '</span></li>';
      }).join('') + '</ul>';
    }
    if (D.x && D.x.vsWeek) {
      h += '<p class="ai-small">On X (Twitter), matching posts yesterday were ' + esc(D.x.vsWeek.toFixed(1)) + ' times the average of the week before.</p>';
    }
    h += '<details class="nw-how"><summary>How the index works</summary>' +
      '<p>Each morning we ask the <a href="https://www.gdeltproject.org/">GDELT Project</a>, a free database that tracks news worldwide, what share of all English-language news coverage mentioned AI together with cyberattacks, ransomware, data breaches, scams, phishing or deepfakes.</p>' +
      '<p>Single days jump around, so we use a 3-day average and rank it against the last 90 days. A score of 50 means an ordinary stretch; 100 means the busiest in three months. "Busier than usual" starts at 70. "Spike" needs both a score of 95 or more and twice the typical level.</p>' +
      '<p>It measures how much the news is talking about these threats, not how much danger you are in. Most spikes follow one big story and fade within a few days.</p></details>';
    return h + '</section>';
  }

  function newsList() {
    var items = (D.news || []).filter(function (s) { return filter === 'all' || s.tag === 'Safety'; });
    var h = '<section id="news"><h2 class="ai-h2">Latest AI headlines</h2>' +
      '<div class="nw-filter" role="group" aria-label="Show"><button data-filter="all" aria-pressed="' + (filter === 'all') + '">All AI news</button>' +
      '<button data-filter="safety" aria-pressed="' + (filter === 'safety') + '">Scams, hacks and safety</button></div>';
    if (!items.length) return h + '<p>No stories to show right now. Check back tomorrow.</p></section>';
    h += '<ul class="nw-list">' + items.map(function (s) {
      return '<li class="nw-item"><div class="nw-meta"><span class="nw-tag' + (s.tag === 'Safety' ? ' nw-tag-safety' : '') + '">' + (s.tag === 'Safety' ? 'Safety' : 'AI') + '</span>' + esc(s.outlet) + ' · ' + esc(when(s.date)) + '</div>' +
        '<h3><a href="' + esc(safeUrl(s.url)) + '">' + esc(s.title) + '</a></h3>' +
        (s.summary ? '<p>' + esc(s.summary) + '</p>' : '') +
        '<a class="ai-small" href="' + esc(safeUrl(s.url)) + '">Full story at ' + esc(s.outlet) + ' →</a></li>';
    }).join('') + '</ul></section>';
    return h;
  }

  function render() {
    var updated = D.updated ? new Date(D.updated.replace(/Z$/, ':00Z')) : null;
    var h = '<div class="ai-hero"><p class="ai-kicker">Updated every morning</p><h1>AI <span class="ai-grad">news</span></h1>' +
      '<p class="ai-lead">The latest on artificial intelligence from established news outlets, plus a calm daily check on AI-related cyberattacks and scams.</p></div>';
    if (updated && (Date.now() - updated) / 864e5 > 2) {
      h += '<p class="nw-stale">You are seeing the last saved update, from ' + esc(updated.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })) + '. Connect to the internet for the latest.</p>';
    }
    h += indexCard(D.index) + newsList() + shareBox();
    h += '<nav class="ai-pager"><a class="ai-btn ai-btn-o" href="index.html">← Preparedness guides</a><a class="ai-btn" href="ai.html">AI or not AI: see both sides →</a></nav>';
    app.innerHTML = h;
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.filter) {
      filter = b.dataset.filter;
      var y = window.scrollY;
      render();
      window.scrollTo(0, y);
    } else if (b.dataset.copy) {
      var msg = b.parentNode.querySelector('.ai-share-msg');
      var done = function () { msg.textContent = 'Link copied: ' + b.dataset.copy; };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () { msg.textContent = b.dataset.copy; });
      else msg.textContent = b.dataset.copy;
    }
  });
  render();
})();
