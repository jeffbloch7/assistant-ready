/* Glad We Prepared: a tiny template renderer.
   The page markup lives in <template id="gwp-template"> in index.html.
   {{ name }} fills in a value, <sc-for list="{{ items }}" as="x"> repeats,
   <sc-if value="{{ flag }}"> shows or hides, onClick / onChange wire up events.
   Everything is in this folder, so it can move to its own domain as-is. */
(function () {
  'use strict';

  var STORE_KEY = 'gladweprepared.v1';
  var SAVED_KEYS = ['level', 'topic', 'earned', 'collected', 'panelSeen', 'facts', 'feelings', 'needs', 'checked', 'showCost'];
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var ONE_HOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    this.state = Object.assign({}, this.state, patch);
    save(this.state);
    render();
  };
  window.DCLogic = DCLogic;

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save(state) {
    var out = {};
    SAVED_KEYS.forEach(function (k) { out[k] = state[k]; });
    try { localStorage.setItem(STORE_KEY, JSON.stringify(out)); } catch (e) { /* private mode: fine */ }
  }

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function fill(text, scope) {
    return text.replace(HOLE, function (_, p) {
      var v = lookup(scope, p);
      return v == null ? '' : String(v);
    });
  }

  function build(node, scope, out) {
    if (node.nodeType === 3) {
      out.appendChild(document.createTextNode(fill(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;

    if (tag === 'sc-for') {
      var m = ONE_HOLE.exec(node.getAttribute('list') || '');
      var list = m ? lookup(scope, m[1]) : [];
      var as = node.getAttribute('as') || 'item';
      (list || []).forEach(function (item) {
        var inner = Object.create(scope);
        inner[as] = item;
        kids(node, inner, out);
      });
      return;
    }
    if (tag === 'sc-if') {
      var mm = ONE_HOLE.exec(node.getAttribute('value') || '');
      if (mm && lookup(scope, mm[1])) kids(node, scope, out);
      return;
    }

    var el = node.cloneNode(false);
    Array.prototype.slice.call(node.attributes).forEach(function (attr) {
      var name = attr.name;
      if (name.indexOf('hint-') === 0) { el.removeAttribute(name); return; }
      if (name.indexOf('on') === 0) {
        el.removeAttribute(name);
        var h = ONE_HOLE.exec(attr.value);
        var fn = h && lookup(scope, h[1]);
        if (typeof fn === 'function') {
          var evt = name === 'onchange' ? (node.getAttribute('type') === 'file' ? 'change' : 'input') : name.slice(2);
          el.addEventListener(evt, fn);
        }
        return;
      }
      if (attr.value.indexOf('{{') === -1) return;
      var val = fill(attr.value, scope);
      if (name === 'checked' || name === 'disabled') {
        el.removeAttribute(name);
        el[name] = val === 'true';
      } else if (name === 'value' && (tag === 'textarea' || tag === 'input')) {
        el.removeAttribute('value');
        el.value = val;
        el.__gwpValue = val;
      } else {
        el.setAttribute(name, val);
      }
    });
    kids(node, scope, el);
    if (el.__gwpValue != null) el.value = el.__gwpValue;
    out.appendChild(el);
  }
  function kids(node, scope, out) {
    var src = node.content || node;
    for (var c = src.firstChild; c; c = c.nextSibling) build(c, scope, out);
  }

  var root, tpl, comp;
  function render() {
    var vals = comp.renderVals();
    var active = document.activeElement;
    var inRoot = active && root.contains(active);
    var focusId = inRoot && active.id ? active.id : null;
    var focusables = inRoot && !focusId ? Array.prototype.slice.call(root.querySelectorAll('button, a, textarea')) : [];
    var focusIdx = focusables.indexOf(active);
    var selStart = focusId && active.selectionStart, selEnd = focusId && active.selectionEnd;
    var frag = document.createDocumentFragment();
    kids(tpl, vals, frag);
    root.replaceChildren(frag);
    if (focusId) {
      var again = document.getElementById(focusId);
      if (again) {
        again.focus({ preventScroll: true });
        if (selStart != null && again.setSelectionRange) again.setSelectionRange(selStart, selEnd);
      }
    } else if (focusIdx > -1) {
      var next = root.querySelectorAll('button, a, textarea')[focusIdx];
      if (next) next.focus({ preventScroll: true });
    }
  }

  // Jump to a section after switching areas: smooth scroll (unless reduced motion), then move focus there.
  window.gwpGo = function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  // Save codes: the visitor's saved progress as text they can copy or download.
  // Nothing is sent anywhere; the code itself carries the data.
  var CODE_PREFIX = 'GWP1-';
  window.gwpEncode = function (state) {
    var out = {};
    SAVED_KEYS.forEach(function (k) { out[k] = state[k]; });
    var bytes = new TextEncoder().encode(JSON.stringify(out));
    var bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return CODE_PREFIX + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  window.gwpDecode = function (code) {
    var t = String(code || '').replace(/\s+/g, '');
    var i = t.indexOf(CODE_PREFIX);
    if (i < 0) return null;
    try {
      var b64 = t.slice(i + CODE_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
      var data = JSON.parse(new TextDecoder().decode(bytes));
      if (!data || typeof data !== 'object') return null;
      var out = {};
      SAVED_KEYS.forEach(function (k) { if (data[k] !== undefined) out[k] = data[k]; });
      return out;
    } catch (e) { return null; }
  };

  window.gwpStart = function (Component) {
    root = document.getElementById('gwp-app');
    tpl = document.getElementById('gwp-template');
    comp = new Component({});
    comp.state = Object.assign({}, comp.state, load());
    render();
  };
})();

/* The page's data and behavior (ported from the clickable prototype). */
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      area: 'prep',
      level: 1,
      topic: 'money',
      earned: {},
      scenIdx: 0, scenPick: null, scenScore: 0,
      collected: {}, deckLevel: 'all', deckTopic: 'all',
      panelQ: 'My bank app has been down for 3 days and my card keeps getting declined.', panelPicked: ['em', 'reg', 'coach', 'collapse', 'grandma'], panelCat: 'all', panelAsked: true, panelSeen: {},
      facts: 'All 4 of us safe at home. Cards and internet out since Tuesday. We have food and water for 2 weeks.',
      feelings: 'Tired and a little anxious, but managing.',
      needs: "Please refill Mom's prescription by phone and check on Aunt Ruth. Next text Friday 6 pm."
    };
  }
  toggleBadge(id) {
    const earned = Object.assign({}, this.state.earned);
    earned[id] = !earned[id];
    this.setState({ earned });
  }
  renderVals() {
    const s = this.state;
    const FLAGS = {
      match: ['Matches official guidance', '#E3F6EC', '#17633F'],
      reasonable: ['Goes further, reasonable', '#E4EEFB', '#1F4E8C'],
      caution: ['Goes further, use caution', '#FCEFD9', '#7A420A'],
      conflict: ['Use caution: some tips conflict with evidence', '#FBE4E1', '#8E271E']
    };
    const pill = (f) => 'background:' + FLAGS[f][1] + ';color:' + FLAGS[f][2] + ';padding:4px 10px;border-radius:999px;font-size:12px;font-weight:800';

    const A = [
      { k: 'learn', name: 'Learn', icon: 'L', color: '#1458B8', tint: '#E4EEFB', blurb: 'Calm explainers and rated expert advice.' },
      { k: 'prep', name: 'Prep', icon: 'P', color: '#1E8C57', tint: '#E3F6EC', blurb: 'Pick your level and take the next step.' },
      { k: 'fun', name: 'Fun', icon: 'F', color: '#C77A00', tint: '#FFF3D6', blurb: 'Badges, XP, family challenges and hobbies.' },
      { k: 'good', name: 'Good news', icon: 'G', color: '#6B3FA0', tint: '#F1EBFA', blurb: 'Perspective, and people helping people.' }
    ];
    const areas = A.map((a) => {
      const on = a.k === s.area;
      return { name: a.name, icon: a.icon, blurb: a.blurb, pressed: on ? 'true' : 'false',
        pick: () => this.setState({ area: a.k }),
        style: 'text-align:left;min-height:100px;padding:18px 20px;border-radius:20px;color:#1A1A1A;background:' + (on ? a.tint : '#FFFFFF') + ';border:3px solid ' + (on ? a.color : '#FFFFFF') + ';box-shadow:0 4px 0 ' + (on ? a.color : '#D7DAE0'),
        iconStyle: 'width:34px;height:34px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:17px;color:#fff;background:' + a.color };
    });

    const L = [
      { n: 1, name: 'Weekend ready', flagKey: 'match', cost: 'Low',
        scenario: 'A storm or outage knocks out power, cards and ATMs for a few days.',
        ai: ['Agree on a family code word for urgent calls.', 'Hang up on urgent money requests and call back on a number you know.', 'Never pay strangers with gift cards, wire transfers or crypto.', 'Turn on two-step sign-in for email and bank accounts.'],
        backers: 'FEMA (Ready.gov), UK "Be Ready," EU 72-hour advice',
        perspective: 'This is the official baseline, and it covers the short outages that make up most real emergencies. Finishing it is a genuine accomplishment.',
        fun: 'Try a candlelit board-game night with the power off. Did the radio and flashlights work?',
        money: ['Keep small bills at home, since ATMs and cards may not work.', 'Know where copies of your ID and insurance are.'],
        comms: ['Battery or hand-crank radio.', 'Charged power bank for each phone.', 'Text instead of calling when networks are busy.'],
        food: ['3 days of food you can eat without cooking.', '1 gallon of water per person per day, for 3 days.', 'Flashlight and a first-aid kit.'],
        family: ['Choose one out-of-town contact for everyone to report to.', "Print everyone's phone numbers.", 'Lock doors and windows, and keep entry lights on at night.'] },
      { n: 2, name: 'Two weeks steady', flagKey: 'match', cost: 'Low to medium',
        scenario: 'A regional disaster leaves banks, cards or the internet down for one to two weeks.',
        ai: ['Turn on automatic updates for phones and computers.', 'Use a password manager.', 'Make social media private.', 'Walk older relatives through scam warning signs.'],
        backers: 'American Red Cross, CDC, Washington State, Sweden',
        perspective: 'People in disasters overwhelmingly pull together. Two weeks of supplies lets you be one of the helpers instead of one who needs help.',
        fun: 'Take the Blackout Weekend challenge as a family and earn your first big badge.',
        money: ['Cash for about two weeks of basics, in small bills.', 'Paper copy of account numbers and who to call for each bill.', "Fill in FEMA's Emergency Financial First Aid Kit."],
        comms: ['Walkie-talkies or GMRS radios for the household and neighbors.', 'Printed contact list and local map.'],
        food: ['Two weeks of water; replace stored water every 6 months.', 'Two weeks of shelf-stable food.', 'A 7-day supply of medicine.'],
        family: ['Agree a daily check-in time.', 'Give each relative a role: relay, document keeper, host.', 'Save a Facts, Feelings, Needs message template.', 'Get to know your neighbors and agree to watch out for each other.', 'Take photos of your valuables for a simple home inventory.'] },
      { n: 3, name: 'Three-month cushion', flagKey: 'reasonable', cost: 'Medium',
        scenario: 'A job loss, a price spike, or months of patchy store shelves.',
        ai: ['Freeze your credit with all three credit bureaus.', 'Keep paper copies of key contacts and account recovery codes.'],
        backers: 'Michał Zalewski, The Prepared, The Survival Mom, Latter-day Saints guidance',
        perspective: 'This level pays off even if disaster never comes. Savings and a full pantry soften the ordinary setbacks that are far more likely.',
        fun: 'Host a Pantry Chef night: cook only from storage and find recipes the family loves.',
        money: ['3 to 6 months of expenses in savings.', '2 to 4 weeks of expenses in cash.', 'Accounts at two institutions, such as a bank and a credit union.', 'FDIC covers $250,000 per depositor, per category, per bank.'],
        comms: ['Entry-level ham radio license: about a week of study and about $40.'],
        food: ['A three-month pantry of foods you normally eat, rotated.', 'A water filter or purification method.', 'Extra medicine where your insurance allows.'],
        family: ['One relative or household member with a ham radio license.', 'A relative holds copies of your documents.'] },
      { n: 4, name: 'Self-reliant home', flagKey: 'caution', cost: 'High',
        scenario: 'A long regional breakdown in food and fuel supply chains.',
        ai: [],
        backers: 'USU Extension food storage plan, homesteaders, Fernando "FerFAL" Aguirre',
        perspective: 'Big predicted collapses rarely arrive. Build this level only if it fits your budget, space and interests.',
        fun: 'Start a garden or join a local ham radio club. These are hobbies first, preparation second.',
        money: ['A small share of savings in gold or silver.', 'Skills others will trade for.'],
        comms: ['Longer-range ham radio.', 'A neighborhood radio net.'],
        food: ['6 to 12 months of staples such as rice, beans and wheat.', 'A garden and rain catchment.', 'Solar power for essentials.'],
        family: ['A written plan for reuniting if travel is cut off.'] },
      { n: 5, name: 'Collapse planning', flagKey: 'conflict', cost: 'Very high',
        scenario: 'A lasting breakdown of law and order.',
        ai: [],
        backers: 'Fringe channels and authors',
        perspective: 'From the Millerites in 1843 to Y2K, predicted doomsdays have come and gone. Treat this level as reading, not a to-do list.',
        fun: 'Enjoy it as you would a good survival novel, and spend your energy on levels 1 to 3.',
        money: ['Large holdings in precious metals.', 'Caution: pulling all money out of FDIC-insured banks conflicts with the evidence.'],
        comms: ['Fully off-grid networks.'],
        food: ['A year or more of food.', 'A farm or remote property.'],
        family: ['Pre-agreed off-grid meeting points.'] }
    ];
    const curRaw = L[s.level - 1];
    const cur = Object.assign({}, curRaw, { flag: FLAGS[curRaw.flagKey][0], flagStyle: pill(curRaw.flagKey) });
    const levels = L.map((l) => {
      const on = l.n === s.level;
      const reached = l.n <= s.level;
      return {
        n: l.n, name: l.name, pressed: on ? 'true' : 'false',
        pick: () => this.setState({ level: l.n }),
        dotStyle: 'box-sizing:border-box;width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:22px;' + (on ? 'background:#7B5CF0;color:#fff;border:3px solid #5B3FD0;box-shadow:0 4px 0 #5B3FD0,0 0 0 6px #E5DEFD' : reached ? 'background:#2F6FDF;color:#fff;border:3px solid #1F55B8;box-shadow:0 4px 0 #1F55B8' : 'background:#fff;color:#2F6FDF;border:3px solid #D7DAE0;box-shadow:0 4px 0 #D7DAE0'),
        labelStyle: 'font-size:14px;text-align:center;' + (on ? 'font-weight:800' : 'font-weight:700;color:#5F6368')
      };
    });
    const T = [['money', 'Money'], ['comms', 'Communications'], ['food', 'Food and water'], ['family', 'Family check-ins'], ['ai', 'AI-era safety']];
    const topics = T.map(([k, label]) => {
      const on = k === s.topic;
      return { label, pressed: on ? 'true' : 'false', pick: () => this.setState({ topic: k }),
        style: 'min-height:44px;padding:0 18px;border-radius:999px;font-size:14px;font-weight:800;' + (on ? 'background:#2F6FDF;color:#fff;border:2px solid #2F6FDF' : 'background:#fff;color:#2F6FDF;border:2px solid #D7DAE0') };
    });
    const topicLabel = T.find((t) => t[0] === s.topic)[1];
    const actions = curRaw[s.topic].map((t) => ({ text: t }));
    const noActions = actions.length === 0;
    const checked = s.checked || {};
    const checklist = T.filter(([k]) => curRaw[k].length > 0).map(([k, label]) => {
      const items = curRaw[k].map((text, i) => {
        const id = 'ck-' + curRaw.n + '-' + k + '-' + i;
        const on = !!checked[id];
        return { id, text, on: on ? 'true' : 'false',
          textStyle: on ? 'text-decoration: line-through; color: #5F6368' : '',
          toggle: () => { const c = Object.assign({}, this.state.checked); c[id] = !c[id]; this.setState({ checked: c }); } };
      });
      return { label, items, headStyle: 'margin:0 0 10px;font-size:14px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:' + ({ money: '#17784A', comms: '#1458B8', food: '#B35C00', family: '#6B3FA0', ai: '#0F7C8C' })[k] };
    });
    const checkIds = checklist.reduce((all, g) => all.concat(g.items), []);
    const checkDone = checkIds.filter((it) => it.on === 'true').length;
    const checkNote = curRaw.n > 1 ? 'It builds on Level ' + (curRaw.n - 1) + ', so finish that one first.' : 'This is the starting point most experts agree on.';

    const E = [
      { level: 1, f: 'match', title: 'Build a Kit', who: 'FEMA, Ready.gov', url: 'https://www.ready.gov/kit', summary: 'The national baseline list: water, food, radio, light, first aid, and some cash for several days.' },
      { level: 2, f: 'match', title: 'Survival Kit Supplies', who: 'American Red Cross', url: 'https://redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html', summary: '15 basics, with 3 days of supplies to evacuate and 2 weeks at home.' },
      { level: 3, f: 'reasonable', title: 'Practical Doomsday', who: 'Michał Zalewski', url: 'https://penguinrandomhouse.com/books/705397/practical-doomsday-by-michal-zalewski', summary: 'A calm, data-minded guide: prepare for likely risks first, with savings, cash and two banks.' },
      { level: 4, f: 'caution', title: 'The Modern Survival Manual', who: 'Fernando "FerFAL" Aguirre', url: 'https://www.lulu.com/shop/fernando-ferfal-aguirre/the-modern-survival-manual-surviving-the-economic-collapse/paperback/product-1m2vrzj5.html', summary: "Lessons from Argentina's 2001 banking crisis: cash in several forms, community and personal security." }
    ];
    const experts = E.map((e) => ({
      level: e.level, title: e.title, who: e.who, url: e.url, summary: e.summary,
      flag: FLAGS[e.f][0], flagStyle: pill(e.f),
      pick: () => this.setState({ level: e.level, area: 'prep' })
    }));

    const B = [
      ['contact', 'Out-of-town contact'], ['water', 'Water wise'], ['radio', 'Radio ready'], ['cash', 'Cash cushion'],
      ['blackout', 'Blackout weekend'], ['pantry', 'Pantry chef'], ['checkin', 'Radio check-in'], ['firstaid', 'First aid trained'], ['panel', 'Second opinion']
    ];
    const panelBadge = Object.keys(s.panelSeen).length >= 3;
    const earnedNow = Object.assign({}, s.earned, { panel: panelBadge });
    const badges = B.map(([id, name]) => {
      const on = !!earnedNow[id];
      return { name, pressed: on ? 'true' : 'false', mark: on ? '★' : '?', state: on ? 'Earned · 100 XP' : (id === 'panel' ? 'Ask the panel all 3 situations' : 'Locked'),
        toggle: () => { if (id !== 'panel') this.toggleBadge(id); },
        style: 'display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 12px;border-radius:18px;min-height:124px;color:#1A1A1A;' + (on ? 'background:#FFF3D6;border:3px solid #F2B33D;box-shadow:0 4px 0 #C98F1F' : 'background:#F7F8FA;border:3px dashed #D7DAE0'),
        medalStyle: 'width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;' + (on ? 'background:#2F6FDF;color:#fff;box-shadow:0 3px 0 #1F55B8' : 'background:#fff;color:#8A97AB;border:2px solid #D7DAE0') };
    });
    const earnedCount = B.filter(([id]) => earnedNow[id]).length;
    const RANKS = ['Rookie', 'Rookie', 'Ready', 'Ready', 'Steady', 'Steady', 'Pro', 'Pro', 'Pro', 'Hero'];
    const rank = RANKS[earnedCount];
    const nextAt = [2, 2, 4, 4, 6, 6, 9, 9, 9, null][earnedCount];
    const nextRank = nextAt ? (nextAt - earnedCount) + ' more badge' + (nextAt - earnedCount > 1 ? 's' : '') + ' to reach ' + RANKS[nextAt] + '.' : 'Top rank reached!';

    const C = [
      { id: 'blackout', length: 'A weekend', name: 'Blackout weekend', desc: 'Lights and screens off for 48 hours, with the fridge and any medical equipment left on. Cook, play games, tell stories, and note what you wished you had.' },
      { id: 'pantry', length: 'One evening', name: 'Pantry chef night', desc: 'Make dinner using only your stored food. Rotate what is near its date and find recipes the family actually likes.' },
      { id: 'checkin', length: '30 minutes', name: 'Radio check-in', desc: 'At a set time, reach every family member using only walkie-talkies or texts. Practice the Facts, Feelings, Needs message.' }
    ];
    const challenges = C.map((c) => {
      const on = !!s.earned[c.id];
      return { length: c.length, name: c.name, desc: c.desc, toggle: () => this.toggleBadge(c.id),
        btnLabel: on ? 'Done! Badge earned' : 'Mark as done',
        btnStyle: 'min-height:44px;padding:0 18px;border-radius:999px;font-weight:800;font-size:14px;align-self:flex-start;border:none;' + (on ? 'background:#2BB673;color:#fff;box-shadow:0 3px 0 #1E8C57' : 'background:#2F6FDF;color:#fff;box-shadow:0 3px 0 #1F55B8') };
    });

    const SC = [
      { q: 'A storm knocked out power, and card readers at the grocery store are down. You need milk and medicine. What do you do?', best: 1,
        opts: ['Wait in line for the ATM.', 'Pay with the small bills you keep at home.', 'Drive around looking for a store that works.'],
        why: ['ATMs often go down in the same outage.', 'Exactly right. Ready.gov suggests keeping small bills at home because ATMs and cards may not work.', 'That burns fuel you may need later. Try cash first.'] },
      { q: 'Phone lines are jammed after an earthquake, and your family far away will be worried. What do you do?', best: 2,
        opts: ['Call again and again until it connects.', 'Wait until things calm down to reach out.', 'Text your out-of-town contact: facts, feelings, needs.'],
        why: ['Redialing clogs the network. The FCC says keep calls short and try texting.', 'Your family will worry. A short text now helps everyone.', 'Perfect. Texts get through more often and keep lines free for emergencies.'] },
      { q: 'The power has been out all day, and your elderly neighbor lives alone. What do you do?', best: 0,
        opts: ['Knock and check on them.', 'Assume someone else will.', 'Call 911 and ask them to check.'],
        why: ['That is what most people do in a disaster: help. You may be the first responder they need.', 'In disasters, neighbors are often the first and fastest help.', 'Save 911 for true emergencies so lines stay open. Knock first.'] }
    ];
    const scenRaw = SC[s.scenIdx];
    const answered = s.scenPick !== null;
    const scenOpts = scenRaw.opts.map((t, i) => {
      let look = 'background:#FFFFFF;color:#1A1A1A;border:3px solid #FFFFFF;box-shadow:0 3px 0 #000000';
      if (answered && i === scenRaw.best) look = 'background:#E3F6EC;color:#17633F;border:3px solid #2BB673;box-shadow:0 3px 0 #1E8C57';
      else if (answered && i === s.scenPick) look = 'background:#FBE4E1;color:#8E271E;border:3px solid #E07A6E;box-shadow:0 3px 0 #B4544A';
      else if (answered) look = 'background:#333333;color:#D6E2F5;border:3px solid #333333';
      return { text: t, style: 'text-align:left;min-height:48px;padding:10px 16px;border-radius:14px;font-size:15px;font-weight:700;' + look,
        pick: () => { if (this.state.scenPick === null) this.setState({ scenPick: i, scenScore: this.state.scenScore + (i === scenRaw.best ? 1 : 0) }); } };
    });
    const lastScen = s.scenIdx === SC.length - 1;
    const scenFeedback = answered ? ((s.scenPick === scenRaw.best ? 'Nice! ' : 'Good try. ') + scenRaw.why[s.scenPick]) : '';

    const TOPIC = { money: ['Money', '#17784A'], comms: ['Communications', '#1458B8'], food: ['Food and water', '#B35C00'], family: ['Family', '#6B3FA0'], ai: ['AI-era safety', '#0F7C8C'] };
    const TIPS = [
      ['m1a', 1, 'money', 'match', 'Keep small bills at home, because ATMs and cards may not work in an outage.', 'FEMA and Operation HOPE', 'https://www.ready.gov/financial-preparedness'],
      ['m1b', 1, 'money', 'match', 'Insured bank deposits are covered to $250,000 per depositor, per bank, per category. No insured loss since 1933.', 'FDIC', 'https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance'],
      ['m1c', 1, 'money', 'match', 'Keep copies of your ID, insurance and bank details somewhere safe and easy to grab.', 'FEMA and Operation HOPE', 'https://www.ready.gov/financial-preparedness'],
      ['c1', 1, 'comms', 'match', 'Text instead of calling, and keep a backup charger for your phone.', 'FCC', 'https://www.fcc.gov/emergency'],
      ['c1b', 1, 'comms', 'match', 'Keep a battery or hand-crank radio, such as a NOAA Weather Radio, for news when power and internet are out.', 'Ready.gov (FEMA)', 'https://www.ready.gov/kit'],
      ['c1c', 1, 'comms', 'match', 'Choose one out-of-town contact everyone reports to. Distant lines are often easier to reach.', 'Ready.gov (FEMA)', 'https://www.ready.gov/plan'],
      ['f1', 1, 'food', 'match', 'Store several days of food and 1 gallon of water per person per day.', 'Ready.gov (FEMA)', 'https://www.ready.gov/kit'],
      ['f1b', 1, 'food', 'match', 'Pick foods you can eat without cooking, and keep a manual can opener with them.', 'Ready.gov (FEMA)', 'https://www.ready.gov/kit'],
      ['f1c', 1, 'food', 'match', 'Unopened store-bought bottled water is the simplest, most reliable emergency supply.', 'CDC', 'https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html'],
      ['y1a', 1, 'family', 'match', 'Learn to apply pressure, pack a wound and use a tourniquet in a short, free class.', 'Stop the Bleed', 'https://www.stopthebleed.org'],
      ['y1b', 1, 'family', 'match', 'When someone is upset, listen and comfort without pushing them to talk.', 'NCTSN Psychological First Aid', 'https://www.nctsn.org/resources/psychological-first-aid-pfa-field-operations-guide-2nd-edition'],
      ['y1c', 1, 'family', 'match', 'Keep at least a 7-day supply of any medicines your family takes.', 'American Red Cross', 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html'],
      ['y1d', 1, 'family', 'match', 'Start with a basic plan and kit, and skip the doomsday gear.', 'The Prepared', 'https://theprepared.com'],
      ['yh1', 1, 'family', 'match', 'Lock every door and window, including sliding doors, and use a deadbolt on outside doors.', 'National Neighborhood Watch Institute', 'https://www.nnwi.org/wp-content/v5-home/handbooks/home-personal-security-handbook-read.html'],
      ['yh2', 1, 'family', 'match', 'Keep entry lights on at night, or use timers, so your home always looks lived-in.', 'National Neighborhood Watch Institute', 'https://www.nnwi.org/wp-content/v5-home/handbooks/home-personal-security-handbook-read.html'],
      ['yh3', 1, 'family', 'match', 'Skip the spare key under the mat, and wait until you are home to post trip photos.', 'Fairfax County, Virginia', 'https://www.fairfaxcounty.gov/news/8-ways-keep-burglars-away-your-home-summer'],
      ['m2', 2, 'money', 'match', 'Start small: set up automatic transfers into an emergency savings account.', 'CFPB', 'https://www.consumerfinance.gov/start-small-save-up/start-saving/an-essential-guide-to-building-an-emergency-fund/'],
      ['m2b', 2, 'money', 'match', 'Write account numbers and bank phone numbers on paper, in case apps and websites are down.', 'FEMA and Operation HOPE', 'https://www.ready.gov/financial-preparedness'],
      ['m2c', 2, 'money', 'match', 'Pick a small, specific savings goal, and celebrate when you reach it.', 'CFPB', 'https://www.consumerfinance.gov/start-small-save-up/start-saving/an-essential-guide-to-building-an-emergency-fund/'],
      ['c2', 2, 'comms', 'match', 'Add two-way radios to your family kit, plus a printed list of contacts.', 'American Red Cross', 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html'],
      ['c2b', 2, 'comms', 'match', 'Keep calls short and send texts so busy networks have room for everyone.', 'FCC', 'https://www.fcc.gov/emergency'],
      ['c2c', 2, 'comms', 'match', 'Write a family plan: how you will reach each other and where you will meet.', 'Ready.gov (FEMA)', 'https://www.ready.gov/plan'],
      ['c2d', 2, 'comms', 'match', 'Put a printed local map in your kit, in case phone maps stop working.', 'Ready.gov (FEMA)', 'https://www.ready.gov/kit'],
      ['f2a', 2, 'food', 'match', 'Aim for 2 weeks on your own, building supplies a little on each normal shopping trip.', 'Washington 2 Weeks Ready', 'https://mil.wa.gov/preparedness'],
      ['f2b', 2, 'food', 'match', 'Grow your pantry by buying one or two extra of the foods you already eat.', 'The Survival Mom', 'https://thesurvivalmom.com'],
      ['f2c', 2, 'food', 'match', 'Store 1 gallon per person per day, try for 2 weeks, and replace it every 6 months.', 'CDC', 'https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html'],
      ['f2d', 2, 'food', 'match', 'Cover water, food, light and first aid for 2 weeks before buying anything fancy.', 'r/preppers wiki', 'https://www.reddit.com/r/preppers/wiki/index'],
      ['y2a', 2, 'family', 'match', 'Take free CERT training so you can help your neighborhood until responders arrive.', 'FEMA CERT', 'https://www.fema.gov/cert'],
      ['y2b', 2, 'family', 'match', 'Do one small preparedness task each week for a year.', 'Be Ready Utah', 'https://beready.utah.gov'],
      ['y2c', 2, 'family', 'match', 'Prepare first for the events most likely where you live.', 'City Prepping', 'https://www.youtube.com/@CityPrepping'],
      ['yh4', 2, 'family', 'match', "Know your neighbors and agree to watch each other's homes, or start a Neighborhood Watch.", 'National Neighborhood Watch Institute', 'https://www.nnwi.org/wp-content/v5-home/handbooks/home-personal-security-handbook-read.html'],
      ['yh5', 2, 'family', 'match', 'Photograph your valuables and keep a simple home inventory with your key documents.', 'National Neighborhood Watch Institute', 'https://www.nnwi.org/wp-content/v5-home/handbooks/home-personal-security-handbook-read.html'],
      ['yh6', 2, 'family', 'match', 'If you keep firearms, store them locked and unloaded, with ammunition locked separately.', 'Project ChildSafe (NSSF)', 'https://projectchildsafe.org/in-your-home/'],
      ['m3a', 3, 'money', 'reasonable', 'Keep 2 to 4 weeks of cash at home and split your money across two banks.', 'Michał Zalewski', 'https://lcamtuf.coredump.cx/prep/'],
      ['m3b', 3, 'money', 'reasonable', 'Pay off debt. It is everyday preparedness that helps in any crisis.', 'The Survival Podcast', 'https://www.thesurvivalpodcast.com'],
      ['m3c', 3, 'money', 'reasonable', 'Work toward about 6 months of income in savings, one small step at a time.', 'Michał Zalewski', 'https://lcamtuf.coredump.cx/prep/'],
      ['m3d', 3, 'money', 'match', 'Check that your savings stay within FDIC limits: $250,000 per depositor, per bank, per ownership category.', 'FDIC', 'https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance'],
      ['c3', 3, 'comms', 'reasonable', 'Earn an entry ham radio license to talk without cell or internet networks.', 'ARRL', 'https://www.arrl.org'],
      ['c3b', 3, 'comms', 'reasonable', 'Find a local ham radio club. Many offer friendly, low-cost license classes.', 'ARRL', 'https://www.arrl.org'],
      ['c3c', 3, 'comms', 'reasonable', 'For longer-range family radios, get a GMRS license: no test, about $35, and it covers your immediate family.', 'FCC', 'https://www.fcc.gov/wireless/systems-utilities/universal-licensing-system/wireless-fees/personal-service-and-amateur'],
      ['f3a', 3, 'food', 'reasonable', 'Build a 3-month supply of foods you normally eat, without going into debt.', 'Church of Jesus Christ', 'https://www.churchofjesuschrist.org/topics/food-storage'],
      ['f3b', 3, 'food', 'reasonable', 'Store what you eat and eat what you store, rotating oldest first.', 'USU Extension', 'https://extension.usu.edu/preparedness/'],
      ['f3c', 3, 'food', 'reasonable', 'Plan heat, light and cooking for a power outage lasting weeks.', 'Arthur T. Bradley', 'https://www.disasterpreparer.com'],
      ['f3d', 3, 'food', 'reasonable', 'Add a water filter or another way to treat water, for when stored water runs low.', 'The Provident Prepper', 'https://theprovidentprepper.org'],
      ['y3', 3, 'family', 'reasonable', 'Give a trusted relative far away copies of your key documents.', 'FEMA and Operation HOPE', 'https://www.ready.gov/financial-preparedness'],
      ['y3b', 3, 'family', 'match', 'Take a first aid and CPR class, then refresh it every couple of years.', 'American Red Cross', 'https://www.redcross.org/take-a-class'],
      ['y3c', 3, 'family', 'match', 'Let kids help build the kit and practice the plan, so it feels like a game, not a worry.', 'Ready.gov (FEMA)', 'https://www.ready.gov/kids'],
      ['y3d', 3, 'family', 'match', 'Plan ahead for anyone who relies on medical equipment, medicine or extra help, including backup power.', 'Ready.gov (FEMA)', 'https://ready.gov/individuals-access-functional-needs'],
      ['a3a', 3, 'ai', 'match', 'Freeze your credit with all three credit bureaus. It is free and blocks new accounts in your name.', 'FTC', 'https://consumer.ftc.gov/articles/what-know-about-credit-freezes-and-fraud-alerts'],
      ['a3b', 3, 'ai', 'reasonable', 'Keep paper copies of key contacts and account recovery codes in your kit, in case you are locked out.', 'FEMA and Operation HOPE', 'https://www.ready.gov/financial-preparedness'],
      ['m4', 4, 'money', 'caution', 'Keep some savings in small gold coins in case banks freeze withdrawals.', 'FerFAL', 'http://ferfal.blogspot.com'],
      ['m4b', 4, 'money', 'reasonable', 'Learn a skill neighbors value, like repair, sewing or first aid. Skills trade when money is tight.', 'Selco, SHTF School', 'https://www.shtfschool.com'],
      ['c4', 4, 'comms', 'reasonable', 'Join your local ham radio emergency group and practice with neighbors.', 'ARRL', 'https://www.arrl.org'],
      ['c4b', 4, 'comms', 'reasonable', 'Organize your block: a contact list, a meeting spot, and who may need extra help.', 'FEMA CERT', 'https://www.fema.gov/cert'],
      ['f4', 4, 'food', 'caution', 'Plan most of a year of meals from storage you rotate. Costly and needs space.', 'USU Extension', 'https://extension.usu.edu/preparedness/'],
      ['f4b', 4, 'food', 'reasonable', 'Grow some of your own food, starting with a small garden or a few containers.', 'The Survival Podcast', 'https://www.thesurvivalpodcast.com'],
      ['y4', 4, 'family', 'reasonable', 'Neighbors, trust and trade skills matter more than a big stockpile.', 'Selco, SHTF School', 'https://www.shtfschool.com'],
      ['y4b', 4, 'family', 'reasonable', 'Agree on where your family would gather if travel is cut off for weeks, and how you would get there.', 'Ready.gov (FEMA)', 'https://www.ready.gov/plan'],
      ['m5', 5, 'money', 'conflict', 'Pull all your money out of the banks now. (The record says otherwise: no insured depositor has lost money since 1933.)', 'Common fringe claim; fact check: FDIC', 'https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance'],
      ['c5', 5, 'comms', 'caution', 'Build off-grid radio links with a group you trust, in case networks stay down for good.', 'Common collapse-planning advice; compare with ARRL', 'https://www.arrl.org'],
      ['f5', 5, 'food', 'caution', 'Stock a year or more of food and move to a remote property.', 'Common collapse-planning advice; compare with Ready.gov', 'https://www.ready.gov/kit'],
      ['y5', 5, 'family', 'reasonable', 'Stay in or near town rather than a remote cabin: community and services matter most.', 'FerFAL', 'http://ferfal.blogspot.com'],
      ['a1a', 1, 'ai', 'match', 'Agree on a family code word, so you can confirm it is really them on an urgent call or video.', 'FBI', 'https://www.ic3.gov/PSA/2024/psa241203'],
      ['a1b', 1, 'ai', 'match', 'Got an urgent call asking for money? Hang up and call back on a number you already know.', 'FBI', 'https://www.ic3.gov/PSA/2024/psa241203'],
      ['a1c', 1, 'ai', 'match', 'Never pay someone you only know by phone or online with gift cards, wire transfers or crypto.', 'FBI and FTC', 'https://consumer.ftc.gov/scams/family-emergency-scams'],
      ['a1d', 1, 'ai', 'match', 'Turn on two-step sign-in (multifactor authentication) for your email and bank accounts.', 'CISA', 'https://www.cisa.gov/MFA'],
      ['a2a', 2, 'ai', 'match', 'Turn on automatic updates for your phones and computers.', 'CISA', 'https://www.cisa.gov/secure-our-world/update-software'],
      ['a2b', 2, 'ai', 'match', 'Use a password manager so every account has its own strong password.', 'CISA', 'https://www.cisa.gov/secure-our-world'],
      ['a2c', 2, 'ai', 'match', 'Make social media private, and keep fewer public videos of your face and voice.', 'FBI', 'https://www.ic3.gov/PSA/2024/psa241203'],
      ['a2d', 2, 'ai', 'match', 'Shocking video or message? Check a trusted news source before you share or act. Strong emotion is a warning sign.', 'FBI', 'https://www.ic3.gov/PSA/2026/psa260720'],
      ['a2e', 2, 'ai', 'match', 'Walk older relatives through these scam signs, and save the Elder Justice Hotline: 1-833-FRAUD-11.', 'FBI', 'https://www.ic3.gov/PSA/2026/psa260720']
    ];
    const TITLES = { m1a: 'Small bills at home', m1b: 'Your deposits are insured', c1: "Text, don't call", f1: 'Water and food basics', y1a: 'Stop the bleed', y1b: 'Listen first',
      m2: 'Start small saving', c2: 'Two-way radios', f2a: 'Two weeks, bit by bit', f2b: 'Buy one extra', f2c: 'Water rules', f2d: 'Basics before gadgets', y2a: 'Join CERT', y2b: 'One task a week', y2c: 'Likely risks first',
      m3a: 'Cash and two banks', m3b: 'Pay off debt', c3: 'Get a ham license', f3a: 'Three-month pantry', f3b: 'Store what you eat', f3c: 'Plan for a long outage', y3: 'Documents with family',
      m4: 'Gold coins', c4: 'Join the radio net', f4: 'A year of meals', y4: 'Neighbors over stockpiles', m5: 'Empty the bank?', c5: 'Off-grid radio group', f5: 'Remote retreat', y5: 'Stay near town',
      m1c: 'Copies of key papers', c1b: 'A radio that needs no grid', c1c: 'One out-of-town contact', f1b: 'No-cook food', f1c: 'Bottled water is easy', y1c: 'A week of medicine', y1d: 'Skip the doomsday gear',
      m2b: 'Accounts on paper', m2c: 'A goal you can hit', c2b: 'Short calls, more texts', c2c: 'Write the family plan',
      c3b: 'Find a radio club', y3b: 'First aid and CPR', y3c: 'Kids on the team',
      a1a: 'Family code word', a1b: 'Hang up and call back', a1c: 'Red-flag payments', a1d: 'Two-step sign-in',
      a2a: 'Automatic updates', a2b: 'One password per account', a2c: 'Share less publicly', a2d: 'Pause before you share', a2e: 'Look out for elders',
      yh1: 'Lock up', yh2: 'Lights on', yh3: 'No key under the mat', yh4: 'Neighbors watching out', yh5: 'Photo inventory', yh6: 'Firearms: store safely',
      m3c: 'Six months of savings', m3d: 'Stay within insured limits', c2d: 'A paper map', c3c: 'GMRS family radios', f3d: 'Water filter backup', y3d: 'Extra-help plans',
      a3a: 'Freeze your credit', a3b: 'Recovery codes on paper', m4b: 'Skills that trade', c4b: 'Organize your block', f4b: 'Grow a little food', y4b: 'A family gathering place' };
    const COST = {
      m1a: 'Free (uses cash you already have)',
      m1b: 'Free',
      m1c: 'Free to $20 (copies, a folder or zip bag)',
      c1:  '$20 to $50 (power bank)',
      c1b: '$25 to $60 (crank or battery radio)',
      c1c: 'Free',
      f1:  '$50 to $100 (3 days of food and water)',
      f1b: '$5 to $15 (manual can opener)',
      f1c: '$15 to $30 (12 gallons of bottled water)',
      y1a: 'Free class; optional tourniquet $30',
      y1b: 'Free',
      y1c: 'Usually just your normal copay, if your plan allows early refills',
      y1d: 'Free to $100',
      m2:  'Free (any amount you choose to save)',
      m2b: 'Free',
      m2c: 'Free',
      c2:  '$30 to $80 (pair of two-way radios)',
      c2b: 'Free',
      c2c: 'Free',
      f2a: '$10 to $25 extra per shopping trip',
      f2b: '$5 to $15 extra per shopping trip',
      f2c: '$30 to $60 (56 gallons for 4 people, 2 weeks)',
      f2d: '$150 to $400 total for 2 weeks',
      y2a: 'Free (CERT classes are free)',
      y2b: 'Free to $10 a week',
      y2c: 'Free',
      m3a: 'Free (savings you set aside, not spent)',
      m3b: 'Free (saves money over time)',
      c3:  'About $50 ($35 FCC fee plus about $15 exam fee) plus a $30 to $60 handheld radio',
      c3b: 'Free to $50 (club dues or class)',
      f3a: '$600 to $1,500 for a family, bought gradually',
      f3b: 'Free (habit, no added cost)',
      f3c: '$100 to $1,000 (from a camp stove and lanterns up to a portable power station)',
      y3:  'Free',
      y3b: '$40 to $130 per person (classes vary by format and location)',
      y3c: 'Free',
      m4:  'Hundreds of dollars per coin; gold prices change daily',
      c4:  'Free to $50 a year',
      f4:  '$2,000 to $6,000 for a family, plus storage space',
      y4:  'Free',
      m5:  'Not recommended',
      c5:  '$500 or more per household',
      f5:  'Tens of thousands of dollars or more',
      y5:  'Free',
      a1a: 'Free', a1b: 'Free', a1c: 'Free', a1d: 'Free', a2a: 'Free',
      a2b: 'Free to $40 a year (many good password managers have free versions)',
      a2c: 'Free', a2d: 'Free', a2e: 'Free',
      yh1: 'Free; a deadbolt is about $25 to $60 plus installation',
      yh2: '$10 to $40 (light timer or motion light)',
      yh3: 'Free', yh4: 'Free', yh5: 'Free',
      yh6: 'Free cable locks are often available from local police; safes vary widely',
      m3c: 'Free (savings you set aside, not spent)', m3d: 'Free', c2d: '$5 to $15 (printed map)',
      c3c: 'About $35 FCC fee (lasts 10 years) plus $60 to $200 for GMRS radios',
      f3d: '$20 to $100 (filter or purification tablets)', y3d: 'Free to plan; backup power $100 to $1,000',
      a3a: 'Free', a3b: 'Free', m4b: 'Free to $200 (classes or tools)', c4b: 'Free',
      f4b: '$20 to $150 to start (seeds, soil, containers)', y4b: 'Free'
    };
    const tipView = (r) => {
      const [id, lvl, tk, f, text, src, url] = r;
      const on = !!s.collected[id];
      const cost = COST[id] || '';
      const free = /^free/i.test(cost);
      return { showCost: !!s.showCost && !!cost, cost, costStyle: 'margin-right:48px;font-size:13px;line-height:1.4;font-weight:700;padding:6px 10px;border-radius:10px;' + (free ? 'background:#E3F6EC;color:#17633F' : 'background:#F7F8FA;color:#3B4A6B'), lvl, text, src, url, title: TITLES[id], color: TOPIC[tk][1], isMoney: tk === 'money', isComms: tk === 'comms', isFood: tk === 'food', isFamily: tk === 'family', isAi: tk === 'ai', topicLabel: TOPIC[tk][0], flag: FLAGS[f][0], flagStyle: pill(f) + ';align-self:flex-start',
        bandStyle: 'padding:8px 10px;text-align:center;color:#FFFFFF;font-weight:800;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;background:' + TOPIC[tk][1],
        pressed: on ? 'true' : 'false', btnLabel: on ? 'In my plan · +10 XP' : 'Add to my plan',
        helpOpen: s.helpTip === id ? 'true' : 'false', showHelp: s.helpTip === id,
        toggleHelp: () => this.setState({ helpTip: this.state.helpTip === id ? null : id }),
        btnStyle: 'flex:1;min-height:44px;border-radius:999px;font-weight:800;font-size:14px;border:none;' + (on ? 'background:#2BB673;color:#fff;box-shadow:0 3px 0 #1E8C57' : 'background:#2F6FDF;color:#fff;box-shadow:0 3px 0 #1F55B8'),
        collect: () => { const c = Object.assign({}, this.state.collected); c[id] = !c[id]; this.setState({ collected: c }); } };
    };
    const prepTips = TIPS.filter((r) => r[1] === s.level && r[2] === s.topic).map(tipView);
    const deck = TIPS.filter((r) => (s.deckLevel === 'all' || r[1] === s.deckLevel) && (s.deckTopic === 'all' || r[2] === s.deckTopic)).map(tipView);
    const chip = (on) => 'min-height:40px;padding:0 16px;border-radius:999px;font-size:13px;font-weight:800;' + (on ? 'background:#2F6FDF;color:#fff;border:2px solid #2F6FDF' : 'background:#fff;color:#2F6FDF;border:2px solid #D7DAE0');
    const lvlChips = [['all', 'All levels'], [1, 'LV 1'], [2, 'LV 2'], [3, 'LV 3'], [4, 'LV 4'], [5, 'LV 5']].map(([k, label]) => ({ label, pressed: s.deckLevel === k ? 'true' : 'false', style: chip(s.deckLevel === k), pick: () => this.setState({ deckLevel: k }) }));
    const topicChips = [['all', 'All topics'], ['money', 'Money'], ['comms', 'Communications'], ['food', 'Food and water'], ['family', 'Family'], ['ai', 'AI-era safety']].map(([k, label]) => ({ label, pressed: s.deckTopic === k ? 'true' : 'false', style: chip(s.deckTopic === k), pick: () => this.setState({ deckTopic: k }) }));
    const collectedCount = TIPS.filter((r) => s.collected[r[0]]).length;
    const kit = TIPS.filter((r) => s.collected[r[0]]).map(tipView);
    const left = Math.max(0, 3 - collectedCount);
    const questsLeft = left > 0 ? left + (left === 1 ? ' quest' : ' quests') + ' left this week' : 'Weekly goal done!';


    const PCAT = { official: ['Official agencies', '#1458B8'], money: ['Financial planners', '#17784A'], home: ['Homesteaders', '#B35C00'], survival: ['Survival experts', '#6B3FA0'], elder: ['Depression-era grandparent', '#8A5A2B'] };
    const ADV = [
      ['em', 'official', 'The Emergency Manager', 'County emergency office'],
      ['reg', 'official', 'The Bank Examiner', 'Federal deposit insurer'],
      ['coach', 'money', 'The Money Coach', 'Household budget planner'],
      ['retire', 'money', 'The Retirement Planner', 'Long-term financial advisor'],
      ['home', 'home', 'The Homesteader', 'Gardens, cans and keeps hens'],
      ['instructor', 'survival', 'The Survival Instructor', 'Teaches weekend courses'],
      ['collapse', 'survival', 'The Collapse Planner', 'Plans for the worst case'],
      ['grandma', 'elder', 'Grandma June', 'Grew up in the 1930s']
    ];
    const SIT = {
      bank: { label: 'Bank app down 3 days', q: 'My bank app has been down for 3 days and my card keeps getting declined.', topic: 'Bank or card outage', a: {
        em: [1, 'match', 'Use the cash you keep at home for essentials. Get updates from your bank\'s official site or social account, not rumors.'],
        reg: [1, 'match', 'Your money is still there. Insured deposits are protected up to $250,000, and outages like this are usually fixed within days.'],
        coach: [3, 'reasonable', 'Pause extra spending, ask billers for a short grace period, and use a card from a second bank if you have one.'],
        retire: [2, 'match', 'Don\'t move investments over a short outage. Know how to reach your accounts by phone and keep paper statements.'],
        home: [3, 'reasonable', 'Three days is nothing with a stocked pantry. Eat from storage, trade eggs with neighbors and skip the panic shopping.'],
        instructor: [2, 'reasonable', 'Treat it like a drill. Check your cash, fuel and food, and fill the car while pumps still take cards.'],
        collapse: [5, 'conflict', 'This is the warning sign. Pull your savings and buy silver before banks freeze withdrawals.', 'No insured depositor has lost a penny of insured money since the FDIC began in 1933.'],
        grandma: [1, 'match', 'When the banks closed in 1933 we got by on coffee-can cash and credit at the corner store. Keep a little cash at home and know your neighbors.'] } },
      power: { label: 'Power out for a week', q: 'A storm knocked out our power and internet, and they say it could be a week.', topic: 'Long power outage', a: {
        em: [1, 'match', 'Follow local officials on a battery radio. Use flashlights, not candles, and never run a generator indoors.'],
        reg: [1, 'match', 'Card readers may be down, so use cash for now. Your accounts are safe and will be there when the power returns.'],
        coach: [2, 'match', 'Ask your insurer about food-loss coverage, keep receipts, and build a small cash cushion for next time.'],
        retire: [3, 'reasonable', 'Keep copies of key documents with a relative far away, so you can reach your accounts from anywhere.'],
        home: [3, 'reasonable', 'Cook the freezer food first, then the pantry. A wood stove and a rain barrel make a week easy.'],
        instructor: [2, 'reasonable', 'Set a routine: water, light, heat, food, check-ins. Charge phones from the car and knock on neighbors\' doors.'],
        collapse: [5, 'caution', 'The grid may not come back. Head for a remote retreat with a year of supplies.', 'After major storms, most homes get power back within days to a few weeks. Long outages are rare.'],
        grandma: [1, 'match', 'Half the time we had no power on the farm. Eat the perishables first, play cards, go to bed with the sun and visit the neighbors.'] } },
      food: { label: 'Store shelves empty', q: 'The grocery shelves near me have been mostly empty for two weeks.', topic: 'Empty store shelves', a: {
        em: [2, 'match', 'Use your two-week supply and don\'t hoard. Shelves usually refill as trucks catch up.'],
        reg: [1, 'match', 'Avoid panic-buying on credit. Prices usually settle once supply returns.'],
        coach: [2, 'match', 'Plan meals around what you have, and build your pantry slowly on a budget instead of buying at peak prices.'],
        retire: [3, 'reasonable', 'Treat a three-month pantry like any savings goal: add a little each month and rotate it.'],
        home: [4, 'reasonable', 'This is why we garden and can. Start with a few tomato plants and learn to preserve what you grow.'],
        instructor: [3, 'reasonable', 'Take stock of food and water, eat oldest first, and share with neighbors. Trust is worth more than cans.'],
        collapse: [5, 'caution', 'Stock a year or more of food. Supply chains could break for good.', 'Costly and rarely needed. Even in 2020, most US shortages eased within weeks to a few months.'],
        grandma: [2, 'match', 'We stretched soups, wasted nothing and swapped with neighbors. Beans, bread and the garden carried us.'] } }
    };
    const matchSit = (q) => {
      const t = (q || '').toLowerCase();
      if (/bank|card|atm|cash|money|declin|account|pay/.test(t)) return 'bank';
      if (/power|electric|outage|internet|storm|blackout|phone|grid/.test(t)) return 'power';
      if (/food|grocer|store|shelf|shelves|empty|supply/.test(t)) return 'food';
      return null;
    };
    const sitKey = matchSit(s.panelQ);
    const markSeen = (q) => { const seen = Object.assign({}, this.state.panelSeen); seen[matchSit(q) || 'bank'] = true; return seen; };
    const panelXp = Object.keys(s.panelSeen).length * 10;
    const sit = SIT[sitKey || 'bank'];
    const avatar = (c, size) => 'flex:none;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + PCAT[c][1] + ';color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:' + Math.round(size * 0.42) + 'px';
    const togglePanel = (id) => {
      const cur = this.state.panelPicked;
      if (cur.includes(id)) this.setState({ panelPicked: cur.filter((x) => x !== id), panelAsked: false });
      else if (cur.length < 5) this.setState({ panelPicked: cur.concat([id]), panelAsked: false });
    };
    const advView = (r) => {
      const [id, c, name, role] = r;
      const on = s.panelPicked.includes(id);
      const full = !on && s.panelPicked.length >= 5;
      return { id, name, role, initial: name.replace('The ', '').charAt(0), avatarStyle: avatar(c, 34), pressed: on ? 'true' : 'false', removeLabel: 'Remove ' + name,
        rowStyle: 'display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 12px;border-radius:14px;background:#FFFFFF;color:#1A1A1A;' + (on ? 'border:2px solid #2F6FDF;box-shadow:0 3px 0 #1F55B8' : 'border:2px solid #E6E8EC') + (full ? ';opacity:0.5' : ''),
        toggle: () => togglePanel(id) };
    };
    const panelCats = [['all', 'All'], ['official', PCAT.official[0]], ['money', PCAT.money[0]], ['home', PCAT.home[0]], ['survival', PCAT.survival[0]], ['elder', PCAT.elder[0]]].map(([k, label]) => ({ label, pressed: s.panelCat === k ? 'true' : 'false', style: chip(s.panelCat === k), pick: () => this.setState({ panelCat: k }) }));
    const panelList = ADV.filter((r) => s.panelCat === 'all' || r[1] === s.panelCat).map(advView);
    const panelPicked = s.panelPicked.map((id) => advView(ADV.find((r) => r[0] === id)));
    const panelAnswers = s.panelPicked.map((id) => {
      const r = ADV.find((x) => x[0] === id);
      const [lvl, f, text, fact] = sit.a[id];
      return { name: r[2], role: r[3], cat: PCAT[r[1]][0], initial: r[2].replace('The ', '').charAt(0), avatarStyle: avatar(r[1], 40), lvl, text, fact: fact || '', hasFact: !!fact, flag: FLAGS[f][0], flagStyle: pill(f) + ';margin:0 14px;align-self:flex-start',
        bandStyle: 'padding:7px 10px;text-align:center;color:#FFFFFF;font-weight:800;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;background:' + PCAT[r[1]][1] };
    });
    const panelSamples = Object.keys(SIT).map((k) => ({ label: SIT[k].label, pick: () => this.setState({ panelQ: SIT[k].q, panelAsked: true, panelSeen: markSeen(SIT[k].q) }) }));

    const message = [s.facts, s.feelings, s.needs].filter((x) => x && x.trim()).join(' ');
    return {
      areas, showPrep: s.area === 'prep', showLearn: s.area === 'learn', showFun: s.area === 'fun', showGood: s.area === 'good',
      goPrep: () => { this.setState({ area: 'prep' }); window.gwpGo('gwp-levels'); },
      goScenario: () => { this.setState({ area: 'fun' }); window.gwpGo('gwp-scenario'); },
      goBadges: () => { this.setState({ area: 'fun' }); window.gwpGo('gwp-badges'); },
      levels, cur, topics, topicLabel, actions, experts,
      fillWidth: ((s.level - 1) * 20) + '%',
      badges, challenges, earnedCount, badgeTotal: B.length,
      xp: earnedCount * 100 + collectedCount * 10 + panelXp, rank, rankLetter: rank.charAt(0), nextRank,
      progressWidth: Math.round(earnedCount / B.length * 100) + '%',
      facts: s.facts, feelings: s.feelings, needs: s.needs,
      setFacts: (e) => this.setState({ facts: e.target.value }),
      setFeelings: (e) => this.setState({ feelings: e.target.value }),
      setNeeds: (e) => this.setState({ needs: e.target.value }),
      message, charCount: message.length,
      panelQ: s.panelQ, setPanelQ: (e) => this.setState({ panelQ: e.target.value, panelAsked: false }), panelSamples, panelCats, panelList, panelPicked, panelCount: s.panelPicked.length,
      panelAsked: s.panelAsked && s.panelPicked.length > 0, panelAnswers, panelTopic: sit.topic.toUpperCase(), panelNoneMatched: !sitKey,
      askPanel: () => this.setState({ panelAsked: true, panelSeen: markSeen(this.state.panelQ) }),
      panelXp, panelSeenCount: Object.keys(s.panelSeen).length,
      prepTips, deck, kit, kitEmpty: kit.length === 0, questsLeft, deckCount: deck.length, lvlChips, topicChips, collectedCount, tipTotal: TIPS.length,
      showCost: !!s.showCost, costPressed: s.showCost ? 'true' : 'false', costLabel: s.showCost ? 'Hide cost estimates' : 'Show cost estimates',
      toggleCost: () => this.setState({ showCost: !this.state.showCost }),
      costToggleStyle: 'min-height:40px;padding:0 16px;border-radius:999px;font-size:13px;font-weight:800;' + (s.showCost ? 'background:#1E8C57;color:#fff;border:2px solid #1E8C57' : 'background:#fff;color:#1E8C57;border:2px solid #BFE3CF'),
      noActions, checklist, checkDone, checkTotal: checkIds.length, checkNote,
      saveCode: s.saveCode || '', hasSaveCode: !!s.saveCode, saveMsg: s.saveMsg || '', restoreText: s.restoreText || '',
      makeCode: () => this.setState({ saveCode: window.gwpEncode(this.state), saveMsg: 'Here is your save code. Copy it or download it, and keep it somewhere safe.' }),
      copyCode: () => {
        const code = this.state.saveCode;
        const done = () => this.setState({ saveMsg: 'Copied. Paste it into a note or email to yourself.' });
        const fallback = () => { const box = document.getElementById('gwp-code'); if (box) { box.focus(); box.select(); } this.setState({ saveMsg: 'Select the code and copy it (Ctrl+C or Cmd+C).' }); };
        try { navigator.clipboard.writeText(code).then(done, fallback); } catch (e) { fallback(); }
      },
      downloadCode: () => {
        try {
          const blob = new Blob(['Glad We Prepared save code\n\nOpen Glad We Prepared, go to Fun > Save or move my plan, and paste this code (or open this file):\n\n' + this.state.saveCode + '\n'], { type: 'text/plain' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = 'my-prepared-plan.txt';
          document.body.appendChild(a); a.click(); a.remove();
          this.setState({ saveMsg: 'Downloaded my-prepared-plan.txt.' });
        } catch (e) { this.setState({ saveMsg: 'Download is not available here. Copy the code instead.' }); }
      },
      setRestore: (e) => this.setState({ restoreText: e.target.value }),
      restoreCode: () => {
        const data = window.gwpDecode(this.state.restoreText);
        if (!data) { this.setState({ saveMsg: 'That code did not work. Check that you copied all of it, starting with GWP1-.' }); return; }
        this.setState(Object.assign({}, data, { restoreText: '', saveCode: '', saveMsg: 'Welcome back! Your plan, badges and checklist are restored.' }));
      },
      openFile: (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        file.text().then((txt) => this.setState({ restoreText: txt.slice(txt.indexOf('GWP1-') >= 0 ? txt.indexOf('GWP1-') : 0).trim() }));
      },
      printList: () => { try { window.print(); } catch (e) { /* printing not allowed here */ } },
      goLearn: () => { this.setState({ area: 'learn', deckLevel: this.state.level, deckTopic: 'all' }); window.gwpGo('gwp-deck'); },
      scen: { q: scenRaw.q }, scenOpts, scenAnswered: answered, scenFeedback, scenNum: s.scenIdx + 1, scenTotal: SC.length, scenScore: s.scenScore,
      nextLabel: lastScen ? 'Play again' : 'Next scenario',
      nextScen: () => this.setState(lastScen ? { scenIdx: 0, scenPick: null, scenScore: 0 } : { scenIdx: this.state.scenIdx + 1, scenPick: null })
    };
  }
}

window.gwpStart(Component);
