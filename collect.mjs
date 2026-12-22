// Collects campaign and ganger stats from Munda Manager's public feed, a few requests at a time.
// Run by GitHub every 15 minutes (see update-stats.yml):  node collect.mjs site.json old.json new.json
//
// Every run asks for each campaign once. A gang's roster is only asked for when
//   - its numbers, battles or captives changed since last time,
//   - it fought in the last day (once an hour, to catch post-battle edits), or
//   - its roster is a day old.
import { readFile, writeFile } from 'node:fs/promises';

const MM = process.env.MM_URL || 'https://www.mundamanager.com';
const GAP = Number(process.env.MM_GAP ?? 7000);          // Munda Manager allows 10 requests a minute
const HOUR = 36e5, DAY = 24 * HOUR;
const [siteFile, oldFile, newFile] = process.argv.slice(2);

const site = JSON.parse(await readFile(siteFile, 'utf8'));
const old = await readFile(oldFile, 'utf8').then(JSON.parse).catch(() => ({}));
const now = () => new Date().toISOString();

let asked = 0, limited = false;
async function get(path) {
  if (limited) return null;
  if (asked++) await new Promise(r => setTimeout(r, GAP));
  try {
    const res = await fetch(MM + path, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': `necromunda-campaign-site (${process.env.GITHUB_REPOSITORY || 'local'})` } });
    if (res.status === 429) limited = true;               // told to slow down: stop, keep the old numbers, try next run
    if (!res.ok) throw new Error('answered ' + res.status);
    return await res.json();
  } catch (e) { console.log(`${path}: ${e.message}`); return null; }
}

const slimGang = ({ territories, resources, ...g }) => g;
const slimCampaign = d => ({
  campaign: { campaign_name: d.campaign?.campaign_name, campaign_type_name: d.campaign?.campaign_type_name, status: d.campaign?.status },
  members: (d.members || []).map(m => ({ user_info: { username: m.user_info?.username }, gangs: (m.gangs || []).map(slimGang) })),
  available_territories: (d.available_territories || []).map(t => ({ id: t.id, name: t.name, owning_gangs: (t.owning_gangs || []).map(({ id, name }) => ({ id, name })) })),
  battle_logs: (d.battle_logs || []).map(({ note, ...b }) => b),
  captives: d.captives || [],
});
const flags = ['killed', 'retired', 'enslaved', 'captured', 'recovery', 'starved'];
const slimFighter = f => ({ id: f.id, name: f.name, type: f.type, subtypes: f.subtypes || [], cost: f.cost || 0, xp: f.xp || 0, kills: f.kills || 0, vehicle: !!f.is_vehicle, is: flags.filter(k => f[k]) });

const campaigns = {}, gangs = {}, wanted = [];
for (const c of site.campaigns) {
  const id = c.mundamanagerId; if (!id || campaigns[id]) continue;
  const raw = await get(`/api/campaigns/${encodeURIComponent(id)}/data`);
  const entry = raw?.campaign ? { fetched: now(), data: slimCampaign(raw) } : old.campaigns?.[id];
  if (!entry) continue;
  campaigns[id] = entry;
  const d = entry.data;
  for (const g of d.members.flatMap(m => m.gangs)) {
    if (g.status && g.status !== 'ACCEPTED') continue;
    const fights = d.battle_logs.filter(b => (b.status || 'played') === 'played' && JSON.stringify([b.participants, b.attacker, b.defender]).includes(g.id));
    const sig = JSON.stringify([g.rating, g.wealth, g.credits, g.reputation, fights.map(b => b.id + (b.updated_at || '')).sort(), d.captives.filter(x => [x.original_gang_id, x.holding_gang_id].includes(g.id)).map(x => x.fighter_id).sort()]);
    const had = old.gangs?.[g.id], age = had ? Date.now() - Date.parse(had.fetched) : Infinity;
    const fresh = Math.max(0, ...fights.map(b => Date.parse(b.updated_at || b.created_at) || 0)) > Date.now() - DAY;
    if (had) gangs[g.id] = had;
    if (raw && (!had || had.sig !== sig || age > DAY || (fresh && age > HOUR))) wanted.push({ id: g.id, sig, age });
  }
}
wanted.sort((a, b) => b.age - a.age);
for (const { id, sig } of wanted) {
  const raw = await get(`/api/gangs/${encodeURIComponent(id)}/data`);
  if (Array.isArray(raw?.fighters)) gangs[id] = { fetched: now(), sig, fighters: raw.fighters.map(slimFighter) };
}

// "changed" only moves when the numbers themselves do; that is what alerts people who have the page open
const content = s => JSON.stringify([Object.entries(s.campaigns || {}).map(([k, v]) => [k, v.data]).sort(), Object.entries(s.gangs || {}).map(([k, v]) => [k, v.fighters]).sort()]);
const next = { checked: now(), changed: now(), campaigns, gangs };
if (old.changed && content(old) === content(next)) next.changed = old.changed;
await writeFile(newFile, JSON.stringify(next));
console.log(`${asked} requests, ${wanted.length} rosters due, ${next.changed === old.changed ? 'nothing new' : 'new stats'}`);
// A short Munda Manager outage just keeps the old numbers. Only fail, which emails the owner, if there has never been any data.
if (!Object.keys(campaigns).length && site.campaigns.some(c => c.mundamanagerId)) { console.log('No campaign could be reached'); process.exitCode = 1; }
