/* Glad We Prepared: a tiny template renderer.
   The page markup lives in <template id="gwp-template"> in index.html.
   {{ name }} fills in a value, <sc-for list="{{ items }}" as="x"> repeats,
   <sc-if value="{{ flag }}"> shows or hides, onClick / onChange wire up events.
   Everything is in this folder, so it can move to its own domain as-is. */
(function () {
  'use strict';

  var STORE_KEY = 'gladweprepared.v1';
  var SAVED_KEYS = ['level', 'topic', 'collected', 'panelSeen', 'facts', 'feelings', 'needs', 'checked', 'showCost'];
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
    // Shared links open the right guide or checklist, e.g. #guide-water or #checklist-2.
    if (comp.openFromHash) {
      comp.openFromHash(location.hash);
      window.addEventListener('hashchange', function () { comp.openFromHash(location.hash); });
    }
  };
})();

/* How-to guides, history notes and AI quotes. Plain data: edit freely.
   Every number here comes from the linked source. */
const SITS = [
  ['all', 'All situations'], ['power', 'Power outage'], ['winter', 'Winter storm'],
  ['tornado', 'Tornado'], ['quake', 'Earthquake'], ['hurricane', 'Hurricane or flood'],
  ['heatwave', 'Heat wave'], ['smoke', 'Wildfire smoke'], ['cyber', 'Bank or internet outage'], ['fraud', 'Scam or identity theft'], ['travel', 'Traveling or abroad']
];

const HISTORY = {
  sugar: { yr: '1942 to 1947', h: 'Sugar rationed for five years', t: 'During World War II, every American, children included, was allowed about half a pound of sugar a week. Ration books arrived in May 1942, and sugar rationing lasted until June 1947.', src: 'National Park Service', url: 'https://www.nps.gov/articles/000/sugar-the-first-and-last-food-rationed-on-the-world-war-ii-home-front.htm' },
  embargo: { yr: '1973 to 1974', h: 'Gas lines up to five miles long', t: 'During the oil embargo, many places let drivers buy gas only on odd or even days, matching their license plate. In Maryland in February 1974, lines stretched up to five miles. The embargo was lifted in March 1974.', src: 'Smithsonian Magazine', url: 'https://www.smithsonianmag.com/smart-news/1970s-gas-shortages-changed-america-180977726/' },
  blackout: { yr: '2003', h: '50 million people in the dark', t: 'The Northeast blackout cut power for up to 31 hours. In New York, people walked home together, many shops stayed open, and police reported fewer arrests than in the same period a year earlier.', src: 'NPR', url: 'https://www.npr.org/2013/08/11/210700217/how-a-massive-power-outage-sent-people-dancing-in-the-street' },
  maria: { yr: '2017 to 2018', h: 'Nearly 11 months to restore power', t: 'After Hurricane Maria, it took almost a year, tens of thousands of new poles and about $3 billion to bring power back to every customer in Puerto Rico.', src: 'NPR (via NHPR)', url: 'https://www.nhpr.org/2018-08-15/11-months-after-hurricane-maria-hit-puerto-rico-officials-say-all-power-is-restored' },
  covid: { yr: '2020', h: 'Empty shelves, but enough food', t: 'Flour, yeast and ground beef ran short in spring 2020, yet experts said there was no overall shortage of food. Supply chains built for restaurants had to switch to home-size packages, and stocking up led to more stocking up.', src: 'Philadelphia Inquirer', url: 'https://www.inquirer.com/health/coronavirus/coronavirus-covid-19-supermarkets-why-grocery-stores-shelves-empty-20200414.html' },
  texas: { yr: '2021', h: 'A Texas freeze, millions without heat', t: 'A February winter storm left more than 4.5 million Texas homes without power, many for days. It was blamed for at least 246 deaths.', src: 'CBS News Texas', url: 'https://www.cbsnews.com/texas/news/north-texas-winter-storms-2021-freeze-history-2026' },
  jackson: { yr: '2022', h: 'A city without clean water', t: 'In Jackson, Mississippi, flooding on the Pearl River disrupted the main water treatment plant, leaving more than 150,000 people without clean water. The city was already under a boil-water notice.', src: 'NPR', url: 'https://www.npr.org/2022/08/31/1120166328/jackson-mississippi-water-crisis' },
  joplin: { yr: '2011', h: 'An EF-5 tornado in Joplin', t: 'On May 22, 2011, a tornado with winds over 200 mph struck Joplin, Missouri, killing 158 people and injuring more than 1,000. Since then, the Weather Service has worked on better radar and new ways to alert the public.', src: 'National Weather Service', url: 'https://www.weather.gov/news/052212-joplin' },
  northridge: { yr: '1994', h: 'The Northridge earthquake', t: 'A magnitude 6.7 earthquake near Los Angeles killed 33 people, injured more than 7,000 and left 20,000 people homeless. Damaged freeways disrupted travel for months.', src: 'U.S. Geological Survey', url: 'https://www.usgs.gov/centers/earthquake-science-center/science/m67-january-17-1994-northridge-california-earthquake' },
  rita: { yr: '2005', h: 'More than 3 million people on the road', t: 'Before Hurricane Rita, more than 3 million people left south and southeast Texas. Trips averaged 18 to 24 hours in jams that stretched for hundreds of miles, and 73 people died before the storm even arrived.', src: 'Texas Tribune', url: 'https://apps.texastribune.org/road-from-rita/taking-on-traffic' },
  irma: { yr: '2017', h: 'When the air conditioning failed', t: 'After Hurricane Irma, a nursing home in Hollywood, Florida lost its air conditioning, and eight residents died. Power for medical needs is worth planning for.', src: 'NPR', url: 'https://www.npr.org/sections/thetwo-way/2017/09/13/550695498/at-least-6-dead-at-florida-nursing-home-without-power-after-irma' },
  harvey: { yr: '2017', h: 'Sixty inches of rain', t: 'Hurricane Harvey dropped 60.58 inches of rain in Nederland, Texas, the most from a tropical storm in U.S. history, and flooded more than 300,000 buildings in southeast Texas.', src: 'NPR, citing the National Hurricane Center', url: 'https://www.npr.org/sections/thetwo-way/2018/01/25/580689546/harvey-the-most-significant-tropical-cyclone-rainfall-event-in-u-s-history' },
  chicago: { yr: '1995', h: 'A heat wave that hit the isolated hardest', t: 'In July 1995, heat index values near 130°F gripped Chicago, and about 750 people died in five days. Most were older and low-income residents, many without air conditioning. Chicago now has its own heat warning system.', src: 'National Weather Service', url: 'https://vlab.noaa.gov/web/nws-heritage/-/great-chicago-heat-wave-of-1995' },
  smoke: { yr: '2023', h: 'Smoke from Canada turned New York orange', t: 'On June 7, 2023, smoke from Canadian wildfires gave New York City its worst air since EPA records began in 1999, for a time the worst of any city on Earth. At least 61.8 million Americans breathed heavy smoke that day.', src: 'Axios', url: 'https://www.axios.com/2023/06/08/wildfire-smoke-air-quality-record' },
  crowdstrike: { yr: '2024', h: 'One bad update stalled banks and airlines', t: 'On July 19, 2024, a faulty security update crashed about 8.5 million Windows computers. Banks, stores, rail networks and airlines around the world were disrupted. It was not an attack, just one mistake.', src: 'TechCrunch, citing Microsoft', url: 'https://techcrunch.com/2024/07/20/microsoft-says-8-5m-windows-devices-were-affected-by-crowdstrike-outage/' },
  equifax: { yr: '2017', h: 'One breach exposed 147 million people', t: 'Hackers broke into Equifax, one of the three credit bureaus, and took names, birth dates and Social Security numbers of about 147 million people. The settlement was at least $575 million. A credit freeze is the best protection when data leaks.', src: 'Federal Trade Commission', url: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-states-related-2017-data-breach' },
  ic3: { yr: '2024', h: 'A record $16.6 billion lost to online crime', t: 'Americans reported $16.6 billion in losses to the FBI in 2024, up 33% in a year. People 60 and over lost $4.8 billion. Fake investment schemes and tech support scams took the most money.', src: 'Axios, citing the FBI Internet Crime Report', url: 'https://axios.com/2025/04/23/fbi-internet-crime-loss-record-high-2024' },
  tsunami: { yr: '2004', h: 'A tsunami struck tourist beaches across an ocean', t: 'On December 26, 2004, a huge earthquake sent a tsunami across the Indian Ocean, killing more than 200,000 people. It hit northern Sumatra in about 30 minutes and Thailand\'s beaches about 1.5 to 2 hours later. The warning signs, a strong quake and the sea pulling back, came before the wave.', src: 'U.S. Geological Survey', url: 'https://www.usgs.gov/news/featured-story/indian-ocean-tsunami-remembered-scientists-reflect-2004-indian-ocean-killed' },
  valencia: { yr: '2024', h: 'Flash floods in Spain trapped drivers and residents', t: 'On October 29, 2024, torrential rain sent flash floods through the Valencia region, killing more than 230 people. It raised hard questions about how late the warnings came.', src: 'CBS News', url: 'https://www.cbsnews.com/news/victim-body-found-year-after-floods-spain' },
  pipeline: { yr: '2021', h: 'A cyberattack drained gas stations', t: 'A ransomware attack shut down the Colonial Pipeline. By May 11, almost 30% of North Carolina gas stations were dry, and about 70% in its largest metro areas. Panic buying made it worse.', src: 'Washington Times, citing GasBuddy data', url: 'https://m.washingtontimes.com/news/2021/may/12/nearly-70-gas-stations-go-dry-across-north-carolin/' }
};
const HISTORY_ORDER = ['sugar', 'embargo', 'northridge', 'chicago', 'blackout', 'tsunami', 'rita', 'joplin', 'maria', 'irma', 'harvey', 'equifax', 'covid', 'texas', 'pipeline', 'jackson', 'smoke', 'crowdstrike', 'valencia', 'ic3'];

const areaId = (k) => (k === 'howto' ? 'gwp-howto' : 'gwp-area-' + k);

const SKILLS = [
  { id: 'garden', name: 'Gardening', builds: 'fresh food, a reason to meet neighbors',
    why: 'Even a few pots of greens or herbs give you fresh food when stores run short, and gardeners tend to know their neighbors.',
    start: ['Start small: a few containers or one raised bed in the sunniest spot you have.',
      'Begin with easy, fast crops such as lettuce, bush beans, radishes, tomatoes and herbs.',
      'Ask your local Cooperative Extension office or Master Gardener program what grows well in your area. Many offer free classes and plant clinics.',
      'Save seeds from what grows well, and swap with neighbors.'],
    effort: 'A few hours a week in season. Seeds and soil for a small start cost about the same as a few trips to the produce aisle.',
    safety: 'Wash produce before eating, and wear gloves when handling soil and compost.',
    sources: [['Extension Master Gardener: find a program', 'https://mastergardener.extension.org/find-a-program/']] },
  { id: 'campcook', name: 'Camp cooking', builds: 'cooking without power',
    why: 'If the power is out for days, knowing how to cook a real meal on a camp stove or grill keeps everyone fed and calm.',
    start: ['Practice once on a camp stove or grill in the backyard before you ever need it.',
      'Learn a few one-pot meals that use pantry food: pasta, rice and beans, canned soups and chili.',
      'Keep extra fuel stored safely outdoors or in a shed, away from the house.',
      'Learn to boil water quickly. It is also how you make water safe to drink. See the water guide.'],
    effort: 'One practice meal a season. A basic two-burner camp stove is a modest one-time cost.',
    safety: 'Never use a grill, camp stove or generator inside a home, garage, basement or tent. Carbon monoxide can kill in minutes.',
    sources: [['CDC: carbon monoxide', 'https://www.cdc.gov/carbon-monoxide/about/index.html'], ['See the guide: Cook safely without power', '#guide-cook']] },
  { id: 'ham', name: 'Ham radio', builds: 'talking when networks fail, a friendly local club',
    why: 'Amateur (ham) radio works without cell towers or internet. When phone networks fail, local ham operators often help pass messages for emergency teams.',
    start: ['Get your first license, called Technician. It is a 35-question multiple-choice test, and no Morse code is needed.',
      'Study with a free practice test or a local class, then take the exam online or in person.',
      'Join a local radio club. Members help newcomers pick a first radio and learn the ropes.',
      'A Technician license lets you talk on local VHF and UHF bands, including the popular 2-meter band.'],
    effort: 'Most people study for a few weeks. Expect a small exam fee and an FCC license fee. Starter handheld radios are inexpensive.',
    safety: 'Transmitting without a license is illegal in the U.S. You can listen with a scanner or receiver without one.',
    sources: [['ARRL: getting your Technician license', 'https://www.arrl.org/getting-your-technician-license'], ['ARRL: find a club', 'https://www.arrl.org/clubs']] },
  { id: 'hike', name: 'Camping and hiking', builds: 'shelter, water, navigation',
    why: 'Camping teaches you to stay warm, find and treat water, cook, and find your way, which are the same skills you need when home stops working.',
    start: ['Start with a day hike or one night at a campground with bathrooms.',
      'Always carry the "Ten Essentials": navigation (map, compass or GPS), sun protection, extra clothing, a headlamp, first-aid supplies, fire starters, a repair kit and tools, extra food, water and water treatment, and emergency shelter.',
      'Learn to read a paper map and use a compass. Phones die and lose signal.',
      'Tell someone where you are going and when you will be back.'],
    effort: 'A free day hike to start. Many parks and outdoor stores offer beginner classes.',
    safety: 'Drink water before you feel thirsty, wear bright clothing so you can be found, and check fire rules where you camp.',
    sources: [['National Park Service: the Ten Essentials', 'https://www.nps.gov/articles/10essentials.htm']] },
  { id: 'firstaid', name: 'First aid class', builds: 'confidence to help anyone, anywhere',
    why: 'When 911 is busy or far away, the first few minutes matter most. A class teaches you to stop bleeding, do CPR and keep someone safe until help arrives.',
    start: ['Take a first aid, CPR and AED class from the American Red Cross or a local hospital.',
      'Choose online, in person, or blended. In-person and blended classes include hands-on practice and a 2-year certification.',
      'Ask your local hospital or fire department about free "Stop the Bleed" classes.',
      'Keep a stocked first-aid kit at home and in the car, and check expiration dates.'],
    effort: 'Usually a few hours. Many classes are offered on weekends and evenings.',
    safety: 'Online-only certificates may not meet workplace requirements. Refresh your skills every two years.',
    sources: [['American Red Cross: first aid classes', 'https://www.redcross.org/take-a-class/first-aid']] },
  { id: 'canning', name: 'Canning and baking', builds: 'a pantry you actually enjoy eating',
    why: 'Home-canned food and the ability to bake bread from flour stretch your pantry and turn bulk staples into meals your family likes.',
    start: ['Start with high-acid foods in a boiling water canner, such as jams, pickles, and tomatoes with added acid.',
      'Use only tested recipes that follow the USDA Complete Guide to Home Canning, from sources such as the National Center for Home Food Preservation.',
      'Low-acid foods (all fresh vegetables, meats, poultry and fish) must be pressure canned.',
      'Practice baking simple bread and quick breads from flour, yeast and pantry staples.'],
    effort: 'An afternoon per batch. Jars and lids are reusable, except the flat lids.',
    safety: 'Home-canned food can cause botulism if done wrong. Throw out any jar that leaks, bulges, spurts or smells bad. "If in doubt, throw it out! Never taste food to see if it\'s safe." (CDC)',
    sources: [['CDC: home-canned foods and botulism', 'https://cdc.gov/botulism/prevention/home-canned-foods.html'], ['National Center for Home Food Preservation', 'https://nchfp.uga.edu/']] }
];

const SCAM_LINKS = [
  { name: 'FTC: report fraud', url: 'https://reportfraud.ftc.gov/', what: 'Report a scam to the Federal Trade Commission and get next steps.' },
  { name: 'FTC: consumer advice', url: 'https://consumer.ftc.gov/', what: 'Plain-language guides to the latest scams, including family emergency and impostor scams.' },
  { name: 'FBI: Internet Crime Complaint Center (IC3)', url: 'https://www.ic3.gov/', what: 'Report online crime to the FBI, and read its public warnings about AI voice and video scams.' },
  { name: 'AARP Fraud Watch Network', url: 'https://www.aarp.org/money/scams-fraud/fraud-watch-network/', what: 'Scam alerts and a fraud helpline, with a focus on older adults.' },
  { name: 'Scam Detector website checker (optional)', url: 'https://www.scam-detector.com/validator/', what: 'A quick check: enter a website address to see a trust score from 1 to 100. Scores are automated and can be wrong, so treat it as one clue, not the final word.', note: true }
];

const QUOTES = [
  { text: 'People outside the field are often surprised and alarmed to learn that we do not understand how our own AI creations work.', who: 'Dario Amodei, CEO of Anthropic', where: '"The Urgency of Interpretability," April 2025', url: 'https://darioamodei.com/post/the-urgency-of-interpretability' },
  { text: 'We have to take the unintended consequences of any new technology along with all the benefits', who: 'Satya Nadella, CEO of Microsoft', where: 'World Economic Forum, Davos, January 2024', url: 'https://www.weforum.org/stories/2024/01/microsoft-ceo-ai-technology-consequences/' },
  { text: 'I think that most people are underestimating just how radical the upside of AI could be', who: 'Dario Amodei, CEO of Anthropic', where: '"Machines of Loving Grace," October 2024', url: 'https://darioamodei.com/machines-of-loving-grace' }
];

const GUIDES = [
  { id: 'car', color: '#1458B8', time: '3 min read', sits: ['power', 'winter', 'hurricane', 'tornado', 'quake'],
    title: 'Charge phones and laptops from your car',
    summary: 'Keep in touch when the power is out, without risking carbon monoxide or a dead battery.',
    now: ['If the car is in a garage, back it out first. Never run the engine in a garage, even with the door open.',
      "Plug your phone into the car's USB port, or into a USB adapter in the 12-volt (lighter) socket.",
      'Run the engine while charging a laptop or several devices, so you don\'t drain the battery.',
      'Turn on low-power mode and dim your screen so each charge lasts longer.'],
    sections: [
      { h: 'Phones and tablets', items: ['A car USB port or a 12-volt USB adapter works for phones. Many sockets only work with the key in the accessory or on position.',
        'With the engine off, stick to phones and charge for short stretches. Start the engine if the car warns of a low battery.'] },
      { h: 'Laptops', items: ['If your laptop charges by USB-C, use a USB-C car charger rated 60 watts or more.',
        'Otherwise, use a small power inverter (about 150 watts) that plugs into the 12-volt socket, and plug your normal laptop charger into it.',
        'Most 12-volt sockets can only supply about 150 watts. Larger loads need an inverter clamped to the battery, with the engine running.'] },
      { h: 'Be ready next time', items: ['Keep a charged power bank for each phone, and a car charger in the glove box.',
        'Keep your gas tank at least half full when storms are forecast. Pumps need power too.'] }
    ],
    warn: ['Car exhaust contains carbon monoxide, which you can\'t see or smell. Never run a car in a garage attached to a house, even with the door open.',
      'In snow, clear the tailpipe before running the engine.',
      'Headache, dizziness, weakness, upset stomach or confusion can mean carbon monoxide poisoning. Get to fresh air and call 911.'],
    fact: 'pipeline',
    sources: [['CDC: carbon monoxide', 'https://www.cdc.gov/carbon-monoxide/about/index.html'], ['CDC: winter storm safety', 'https://www.cdc.gov/winter-weather/safety/stay-safe-during-after-a-winter-storm-safety.html'], ['Ready.gov: power outages', 'https://www.ready.gov/power-outages']] },

  { id: 'generator', color: '#17784A', time: '5 min read', sits: ['power', 'winter', 'hurricane', 'tornado'],
    title: 'Choose and use a generator with a well and propane',
    summary: 'Keep water flowing and food cold, safely, when you rely on a well pump.',
    now: ['Run a portable generator outdoors only, more than 20 feet from windows, doors and vents, and out of rain and snow.',
      'Never plug a generator into a wall outlet. This "backfeeds" the power lines and can kill a utility worker or a neighbor.',
      'Put battery-powered carbon monoxide alarms on every floor.',
      'Most well pumps are wired straight into the electric panel, so they need a transfer switch or interlock installed by a licensed electrician.'],
    sections: [
      { h: 'Choose the right size', items: ['List what you must run: well pump, refrigerator, freezer, furnace fan, sump pump, lights, chargers and any medical equipment.',
        'Add up their running watts from the labels. Then allow for the biggest starting surge: motors such as well pumps need extra power for a few seconds to start.',
        "Ask a licensed electrician to size the generator from your pump's label and to install the transfer switch."] },
      { h: 'Running on propane', items: ['Choose a dual-fuel or tri-fuel portable model, or a home standby generator that connects to your propane tank. Have your propane company or a licensed installer make the gas connection.',
        'Plan your fuel. Generac lists about 1 gallon of propane an hour at half load for a 10 kW standby unit, and about 2.5 gallons an hour for a 22 kW unit. Check your own model\'s label.',
        'Keep the tank topped up before storm season, and ask your supplier how long a full tank lasts for your setup.'] },
      { h: 'Using it during an outage', items: ['Start the generator outside and let it warm up. Then switch the transfer switch to generator and turn circuits on one at a time.',
        'Run the well pump to fill jugs, pitchers and a bathtub for washing, so you can shut down between runs to save fuel.',
        'For anything plugged straight into the generator, use heavy-duty extension cords rated for outdoor use.',
        "Don't use a generator or appliance that is wet. Never store gasoline indoors."] },
      { h: 'Be ready next time', items: ['Test-run the generator regularly, and keep spare oil and filters on hand.', 'Write the start-up steps on a card and tape it to the generator.'] }
    ],
    warn: ['Generator exhaust can kill in minutes. Never run one inside a home, garage, basement or shed, even with doors and windows open.',
      'Backfeeding through an outlet can electrocute utility workers. Use a transfer switch or interlock.'],
    fact: 'maria',
    sources: [['CDC: carbon monoxide', 'https://www.cdc.gov/carbon-monoxide/about/index.html'], ['CDC: winter storm safety', 'https://www.cdc.gov/winter-weather/safety/stay-safe-during-after-a-winter-storm-safety.html'], ['CPSC: portable generators', 'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Portable-Generators'], ['Generac: standby fuel use', 'https://support.generac.com/articles/Knowledge/How-Much-Fuel-Does-My-Home-Standby-Generator-Use']] },

  { id: 'freezer', color: '#B35C00', time: '4 min read', sits: ['power', 'winter', 'hurricane', 'tornado', 'quake'],
    title: 'Keep your fridge and freezer cold, and know what is safe to eat',
    summary: 'How long food stays safe without power, and what to keep or toss afterward.',
    now: ['Keep the refrigerator and freezer doors closed.',
      'A closed refrigerator keeps food cold for about 4 hours. A full freezer holds its temperature for about 48 hours, a half-full one for about 24.',
      'Eat perishable food from the refrigerator first, then the freezer, then the pantry.',
      'If the outage will last longer than 4 hours, move milk, meat and leftovers into a cooler with ice.'],
    sections: [
      { h: 'Before the power goes out', items: ['Keep appliance thermometers in the refrigerator and freezer. Safe means 40°F or colder in the refrigerator.',
        'Keep the freezer full. Jugs of water work as filler and as ice packs later.',
        'Have a cooler and some frozen gel packs ready.'] },
      { h: 'After the power comes back', items: ['Frozen food that still has ice crystals, or is 40°F or colder, can be refrozen or cooked.',
        'If the power was out for more than 4 hours, throw away refrigerated meat, poultry, fish, eggs, milk and leftovers.',
        'Throw out anything with an unusual smell, color or texture, or that feels warm.',
        'Never taste food to check if it is safe. When in doubt, throw it out.'] },
      { h: 'Medicine that needs cold', items: ['Insulin and some other medicines need cold storage. Check the label or call your pharmacist about how long yours can stay at room temperature.',
        'If the outage drags on, keep them in a cooler with ice, without letting them freeze.'] }
    ],
    warn: ['Food can look and smell fine and still make you sick. Go by time and temperature, not taste.'],
    fact: 'blackout',
    sources: [['FoodSafety.gov', 'https://www.foodsafety.gov/blog/three-ways-keep-food-safe-when-you-lose-power'], ['CDC: keep food safe after an emergency', 'https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html']] },

  { id: 'water', color: '#0F7C8C', time: '4 min read', sits: ['power', 'quake', 'hurricane', 'winter', 'tornado'],
    title: 'Make rain, lake or tap water safe to drink',
    summary: 'Boil it or treat it with plain bleach, and know when water can\'t be fixed.',
    now: ['Use bottled water first for drinking, cooking, baby formula and brushing teeth.',
      'If the water is cloudy, let it settle, then pour it through a clean cloth, paper towel or coffee filter.',
      'Bring it to a rolling boil for 1 minute. Above 5,000 feet, boil for 3 minutes.',
      'Can\'t boil? Add 8 drops of plain, unscented 6% bleach per gallon (6 drops if it is 8.25%). Stir and wait 30 minutes.'],
    sections: [
      { h: 'Rainwater', items: ['Collect it in clean, food-safe containers. Roofs and gutters carry bird droppings and debris, so always treat rainwater before drinking it.'] },
      { h: 'Lake, river or stream water', items: ['Pick the clearest water you can, away from roads, farms and drains.',
        'Skip water that smells of fuel or chemicals, or has a green or scummy bloom. Boiling and bleach kill germs, but they don\'t remove chemicals.',
        'A portable filter helps with cloudy water and some germs. Disinfect afterward too, by boiling or with bleach.'] },
      { h: 'Using bleach correctly', items: ['Use regular, unscented household bleach, and check the strength on the label.',
        'Double the drops if the water is cloudy, colored or very cold.',
        'After 30 minutes the water should smell slightly of chlorine. If it doesn\'t, repeat the dose and wait 15 more minutes.',
        'Store treated water in clean containers with lids.'] },
      { h: 'Tap water', items: ['During a boil-water notice, boil tap water too, or use bottled water, until officials say it is safe.'] }
    ],
    warn: ['Boiling is the most reliable way to kill germs. Bleach doesn\'t kill every parasite.',
      'No home method removes fuel, chemicals or algae toxins. Find another source.'],
    fact: 'jackson',
    sources: [['EPA: emergency disinfection of drinking water', 'https://www.epa.gov/ground-water-and-drinking-water/emergency-disinfection-drinking-water'], ['CDC: emergency water supply', 'https://www.cdc.gov/water-emergency/about/index.html']] },

  { id: 'heat', color: '#8E271E', time: '3 min read', sits: ['winter', 'power'],
    title: 'Stay warm safely when the power is out',
    summary: 'Hold on to heat, avoid carbon monoxide and fires, and spot hypothermia early.',
    now: ['Close off rooms you don\'t need, stuff towels under the doors, and gather in one room.',
      'Dress in layers, wear a hat, and use blankets and sleeping bags.',
      'Never use a gas stove or oven, grill, camp stove or generator to heat your home.',
      'If your home gets too cold, go to a warming center or a friend\'s home.'],
    sections: [
      { h: 'Keep the heat in', items: ['Close curtains or cover windows at night. Open them on sunny days to let warmth in.',
        'Eat regular meals and drink warm fluids. Your body makes heat from food.'] },
      { h: 'Heat safely', items: ['Use electric space heaters with automatic shut-off and non-glowing elements, and keep them at least 3 feet from curtains, furniture and bedding.',
        'Use fireplaces, wood stoves and fuel-burning heaters only if they vent to the outdoors, and follow the maker\'s instructions.',
        'Put a battery-powered carbon monoxide alarm near where people sleep.'] },
      { h: 'Watch for hypothermia', items: ['In adults: shivering, exhaustion, confusion, fumbling hands, memory loss, slurred speech or drowsiness.',
        'In babies: bright red, cold skin and very low energy.',
        'A body temperature below 95°F needs medical care right away.'] },
      { h: 'Look out for others', items: ['Check on older neighbors and anyone living alone. Text instead of calling to keep lines free.'] }
    ],
    warn: ['"Turning on the stove for heat is not safe." (CDC)'],
    fact: 'texas',
    sources: [['CDC: winter storm safety', 'https://www.cdc.gov/winter-weather/safety/stay-safe-during-after-a-winter-storm-safety.html'], ['Ready.gov: winter weather', 'https://www.ready.gov/winter-weather']] },

  { id: 'medical', color: '#B4235A', time: '3 min read', sits: ['power', 'winter', 'heatwave', 'hurricane', 'tornado', 'quake'],
    title: 'Plan for medical needs during an outage',
    summary: 'Keep powered equipment running and medicines safe, or know when to move.',
    now: ['Charge medical devices and their backup batteries fully as soon as a storm is forecast.',
      'Keep insulin and other refrigerated medicines in a cooler with ice, without letting them freeze.',
      'If someone depends on powered equipment and you have no backup power, move early to a place that has power. In an emergency, call 911.',
      'Keep at least a 7-day supply of medicines on hand.'],
    sections: [
      { h: 'Plan ahead', items: ["Write down each device's model and serial numbers. Ask the maker, or check the manual, whether it can run on batteries or a generator.",
        'Ask your doctor about a backup plan, and about manual options, such as a manual wheelchair instead of a power chair.',
        'Ask your power company whether it keeps a list of customers who rely on medical equipment.',
        'Keep a printed list of medicines, doses, doctors and your pharmacy with your kit.'] },
      { h: 'During an outage', items: ['Charge small devices from a car or power bank. See the car charging guide.',
        'Check on neighbors who use oxygen or other powered equipment.',
        'Heat is dangerous for older adults when the air conditioning fails. If the home gets too hot, move to a cooler place, such as a cooling center or a friend\'s home.'] }
    ],
    warn: ['Never run a generator indoors to power medical equipment. Keep it outside, more than 20 feet from windows, doors and vents.',
      'Oxygen makes fires burn hotter and faster. Keep it away from candles, stoves and heaters.',
      'This guide is general information. Talk with your doctor about your own medical needs.'],
    fact: 'irma',
    sources: [['CDC: #PrepYourHealth for power outages', 'https://blogs.cdc.gov/publichealthmatters/?p=12870'], ['CDC: carbon monoxide', 'https://www.cdc.gov/carbon-monoxide/about/index.html'], ['American Red Cross: survival kit', 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html']] },

  { id: 'cook', color: '#6B3FA0', time: '3 min read', sits: ['power', 'winter', 'hurricane', 'quake', 'tornado'],
    title: 'Cook and eat when the power is out',
    summary: 'Safe ways to make meals without electricity, and what to eat first.',
    now: ['Eat perishable food from the refrigerator first, then the freezer, then the pantry.',
      'Use grills and camp stoves outdoors only, away from the house. Never in a garage, porch or tent.',
      'Keep a manual can opener. Many canned foods are already cooked and can be eaten cold.'],
    sections: [
      { h: 'No-cook meals', items: ['Canned tuna, chicken and beans, peanut butter, crackers, cereal with shelf-stable milk, dried fruit and nuts.'] },
      { h: 'Cooking outside', items: ['A propane camp stove or a gas or charcoal grill works well, outdoors only.',
        'Keep a fire extinguisher nearby and never leave a flame alone.',
        'Use bottled or treated water for cooking. See the water guide.'] },
      { h: 'Build a pantry you will actually use', items: ['Store what you eat and eat what you store, oldest first.',
        'Buy one or two extra of foods you already eat on each shopping trip.'] }
    ],
    warn: ['Grills and camp stoves give off carbon monoxide. Never use them indoors, even near an open window.'],
    fact: 'covid',
    sources: [['CDC: carbon monoxide', 'https://www.cdc.gov/carbon-monoxide/about/index.html'], ['FoodSafety.gov', 'https://www.foodsafety.gov/blog/three-ways-keep-food-safe-when-you-lose-power'], ['Ready.gov: build a kit', 'https://www.ready.gov/kit']] },

  { id: 'flood', color: '#1F4E8C', time: '3 min read', sits: ['hurricane', 'power', 'winter'],
    title: 'Deal with a flooded basement safely',
    summary: 'Avoid shocks and gas leaks first, then pump out and dry out.',
    now: ['Stay out of the water if the power might be on. Never touch switches or plugs while standing in water.',
      'If you can reach the main breaker from a dry spot, turn the power off. If you would have to walk through water, call an electrician.',
      "If you smell gas, leave right away and call the gas company from outside. Don't flip any switches.",
      'Wear rubber boots, and use flashlights, not candles.'],
    sections: [
      { h: 'Getting the water out', items: ['Once the electricity is safe, remove water with a wet-dry shop vacuum, a transfer pump or a sump pump.',
        'Run gas-powered pumps and generators outdoors only, more than 20 feet from doors, windows and vents.'] },
      { h: 'Drying out', items: ['Dry everything as soon as possible. Open windows and doors if the weather allows, and run fans and dehumidifiers, with fans blowing air out a window or door.',
        'If the house was closed up for several days, assume there is mold. Air it out for at least 30 minutes before staying inside.',
        'Have an electrician check the wiring, and a professional check the heating and cooling system, before you turn them back on.',
        'Throw away any food that touched flood water.'] },
      { h: 'Be ready next time', items: ['Test your sump pump before storm season, and consider a battery backup for it.',
        'Keep important papers off the basement floor, in waterproof containers.',
        'Direct water away from your foundation, and keep crawl spaces drained.'] }
    ],
    warn: ['Flood water can carry sewage and chemicals. Wash your hands and anything it touched.',
      'Never connect a generator to your home wiring without a transfer switch or approved interlock.'],
    fact: 'harvey',
    sources: [['CDC: reentering your flooded home', 'https://cdc.gov/floods/safety/reentering-your-flooded-home-safety.html']] },

  { id: 'evacuate', color: '#17633F', time: '3 min read', sits: ['hurricane', 'quake'],
    title: 'Evacuate quickly, with family and pets',
    summary: 'What to grab, when to go, and how to stay safe on the road.',
    now: ['Never ignore an order to evacuate.',
      'Take only what you need: phone, chargers, medicines, ID, cash and your car emergency kit.',
      'Bring your pets, and know ahead of time where you can stay with them.',
      'Follow the routes officials give you. Turn around if a road is flooded: 12 inches of rushing water can carry away most cars.'],
    sections: [
      { h: 'Before you leave', items: ['If there is time, turn off the gas, electricity and water, and unplug appliances.',
        'Text your out-of-town contact where you are going and when you expect to arrive.',
        'During storm season, keep your gas tank at least half full so you can leave without waiting in line.'] },
      { h: 'Pets', items: ['Pack food, water, medicine, a leash or carrier, and a recent photo of each pet.',
        'Some shelters only accept service animals, so line up pet-friendly hotels, friends or family in advance.'] },
      { h: 'On the road', items: ['Leave early if you can. Leaving before the rush is safer and faster.',
        'Never drive through flood water. More than half of flood drownings happen when a vehicle is driven into dangerous flood water.',
        'Six inches of fast-moving water can knock an adult off their feet.'] }
    ],
    warn: ['Turn around, don\'t drown. You can\'t tell how deep water is or whether the road underneath is gone.'],
    fact: 'rita',
    sources: [['CDC: be prepared to evacuate', 'https://cdc.gov/natural-disasters/psa-toolkit/be-prepared-in-case-you-need-to-evacuate.html'], ['National Weather Service: Turn Around Don\'t Drown', 'https://www.weather.gov/safety/flood-turn-around-dont-drown'], ['Ready.gov: evacuation', 'https://ready.gov/evacuation']] },

  { id: 'tornado', color: '#3B4A6B', time: '2 min read', sits: ['tornado'],
    title: 'Tornado warning: where to take shelter',
    summary: 'Where to go at home, in a mobile home, in a car or outdoors.',
    now: ['Go to a basement, or a small room without windows on the lowest floor, such as a center hallway, bathroom or closet.',
      'Get under something sturdy, cover up with a blanket or mattress, and protect your head and neck.',
      'Mobile homes are not safe. Go to a nearby sturdy building, ideally one with a basement.',
      'Stay away from highway overpasses and bridges.'],
    sections: [
      { h: 'If you are in a car', items: ['Don\'t try to outrun a tornado. Drive to the closest shelter.',
        'If you can\'t reach one, get down in the car and cover your head and neck, or get out and lie flat in a ditch or other low area.'] },
      { h: 'If you are outdoors', items: ['Find shelter quickly. If there is none, lie flat in a low area and protect your head and neck. Avoid areas with many trees.'] },
      { h: 'Be ready next time', items: ['Know your safe spot at home, work and school, and practice getting there.',
        'Get alerts more than one way: a weather radio, phone alerts and local news.',
        'After the storm, stay clear of downed power lines and text loved ones instead of calling.'] }
    ],
    warn: ['Head injuries are a common cause of tornado deaths. Protect your head with whatever you have, even your arms.'],
    fact: 'joplin',
    sources: [['CDC: stay safe during a tornado', 'https://cdc.gov/tornadoes/safety/stay-safe-during-a-tornado-safety.html'], ['Ready.gov: tornadoes', 'https://ready.gov/tornado']] },

  { id: 'quake', color: '#7A420A', time: '2 min read', sits: ['quake'],
    title: 'Earthquake: what to do during and after',
    summary: 'Drop, cover and hold on, then stay safe through aftershocks.',
    now: ['Drop to your hands and knees, cover your head and neck with your arms, and hold on to sturdy furniture until the shaking stops.',
      'Don\'t run outside and don\'t stand in a doorway.',
      'If you are in bed, stay there and cover your head and neck with a pillow.',
      'Expect aftershocks once the shaking stops.'],
    sections: [
      { h: 'If you are outdoors or driving', items: ['Outdoors: stay outdoors, away from buildings.',
        'Driving: pull over and stop in a clear area away from buildings, trees, overpasses and power lines.'] },
      { h: 'After the shaking', items: ['Check yourself for injuries first, then help others if you can.',
        'If your building is damaged, go outside, move away from it, and don\'t go back in.',
        'If you smell gas, leave right away and call the gas company from outside.',
        'Near the coast, go inland or to higher ground right away in case of a tsunami.',
        'Text instead of calling, and save calls for emergencies.'] },
      { h: 'Be ready next time', items: ['Secure TVs, tall furniture and wall hangings, and keep heavy or breakable things on low shelves.',
        'Practice drop, cover and hold on with your family.',
        'Keep shoes and a flashlight by the bed.'] }
    ],
    warn: ['Tap water may be unsafe after a strong quake. Use stored water, or treat it. See the water guide.'],
    fact: 'northridge',
    sources: [['Ready.gov: earthquakes', 'https://www.ready.gov/earthquakes']] },

  { id: 'cash', color: '#1F6F4A', time: '2 min read', sits: ['cyber', 'power', 'hurricane'],
    title: 'When cards and ATMs stop working',
    summary: 'Keep a little cash, keep key papers handy, and know who to call.',
    now: ['Keep a small amount of cash at home in a safe place, mostly in small bills.',
      'Write down your bank, card and insurance phone numbers on paper.',
      'Keep copies of your ID, insurance policies and medicine list where you can grab them.',
      'If you can\'t make a payment, call your bank or lender before you miss it.'],
    sections: [
      { h: 'Why cash matters', items: ['"ATMs and credit cards may not work during a disaster." (Ready.gov) Stores, gas stations and pharmacies may take only cash when power or networks are down.',
        'Small bills help, because shops may not be able to make change.'] },
      { h: 'Papers to keep ready', items: ['ID: photo ID, birth certificates and Social Security cards, which you may need to apply for FEMA help.',
        'Money and home: insurance policies, mortgage or lease records, and recent tax returns.',
        'Health: doctor contacts, insurance cards, vaccination records and medicine lists.',
        'Keep copies in a safe deposit box, on an external drive or in secure cloud storage, plus paper copies in a waterproof bag.'] },
      { h: 'Set it up now', items: ['Build an emergency savings fund, even a small one, and add to it when you can.',
        'If you get federal benefits, switch to direct deposit or the Direct Express card.',
        'Check that your insurance covers your local risks. Most homeowners policies do not cover flooding.'] }
    ],
    warn: ['After a disaster, scammers pose as banks, charities and government agencies. Never give account or Social Security numbers to someone who contacted you first. See "Check it, report it" in Learn.'],
    fact: 'crowdstrike',
    sources: [['Ready.gov: financial preparedness', 'https://ready.gov/financial-preparedness']] },

  { id: 'contact', color: '#2F6FDF', time: '2 min read', sits: ['cyber', 'power', 'winter', 'tornado', 'quake', 'hurricane'],
    title: 'Stay in touch when phones and internet are down',
    summary: 'Text instead of calling, save your battery, and have a backup plan on paper.',
    now: ['Text instead of calling unless you\'re in danger. Texts often get through when calls don\'t. Don\'t keep redialing.',
      'Keep calls short and save 911 for real emergencies.',
      'Turn on battery saver and turn devices off when you don\'t need them.',
      'Write key phone numbers on paper in case your phone dies.'],
    sections: [
      { h: 'Before it happens', items: ['Charge phones, spare batteries and power banks when bad weather is forecast.',
        'Pick one out-of-town contact that everyone in the family checks in with. It can be easier to reach someone who is out of town.',
        'Agree on a meeting place in case you can\'t reach each other at all.',
        'Ask your local officials whether you can text 911 in your area.',
        'Get a battery, solar or hand-crank radio so you can hear emergency news.'] },
      { h: 'During an outage', items: ['Listen to local radio or TV for instructions.',
        'Use the family message in Prepare to send one clear note: what happened, how you feel, and what you need.',
        'If you have a landline, check its backup battery. If you have to leave home, forward it to your cell phone if you can.'] }
    ],
    warn: ['Charge phones from a car only with the car outside, never in a closed garage. See the car charging guide.'],
    fact: 'blackout',
    sources: [['FCC: communicating during an emergency', 'https://www.fcc.gov/sites/default/files/communicating_during_an_emergency_english.pdf'], ['FEMA: family communication plan (PDF)', 'https://www.nj.gov/njoem/plan-prepare/pdf/FEMA_family_communication_plan.pdf']] },
  { id: 'wikipedia', color: '#334155', time: '4 min read', sits: ['cyber', 'power'],
    title: 'Keep all of Wikipedia on your phone or laptop, offline',
    summary: 'Download Wikipedia once with the free Kiwix app, then look things up with no internet at all.',
    now: ['Install the free Kiwix app: App Store (iPhone, iPad, Mac), Google Play (Android) or kiwix.org (Windows, Linux).',
      'Open Kiwix, go to the online library, search "Wikipedia", pick English and a size that fits your free space.',
      'Stay on Wi-Fi and keep the device plugged in until the download finishes. The big ones can take hours.',
      'Turn on airplane mode and open an article to make sure it works with no internet.'],
    sections: [
      { h: 'Pick a size', items: ['Medicine only (WikiMed): about 2 GB with pictures. Thousands of health and first aid articles. A great first download for any phone.',
        'Mini: about 12 GB. The opening summary of every English article, with no pictures.',
        'No pictures: about 50 GB. Every article in full, text only. The best value for most laptops.',
        'Everything (called "maxi"): about 120 GB. All of its roughly 7 million articles, with pictures. Best on a laptop or an external drive.',
        'Kiwix also offers other free libraries, such as iFixit repair guides and Wiktionary. Look in the same library.'] },
      { h: 'Using it', items: ['Your downloads appear in the Kiwix library on your device. Tap one to open it, then use search, just like the website.',
        'Links between articles work offline. Links to outside websites won\'t.',
        'Downloads don\'t update themselves. Download a fresh copy once a year or so, then delete the old one to free space.'] },
      { h: 'Put it on an external drive', items: ['Save the file (it ends in .zim) to a USB drive or SD card, then open it with Kiwix\'s "Open file" button.',
        'Format the drive as exFAT, not FAT32. FAT32 can\'t hold any file bigger than 4 GB.',
        'On a laptop, Kiwix can read the file straight from the drive. On a phone, it is usually easier to copy the file to the phone first.'] }
    ],
    warn: ['Only download Wikipedia from the Kiwix app or kiwix.org. Copies from other sites could be altered or carry malware.',
      'Wikipedia is a great general reference, but anyone can edit it. For health or safety decisions, follow your doctor and official sources like the CDC and Ready.gov when you can reach them.'],
    fact: 'crowdstrike',
    sources: [['Kiwix: apps for every device', 'https://get.kiwix.org/en/solutions/applications/kiwix-reader/'], ['Kiwix: frequently asked questions', 'https://get.kiwix.org/en/faq/'], ['Kiwix for iPhone and iPad (App Store)', 'https://apps.apple.com/us/app/kiwix/id997079563'], ['See the guide: Stay in touch when phones and internet are down', '#guide-contact']] },

  { id: 'cool', color: '#C2410C', time: '3 min read', sits: ['heatwave', 'power'],
    title: 'Stay cool when the air conditioning is out',
    summary: 'Find cool air, drink water, and know the signs of heat stroke.',
    now: ['Go to a place with air conditioning. Dial 2-1-1 to find a cooling center near you.',
      'Drink water through the day, and go easy on sugary drinks, caffeine and alcohol.',
      'Take a cool bath or shower, or use wet cloths, to cool down.',
      'Check on older neighbors, people living alone, and pets.'],
    sections: [
      { h: 'Use fans the right way', items: ['Fans help only when it\'s below 90°F indoors. Above 90°F, a fan can raise your body temperature.',
        'Do outdoor chores in the coolest part of the day, and rest in the shade when you can.'] },
      { h: 'Heat exhaustion: cool down now', items: ['Signs: heavy sweating, cold, pale and clammy skin, a fast weak pulse, nausea, cramps, weakness, dizziness, headache or fainting.',
        'Move to a cool place, loosen clothes, use cool wet cloths, and sip water.',
        'Get medical help if they are throwing up, it gets worse, or it lasts more than an hour.'] },
      { h: 'Heat stroke: call 911', items: ['Signs: body temperature of 103°F or higher, hot red skin (dry or damp), a fast strong pulse, headache, confusion or passing out.',
        'Call 911 right away. Move them somewhere cooler and cool them with wet cloths or a cool bath.',
        'Do not give them anything to drink.'] }
    ],
    warn: ['Don\'t stop or change medicines because of heat without asking your doctor.',
      'Never run a generator indoors to power air conditioning. See the generator guide.'],
    fact: 'chicago',
    sources: [['CDC: heat and your health', 'https://www.cdc.gov/heat-health/about/index.html'], ['CDC: heat-related illness (PDF)', 'https://cdc.gov/natural-disasters/media/pdfs/2026/09/Heat_Related_Illness-NEWLOGO.pdf']] },

  { id: 'smoke', color: '#5B5F66', time: '2 min read', sits: ['smoke'],
    title: 'Protect your lungs from wildfire smoke',
    summary: 'Check the air, make one clean room, and use the right mask.',
    now: ['Check air quality at AirNow.gov. It can change a lot during the day.',
      'Stay inside with windows and doors closed, and take it easy.',
      'Set up one clean room with an air cleaner that doesn\'t make ozone.',
      'If you must go out, wear an N95. Cloth masks don\'t stop smoke.'],
    sections: [
      { h: 'Make a clean room', items: ['Pick a room big enough for everyone, ideally with a bathroom nearby. Close the windows, doors and blinds.',
        'Run a portable air cleaner. A homemade one works too: tape a furnace filter (MERV 13 is best) to a box fan.',
        'If you have central air, use a MERV 13 filter or the best your system takes, set the fan to "On" and "Recirculate", and change the filter more often.'] },
      { h: 'Keep indoor air clean', items: ['Don\'t smoke, vape, burn candles or incense, use a gas or wood stove, fry or broil food, or use aerosol sprays.',
        'Vacuum only with a HEPA filter.'] },
      { h: 'Outside', items: ['Move outdoor work and exercise to a day when the air is better.',
        'Pets and livestock feel smoke too. Bring pets inside.'] }
    ],
    warn: ['Smoke is hardest on children and teens, adults over 65, pregnant women, and anyone with heart or lung disease such as asthma or COPD. If you have trouble breathing or chest pain, get medical help.'],
    fact: 'smoke',
    sources: [['EPA: wildfires and indoor air', 'https://epa.gov/emergencies-iaq/wildfires-and-indoor-air-quality-iaq'], ['AirNow: when smoke is in the air', 'https://www.airnow.gov/wildfires/when-smoke-is-in-the-air/'], ['AirNow: be smoke ready', 'https://www.airnow.gov/wildfires/be-smoke-ready']] },

  { id: 'freeze', color: '#4338CA', time: '2 min read', sits: ['fraud'],
    title: 'Lock your credit at all 3 credit bureaus',
    summary: 'A free credit freeze stops strangers from opening accounts in your name.',
    now: ['Freeze your credit at Equifax, Experian and TransUnion. You must contact all three.',
      'It is free to place and to lift, and it does not hurt your credit score.',
      'Save the account login or PIN each bureau gives you. You need it to lift the freeze.',
      'Freeze your children\'s credit too. It is free for kids under 16.'],
    sections: [
      { h: 'Where to freeze', items: ['Equifax: equifax.com/personal/credit-report-services or 800-685-1111',
        'Experian: experian.com/help or 888-397-3742',
        'TransUnion: transunion.com/credit-help or 888-909-8872'] },
      { h: 'When you apply for credit', items: ['Ask the lender which bureau it uses, and lift the freeze at that one bureau for a day or two.',
        'Freeze it again afterward. A freeze lasts until you lift it.'] },
      { h: 'Freeze or fraud alert?', items: ['A freeze blocks new credit until you lift it. It is the strongest option.',
        'A fraud alert asks lenders to check with you first. It is free, lasts one year, and you only have to contact one bureau, which tells the other two.',
        'Identity theft victims with an FTC or police report can get an extended alert that lasts seven years.'] }
    ],
    warn: ['A freeze does not stop misuse of accounts you already have. Keep checking your bank and card statements.',
      'Type the bureau addresses yourself instead of clicking links in emails or texts.'],
    fact: 'equifax',
    sources: [['FTC: credit freezes and fraud alerts', 'https://consumer.ftc.gov/articles/what-know-about-credit-freezes-and-fraud-alerts'], ['FTC: bureau contacts', 'https://consumer.ftc.gov/consumer-alerts/2018/09/free-credit-freezes-are-here']] },

  { id: 'idtheft', color: '#7E22CE', time: '2 min read', sits: ['fraud'],
    title: 'If your identity is stolen',
    summary: 'Report it, lock your credit, and follow a free recovery plan.',
    now: ['Report it at IdentityTheft.gov. You get a free, personal recovery plan and can track your progress.',
      'Freeze your credit at all three bureaus. See the credit freeze guide.',
      'Call the fraud department of any company where an account was opened or misused.',
      'Change passwords and turn on two-step sign-in for email and bank accounts.'],
    sections: [
      { h: 'Look for the damage', items: ['Get your free credit reports and look for accounts you don\'t recognize.',
        'Check bank and card statements for charges or withdrawals you didn\'t make, and watch for bills you didn\'t expect.'] },
      { h: 'Keep a record', items: ['Write down who you talked to, when, and what they said. Keep copies of letters and your IdentityTheft.gov report.',
        'Your FTC report helps you dispute charges and get an extended seven-year fraud alert.'] },
      { h: 'In Spanish', items: ['Report and get a recovery plan at RobodeIdentidad.gov.'] }
    ],
    warn: ['Government agencies will not call, text or email you asking for money or your Social Security number to "fix" identity theft. That is a scam.'],
    fact: 'equifax',
    sources: [['FTC: what to know about identity theft', 'https://consumer.ftc.gov/articles/what-know-about-identity-theft'], ['IdentityTheft.gov', 'https://www.identitytheft.gov/'], ['CFPB: identity theft', 'https://www.consumerfinance.gov/ask-cfpb/what-do-i-do-if-i-am-a-victim-of-identity-theft-en-31/']] },

  { id: 'scammed', color: '#B91C1C', time: '3 min read', sits: ['fraud'],
    title: 'If money is stolen online',
    summary: 'Act fast, call whoever moved the money, and report it.',
    now: ['Call the company you paid through right away and ask them to reverse the payment.',
      'Use the phone number on the back of your card or in the official app, not one from an email or text.',
      'Report it to the FTC at ReportFraud.ftc.gov and to the FBI at ic3.gov.',
      'If you gave out personal details, go to IdentityTheft.gov.'],
    sections: [
      { h: 'By how you paid', items: ['Credit or debit card: call your card issuer or bank and ask for a refund. Federal law protects you from unauthorized card use.',
        'Bank transfer or Zelle: call your bank or credit union and ask them to reverse it.',
        'Payment app (Venmo, Cash App, PayPal): report it in the app and ask for a reversal.',
        'Wire transfer (Western Union, MoneyGram): call the wire company, say you were tricked, and ask for a refund.',
        'Gift card: call the number on the card, say a scammer got the number and PIN, and ask for a refund. Keep the card and receipt.',
        'Cryptocurrency: contact the exchange or crypto ATM company and ask them to reverse it. Crypto has fewer protections.',
        'Cash by mail: call the U.S. Postal Inspection Service at 1-877-876-2455. They may be able to stop the package.'] },
      { h: 'If they got into your computer', items: ['Update your security software, run a scan, and delete anything it flags.',
        'Change your passwords from a different, safe device.'] }
    ],
    warn: ['Watch for "recovery" scams. Anyone who promises to get your money back for a fee is likely a second scammer.',
      'No real business or agency asks you to pay with gift cards, crypto or a wire to "protect" your money.'],
    fact: 'ic3',
    sources: [['FTC: what to do if you were scammed', 'https://consumer.ftc.gov/articles/what-do-if-you-were-scammed'], ['FBI: Internet Crime Complaint Center', 'https://www.ic3.gov/']] },

  { id: 'locked', color: '#0F766E', time: '2 min read', sits: ['fraud', 'cyber'],
    title: 'Locked out of your email or social media',
    summary: 'Get back in, kick the hacker out, and warn your contacts.',
    now: ['Run your security software, delete anything suspicious, and restart your device.',
      'Use the official account recovery page for your email or social media site.',
      'Once you\'re in, change your password and sign out of all devices.',
      'Tell friends and family not to click links or send money if "you" ask.'],
    sections: [
      { h: 'Close the doors', items: ['Turn on two-step sign-in (two-factor authentication).',
        'Check that the recovery email and phone number are yours.',
        'Look for email forwarding rules you didn\'t set, and check your sent and deleted folders.',
        'On social media, look for posts or messages you didn\'t send and friends you don\'t know.'] },
      { h: 'Get ready before it happens', items: ['Add a backup email and phone number to important accounts now.',
        'Save backup codes from your two-step sign-in and keep them on paper.',
        'Use a different strong password for each account. A password manager helps.'] }
    ],
    warn: ['Never pay someone who offers to "recover" your account. Use only the official recovery pages.',
      'If your email was hacked, change your bank passwords too. Hackers use email to reset them.'],
    fact: 'ic3',
    sources: [['FTC: recover a hacked email or social media account', 'https://consumer.ftc.gov/articles/how-recover-your-hacked-email-or-social-media-account']] },

  { id: 'travel', color: '#0369A1', time: '3 min read', sits: ['travel', 'hurricane', 'quake'],
    title: 'If disaster strikes while you are traveling',
    summary: 'What to do before you go, in the first hour, and if you are stuck far from home.',
    now: ['Follow local officials, your hotel and your tour or cruise company. Ask the hotel about its emergency plan when you check in.',
      'Near the ocean: after a strong or long earthquake, or if the sea pulls back or roars, go to high ground or inland right away. Don\'t wait for an official warning.',
      'In a flood, move to higher floors or higher ground. Stay out of cars, underpasses and underground garages.',
      'Tell family you\'re safe by text, messaging app or social media. They often work when calls don\'t.'],
    sections: [
      { h: 'Before you go', items: ['Enroll free in the State Department\'s Smart Traveler Enrollment Program (STEP) at step.state.gov, so the embassy can alert and find you.',
        'Read the travel advisory and country page for where you\'re going, and check the storm season.',
        'Carry passports (and birth certificates for children born overseas), some local cash, and at least 5 days of medicine with the prescription.',
        'Leave a copy of your passports and plans with someone at home. Save the nearest U.S. embassy\'s address and phone number.',
        'Check whether your health insurance works abroad, and consider travel insurance that covers medical evacuation.',
        'Download offline maps of the area, and know more than one way to get to safety.'] },
      { h: 'If you are stuck', items: ['Leave early while flights and trains are still running. The government urges people to use commercial travel first.',
        'Call the State Department: 1-888-407-4747 from the U.S. or Canada, or +1-202-501-4444 from overseas. The embassy cannot dispatch local police or ambulances, so call local emergency numbers for those.',
        'If the U.S. arranges an evacuation, it is not free. You sign a promise to repay, usually about the cost of a commercial ticket, and it usually takes you to a nearby safe place, not home.',
        'The U.S. generally cannot transport pets or non-U.S. citizens in an evacuation.'] },
      { h: 'Tsunami safety', items: ['Warning signs: a strong or long earthquake, the ocean suddenly draining away or rising fast, or a loud roar from the sea.',
        'The first wave may not be the last or the largest. Stay away until local officials say it is safe.'] }
    ],
    warn: ['After a disaster, the State Department strongly discourages traveling to the area to help. Donate through established aid groups instead.'],
    fact: 'tsunami',
    sources: [['State Department: crisis response', 'https://travel.state.gov/en/international-travel/help-abroad/crisis-response.html'], ['State Department: be ready for a crisis abroad', 'https://travel.state.gov/content/travel/en/international-travel/before-you-go/crisis_and_disaster_abroad_be_ready.html'], ['National Weather Service: tsunami safety', 'https://www.weather.gov/safety/tsunami-during']] }
];

/* The page's data and behavior (ported from the clickable prototype). */
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      area: null,
      level: 1,
      topic: 'money',
      sit: 'all', openGuide: null, shareOpen: null, shareMsg: '', openSkill: null,
      collected: {}, deckLevel: 'all', deckTopic: 'all',
      panelQ: 'My bank app has been down for 3 days and my card keeps getting declined.', panelPicked: ['em', 'reg', 'coach', 'collapse', 'grandma'], panelCat: 'all', panelAsked: true, panelSeen: {},
      facts: 'All 4 of us safe at home. Cards and internet out since Tuesday. We have food and water for 2 weeks.',
      feelings: 'Tired and a little anxious, but managing.',
      needs: "Please refill Mom's prescription by phone and check on Aunt Ruth. Next text Friday 6 pm."
    };
  }
  openFromHash(hash) {
    const g = /^#guide-([a-z]+)$/.exec(hash || '');
    if (g && GUIDES.some((x) => x.id === g[1])) {
      this.setState({ area: 'howto', sit: 'all', openGuide: g[1], shareOpen: null });
      window.gwpGo('guide-' + g[1]);
      return;
    }
    const ar = { '#prepare': 'prep', '#learn': 'learn', '#news': 'good', '#howto': 'howto' }[hash || ''];
    if (ar) { this.setState({ area: ar, shareOpen: null }); window.gwpGo(areaId(ar)); return; }
    const c = /^#checklist-([1-5])$/.exec(hash || '');
    if (c) {
      this.setState({ area: 'prep', level: Number(c[1]), shareOpen: null });
      window.gwpGo('gwp-checklist');
    }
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
      { k: 'prep', name: 'Prepare', icon: 'P', color: '#1E8C57', tint: '#E3F6EC', blurb: 'Your level, rated tips, checklist and plan' },
      { k: 'learn', name: 'Learn', icon: 'L', color: '#1458B8', tint: '#E4EEFB', blurb: 'Explainers, every rated tip, AI quotes and scam help' },
      { k: 'ai', name: 'AI or not AI', icon: 'A', color: '#7B5CF0', tint: '#F1EDFE', blurb: 'A 10-level guide to the AI debate', href: 'ai.html' },
      { k: 'good', name: 'Good news', icon: 'N', color: '#6B3FA0', tint: '#F1EBFA', blurb: 'History, perspective and people helping people' },
      { k: 'howto', name: 'How-to guides', icon: 'S', color: '#B4590A', tint: '#FDF0E2', blurb: 'Step-by-step help for natural or cyber disasters' }
    ];
    const areas = A.map((a) => {
      const on = a.k === s.area;
      return { name: a.name, icon: a.icon, blurb: a.blurb, pressed: on ? 'true' : 'false', isLink: !!a.href, isBtn: !a.href, href: a.href || '',
        pick: () => { const opening = this.state.area !== a.k; this.setState({ area: opening ? a.k : null }); if (opening) window.gwpGo(areaId(a.k)); },
        jump: () => { this.setState({ area: a.k }); window.gwpGo(areaId(a.k)); },
        here: on, notHere: !on,
        miniStyle: 'display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:6px 16px 6px 6px;border-radius:999px;text-decoration:none;font-weight:800;font-size:15px;color:#1A1A1A;background:' + (on ? a.tint : '#FFFFFF') + ';border:2px solid ' + (on ? a.color : '#E1E4EA'),
        miniIcon: 'flex:none;width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;color:#fff;background:' + a.color,
        style: 'display:flex;align-items:center;gap:16px;width:100%;text-align:left;min-height:68px;padding:12px 20px;border-radius:18px;color:#1A1A1A;background:' + (on ? a.tint : '#FFFFFF') + ';border:3px solid ' + (on ? a.color : '#FFFFFF') + ';box-shadow:0 4px 0 ' + (on ? a.color : '#D7DAE0'),
        iconStyle: 'flex:none;width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:19px;font-weight:800;color:#fff;background:' + a.color,
        arrowStyle: 'margin-left:auto;font-size:22px;color:' + a.color };
    });

    const L = [
      { n: 1, name: 'Weekend ready', flagKey: 'match', cost: 'Low',
        scenario: 'A storm or outage knocks out power, cards and ATMs for a few days.',
        ai: ['Agree on a family code word for urgent calls.', 'Hang up on urgent money requests and call back on a number you know.', 'Never pay strangers with gift cards, wire transfers or crypto.', 'Turn on two-step sign-in for email and bank accounts.'],
        backers: 'FEMA (Ready.gov), UK "Be Ready," EU 72-hour advice',
        perspective: 'This is the official baseline, and it covers the short outages that make up most real emergencies. Finishing it is a genuine accomplishment.',
        practice: 'Spend one evening with the lights off. Check that the radio, flashlights and power banks work, and note what was missing.',
        money: ['Keep small bills at home, since ATMs and cards may not work.', 'Know where copies of your ID and insurance are.'],
        comms: ['Battery or hand-crank radio.', 'Charged power bank for each phone.', 'Text instead of calling when networks are busy.', 'Save phone and power bank battery for important calls and texts: skip scrolling, videos and games, and turn on low-power mode.'],
        food: ['3 days of food you can eat without cooking.', '1 gallon of water per person per day, for 3 days.', 'Flashlight and a first-aid kit.', 'A manual can opener, kept with your canned food.'],
        family: ['Choose one out-of-town contact for everyone to report to.', "Print everyone's phone numbers.", 'Lock doors and windows, and keep entry lights on at night.'] },
      { n: 2, name: 'Two weeks steady', flagKey: 'match', cost: 'Low to medium',
        scenario: 'A regional disaster leaves banks, cards or the internet down for one to two weeks.',
        ai: ['Turn on automatic updates for phones and computers.', 'Use a password manager.', 'Make social media private.', 'Walk older relatives through scam warning signs.'],
        backers: 'American Red Cross, CDC, Washington State, Sweden',
        perspective: 'People in disasters overwhelmingly pull together. Two weeks of supplies lets you be one of the helpers instead of one who needs help.',
        practice: 'Live from your supplies for a weekend, leaving the fridge and any medical equipment on. Write down what ran low.',
        money: ['Cash for about two weeks of basics, in small bills.', 'Paper copy of account numbers and who to call for each bill.', "Fill in FEMA's Emergency Financial First Aid Kit."],
        comms: ['Walkie-talkies or GMRS radios for the household and neighbors.', 'Printed contact list and local map.'],
        food: ['Two weeks of water; replace stored water every 6 months.', 'Two weeks of shelf-stable food.', 'A 7-day supply of medicine.'],
        family: ['Agree a daily check-in time.', 'Give each relative a role: relay, document keeper, host.', 'Save a Facts, Feelings, Needs message template.', 'Get to know your neighbors and agree to watch out for each other.', 'Take photos of your valuables for a simple home inventory.'] },
      { n: 3, name: 'Three-month cushion', flagKey: 'reasonable', cost: 'Medium',
        scenario: 'A job loss, a price spike, or months of patchy store shelves.',
        ai: ['Freeze your credit with all three credit bureaus.', 'Keep paper copies of key contacts and account recovery codes.'],
        backers: 'Michał Zalewski, The Prepared, The Survival Mom, Latter-day Saints guidance',
        perspective: 'This level pays off even if disaster never comes. Savings and a full pantry soften the ordinary setbacks that are far more likely.',
        practice: 'Cook one dinner a week only from storage, and use up anything near its date.',
        money: ['3 to 6 months of expenses in savings.', '2 to 4 weeks of expenses in cash.', 'Accounts at two institutions, such as a bank and a credit union.', 'FDIC covers $250,000 per depositor, per category, per bank.'],
        comms: ['Entry-level ham radio license: about a week of study and about $40.'],
        food: ['A three-month pantry of foods you normally eat, rotated.', 'A water filter or purification method.', 'Extra medicine where your insurance allows.'],
        family: ['One relative or household member with a ham radio license.', 'A relative holds copies of your documents.'] },
      { n: 4, name: 'Self-reliant home', flagKey: 'caution', cost: 'High',
        scenario: 'A long regional breakdown in food and fuel supply chains.',
        ai: [],
        backers: 'USU Extension food storage plan, homesteaders, Fernando "FerFAL" Aguirre',
        perspective: 'Big predicted collapses rarely arrive. Build this level only if it fits your budget, space and interests.',
        practice: 'Start small: a few containers of vegetables or a local ham radio class. Add more only if it suits you.',
        money: ['A small share of savings in gold or silver.', 'Skills others will trade for.'],
        comms: ['Longer-range ham radio.', 'A neighborhood radio net.'],
        food: ['6 to 12 months of staples such as rice, beans and wheat.', 'A garden and rain catchment.', 'Solar power for essentials.'],
        family: ['A written plan for reuniting if travel is cut off.'] },
      { n: 5, name: 'Collapse planning', flagKey: 'conflict', cost: 'Very high',
        scenario: 'A lasting breakdown of law and order.',
        ai: [],
        backers: 'Fringe channels and authors',
        perspective: 'From the Millerites in 1843 to Y2K, predicted doomsdays have come and gone. Treat this level as reading, not a to-do list.',
        practice: 'Read it as background, and spend your time and money on Levels 1 to 3.',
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
        jump: () => { this.setState({ level: l.n }); window.gwpGo('gwp-levels'); },
        miniStyle: 'display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:6px 16px 6px 6px;border-radius:999px;font-weight:800;font-size:15px;color:#1A1A1A;cursor:pointer;background:' + (on ? '#F1EDFE' : '#FFFFFF') + ';border:2px solid ' + (on ? '#7B5CF0' : '#E1E4EA'),
        miniDot: 'flex:none;width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;' + (on ? 'background:#7B5CF0;color:#fff' : 'background:#EEF1F6;color:#1A1A1A'),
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
      ['y3c', 3, 'family', 'match', 'Let kids help build the kit and practice the plan, so it feels familiar, not scary.', 'Ready.gov (FEMA)', 'https://www.ready.gov/kids'],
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
        pressed: on ? 'true' : 'false', btnLabel: on ? 'In my plan ✓' : 'Add to my plan',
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
        grandma: [1, 'match', 'Half the time we had no power on the farm. Eat the perishables first, read by lamplight, go to bed with the sun and visit the neighbors.'] } },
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

    // Sharing: no accounts, so we share a link (or the family message itself).
    const host = location.hostname || '';
    const base = /(^|\.)(assistantready\.com|gladweprepared\.com)$/.test(host) ? location.origin + location.pathname : 'https://assistantready.com/prepared/';
    const pillBtn = 'display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #2F6FDF;background:#FFFFFF;color:#2F6FDF;font-weight:800;font-size:14px;text-decoration:none';
    const makeShare = (key, label, title, text, hash) => {
      const url = hash === null ? '' : base + (hash || '');
      const body = url ? text + ' ' + url : text;
      const open = s.shareOpen === key;
      return { open, label, expanded: open ? 'true' : 'false', groupLabel: 'Ways to share', msg: open ? s.shareMsg : '',
        sms: 'sms:?&body=' + encodeURIComponent(body),
        mail: 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body),
        copyLabel: url ? 'Copy link' : 'Copy message', hasNative: typeof navigator !== 'undefined' && !!navigator.share,
        pill: pillBtn,
        toggle: () => this.setState({ shareOpen: this.state.shareOpen === key ? null : key, shareMsg: '' }),
        copy: () => {
          const what = url || body;
          const ok = () => this.setState({ shareMsg: url ? 'Link copied. Paste it into a text or email.' : 'Message copied.' });
          const no = () => this.setState({ shareMsg: 'Copy this: ' + what });
          try { navigator.clipboard.writeText(what).then(ok, no); } catch (e) { no(); }
        },
        native: () => { try { navigator.share(url ? { title, text, url } : { title, text }).catch(() => {}); } catch (e) { /* not supported */ } } };
    };
    const shareSite = makeShare('site', 'Share with family', 'Glad We Prepared',
      'I found this calm, practical guide to getting ready for outages and storms. Take a look, and we can prepare together:', '');
    const shareList = makeShare('list', 'Share this checklist', 'Level ' + curRaw.n + ' checklist: ' + curRaw.name,
      'Here is our Level ' + curRaw.n + ' preparedness checklist (' + curRaw.name + '). Can you take a look?', '#checklist-' + curRaw.n);
    const shareMsg = makeShare('msg', 'Send this message', 'Checking in', message, null);

    // How-to guides, filtered by situation.
    const sitChips = SITS.map(([k, label]) => ({ label, pressed: s.sit === k ? 'true' : 'false', style: chip(s.sit === k), pick: () => this.setState({ sit: k, openGuide: null, shareOpen: null }) }));
    const sitName = (k) => (SITS.find((x) => x[0] === k) || ['', ''])[1];
    const guides = GUIDES.filter((g) => s.sit === 'all' || g.sits.includes(s.sit)).map((g) => {
      const open = s.openGuide === g.id;
      const f = g.fact ? HISTORY[g.fact] : null;
      const sh = makeShare('g-' + g.id, 'Share this guide', g.title, 'This short guide could help us: "' + g.title + '."', '#guide-' + g.id);
      return { id: g.id, anchor: 'guide-' + g.id, title: g.title, summary: g.summary, time: g.time, open, expanded: open ? 'true' : 'false',
        cls: open ? 'gwp-guide gwp-guide-open' : 'gwp-guide',
        openLabel: open ? 'Close guide' : 'Open guide',
        tags: g.sits.map((k) => ({ label: sitName(k) })),
        cardStyle: 'background:#FFFFFF;border-radius:18px;box-shadow:0 2px 0 #E6E8EC;border-left:8px solid ' + g.color + ';overflow:hidden',
        tagStyle: 'font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;background:#F1F3F6;color:#3B4A6B',
        toggle: () => this.setState({ openGuide: open ? null : g.id, shareOpen: null }),
        now: g.now.map((t) => ({ text: t })),
        sections: g.sections.map((x) => ({ h: x.h, items: x.items.map((t) => ({ text: t })) })),
        warn: g.warn.map((t) => ({ text: t })),
        hasFact: !!f, fact: f || { yr: '', h: '', t: '', src: '', url: '' },
        sources: g.sources.map(([name, url]) => ({ name, url })),
        share: sh,
        print: () => {
          document.body.setAttribute('data-print', 'guide');
          const done = () => { document.body.removeAttribute('data-print'); window.removeEventListener('afterprint', done); };
          window.addEventListener('afterprint', done);
          try { window.print(); } catch (e) { done(); }
        } };
    });
    const history = HISTORY_ORDER.map((k) => HISTORY[k]);
    const skills = SKILLS.map((k) => {
      const open = s.openSkill === k.id;
      return Object.assign({}, k, { start: k.start.map((t) => ({ text: t })), open, expanded: open ? 'true' : 'false', openLabel: open ? 'Close' : 'Learn more',
        toggle: () => this.setState({ openSkill: this.state.openSkill === k.id ? null : k.id }),
        links: k.sources.map(([name, url]) => ({ name, url })),
        cardStyle: 'background:#FFFFFF;border-radius:16px;box-shadow:0 2px 0 #E6E8EC;' + (open ? 'grid-column:1 / -1;border:2px solid #2F6FDF' : 'border:2px solid transparent') });
    });
    const quotes = QUOTES;
    const scamLinks = SCAM_LINKS.map((l) => Object.assign({ note: false }, l));
    return {
      areas, showHowto: s.area === 'howto', showPrep: s.area === 'prep', showLearn: s.area === 'learn', showGood: s.area === 'good', showPlansBar: !!s.area,
      goPrep: () => { this.setState({ area: 'prep' }); window.gwpGo('gwp-levels'); },
      goHowto: () => { this.setState({ area: 'howto' }); window.gwpGo('gwp-guides'); },
      goAiTips: () => { this.setState({ area: 'learn', deckLevel: 'all', deckTopic: 'ai' }); window.gwpGo('gwp-deck'); },
      levels, cur, topics, topicLabel, actions, experts,
      fillWidth: ((s.level - 1) * 20) + '%',
      shareSite, shareList, shareMsg, sitChips, guides, guideCount: guides.length, skills, history, quotes, scamLinks,
      facts: s.facts, feelings: s.feelings, needs: s.needs,
      setFacts: (e) => this.setState({ facts: e.target.value }),
      setFeelings: (e) => this.setState({ feelings: e.target.value }),
      setNeeds: (e) => this.setState({ needs: e.target.value }),
      message, charCount: message.length,
      panelQ: s.panelQ, setPanelQ: (e) => this.setState({ panelQ: e.target.value, panelAsked: false }), panelSamples, panelCats, panelList, panelPicked, panelCount: s.panelPicked.length,
      panelAsked: s.panelAsked && s.panelPicked.length > 0, panelAnswers, panelTopic: sit.topic.toUpperCase(), panelNoneMatched: !sitKey,
      askPanel: () => this.setState({ panelAsked: true, panelSeen: markSeen(this.state.panelQ) }),
      prepTips, deck, kit, kitEmpty: kit.length === 0, deckCount: deck.length, lvlChips, topicChips, collectedCount, tipTotal: TIPS.length,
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
          const blob = new Blob(['Glad We Prepared save code\n\nOpen Glad We Prepared, go to Prepare > Save or move my plan, and paste this code (or open this file):\n\n' + this.state.saveCode + '\n'], { type: 'text/plain' });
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
        this.setState(Object.assign({}, data, { restoreText: '', saveCode: '', saveMsg: 'Welcome back! Your plan and checklist are restored.' }));
      },
      openFile: (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        file.text().then((txt) => this.setState({ restoreText: txt.slice(txt.indexOf('GWP1-') >= 0 ? txt.indexOf('GWP1-') : 0).trim() }));
      },
      printList: () => { try { window.print(); } catch (e) { /* printing not allowed here */ } },
      goLearn: () => { this.setState({ area: 'learn', deckLevel: this.state.level, deckTopic: 'all' }); window.gwpGo('gwp-deck'); }
    };
  }
}

window.gwpStart(Component);
