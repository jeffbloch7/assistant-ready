#!/usr/bin/env python3
"""Glad We Prepared: daily AI news feed and AI Fear Index.

Run once a day by .github/workflows/gwp-news.yml. Uses only the Python
standard library. Writes prepared/news-data.js, which the news page reads.
A .js file (not .json) so the page also works offline, opened from a drive.

What it does:
1. AI news: reads the RSS feeds of established tech news outlets, keeps
   stories from the last few days, and saves headline, outlet, date, a short
   summary and the link.
2. AI Fear Index: asks GDELT (a free database that tracks world news) what
   share of all news coverage each day mentions AI together with
   cyberattacks, scams or deepfakes. The latest 3-day average is ranked
   against the last 90 days: 0 = quietest, 100 = busiest.
3. Optional: if an X (Twitter) API key is set as the secret X_BEARER_TOKEN,
   it also counts matching posts on X for the last 7 days. Costs about
   $0.005 per daily check under X's pay-per-use pricing.

If a source fails, the script keeps yesterday's data for that part and
notes the problem, so the page never goes blank.
"""
import datetime as dt
import email.utils
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'prepared', 'news-data.js')
UA = 'GladWePreparedNewsBot/1.0 (+https://assistantready.com/prepared/)'
NOW = dt.datetime.now(dt.timezone.utc)

# Established outlets with AI sections. "filter": True means the feed is
# general tech news, so only stories that mention AI are kept.
FEEDS = [
    ('MIT Technology Review', 'https://www.technologyreview.com/topic/artificial-intelligence/feed', False),
    ('Ars Technica', 'https://arstechnica.com/ai/feed/', False),
    ('The Verge', 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', False),
    ('The Guardian', 'https://www.theguardian.com/technology/artificialintelligenceai/rss', False),
    ('TechCrunch', 'https://techcrunch.com/category/artificial-intelligence/feed/', False),
    ('Wired', 'https://www.wired.com/feed/tag/ai/latest/rss', True),
    ('BBC News', 'https://feeds.bbci.co.uk/news/technology/rss.xml', True),
    ('The Record', 'https://therecord.media/feed/', True),
]
AI_WORDS = re.compile(r'\b(AI|A\.I\.|artificial intelligence|chatbot|ChatGPT|OpenAI|Anthropic|Claude|Gemini|deepfake|LLM|machine learning)\b', re.I)
# Stories about AI and security get a "Safety" tag so readers can filter.
SAFETY_WORDS = re.compile(r'\b(hack\w*|cyber\w*|ransomware|breach\w*|scam\w*|fraud\w*|deepfake\w*|phishing|malware|voice clon\w*|impersonat\w*|stolen|leak\w*)\b', re.I)

# GDELT query: AI terms AND threat terms. English-language coverage only.
GDELT_AI = '("artificial intelligence" OR deepfake OR deepfakes OR "AI-generated" OR "AI-powered" OR chatbot OR "voice cloning")'
GDELT_THREAT = '(cyberattack OR ransomware OR hackers OR "data breach" OR scam OR scammers OR phishing OR malware)'
GDELT_QUERY = GDELT_AI + ' ' + GDELT_THREAT + ' sourcelang:english'
X_QUERY = '(AI OR deepfake OR "voice clone") (cyberattack OR ransomware OR hacked OR scam OR breach) lang:en -is:retweet'

MAX_STORIES = 40
MAX_AGE_DAYS = 4


def get(url, headers=None, timeout=40):
    h = {'User-Agent': UA}
    h.update(headers or {})
    req = urllib.request.Request(url, headers=h)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def clean(text, limit=None):
    text = html.unescape(re.sub(r'<[^>]+>', ' ', text or ''))
    text = re.sub(r'\s+', ' ', text).strip()
    if limit and len(text) > limit:
        cut = text[:limit].rsplit(' ', 1)[0].rstrip(',;:.-')
        text = cut + '…'
    return text


def parse_date(s):
    if not s:
        return None
    try:
        d = email.utils.parsedate_to_datetime(s)
    except (TypeError, ValueError):
        try:
            d = dt.datetime.fromisoformat(s.strip().replace('Z', '+00:00'))
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=dt.timezone.utc)
    return d.astimezone(dt.timezone.utc)


def read_feed(outlet, url, needs_filter):
    root = ET.fromstring(get(url))
    atom = '{http://www.w3.org/2005/Atom}'
    items = root.findall('.//item') or root.findall('.//' + atom + 'entry')
    stories = []
    for it in items:
        def f(*names):
            for n in names:
                el = it.find(n)
                if el is not None:
                    return el.text or el.get('href') or ''
            return ''
        title = clean(f('title', atom + 'title'))
        link = f('link', atom + 'link').strip()
        if not link:
            el = it.find(atom + 'link')
            link = el.get('href', '') if el is not None else ''
        summary = clean(f('description', atom + 'summary', atom + 'content'), 260)
        when = parse_date(f('pubDate', atom + 'published', atom + 'updated', '{http://purl.org/dc/elements/1.1/}date'))
        if not title or not link.startswith('http') or not when:
            continue
        if (NOW - when).days > MAX_AGE_DAYS:
            continue
        both = title + ' ' + summary
        # Every feed is checked for AI words: even AI sections mix in other news.
        # needs_filter feeds are checked on the headline alone, to stay strict.
        if not AI_WORDS.search(title if needs_filter else both):
            continue
        if re.search(r'[\u2013\u2014-]\s*(as it happened|live)$', title, re.I):
            continue  # skip live blogs, which mix many topics
        stories.append({
            'title': title, 'url': link, 'outlet': outlet,
            'date': when.strftime('%Y-%m-%dT%H:%MZ'),
            'summary': summary if summary.lower() != title.lower() else '',
            'tag': 'Safety' if SAFETY_WORDS.search(both) else 'AI',
        })
    return stories


def collect_news(old, problems):
    stories, worked = [], []
    for outlet, url, needs_filter in FEEDS:
        try:
            got = read_feed(outlet, url, needs_filter)
            stories += got
            worked.append(outlet)
        except Exception as e:  # one bad feed should not stop the rest
            problems.append('%s feed: %s' % (outlet, str(e)[:120]))
    if not stories:
        return old.get('news', []), old.get('outlets', [])
    seen, out = set(), []
    for s in sorted(stories, key=lambda s: s['date'], reverse=True):
        key = re.sub(r'\W+', '', s['title'].lower())[:60]
        if key in seen:
            continue
        seen.add(key)
        out.append(s)
    # Keep the feed varied: no more than 8 stories from one outlet.
    per, varied = {}, []
    for s in out:
        per[s['outlet']] = per.get(s['outlet'], 0) + 1
        if per[s['outlet']] <= 8:
            varied.append(s)
    return varied[:MAX_STORIES], worked


def gdelt(mode, timespan, extra=''):
    # GDELT allows about one request every 5 seconds, so wait and retry once.
    q = urllib.parse.urlencode({'query': GDELT_QUERY, 'mode': mode, 'timespan': timespan, 'format': 'json'})
    for attempt in range(5):
        try:
            raw = get('https://api.gdeltproject.org/api/v2/doc/doc?' + q + extra, timeout=60)
            return json.loads(raw.decode('utf-8', 'replace'))
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 4:
                raise
            time.sleep(15 * (attempt + 1))


def fear_index(old, problems):
    try:
        data = gdelt('timelinevol', '3m')
        series = data['timeline'][0]['data']
    except Exception as e:
        problems.append('GDELT index: %s' % str(e)[:160])
        return old.get('index')
    days = {}
    for p in series:
        day = p['date'][:8]  # e.g. 20261215T000000Z
        days[day] = days.get(day, 0) + float(p['value'])
    ordered = sorted(days.items())
    # The current day is incomplete, so rank the last full day.
    today = NOW.strftime('%Y%m%d')
    full = [(d, v) for d, v in ordered if d < today]
    if len(full) < 30:
        problems.append('GDELT index: only %d days of data' % len(full))
        return old.get('index')
    # Single days are noisy, so the index uses a 3-day average, ranked
    # against every other 3-day average in the last 90 days.
    window = full[-92:]
    vals = [v for _, v in window]
    avg3 = [sum(vals[i - 2:i + 1]) / 3 for i in range(2, len(vals))]
    latest_day = window[-1][0]
    latest = avg3[-1]
    past = avg3[:-1]
    below = sum(1 for v in past if v < latest)
    equal = sum(1 for v in past if v == latest)
    score = round(100 * (below + 0.5 * equal) / len(past))
    srt = sorted(avg3)
    median = srt[len(srt) // 2] or 1e-9
    ratio = latest / median
    if score >= 95 and ratio >= 2:
        level = 'spike'
    elif score >= 70:
        level = 'busy'
    else:
        level = 'calm'
    week = [v for _, v in window[-7:]]
    prev = [v for _, v in window[-14:-7]] or week
    trend = (sum(week) / len(week)) / ((sum(prev) / len(prev)) or 1e-9)
    idx = {
        'score': score, 'level': level, 'day': '%s-%s-%s' % (latest_day[:4], latest_day[4:6], latest_day[6:]),
        'vsTypical': round(ratio, 2), 'weekTrend': round(trend, 2),
        'history': [{'d': '%s-%s-%s' % (d[:4], d[4:6], d[6:]), 'v': round(v, 5)}
                    for (d, _), v in list(zip(window[2:], avg3))[-60:]],
        'headlines': [],
    }
    try:
        time.sleep(6)
        arts = gdelt('artlist', '24h', '&maxrecords=75&sort=hybridrel').get('articles', [])
        seen = set()
        for a in arts:
            t = re.sub(r'\s+([,.:;!?%])', r'\1', clean(a.get('title', '')))
            t = re.sub(r'(\w) - (\w)', r'\1-\2', t)
            t = re.sub(r'\s*\|.*$', '', t)
            if not SAFETY_WORDS.search(t):
                continue  # keep only headlines that name the threat
            key = re.sub(r'\W+', '', t.lower())[:50]
            if not t or key in seen or not a.get('url', '').startswith('http'):
                continue
            seen.add(key)
            idx['headlines'].append({'title': t, 'url': a['url'], 'outlet': a.get('domain', '')})
            if len(idx['headlines']) >= 6:
                break
    except Exception as e:
        problems.append('GDELT headlines: %s' % str(e)[:160])
    return idx


def x_counts(old, problems):
    token = os.environ.get('X_BEARER_TOKEN', '').strip()
    if not token:
        return None
    try:
        q = urllib.parse.urlencode({'query': X_QUERY, 'granularity': 'day'})
        data = json.loads(get('https://api.x.com/2/tweets/counts/recent?' + q,
                              {'Authorization': 'Bearer ' + token}).decode())
        days = [{'d': b['start'][:10], 'n': b['tweet_count']} for b in data.get('data', [])]
        full = days[:-1] if len(days) > 1 else days
        avg = sum(b['n'] for b in full[:-1]) / max(1, len(full) - 1)
        last = full[-1]['n'] if full else 0
        return {'days': days, 'vsWeek': round(last / avg, 2) if avg else None}
    except Exception as e:
        problems.append('X counts: %s' % str(e)[:160])
        return old.get('x')


def load_old():
    try:
        with open(OUT, encoding='utf-8') as fh:
            text = fh.read()
        return json.loads(text[text.index('{'):text.rindex('}') + 1])
    except (OSError, ValueError):
        return {}


def main():
    old = load_old()
    problems = []
    news, outlets = collect_news(old, problems)
    data = {
        'updated': NOW.strftime('%Y-%m-%dT%H:%MZ'),
        'news': news,
        'outlets': outlets,
        'index': fear_index(old, problems),
        'x': x_counts(old, problems),
        'problems': problems,
    }
    body = json.dumps(data, ensure_ascii=False, indent=1)
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('/* Made by .github/scripts/gwp_news.py. Do not edit by hand. */\nwindow.GWP_NEWS = ' + body + ';\n')
    print('stories:', len(news), '| index:', (data['index'] or {}).get('score'), '| problems:', problems)
    if not news and not data['index']:
        sys.exit(1)


if __name__ == '__main__':
    main()
