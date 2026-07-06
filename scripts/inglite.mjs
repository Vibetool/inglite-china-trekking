#!/usr/bin/env node
/**
 * inglite.mjs — thin CLI over Inglite's public API (inglite.ai) for the
 * inglite-china-trekking skill. No dependencies (Node 18+ global fetch).
 *
 * Commands:
 *   search  [--region R] [--difficulty easy|moderate|challenging|strenuous] [--min-days N] [--max-days N] [--query Q]
 *   get     <trekId>
 *   guide   <trekId>
 *   request <trekId> --name "…" --contact "…" --consent [--dates "…"] [--party "…"] [--notes "…"]
 *
 * Route DATA only — this never returns a downloadable GPX file by design.
 * Env: INGLITE_API_BASE (default https://inglite.ai)
 */
const BASE = (process.env.INGLITE_API_BASE || 'https://inglite.ai').replace(/\/$/, '');
const WA = 'https://wa.me/13079985811';

const args = process.argv.slice(2);
const cmd = args[0];
function flag(name) {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return undefined;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true; // boolean flag if no value follows
}

async function api(path) {
  const res = await fetch(BASE + path, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Inglite API ${res.status} for ${path}`);
  return res.json();
}
const diffTier = (d) => {
  const m = (d ?? '').match(/(\d+(?:\.\d+)?)\s*\/\s*5/);
  const n = m ? parseFloat(m[1]) : (/easy/i.test(d ?? '') ? 1.5 : 3);
  return n <= 2 ? 'easy' : n <= 3.5 ? 'moderate' : n <= 4.5 ? 'challenging' : 'strenuous';
};
const days = (dl) => { const m = (dl ?? '').match(/(\d+)\s*day/i); return m ? +m[1] : 0; };
const regionMatch = (e, r) => {
  const q = r.toLowerCase();
  return (e.city ?? '').toLowerCase() === q || (e.area ?? '').toLowerCase().includes(q) || (e.region ?? '').toLowerCase().includes(q);
};
const card = (e) => {
  const facts = [e.durationLabel, e.difficulty, e.maxAltitude && `max ${e.maxAltitude}`, e.bestSeason && `best ${e.bestSeason}`].filter(Boolean).join(' · ');
  return `- ${e.title}  [id: ${e.id}]\n  ${e.area ?? ''} — ${facts}${e.priceLabel ? `\n  ${e.priceLabel}` : ''}\n  ${e.summary ?? ''}\n  ${BASE}/e/${e.id}`;
};

try {
  if (cmd === 'search') {
    const { experiences } = await api('/api/experiences');
    let list = experiences;
    const region = flag('region'), difficulty = flag('difficulty'), query = flag('query');
    const minD = flag('min-days'), maxD = flag('max-days');
    if (region) list = list.filter((e) => regionMatch(e, String(region)));
    if (difficulty) list = list.filter((e) => diffTier(e.difficulty) === difficulty);
    if (minD) list = list.filter((e) => days(e.durationLabel) >= +minD);
    if (maxD) list = list.filter((e) => { const d = days(e.durationLabel); return d > 0 && d <= +maxD; });
    if (query) { const q = String(query).toLowerCase(); list = list.filter((e) => `${e.title} ${e.area} ${e.summary} ${e.bestSeason} ${e.difficulty}`.toLowerCase().includes(q)); }
    if (!list.length) { console.log('No treks match. Loosen filters or run `search` with none.'); process.exit(0); }
    console.log(`Found ${list.length} trek(s):\n\n${list.map(card).join('\n\n')}`);
  } else if (cmd === 'get') {
    const id = args[1];
    const { experiences } = await api('/api/experiences');
    const e = experiences.find((x) => x.id === id);
    if (!e) { console.log(`No published trek with id "${id}". Run \`search\` to find it.`); process.exit(0); }
    const P = [`# ${e.title}`, `${e.area ?? ''} · ${[e.durationLabel, e.difficulty, e.maxAltitude && `max ${e.maxAltitude}`, e.bestSeason && `best ${e.bestSeason}`, e.groupSize].filter(Boolean).join(' · ')}`, e.priceLabel ? `**${e.priceLabel}**` : '', e.summary ?? ''];
    if (e.highlights?.length) P.push(`## Highlights\n${e.highlights.map((h) => `- ${h}`).join('\n')}`);
    if (e.itinerary?.length) P.push(`## Day by day\n${e.itinerary.map((d) => `- **${d.day ?? ''}** ${d.route ?? ''}${d.detail ? ` — ${d.detail}` : ''}`).join('\n')}`);
    if (e.included?.length) P.push(`## Included\n${e.included.map((i) => `- ${i}`).join('\n')}`);
    P.push(`${BASE}/e/${e.id}`);
    console.log(P.filter(Boolean).join('\n\n'));
  } else if (cmd === 'guide') {
    const id = args[1];
    const res = await fetch(`${BASE}/api/experiences/${encodeURIComponent(id)}/guide`, { headers: { accept: 'application/json' } });
    if (res.status === 404) { console.log(`No in-depth guide for "${id}" yet — run \`get ${id}\` for the facts.`); process.exit(0); }
    if (!res.ok) throw new Error(`guide ${res.status}`);
    const g = await res.json();
    console.log(`${g.markdown}\n\n---\nSource: ${g.url}`);
  } else if (cmd === 'request') {
    const id = args[1];
    const name = flag('name'), contact = flag('contact'), consent = flag('consent');
    if (!consent || consent === undefined) { console.log('ERROR: request needs --consent (the traveller consents to sharing contact with the operator + acknowledges outdoor risk). Confirm with them, then add --consent.'); process.exit(1); }
    if (!name || name === true || !contact || contact === true) { console.log('ERROR: request needs --name "…" and --contact "…" (email/WhatsApp/WeChat).'); process.exit(1); }
    const { experiences } = await api('/api/experiences');
    const e = experiences.find((x) => x.id === id);
    if (!e) { console.log(`ERROR: no published trek with id "${id}". Run \`search\` first.`); process.exit(1); }
    const notes = flag('notes'), dates = flag('dates'), party = flag('party');
    const note = [typeof notes === 'string' ? notes : '', dates ? `Dates: ${dates}` : '', party ? `Party: ${party}` : '', '(via Inglite skill)'].filter(Boolean).join(' · ').slice(0, 780);
    const res = await fetch(`${BASE}/api/experiences/lead`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ experienceId: id, experienceTitle: e.title.slice(0, 200), name: String(name).slice(0, 120), contact: String(contact).slice(0, 200), preferredDate: dates ? String(dates).slice(0, 60) : undefined, partySize: party ? String(party).slice(0, 40) : undefined, note, agreedToTerms: true, accountKind: 'skill' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { console.log(`Couldn't submit (server ${res.status}). Message Inglite on WhatsApp: ${WA}`); process.exit(1); }
    const ref = data.reference || '';
    console.log(`✅ Trip request sent to Inglite for "${e.title}".\nReference: ${ref}\nAn English-speaking concierge replies within 24h. Fastest — WhatsApp with the reference:\n${WA}?text=${encodeURIComponent(`Hi Inglite! I requested "${e.title}" via the skill — reference ${ref}`)}`);
  } else {
    console.log('Usage: inglite.mjs <search|get|guide|request> …  (see the skill instructions)');
    process.exit(1);
  }
} catch (err) {
  console.log(`ERROR: ${err.message}`);
  process.exit(1);
}
