# inglite-china-trekking

**An agent skill to plan and book *real* multi-day treks across China.**

Give your AI assistant the ability to search China's remote big-mountain routes (Yunnan, Sichuan, Tibet, Gansu, Xinjiang), read deep first-person guides (history, geography, culture), answer the genuinely-hard China-specific logistics (Tibet permits, altitude, payments, when to go), and **start an actual guided trip** with an English-speaking concierge — powered by [Inglite](https://inglite.ai).

Not a demo. Every route is real and bookable, and the booking tool hands off to a human.

## Portable — not Claude-only

A skill is just a `SKILL.md` (instructions) plus a dependency-free Node CLI. **Any agent** that can read `SKILL.md` and run a script can use it — Claude (Code / Desktop / claude.ai), or any other agent framework that supports the skill convention.

## What it can do

| Capability | |
|---|---|
| **Search** | Find treks by region, difficulty and length |
| **Details** | Full facts + day-by-day itinerary for any route |
| **Deep guide** | The in-depth editorial guide — sacred peaks, monasteries, the culture along the trail |
| **China intel** | Tibet permits, visa, WeChat/Alipay, altitude & acclimatization, seasons, gateway cities, trekking without Chinese, insurance, VPN |
| **Plan** | Shape a multi-week trip with honest acclimatization & logistics notes |
| **Book** | Send a real trip enquiry to Inglite's English concierge (with the traveller's consent) |

> Route **data** (distance, ascent, altitude, terrain) — yes. A downloadable GPS/GPX track — no, by design: the recorded tracks are the operators' fulfilment asset, and treks are walked with a local guide.

## Install

### Claude Code
```bash
# clone, then point Claude Code at the skill folder (or install the .skill)
git clone https://github.com/Vibetool/inglite-china-trekking.git
```
Add the folder to your Claude Code skills, or install the packaged `inglite-china-trekking.skill`.

### Claude.ai / Claude Desktop
Download `inglite-china-trekking.skill` from this repo and upload/install it in your skills.

### Any other agent
Read `SKILL.md` and expose `scripts/inglite.mjs` (Node 18+, zero dependencies) to your agent. That's it.

Then ask things like:
- *“Plan me an 8-day trek in Sichuan, moderate difficulty, in October.”*
- *“What are the permit rules for the Mount Kailash kora?”*
- *“Tell me about the Buddhist history of the Genyen massif.”*
- *“Book the Tiger Leaping Gorge + Yubeng trek for me — I’m Alex, alex@example.com, early October.”*

## Config

| Env | Default | Purpose |
|-----|---------|---------|
| `INGLITE_API_BASE` | `https://inglite.ai` | Data source |

## Files

```
SKILL.md                  instructions + trigger description
references/china-intel.md  curated, honest China-trekking logistics
scripts/inglite.mjs        zero-dependency CLI over the Inglite API
```

---

Made by [Inglite](https://inglite.ai) — small-group, multi-day treks across China, run by licensed local operators with English-speaking support. In-depth route guides at [inglite.ai/treks](https://inglite.ai/treks). MIT licensed.
