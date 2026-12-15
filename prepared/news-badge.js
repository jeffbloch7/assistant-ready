/* "Today's AI Fear Index" badge. Shown under the home page headline and at
   the top of AI or not AI; links to news.html. Reads news-data.js. */
(function () {
  'use strict';
  var COLORS = {
    calm: ['#E3F3EA', '#17633F', 'Calm'],
    busy: ['#FFF1D6', '#8A5A00', 'Busier than usual'],
    spike: ['#FBE4E1', '#8E271E', 'Spike']
  };

  function badge() {
    var ix = window.GWP_NEWS && window.GWP_NEWS.index;
    var a = document.createElement('a');
    a.className = 'gwp-fear-badge';
    a.href = 'news.html';
    a.style.cssText = 'display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:6px 16px;border-radius:999px;border:2px solid #DCE6F7;background:#fff;color:#1A1A1A;text-decoration:none;font-weight:700;font-size:15px';
    var label = document.createElement('span');
    label.textContent = "Today's AI Fear Index";
    a.appendChild(label);
    if (ix && COLORS[ix.level]) {
      var c = COLORS[ix.level];
      var pill = document.createElement('span');
      pill.textContent = ix.score + ' · ' + c[2];
      pill.style.cssText = 'padding:2px 10px;border-radius:999px;font-weight:800;background:' + c[0] + ';color:' + c[1];
      a.appendChild(pill);
    }
    var more = document.createElement('span');
    more.textContent = 'AI news →';
    more.style.cssText = 'color:#1458B8;font-weight:800';
    a.appendChild(more);
    return a;
  }

  // Home page: the app redraws the page often, so put the badge back after each redraw.
  function home() {
    var app = document.getElementById('gwp-app');
    if (!app) return false;
    var place = function () {
      if (app.querySelector('.gwp-fear-badge')) return;
      var paras = app.querySelectorAll('p');
      for (var i = 0; i < paras.length; i++) {
        if (/^Small steps\. Less worry\.$/.test(paras[i].textContent.trim())) {
          var wrap = document.createElement('div');
          wrap.style.cssText = 'margin-top:16px';
          wrap.className = 'gwp-noprint';
          wrap.appendChild(badge());
          paras[i].insertAdjacentElement('afterend', wrap);
          return;
        }
      }
    };
    new MutationObserver(place).observe(app, { childList: true });
    place();
    return true;
  }

  // AI or not AI: a slim bar under the page header.
  function aiPage() {
    var head = document.querySelector('.ai-header');
    if (!head || document.querySelector('.gwp-fear-badge')) return;
    var bar = document.createElement('div');
    bar.className = 'ai-wrap ai-noprint';
    bar.style.cssText = 'text-align:center;padding-top:16px';
    bar.appendChild(badge());
    head.insertAdjacentElement('afterend', bar);
  }

  function start() { if (!home()) aiPage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
