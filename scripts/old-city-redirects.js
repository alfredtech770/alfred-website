#!/usr/bin/env node
/**
 * Permanent redirects for the addresses of the first website, which Google still shows:
 *   /rome/accommodations/                → /catalog/hotels?city=Rome
 *   /miami/accommodations/               → /city/miami/hotels
 *   /copenhagen/accommodations/villa-…/  → /catalog/hotels/villa-…
 *   /ibiza/nightclubs/                   → /city/ibiza/nightlife
 * They used to answer with a copy of the home page. The list of old addresses comes from
 * Search Console (scripts/old-addresses.txt, December 2026).
 *
 *   node scripts/old-city-redirects.js          report
 *   node scripts/old-city-redirects.js --write  update vercel.json
 */
const fs = require("fs"), path = require("path");
const rich = require("./seo-rich-pages.js");
const VERCEL = path.join(__dirname, "..", "vercel.json");
const PAGES = ["miami", "paris", "ibiza", "saint-tropez", "mykonos", "dubai", "london"];
const SERVICE = { accommodations: "hotels", nightclubs: "nightlife", restaurants: "restaurants", wellness: "wellness" };
const ALIAS = { "st-barths": "st-barts", "new-york-city": "new-york", "washington-dc": "washington" };
const FIXED = { "/facts": "/about", "/compare": "/how-it-works" };
const SAME = { "fullerton-hotel-singapore": "fullerton-hotel-singapore-singapore", "the-fullerton-hotel-singapore-singapore": "fullerton-hotel-singapore-singapore", "hotel-dangleterre-copenhagen-denmark": "hotel-dangleterre-copenhagen-copenhagen-4" };
const citySlug = (c) => rich.slugify(String(c || "").normalize("NFD").replace(/[\u0300-\u036f\u2019']/g, ""));
const END = "{/}?"; // with or without the last slash

(async function main() {
  const old = fs.readFileSync(path.join(__dirname, "old-addresses.txt"), "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const data = await rich.loadCatalog(), hotels = data.lists.hotels.filter((h) => h.slug && h.name);
  const cityName = new Map(), count = {};
  for (const h of hotels) { const k = citySlug(h.city); count[h.city] = (count[h.city] || 0) + 1; if (k && (!cityName.has(k) || count[h.city] > count[cityName.get(k)])) cityName.set(k, h.city); }
  const live = new Set(hotels.map((h) => h.slug));
  const out = new Map(), notes = [];
  const hotelList = (c) => { const k = ALIAS[c] || c; return PAGES.includes(c) ? `/city/${c}/hotels` : cityName.has(k) ? `/catalog/hotels?city=${encodeURIComponent(cityName.get(k))}` : "/catalog/hotels"; };
  const bare = (s) => s.replace(/(-\d+|-v\d+)+$/, "");
  const words = (s) => new Set(bare(s).split("-").filter((w) => w.length > 1 && !["the", "hotel", "resort", "and", "de", "lodge", "camp"].includes(w)));
  const match = (slug, city) => {
    if (live.has(SAME[slug])) return SAME[slug];
    const same = hotels.filter((h) => bare(h.slug) === bare(slug));
    if (same.length) return same[0].slug;
    const place = new Set(city.split("-")), want = [...words(slug)].filter((w) => !place.has(w));
    let best = null, score = 0;
    for (const h of hotels) {
      const have = new Set([...words(h.slug), ...rich.slugify(h.name).split("-")]), hit = want.filter((w) => have.has(w)).length / (want.length || 1);
      const near = rich.slugify(h.city || "") === city || words(h.slug).has(city.split("-")[0]) ? 0.2 : 0;
      if (hit && hit + near > score) { score = hit + near; best = h; }
    }
    return score >= 0.8 ? best.slug : null;
  };
  for (const url of old) {
    const p = url.split("/").filter(Boolean);
    if (FIXED["/" + p[0]]) { out.set("/" + p[0] + END, FIXED["/" + p[0]]); continue; }
    const [city, kind, slug] = p;
    if (slug) {
      if (live.has(slug)) continue; // the general rule below sends it to the same name
      const to = match(slug, city);
      out.set(`/${city}/accommodations/${slug}${END}`, to ? `/catalog/hotels/${to}` : hotelList(city));
      notes.push(`${city}/${slug} → ${to || "LIST " + hotelList(city)}`);
      continue;
    }
    if (!kind || kind === "accommodations") {
      out.set(`/${city}${END}`, PAGES.includes(city) ? `/city/${city}` : hotelList(city));
      out.set(`/${city}/accommodations${END}`, hotelList(city));
    } else if (!PAGES.includes(city)) out.set(`/${city}/${kind}${END}`, `/catalog/${kind === "restaurants" ? "dining" : SERVICE[kind]}?city=${encodeURIComponent(cityName.get(city) || "")}`);
  }
  for (const c of PAGES) { out.set(`/${c}${END}`, `/city/${c}`); for (const [k, s] of Object.entries(SERVICE)) out.set(`/${c}/${k}${END}`, `/city/${c}/${s}`); }
  const list = [...out].map(([source, destination]) => ({ source, destination, permanent: true }));
  list.push({ source: `/:city/accommodations/:slug${END}`, destination: "/catalog/hotels/:slug", permanent: true });
  console.log(notes.join("\n"));
  console.log("cities without hotels:", list.filter((r) => r.destination === "/catalog/hotels").map((r) => r.source).join(" "));
  console.log(`old city redirects: ${list.length}`);
  if (!process.argv.includes("--write")) return;
  const cfg = JSON.parse(fs.readFileSync(VERCEL, "utf8"));
  cfg.redirects = (cfg.redirects || []).filter((r) => !r.source.endsWith(END)).concat(list);
  fs.writeFileSync(VERCEL, JSON.stringify(cfg, null, 2) + "\n");
  console.log(`vercel.json: ${cfg.redirects.length} redirects`);
})().catch((e) => { console.error(e); process.exit(1); });
