/* AI or not AI: renders the start page, levels 1 to 10 and the cheat sheet from ai-levels.js.
   One level shows at a time; the address bar hash (#level-3, #cheat-sheet) picks which. */
(function () {
  'use strict';
  var D = window.GWP_AI;
  var LEVELS = D.levels;
  var app = document.getElementById('ai-app');

  var STANCES = [
    { v: 1, label: 'Shut it down now', note: 'Stop building advanced AI until it is proven safe.' },
    { v: 2, label: 'Pause and prove it safe', note: 'Hold the frontier while rules and safety research catch up.' },
    { v: 3, label: 'Go slow, strict rules', note: 'Keep building, with binding laws and independent testing.' },
    { v: 4, label: 'Build it, light rules', note: 'Mostly let it grow, and fix problems as they show up.' },
    { v: 5, label: 'Full speed, let AI help run things', note: 'Humans are the bigger risk. Let AI take on more decisions.' }
  ];
  var WHO = {
    mod: { name: 'Moderator', role: 'Keeps it fair', color: '#5F6368' },
    sci: { name: 'The Scientist', role: 'PhD researcher who wants frontier AI unplugged now', color: '#B4544A' },
    lab: { name: 'The AI Lab CEO', role: 'Runs a safety-focused AI company', color: '#2F6FDF' },
    plat: { name: 'The Platform CEO', role: 'Runs a giant software company that sells AI tools', color: '#3B7A57' },
    stu: { name: 'A Student', role: 'Thinks humans are the problem and AI should run more', color: '#0E7C86' }
  };

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function link(name, url) { return '<a href="' + esc(url) + '">' + esc(name) + '</a>'; }
  function list(items) { return '<ul>' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

  function shareBase() {
    var host = location.hostname || '';
    return /(^|\.)(assistantready\.com|gladweprepared\.com)$/.test(host) ? location.origin + location.pathname : 'https://assistantready.com/prepared/ai.html';
  }
  function shareBox(id, title, hash) {
    var url = shareBase() + hash;
    var text = title + ': ' + url;
    return '<div class="ai-share">' +
      '<span class="ai-share-label">Share this ' + (hash === '' ? 'section' : 'page') + ':</span>' +
      '<a class="ai-pill" href="sms:?&body=' + encodeURIComponent(text) + '">Text</a>' +
      '<a class="ai-pill" href="mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text) + '">Email</a>' +
      '<button class="ai-pill" data-copy="' + esc(url) + '" id="copy-' + id + '">Copy link</button>' +
      '<span class="ai-share-msg" role="status" aria-live="polite"></span></div>';
  }

  function levelIndex(current) {
    var html = '<nav class="ai-index" aria-label="Jump to a level"><ol>';
    LEVELS.forEach(function (l) {
      html += '<li><a href="#level-' + l.n + '"' + (current === l.n ? ' aria-current="page"' : '') + '><span class="ai-num">' + l.n + '</span><span class="ai-idx-t">' + esc(l.title) + '</span></a></li>';
    });
    html += '<li><a href="#cheat-sheet"' + (current === 'cheat' ? ' aria-current="page"' : '') + '><span class="ai-num">★</span><span class="ai-idx-t">Cheat sheet</span></a></li>';
    return html + '</ol></nav>';
  }

  function stancePicker(key, heading) {
    var cur = +store(key) || 0;
    var html = '<div class="ai-stance" data-key="' + key + '"><h3>' + heading + '</h3>' +
      '<div class="ai-stance-scale" role="radiogroup" aria-label="' + esc(heading) + '">';
    STANCES.forEach(function (s) {
      html += '<button role="radio" aria-checked="' + (cur === s.v) + '" data-stance="' + s.v + '"><strong>' + esc(s.label) + '</strong><span>' + esc(s.note) + '</span></button>';
    });
    html += '</div><p class="ai-small">Saved only on this device. Nobody else sees it.</p></div>';
    return html;
  }
  function stanceCompare() {
    var a = +store('gwp-ai-stance-start') || 0, b = +store('gwp-ai-stance-end') || 0;
    if (!a || !b) return '';
    var la = STANCES[a - 1].label, lb = STANCES[b - 1].label;
    var msg = a === b ? 'You ended where you started: <strong>' + esc(la) + '</strong>. Now you know the strongest arguments against your view, too.'
      : 'You moved from <strong>' + esc(la) + '</strong> to <strong>' + esc(lb) + '</strong>. Changing your mind when you learn more is a strength, not a weakness.';
    return '<div class="ai-compare">' + msg + '</div>';
  }

  function viewStart() {
    var h = '<section class="ai-hero"><p class="ai-kicker">A 10-level guide</p>' +
      '<h1>AI or <span class="ai-grad">not AI</span>?</h1>' +
      '<p class="ai-lead">Is artificial intelligence good for people? Who should control it? Ten short levels take you from "what is AI?" to the debate happening between tech CEOs and the scientists who want it switched off. By the end, you can hold your own with anyone at the table.</p>' +
      '<div class="ai-cta"><a class="ai-btn" href="#level-1">Start at Level 1</a><a class="ai-btn ai-btn-o" href="#cheat-sheet">Cheat sheet</a></div></section>';
    h += '<div class="ai-card">' + stancePicker('gwp-ai-stance-start', 'Before you start: where do you stand right now?') + '</div>';
    h += '<div class="ai-card"><h2>How the levels work</h2><ul class="ai-how">' +
      '<li><strong>Levels 1 to 3:</strong> what AI is, how chatbots work, and how AI already touches your life. Great for kids and grandparents.</li>' +
      '<li><strong>Levels 4 to 6:</strong> jobs, the "doing what we mean" problem, and the seven camps in the debate.</li>' +
      '<li><strong>Levels 7 to 10:</strong> power and politics, the serious risk arguments, how to reason about odds and values, today\'s rules, and a full debate.</li></ul>' +
      '<p>Every level has the best case from <span class="ai-tag ai-tag-w">Worried</span> and <span class="ai-tag ai-tag-h">Hopeful</span> sides, words in quote marks that link to where they were said, and a <strong>Say it at dinner</strong> box with lines you can actually use.</p>' +
      '<p class="ai-small">We do not tell you what to think. Facts checked ' + esc(D.asOf) + '. AI changes fast, so check the sources.</p></div>';
    h += '<h2 class="ai-h2">Jump to a level</h2>' + levelIndex(0);
    h += shareBox('start', 'AI or not AI: a 10-level guide to the AI debate', '');
    return h;
  }

  function sidesBox(s) {
    return '<div class="ai-sides"><div class="ai-side ai-side-w"><h3>Worried side says</h3>' + list(s.worried) + '</div>' +
      '<div class="ai-side ai-side-h"><h3>Hopeful side says</h3>' + list(s.hopeful) + '</div></div>';
  }

  function viewLevel(n) {
    var l = LEVELS[n - 1];
    var h = '<div class="ai-level-head"><p class="ai-kicker">Level ' + l.n + ' of 10 · ' + esc(l.reader) + ' · about ' + l.minutes + ' min</p>' +
      '<div class="ai-meter" aria-hidden="true"><span style="width:' + (l.n * 10) + '%"></span></div>' +
      '<h1 tabindex="-1" id="ai-title">' + esc(l.title) + '</h1>' +
      '<p class="ai-oneline"><strong>In one sentence:</strong> ' + esc(l.oneLine) + '</p></div>';
    l.body.forEach(function (b) { h += '<section class="ai-card"><h2>' + esc(b.h) + '</h2>' + b.html + '</section>'; });

    if (l.camps) {
      h += '<section class="ai-card"><h2>The seven camps, at their strongest</h2><div class="ai-camps">';
      l.camps.forEach(function (c) {
        h += '<div class="ai-camp" style="border-top-color:' + c.color + '"><h3>' + esc(c.name) + '</h3><p class="ai-small">' + esc(c.who) + '</p><p>' + esc(c.view) + '</p>' +
          (c.quote ? '<blockquote>' + esc(c.quote) + ' <cite>' + link(c.qsrc, c.qurl) + '</cite></blockquote>' : '<p class="ai-small">Read more: ' + link(c.qsrc, c.qurl) + '</p>') + '</div>';
      });
      h += '</div></section>';
    }
    if (l.policies) {
      h += '<section class="ai-card"><h2>The menu of options</h2><p>These are the main ideas on the table. Each has a real argument for it and a real problem.</p><div class="ai-policies">';
      l.policies.forEach(function (p) {
        h += '<div class="ai-policy"><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p><p class="ai-pro"><strong>For:</strong> ' + esc(p[2]) + '</p><p class="ai-con"><strong>Against:</strong> ' + esc(p[3]) + '</p></div>';
      });
      h += '</div></section>';
    }
    if (l.debate) {
      h += '<section class="ai-card"><h2>The big debate</h2><p>Three characters on stage, plus a question from the audience. They are <strong>composites, not real people</strong>: every line is built from things real leaders and scientists have said or written, and the links under each line show where. Judge them on their arguments, not their confidence.</p><div class="ai-debate">';
      l.debate.forEach(function (d) {
        var w = WHO[d.who];
        h += '<div class="ai-line ai-line-' + d.who + '"><div class="ai-who" style="color:' + w.color + '">' + esc(w.name) + ' <span>' + esc(w.role) + '</span></div><p>' + esc(d.line) + '</p>' +
          (d.basis ? '<p class="ai-basis">Based on: ' + d.basis.map(function (b) { return link(b[0], b[1]); }).join(' · ') + '</p>' : '') + '</div>';
      });
      h += '</div></section>';
    }

    h += sidesBox(l.sides);
    l.know.forEach(function (k) { h += '<div class="ai-know"><div class="ai-label">Did you know?</div>' + esc(k.t) + ' <a href="' + esc(k.url) + '">' + esc(k.src) + '</a></div>'; });
    h += '<div class="ai-dinner"><div class="ai-label">Say it at dinner</div>' + list(l.dinner) + '</div>';
    h += '<div class="ai-grid2"><section class="ai-card"><h2>Words to know</h2><dl class="ai-terms">' +
      l.terms.map(function (t) { return '<dt>' + esc(t[0]) + '</dt><dd>' + esc(t[1]) + '</dd>'; }).join('') + '</dl></section>' +
      '<section class="ai-card"><h2>Talk it over</h2>' + list(l.talk) + '</section></div>';
    h += '<p class="ai-sources"><strong>Sources and further reading:</strong> ' + l.sources.map(function (s) { return link(s[0], s[1]); }).join(' · ') + '</p>';

    if (l.n === 10) {
      h += '<div class="ai-card">' + stancePicker('gwp-ai-stance-end', 'You made it through all 10 levels. Where do you stand now?') + '<div id="ai-compare">' + stanceCompare() + '</div></div>';
    }
    h += shareBox('lvl' + l.n, 'AI or not AI, Level ' + l.n + ': ' + l.title, '#level-' + l.n);
    h += '<nav class="ai-pager" aria-label="Level pages">' +
      (l.n > 1 ? '<a class="ai-btn ai-btn-o" href="#level-' + (l.n - 1) + '">← Level ' + (l.n - 1) + '</a>' : '<a class="ai-btn ai-btn-o" href="#start">← Start</a>') +
      (l.n < 10 ? '<a class="ai-btn" href="#level-' + (l.n + 1) + '">Level ' + (l.n + 1) + ': ' + esc(LEVELS[l.n].title) + ' →</a>' : '<a class="ai-btn" href="#cheat-sheet">Cheat sheet →</a>') +
      '</nav>';
    return h;
  }

  function viewCheat() {
    var c = D.cheat;
    var h = '<div class="ai-level-head"><p class="ai-kicker">Printable · one page to bring to the table</p><h1 tabindex="-1" id="ai-title">AI debate cheat sheet</h1></div>';
    h += '<section class="ai-card"><h2>Numbers worth knowing</h2><div class="ai-nums">' +
      c.numbers.map(function (n) { return '<div><strong>' + esc(n[0]) + '</strong><span>' + esc(n[1]) + '</span></div>'; }).join('') + '</div></section>';
    h += '<section class="ai-card"><h2>Questions to ask each side</h2><div class="ai-asks">' +
      c.ask.map(function (a) { return '<div><h3>' + esc(a[0]) + '</h3>' + list(a[1]) + '</div>'; }).join('') + '</div></section>';
    h += '<section class="ai-card"><h2>How to argue well</h2><ol><li><strong>Steelman first:</strong> say their view so well they agree with your summary.</li><li><strong>Ask for numbers:</strong> how likely, and by when?</li><li><strong>Find the crux:</strong> what would change your mind?</li><li><strong>Split facts from values:</strong> "will it happen?" is different from "is that OK?"</li><li><strong>Go deep on one point</strong> instead of firing off ten.</li></ol></section>';
    h += '<section class="ai-card"><h2>Key words</h2><dl class="ai-terms ai-terms-cols">';
    LEVELS.forEach(function (l) { l.terms.forEach(function (t) { h += '<dt>' + esc(t[0]) + ' <span class="ai-small">(Level ' + l.n + ')</span></dt><dd>' + esc(t[1]) + '</dd>'; }); });
    h += '</dl></section>';
    h += '<div class="ai-print-row ai-noprint"><button class="ai-btn" id="ai-print">Print the cheat sheet</button></div>';
    h += shareBox('cheat', 'AI or not AI: debate cheat sheet', '#cheat-sheet');
    h += '<nav class="ai-pager ai-noprint"><a class="ai-btn ai-btn-o" href="#level-10">← Level 10</a><a class="ai-btn ai-btn-o" href="#start">Back to start</a></nav>';
    return h;
  }

  function render() {
    var hash = location.hash.replace('#', '');
    var m = /^level-(\d+)$/.exec(hash);
    var n = m ? Math.min(10, Math.max(1, +m[1])) : 0;
    var html, cur;
    if (n) { html = viewLevel(n); cur = n; }
    else if (hash === 'cheat-sheet') { html = viewCheat(); cur = 'cheat'; }
    else { html = viewStart(); cur = 0; }
    app.innerHTML = html;
    document.querySelectorAll('.ai-topnav a').forEach(function (a) {
      var t = a.getAttribute('href').slice(1);
      var on = (n && t === 'level-' + n) || (cur === 'cheat' && t === 'cheat-sheet') || (!n && cur === 0 && t === 'start');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = (n ? 'Level ' + n + ': ' + LEVELS[n - 1].title + ' · ' : cur === 'cheat' ? 'Cheat sheet · ' : '') + 'AI or not AI · Glad We Prepared';
    var curPill = document.querySelector('.ai-topnav a[aria-current="page"]');
    if (curPill && curPill.scrollIntoView) curPill.scrollIntoView({ block: 'nearest', inline: 'center' });
    window.scrollTo(0, 0);
    var t = document.getElementById('ai-title');
    if (t && hash) t.focus({ preventScroll: true });
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.stance) {
      var box = b.closest('.ai-stance');
      store(box.dataset.key, b.dataset.stance);
      box.querySelectorAll('[data-stance]').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      var cmp = document.getElementById('ai-compare');
      if (cmp) cmp.innerHTML = stanceCompare();
    } else if (b.dataset.copy) {
      var msg = b.parentNode.querySelector('.ai-share-msg');
      var done = function () { msg.textContent = 'Link copied: ' + b.dataset.copy; };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () { msg.textContent = b.dataset.copy; });
      else msg.textContent = b.dataset.copy;
    } else if (b.id === 'ai-print') {
      window.print();
    }
  });
  window.addEventListener('hashchange', render);
  render();
})();
