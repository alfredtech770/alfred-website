/**
 * Full-content static pages for crawlers and AI assistants.
 *
 * The SPA renders venue data client-side, so non-JS crawlers (GPTBot,
 * PerplexityBot, ClaudeBot, link unfurlers, and Google's first-pass crawl)
 * used to see a ~90-word template. This module fetches the live catalog at
 * build time and writes the same facts the React page shows — description,
 * address, hours, prices, insider tips, FAQ, JSON-LD and internal links —
 * into each route's static HTML. React replaces it on load, so visitors see
 * the normal page and crawlers see matching content (no cloaking).
 *
 * Fail-safe: any fetch error returns null and the generator falls back to
 * the generic shells.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const BASE = "https://alfredconcierge.app";
const WHATSAPP = "33743713649";
const ROOT = path.join(__dirname, "..");

/* ── env + fetch ─────────────────────────────────────────────────────── */

function readEnvFiles() {
  const out = {};
  for (const name of [".env", ".env.local", ".env.production"]) {
    const file = path.join(ROOT, name);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return out;
}

async function fetchAll(url, key, table, select) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const res = await fetch(`${url}/rest/v1/${table}?select=${select}&order=id`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + 999}`, "Range-Unit": "items" }
    });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
    const batch = await res.json();
    rows.push(...batch);
    if (batch.length < 1000) break;
  }
  return rows;
}

let atPeak = () => false; // src/lib/carSeason.mjs, same rule as the React pages
let jets = null; // src/lib/jets.mjs, routes, sizes and prices of private jets
let month = null; // src/lib/carMonth.mjs, monthly car prices
let tables = null; // src/lib/tables.mjs, booking rules and questions
let facts = null; // src/lib/pageFacts.mjs, checked facts for the pages closest to page 1
let cityLists = null; // src/lib/cityLists.mjs, city page lists and titles
let extra = null; // src/lib/guideExtra.mjs, price index and French guides
let fleet = null; // src/lib/yachtFleet.mjs, shared with the React pages
async function loadCatalog() {
  const env = { ...readEnvFiles(), ...process.env };
  const url = (env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
  const key = env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set");
  const [restaurants, cars, hotels, clubs, yachts, wellness] = await Promise.all([
    fetchAll(url, key, "restaurants", "*"),
    fetchAll(url, key, "cars", "*"),
    fetchAll(url, key, "accommodations", "*"),
    fetchAll(url, key, "nightclubs", "*"),
    fetchAll(url, key, "yachts", "*"),
    fetchAll(url, key, "wellness", "*")
  ]);
  const live = (rows) => rows.filter((r) => r.is_active !== false);
  fleet = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "yachtFleet.mjs")).href);
  tables = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "tables.mjs")).href);
  facts = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "pageFacts.mjs")).href);
  for (const list of [restaurants, clubs]) list.forEach((r, i) => { list[i] = facts.withFacts(r); });
  cityLists = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "cityLists.mjs")).href);
  extra = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "guideExtra.mjs")).href);
  jets = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "jets.mjs")).href);
  month = await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "carMonth.mjs")).href);
  atPeak = (await import(require("url").pathToFileURL(path.join(ROOT, "src", "lib", "carSeason.mjs")).href)).atPeak;
  const data = { restaurants: new Map(), cars: new Map(), hotels: new Map(), clubs: new Map(), yachts: new Map(), wellness: new Map(), lists: { restaurants: live(restaurants), cars: live(cars), hotels: live(hotels), clubs: live(clubs), yachts: live(yachts).filter((y) => y.slug), wellness: live(wellness).filter((w) => w.slug) } };
  for (const r of restaurants) if (r.slug) data.restaurants.set(r.slug, r);
  for (const c of live(cars)) {
    // Legacy URLs come from src/data/cars.js, which spells the brand
    // "Mercedes-Benz" where the DB says "Mercedes" — index both spellings.
    const slugs = new Set([slugify(carName(c))]);
    if (/^mercedes$/i.test((c.brand || "").trim())) slugs.add(slugify(carName({ ...c, brand: "Mercedes-Benz" })));
    for (const slug of slugs) {
      if (!data.cars.has(slug)) data.cars.set(slug, []);
      data.cars.get(slug).push(c);
    }
  }
  // Mirror each detail page's own lookup so a static page exists exactly when
  // the live app renders one: HotelDetailPage matches slug only (any status),
  // DiningDetailPage matches slug (any status), NightlifeDetailPage hides
  // inactive venues.
  // Legacy car URLs (from src/data/cars.js) with misspelt slugs that are
  // already indexed: serve them the real car's content, and never list the
  // correctly spelt slug as a second page.
  const LEGACY_CAR_SLUGS = {
    "mercedes-mayback-650": "mercedes-maybach-650",
    "mercedes-maybback": "mercedes-maybach",
    "porsche-718-boxter": "porsche-718-boxster",
    "mini-s-convertoble": "mini-cooper-s-convertible"
  };
  data.listedAs = Object.fromEntries(Object.entries(LEGACY_CAR_SLUGS).map(([legacy, real]) => [real, legacy]));
  for (const [legacy, real] of Object.entries(LEGACY_CAR_SLUGS)) if (data.cars.has(real) && !data.cars.has(legacy)) data.cars.set(legacy, data.cars.get(real));
  for (const h of hotels) if (h.slug) data.hotels.set(h.slug, h);
  for (const n of live(clubs)) if (n.slug) data.clubs.set(n.slug, n);
  // YachtDetailPage finds a yacht by slug whatever its status;
  // WellnessDetailPage hides inactive venues.
  for (const y of yachts) if (y.slug) data.yachts.set(y.slug, y);
  for (const w of live(wellness)) if (w.slug) data.wellness.set(w.slug, w);
  data.longtail = loadLongtail();
  data.cityGuides = loadPlain("cities.js", "CITY_GUIDES");
  data.cityServices = loadPlain("cityServices.js", "CITY_SERVICES");
  // Link to the car URL the sitemap lists (e.g. "mercedes-benz-glc63s"), so
  // guides point at the one canonical page for each car.
  const sm = path.join(ROOT, "public", "sitemap.xml");
  data.sitemapCars = new Set(fs.existsSync(sm) ? [...fs.readFileSync(sm, "utf8").matchAll(/\/catalog\/exotic-cars\/([^<]+)</g)].map((m) => m[1]) : []);
  console.log(`rich SEO: loaded ${restaurants.length} restaurants, ${cars.length} cars, ${hotels.length} hotels, ${clubs.length} nightlife venues, ${yachts.length} yachts, ${wellness.length} wellness venues`);
  return data;
}

/* src/data/longtail.js is an ES module the app imports; read it here as a
 * plain script so the guides' copy and filters stay in one place. */
function loadLongtail() {
  try {
    const src = fs.readFileSync(path.join(ROOT, "src", "data", "longtail.js"), "utf8")
      .replace(/export default LONGTAIL;\s*$/, "module.exports = LONGTAIL;");
    const mod = { exports: {} };
    vm.runInNewContext(src, { module: mod });
    return mod.exports || {};
  } catch (e) {
    console.warn(`rich SEO: long-tail guides skipped (${e.message})`);
    return {};
  }
}

/* Same idea for the city texts: one source for the app and the static pages. */
function loadPlain(file, name) {
  const src = fs.readFileSync(path.join(ROOT, "src", "data", file), "utf8").replace(/^export default .*$/m, "").replace(/^export /gm, "") + `\nmodule.exports = ${name};`;
  const mod = { exports: {} };
  vm.runInNewContext(src, { module: mod, encodeURIComponent });
  return mod.exports;
}

/* ── helpers ─────────────────────────────────────────────────────────── */

function slugify(n) { return (n || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
function carName(c) {
  const name = (c.name || "").trim(), brand = (c.brand || "").trim();
  return brand && name && name.toLowerCase().indexOf(brand.toLowerCase()) !== 0 ? `${brand} ${name}` : name;
}
function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function clean(obj) {
  const out = {};
  for (const k in obj) {
    const v = obj[k];
    if (v === undefined || v === null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length)) continue;
    out[k] = v;
  }
  return out;
}
function pickTitle(options) { return options.find((t) => t.length <= 68) || options[options.length - 1].slice(0, 68); }
function trimSentence(text, max = 165) {
  text = text.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(" — "));
  return stop > 80 ? cut.slice(0, stop + 1).trim() : cut.slice(0, cut.lastIndexOf(" ")).trim() + "…";
}
function currency(city) {
  if (["Paris", "Saint-Tropez", "Monaco", "Ibiza", "Mykonos", "Madrid", "Cannes"].includes(city)) return { sym: "€", code: "EUR" };
  if (city === "London") return { sym: "£", code: "GBP" };
  if (city === "Dubai") return { sym: "AED ", code: "AED" };
  return { sym: "$", code: "USD" };
}
function money(n, city) { return n == null || n === "" ? null : currency(city).sym + Number(n).toLocaleString("en-US"); }
function country(city) {
  return { Paris: "FR", "Saint-Tropez": "FR", Monaco: "MC", Ibiza: "ES", Madrid: "ES", Mykonos: "GR", London: "GB", Dubai: "AE" }[city] || "US";
}
function images(row) {
  const out = [];
  for (const u of [row.hero_image_url].concat(row.gallery_photos && row.gallery_photos.length ? row.gallery_photos : row.photos_order || [])) if (u && !out.includes(u)) out.push(u);
  return out;
}
function waLink(text) { return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; }
function list(arr) { return (Array.isArray(arr) ? arr : []).map((x) => (typeof x === "string" ? x : x && (x.name || x.title))).filter(Boolean); }
function items(v) {
  if (Array.isArray(v)) return list(v);
  return String(v || "").split(/\n|,|;|•/).map((x) => x.trim()).filter((x) => x && x.length < 80);
}
function label(v) { return String(v || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

const S = {
  main: "max-width:820px;margin:0 auto;padding:72px 24px;color:#F4F4F5;font:16px/1.65 system-ui,sans-serif",
  a: "color:#F4F4F5",
  cta: "display:inline-block;margin:8px 12px 8px 0;padding:12px 20px;border-radius:999px;background:#F4F4F5;color:#0A0A0A;text-decoration:none;font-weight:600"
};

function factsTable(rows) {
  const r = rows.filter(([, v]) => v);
  if (!r.length) return "";
  return `<dl>${r.map(([k, v]) => `<dt><strong>${esc(k)}</strong></dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
}
function faqBlock(faqs) {
  if (!faqs.length) return "";
  return `<section><h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}</section>`;
}
function faqLd(faqs) {
  return faqs.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;
}
function crumbs(items) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + p })) };
}
function related(title, links) {
  if (!links.length) return "";
  return `<section><h2>${esc(title)}</h2><ul>${links.map(([name, href, note]) => `<li><a href="${esc(href)}" style="${S.a}">${esc(name)}</a>${note ? ": " + esc(note) : ""}</li>`).join("")}</ul></section>`;
}
function hero(row, alt) {
  const img = images(row)[0];
  return img ? `<img src="${esc(img)}" alt="${esc(alt)}" width="1200" height="800" style="width:100%;height:auto;border-radius:16px" loading="eager">` : "";
}
function ctaBlock(heading, text, waText, extra) {
  return `<section><h2>${esc(heading)}</h2><p>${esc(text)}</p><p><a href="${esc(waLink(waText))}" style="${S.cta}" rel="nofollow">Request on WhatsApp</a>${extra || ""}</p></section>`;
}

/* ── restaurants ─────────────────────────────────────────────────────── */

/* chef_name, chef_note, wine_note, tagline and best_for were bulk filled with
 * details nobody checked (invented chefs, wrong cuisines), so they are never
 * published here. Bring one back only once it has been verified per venue. */
function isWalkIn(r) { return r.booking_platform === "walk_in" && !r.reservation_required; }

const french = (known) => (known && known.fr ? `<section lang="fr"><h2>En français</h2><p>${esc(known.fr)}</p></section>` : "");
function restaurantPage(r, data) {
  const city = r.city || "";
  const n = String(r.name || "").replace(/\s+/g, " ").trim();
  const where = r.address ? r.address : city;
  const hours = tables.tidyHours(r.opening_hours || [r.hours_lunch && `Lunch ${r.hours_lunch}`, r.hours_dinner && `Dinner ${r.hours_dinner}`, r.hours_closed && `Closed ${r.hours_closed}`].filter(Boolean).join(" · "));
  const full = tables.tableFaqs(r), guide = tables.lastMinuteGuide(city);
  const dress = r.dress_code ? label(r.dress_code) : null;
  const walkIn = isWalkIn(r);

  const known = facts.factsFor(r), faqs = facts.factFaqs(r), told = (re) => known && faqs.some((f) => re.test(f.q));
  if (walkIn && told(/book|reserv/i)) { /* answered above */ }
  else if (walkIn) faqs.push({ q: `Does ${n} take reservations?`, a: `${n} is listed as walk-in, so there is no table to book ahead. Message Alfred on WhatsApp for the best time to go, or for a nearby table you can reserve.` });
  else faqs.push({ q: `How do I book a table at ${n}?`, a: `Send Alfred your date, time and party size on WhatsApp or in the Alfred app. A concierge checks availability with ${n} and confirms the reservation with you directly.` });
  if (r.reservation_required) faqs.push({ q: `Do I need a reservation at ${n}?`, a: `Yes. ${n} is reservation-led, especially for dinner and weekends, so it is best to request your table in advance.` });
  faqs.push(...full);
  if (hours && !told(/hours/i)) faqs.push({ q: `What are ${n}'s opening hours?`, a: hours.replace(/\n/g, "; ") + "." });
  if (r.avg_spend && !told(/how much/i)) faqs.push({ q: `How much does a meal at ${n} cost?`, a: `Expect around ${r.avg_spend} per person${r.price_level ? ` (price level ${"$".repeat(r.price_level)})` : ""}.` });
  if (dress) faqs.push({ q: `What is the dress code at ${n}?`, a: `${dress}.` });
  if (r.address && !told(/^where is/i)) faqs.push({ q: `Where is ${n} located?`, a: `${n} is at ${r.address}.` });
  if (r.alfred_tip) faqs.push({ q: `Any tips for dining at ${n}?`, a: r.alfred_tip });

  const sameCity = data.lists.restaurants.filter((x) => x.city === city && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug || "") && x.slug !== r.slug);
  sameCity.sort((a, b) => (b.cuisine === r.cuisine) - (a.cuisine === r.cuisine) || (b.rating || 0) - (a.rating || 0));
  const links = sameCity.slice(0, 8).map((x) => [x.name, `/catalog/dining/${x.slug}`, [x.cuisine, x.avg_spend].filter(Boolean).join(", ")]);

  const title = known ? known.title : pickTitle(walkIn ? [
    `${n} ${city}: ${tables.walkInWords(r)} | Alfred`,
    `${n}: ${tables.walkInWords(r)} | Alfred`
  ] : [
    ...(full.length ? [`${n} ${city}: Reservations, Last Minute Tables | Alfred`] : []),
    `${n} ${city}: Reservations and Hours | Alfred`,
    `${n} ${city} Reservations | Alfred`,
    `${n} Reservations | Alfred`
  ]);
  const description = known ? known.description : trimSentence(walkIn ? `${n} in ${city}: can you book, opening hours, address, what to order and the best time to walk in${r.cuisine ? ` (${r.cuisine})` : ""}. Insider tips from Alfred Concierge.` : `Book a table at ${n}${r.cuisine ? `, ${r.cuisine}` : ""} in ${city}. ${r.avg_spend ? `Around ${r.avg_spend} per person. ` : ""}${full.length ? "Fully booked? Alfred asks about cancellations and other times" : "Hours, dress code and tips"}. Request it on WhatsApp.`);

  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/dining" style="${S.a}">Restaurants</a> › <a href="/city/${slugify(city)}/restaurants" style="${S.a}">${esc(city)}</a></nav>
<h1>${esc(n)}, ${esc(city)}</h1>
${hero(r, `${n} restaurant in ${city}`)}
${r.description ? `<p>${esc(r.description)}</p>` : ""}
${r.alfred_note ? `<h2>Alfred's take</h2><p>${esc(r.alfred_note)}</p>` : ""}
<h2>Good to know</h2>
${factsTable([["Cuisine", r.cuisine], ["Address", r.address], ["Hours", hours], ["Average spend", r.avg_spend], ["Dress code", dress]])}
${r.alfred_tip ? `<h2>Insider tip</h2><p>${esc(r.alfred_tip)}</p>` : ""}
${walkIn ? ctaBlock(`Going to ${n}?`, `Ask Alfred for the best time to walk in, or for a nearby table you can book.`, `Hi Alfred, I'd like to go to ${n} (${city}). When is the best time?`) : ctaBlock(`Reserve a table at ${n}`, `Tell Alfred your date, time and number of guests. We confirm availability with ${n} and come back to you on WhatsApp.`, `Hi Alfred, I'd like a table at ${n} (${city}). Date: , time: , guests: `)}
${faqBlock(faqs)}
${french(known)}
${related(`More restaurants in ${city}`, (guide ? [[`Last minute tables in ${city}`, guide]] : []).concat(links))}`;

  const imgs = images(r);
  const ld = [
    clean({
      "@context": "https://schema.org", "@type": "Restaurant", "@id": `${BASE}/catalog/dining/${r.slug}`, name: n,
      description: r.description || r.alfred_note, url: `${BASE}/catalog/dining/${r.slug}`, image: imgs.length ? imgs.slice(0, 6) : undefined,
      servesCuisine: r.cuisine, priceRange: r.price_level ? "$".repeat(r.price_level) : undefined,
      address: r.address ? { "@type": "PostalAddress", streetAddress: r.address, addressLocality: city, addressCountry: country(city) } : undefined,
      telephone: r.phone_number, geo: r.latitude && r.longitude ? { "@type": "GeoCoordinates", latitude: r.latitude, longitude: r.longitude } : undefined,
      sameAs: [r.instagram_url, r.website_url && /^https?:/.test(r.website_url) ? r.website_url : null].filter(Boolean),
      acceptsReservations: !walkIn,
      potentialAction: walkIn ? undefined : { "@type": "ReserveAction", target: waLink(`Hi Alfred, I'd like a table at ${n} (${city}).`), name: `Reserve ${n} through Alfred Concierge` }
    }),
    crumbs([["Home", "/"], ["Restaurants", "/catalog/dining"], [n, `/catalog/dining/${r.slug}`]]),
    faqLd(faqs)
  ].filter(Boolean);
  return { meta: { title, description, h1: `${n} — ${city}` }, body, ld };
}

/* ── exotic cars ─────────────────────────────────────────────────────── */

function carPage(variants, slug, data) {
  const ordered = variants.slice().sort((a, b) => (b.city === "Miami") - (a.city === "Miami") || (a.price_1_day || 1e9) - (b.price_1_day || 1e9));
  const c = ordered[0];
  const name = carName(c);
  const city = c.city || "Miami";
  const cities = [...new Set(ordered.map((v) => v.city).filter(Boolean))];
  const from = money(c.price_1_day, city), peak = atPeak(c) ? " in peak season" : "";
  const specs = [["Engine", c.engine], ["Horsepower", c.hp ? `${c.hp} hp` : null], ["0–60 / 0–100", c.acceleration], ["Top speed", c.top_speed ? `${c.top_speed}` : null], ["Transmission", c.transmission], ["Seats", c.seats], ["Body", c.type || c.category], ["Convertible", c.is_convertible ? "Yes" : null]];

  const priceRows = ordered.filter((v) => v.price_1_day).map((v) =>
    `<tr><td>${esc(v.city)}${atPeak(v) ? " (peak season)" : ""}</td><td>${esc(money(v.price_1_day, v.city) || "—")}</td><td>${esc(money(v.price_3_day, v.city) || "—")}</td><td>${esc(money(v.price_7_day, v.city) || "—")}</td><td>${esc(money(v.price_30_day, v.city) || "—")}</td><td>${esc(money(v.deposit, v.city) || "—")}</td></tr>`).join("");
  const priceTable = priceRows ? `<h2>${esc(name)} rental prices</h2><table><thead><tr><th>City</th><th>Price per day</th><th>Per day, 3 days or more</th><th>Per day, 7 days or more</th><th>Per day, 30 days or more</th><th>Deposit</th></tr></thead><tbody>${priceRows}</tbody></table><p>Guide prices per rental period. Alfred confirms live availability, insurance and final terms before you pay.</p>` : "";

  const faqs = [];
  if (from) faqs.push({ q: `How much does it cost to rent a ${name} in ${city}?`, a: `${name} rentals in ${city} start from about ${from} per day${peak}${c.price_7_day && c.price_7_day < c.price_1_day ? `, or ${money(c.price_7_day, city)} per day for a week or more` : ""}.${peak ? " Other months cost less." : ""} Final pricing depends on dates and is confirmed by Alfred before booking.` });
  if (c.price_30_day && !atPeak(c)) faqs.push({ q: `How much is the ${name} for a month in ${city}?`, a: `About ${money(c.price_30_day * 30, city)} for 30 days, which is ${money(c.price_30_day, city)} per day. Alfred confirms the final price for your dates.` });
  if (c.deposit) faqs.push({ q: `Is there a security deposit for the ${name}?`, a: `Yes. The refundable security deposit is about ${money(c.deposit, city)} in ${city}.` });
  faqs.push({ q: `Where can I rent the ${name}?`, a: `Alfred arranges the ${name} in ${cities.join(", ")}.` });
  faqs.push({ q: `How do I book the ${name}?`, a: `Send your dates and pickup location to Alfred on WhatsApp. A concierge confirms availability with the rental partner, then sends you the final quote and payment link.` });

  const peers = data.lists.cars.filter((x) => x.city === city && slugify(carName(x)) !== slug && x.price_1_day);
  peers.sort((a, b) => (b.brand === c.brand) - (a.brand === c.brand) || Math.abs((a.price_1_day || 0) - (c.price_1_day || 0)) - Math.abs((b.price_1_day || 0) - (c.price_1_day || 0)));
  const seen = new Set();
  const links = [];
  for (const x of peers) {
    const s = slugify(carName(x));
    if (seen.has(s)) continue;
    seen.add(s);
    links.push([carName(x), `/catalog/exotic-cars/${s}`, `from ${money(x.price_1_day, x.city)}/day${atPeak(x) ? " in peak season" : ""}`]);
    if (links.length === 8) break;
  }

  const title = pickTitle([
    `Rent a ${name} in ${city}${from ? ` — from ${from}/day${peak}` : ""} | Alfred`,
    `${name} Rental ${city}${from ? ` from ${from}/day${peak}` : ""} | Alfred`,
    `${name} Rental ${city} | Alfred`,
    `${name} Rental | Alfred`
  ]);
  const description = trimSentence(`Rent the ${name} in ${cities.join(", ")}${from ? ` from ${from}/day${peak}` : ""}. ${c.hp ? `${c.hp} hp${c.engine ? ", " + c.engine : ""}. ` : ""}Prices, deposit and specs — book through Alfred Concierge on WhatsApp.`);

  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/exotic-cars" style="${S.a}">Exotic cars</a> › <a href="/city/${slugify(city)}/exotic-cars" style="${S.a}">${esc(city)}</a></nav>
<h1>${esc(name)} rental in ${esc(cities.join(", "))}</h1>
${hero(c, `${name} rental in ${city}`)}
${c.description ? `<p>${esc(c.description)}</p>` : ""}
${priceTable}
<h2>Specifications</h2>
${factsTable(specs)}
${ctaBlock(`Book the ${name}`, `Send Alfred your dates and pickup location. We confirm the car with our ${city} partner and send you the final quote.`, `Hi Alfred, I'd like to rent the ${name} in ${city}. Dates: , pickup: `)}
${faqBlock(faqs)}
${related(`More cars to rent in ${city}`, links)}`;

  const ld = [
    clean({
      "@context": "https://schema.org", "@type": "Car", "@id": `${BASE}/catalog/exotic-cars/${slug}`, name,
      brand: c.brand ? { "@type": "Brand", name: c.brand } : undefined, description: c.description,
      url: `${BASE}/catalog/exotic-cars/${slug}`, image: images(c).slice(0, 6),
      vehicleEngine: c.engine ? clean({ "@type": "EngineSpecification", name: c.engine, enginePower: c.hp ? { "@type": "QuantitativeValue", value: String(c.hp), unitCode: "BHP" } : undefined }) : undefined,
      vehicleTransmission: c.transmission, vehicleSeatingCapacity: c.seats, bodyType: c.type || c.category
    }),
    crumbs([["Home", "/"], ["Exotic cars", "/catalog/exotic-cars"], [name, `/catalog/exotic-cars/${slug}`]]),
    faqLd(faqs)
  ].filter(Boolean);
  return { meta: { title, description, h1: `${name} rental in ${cities.join(", ")}` }, body, ld };
}

/* ── hotels ──────────────────────────────────────────────────────────── */

function hotelPage(h, slug, data) {
  const n = String(h.name || "").replace(/\s+/g, " ").trim(), city = h.city || "";
  const area = h.neighborhood ? `${h.neighborhood}, ${city}` : city;
  const perks = list(h.perks), amenities = list(h.amenities);
  const rooms = (Array.isArray(h.rooms) ? h.rooms : []).map((r) => (typeof r === "string" ? r : r && r.name)).filter(Boolean);
  const from = h.starting_price ? money(h.starting_price, city) : null;

  const faqs = [];
  faqs.push({ q: `How do I book ${n} through Alfred?`, a: `Send Alfred your dates and number of guests on WhatsApp. A concierge checks current rates and room availability at ${n} and books it for you${perks.length ? `, including eligible member perks such as ${perks.slice(0, 2).join(" and ").toLowerCase()}` : ""}.` });
  if (from) faqs.push({ q: `How much does a night at ${n} cost?`, a: `Rates start from around ${from} per night depending on dates and room type. Alfred confirms the live rate before booking.` });
  if (h.address) faqs.push({ q: `Where is ${n}?`, a: `${n} is located at ${h.address}${h.neighborhood ? ` in ${h.neighborhood}` : ""}.` });
  if (amenities.length) faqs.push({ q: `What amenities does ${n} offer?`, a: amenities.slice(0, 10).join(", ") + "." });

  const peers = data.lists.hotels.filter((x) => x.city === city && x.slug && x.slug !== h.slug);
  peers.sort((a, b) => (b.neighborhood === h.neighborhood) - (a.neighborhood === h.neighborhood) || (b.star_rating || 0) - (a.star_rating || 0));
  const links = peers.slice(0, 8).map((x) => [x.name, `/catalog/hotels/${x.slug}`, [x.neighborhood, x.star_rating ? `${x.star_rating}★` : null].filter(Boolean).join(", ")]);

  const nc = city && !n.toLowerCase().includes(city.toLowerCase()) ? `${n} ${city}` : n;
  const title = pickTitle([
    `${nc} — Rates, Rooms & Member Perks | Alfred`,
    `${nc} — Rates & Perks | Alfred`,
    `${nc} | Alfred Concierge`,
    `${n} | Alfred`
  ]);
  const description = trimSentence(`Book ${n}${h.star_rating ? `, a ${h.star_rating}-star hotel` : ""} in ${area}.${from ? ` From ${from}/night.` : ""} Rooms, amenities and member perks — request your stay through Alfred Concierge.`);

  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/hotels" style="${S.a}">Hotels</a> › <a href="/city/${slugify(city)}/hotels" style="${S.a}">${esc(city)}</a></nav>
<h1>${esc(n)} — ${esc(area)}</h1>
${hero(h, `${n} hotel in ${city}`)}
${h.description ? `<p>${esc(h.description)}</p>` : ""}
<h2>At a glance</h2>
${factsTable([["Location", area], ["Address", h.address], ["Category", h.star_rating ? `${h.star_rating}-star ${h.category || "hotel"}` : h.category], ["Rates from", from ? `${from} per night` : null], ["Room types", rooms.slice(0, 8).join(", ")]])}
${perks.length ? `<h2>Alfred member perks</h2><ul>${perks.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
${amenities.length ? `<h2>Amenities</h2><p>${esc(amenities.join(", "))}</p>` : ""}
${ctaBlock(`Book ${n}`, `Tell Alfred your dates and guests. We check live rates and availability and confirm your stay.`, `Hi Alfred, I'd like to book ${n} (${city}). Check-in: , check-out: , guests: `)}
${faqBlock(faqs)}
${related(`More hotels in ${city}`, links)}`;

  const ld = [
    clean({
      "@context": "https://schema.org", "@type": h.category === "resort" ? "Resort" : "Hotel", "@id": `${BASE}/catalog/hotels/${slug}`, name: n,
      description: h.description, url: `${BASE}/catalog/hotels/${slug}`, image: images(h).slice(0, 6),
      address: h.address ? { "@type": "PostalAddress", streetAddress: h.address, addressLocality: city, addressCountry: country(city) } : undefined,
      starRating: h.star_rating ? { "@type": "Rating", ratingValue: String(h.star_rating) } : undefined,
      telephone: h.phone_number, geo: h.latitude && h.longitude ? { "@type": "GeoCoordinates", latitude: h.latitude, longitude: h.longitude } : undefined,
      amenityFeature: amenities.length ? amenities.slice(0, 20).map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })) : undefined
    }),
    crumbs([["Home", "/"], ["Hotels", "/catalog/hotels"], [n, `/catalog/hotels/${slug}`]]),
    faqLd(faqs)
  ].filter(Boolean);
  return { meta: { title, description, h1: `${n} — ${area}` }, body, ld };
}

/* ── nightlife ───────────────────────────────────────────────────────── */

function clubPage(v, slug, data) {
  const n = String(v.name || "").replace(/\s+/g, " ").trim(), city = v.city || "";
  const music = list(v.music).join(", ") || (typeof v.music === "string" ? v.music : "");
  const known = facts.factsFor(v), faqs = facts.factFaqs(v);
  faqs.push({ q: `How do I get a table at ${n}?`, a: `Message Alfred on WhatsApp with your date and group size. A concierge confirms table or guest-list options and minimum spend with ${n}.` });
  if (v.dress_code) faqs.push({ q: `What is the dress code at ${n}?`, a: `${label(v.dress_code)}.` });
  if (v.best_night) faqs.push({ q: `What is the best night at ${n}?`, a: `${label(v.best_night)}.` });
  if (v.age_policy) faqs.push({ q: `What is the age policy at ${n}?`, a: `${v.age_policy}.` });
  if (v.address) faqs.push({ q: `Where is ${n}?`, a: `${n} is at ${v.address}.` });

  const links = data.lists.clubs.filter((x) => x.city === city && x.id !== v.id).slice(0, 8)
    .map((x) => [x.name, `/catalog/nightlife/${x.slug || x.id}`, label(x.category)]);
  const title = known ? known.title : pickTitle([`${n} ${city} — Table Booking & Guest List | Alfred`, `${n} ${city} — VIP Tables | Alfred`, `${n} ${city} | Alfred`]);
  const description = known ? known.description : trimSentence(`Book a VIP table or guest list at ${n} in ${city}.${music ? ` Music: ${music}.` : ""} Dress code, best nights and bookings through Alfred Concierge on WhatsApp.`);
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/nightlife" style="${S.a}">Nightlife</a> › <a href="/city/${slugify(city)}/nightlife" style="${S.a}">${esc(city)}</a></nav>
<h1>${esc(n)} — ${esc(city)}</h1>
${hero(v, `${n} in ${city}`)}
${v.description ? `<p>${esc(v.description)}</p>` : ""}
<h2>Good to know</h2>
${factsTable([["Type", label(v.category)], ["Music", music], ["Best night", label(v.best_night)], ["Dress code", label(v.dress_code)], ["Entry", label(v.entry_type)], ["Address", v.address], ["Hours", v.opening_hours]])}
${ctaBlock(`Book a table at ${n}`, `Send Alfred your date and group size, and we come back with table options and minimum spend.`, `Hi Alfred, I'd like a table at ${n} (${city}). Date: , guests: `)}
${faqBlock(faqs)}
${french(known)}
${related(`More nightlife in ${city}`, links)}`;
  const ld = [
    clean({
      "@context": "https://schema.org", "@type": "NightClub", "@id": `${BASE}/catalog/nightlife/${slug}`, name: n, description: v.description,
      url: `${BASE}/catalog/nightlife/${slug}`, image: images(v).slice(0, 6), telephone: v.phone_number,
      address: v.address ? { "@type": "PostalAddress", streetAddress: v.address, addressLocality: city, addressCountry: country(city) } : undefined
    }),
    crumbs([["Home", "/"], ["Nightlife", "/catalog/nightlife"], [n, `/catalog/nightlife/${slug}`]]),
    faqLd(faqs)
  ].filter(Boolean);
  return { meta: { title, description, h1: `${n} — ${city}` }, body, ld };
}

/* ── yachts ───────────────────────────────────────────────────────────── */

function yachtPage(y, slug, data) {
  const n = String(y.name || "").replace(/\s+/g, " ").trim(), city = y.city || "Miami";
  const where = y.location && !String(y.location).toLowerCase().includes(city.toLowerCase()) ? `${y.location}, ${city}` : (y.location || city);
  const guests = y.max_passengers || y.capacity;
  const durations = [["4 hours", y.price_4hr || y.price_weekday_4hr], ["6 hours", y.price_6hr || y.price_weekday_6hr], ["8 hours", y.price_8hr || y.price_weekday_8hr], ["12 hours", y.price_12hr], ["24 hours", y.price_per_day ? null : y.price_24hr], ["Full day", fleet.yachtPrices(y).day], ["Week", fleet.yachtPrices(y).week]].filter(([, v]) => v);
  const nums = durations.map(([, v]) => Number(v)).filter(Boolean);
  const fromN = nums.length ? Math.min(...nums) : null;
  // Day and week prices are text ("From €85,000 per week"): keep the first amount.
  const longP = fromN ? null : (fleet.yachtPrices(y).day || fleet.yachtPrices(y).week || "").match(/[€$][\d,]+/);
  const longUnit = fleet.yachtPrices(y).day ? "day" : "week";
  const from = fromN ? money(fromN, city) : longP ? `${longP[0]} per ${longUnit}` : null;
  const included = items(y.whats_included || y.includes), excluded = items(y.not_included), amenities = items(y.amenities);
  const length = y.size_ft ? `${y.size_ft} ft` : (y.length_meters ? `${y.length_meters} m` : null);

  const faqs = [];
  if (from) faqs.push({ q: `How much does it cost to charter the ${n} in ${city}?`, a: `Charters of the ${n} start from about ${from}${fromN ? ` for ${durations.find(([, v]) => Number(v) === fromN)[0]}` : ""}. The final price depends on the date, duration and extras, and Alfred confirms it before you pay.` });
  if (guests) faqs.push({ q: `How many guests can the ${n} take?`, a: `Up to ${guests} guests.` });
  if (included.length) faqs.push({ q: `What is included in the ${n} charter?`, a: included.slice(0, 10).join(", ") + "." });
  if (y.security_deposit) faqs.push({ q: `Is there a security deposit?`, a: `Yes, a refundable security deposit of about ${money(y.security_deposit, city)}.` });
  faqs.push({ q: `How do I book the ${n}?`, a: `Send Alfred your date, duration and number of guests on WhatsApp. A concierge confirms availability with the captain and sends you the final quote and payment link.` });

  const peers = data.lists.yachts.filter((x) => x.city === city && x.slug !== slug);
  peers.sort((a, b) => Math.abs((a.size_ft || 0) - (y.size_ft || 0)) - Math.abs((b.size_ft || 0) - (y.size_ft || 0)));
  const links = peers.slice(0, 8).map((x) => [x.name, `/catalog/yachts/${x.slug}`, [x.max_passengers ? `${x.max_passengers} guests` : null, x.price_4hr ? `from ${money(x.price_4hr, city)}` : null].filter(Boolean).join(", ")]);

  const title = pickTitle([
    `${n} Yacht Charter ${city}${from ? ` — from ${from}` : ""} | Alfred`,
    `${n} Yacht Rental ${city}${from ? ` from ${from}` : ""} | Alfred`,
    `${n} Yacht Charter ${city} | Alfred`,
    `${n} Yacht Charter | Alfred`
  ]);
  const description = trimSentence(`Charter the ${n}${length ? `, a ${length} ${y.yacht_type || "yacht"}` : ""} in ${city}${guests ? ` for up to ${guests} guests` : ""}.${from ? ` From ${from}.` : ""} Prices, inclusions and booking through Alfred Concierge on WhatsApp.`);

  const priceTable = durations.length ? `<h2>${esc(n)} charter prices</h2><table><thead><tr><th>Duration</th><th>Price</th></tr></thead><tbody>${durations.map(([d, v]) => `<tr><td>${esc(d)}</td><td>${esc(Number(v) ? money(v, city) : v)}</td></tr>`).join("")}</tbody></table><p>Guide prices. Alfred confirms the live rate, fuel, crew and extras before you pay.</p>` : "";
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/yachts" style="${S.a}">Yacht charters</a> › <a href="/city/${slugify(city)}/yachts" style="${S.a}">${esc(city)}</a></nav>
<h1>${esc(n)} yacht charter in ${esc(city)}</h1>
${hero(y, `${n} yacht charter in ${city}`)}
${y.description ? `<p>${esc(y.description)}</p>` : ""}
${priceTable}
<h2>The yacht</h2>
${factsTable([["Length", length], ["Guests", guests], ["Cabins", y.cabins], ["Crew", y.crew], ["Builder", y.builder || y.brand], ["Year", y.year_built], ["Type", y.yacht_type ? label(y.yacht_type) : null], ["Departure", where], ["Security deposit", money(y.security_deposit, city)]])}
${included.length ? `<h2>What's included</h2><ul>${included.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
${excluded.length ? `<h2>Not included</h2><ul>${excluded.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
${amenities.length ? `<h2>On board</h2><p>${esc(amenities.join(", "))}</p>` : ""}
${ctaBlock(`Book the ${n}`, `Send Alfred your date, duration and number of guests. We confirm with the captain and send you the final quote.`, `Hi Alfred, I'd like to charter the ${n} in ${city}. Date: , hours: , guests: `)}
${faqBlock(faqs)}
${related(`More yachts to charter in ${city}`, [[`All yachts in ${city}`, `/city/${slugify(city)}/yachts`]].concat(yachtGuides(city, data), links))}`;

  const prices = durations.map(([, v]) => Number(v)).filter(Boolean);
  const ld = [
    clean({
      "@context": "https://schema.org", "@type": "Product", "@id": `${BASE}/catalog/yachts/${slug}`, name: `${n} yacht charter in ${city}`,
      description: y.description, url: `${BASE}/catalog/yachts/${slug}`, image: images(y).slice(0, 6), category: "Yacht charter",
      brand: y.builder || y.brand ? { "@type": "Brand", name: y.builder || y.brand } : undefined,
      offers: prices.length ? { "@type": "AggregateOffer", priceCurrency: currency(city).code, lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, availability: "https://schema.org/InStock", url: `${BASE}/catalog/yachts/${slug}` } : undefined
    }),
    crumbs([["Home", "/"], ["Yacht charters", "/catalog/yachts"], [n, `/catalog/yachts/${slug}`]]),
    faqLd(faqs)
  ].filter(Boolean);
  return { meta: { title, description, h1: `${n} yacht charter in ${city}` }, body, ld };
}

/* ── wellness ────────────────────────────────────────────────────────── */

function wellnessPage(w, slug, data) {
  const n = String(w.name || "").replace(/\s+/g, " ").trim(), city = w.city || "";
  const kind = label(w.type || w.category || "wellness");
  const tags = items(w.tags), amenities = items(w.amenities);

  const faqs = [];
  faqs.push({ q: `How do I book ${n}?`, a: `Send Alfred the day, time and treatment or class you want on WhatsApp. A concierge checks availability with ${n} and confirms your booking.` });
  if (w.address) faqs.push({ q: `Where is ${n}?`, a: `${n} is at ${w.address}.` });
  if (w.duration) faqs.push({ q: `How long is a session at ${n}?`, a: `About ${w.duration}.` });
  if (w.price_level) faqs.push({ q: `How expensive is ${n}?`, a: `Price level ${"$".repeat(Number(w.price_level) || 1)}. Alfred confirms the exact price when booking.` });
  if (amenities.length) faqs.push({ q: `What does ${n} offer?`, a: amenities.slice(0, 10).join(", ") + "." });

  const peers = data.lists.wellness.filter((x) => x.city === city && x.slug !== slug);
  peers.sort((a, b) => ((b.type || b.category) === (w.type || w.category)) - ((a.type || a.category) === (w.type || w.category)) || (b.rating || 0) - (a.rating || 0));
  const links = peers.slice(0, 8).map((x) => [x.name, `/catalog/wellness/${x.slug}`, label(x.type || x.category)]);

  const nc = city && !n.toLowerCase().includes(city.toLowerCase()) ? `${n} ${city}` : n;
  const title = pickTitle([`${nc} — Booking, Prices & Classes | Alfred`, `${nc} — Book a Session | Alfred`, `${nc} | Alfred`, `${n} | Alfred`]);
  const description = trimSentence(`Book ${n}, ${kind.toLowerCase()} in ${city}. ${w.description ? w.description : "Treatments, classes and availability"} — reserve through Alfred Concierge on WhatsApp.`);

  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/wellness" style="${S.a}">Wellness</a> › <a href="/city/${slugify(city)}/wellness" style="${S.a}">${esc(city)}</a></nav>
<h1>${esc(n)} — ${esc(city)}</h1>
${hero(w, `${n} in ${city}`)}
${w.description ? `<p>${esc(w.description)}</p>` : ""}
<h2>Good to know</h2>
${factsTable([["Type", kind], ["Address", w.address], ["Session length", w.duration], ["Price level", w.price_level ? "$".repeat(Number(w.price_level) || 1) : null], ["Setting", w.indoor_outdoor ? label(w.indoor_outdoor) : null], ["Intensity", w.physical_intensity ? label(w.physical_intensity) : null], ["Good for", tags.slice(0, 8).join(", ")]])}
${amenities.length ? `<h2>Amenities</h2><p>${esc(amenities.join(", "))}</p>` : ""}
${ctaBlock(`Book ${n}`, `Tell Alfred the day, time and what you would like. We confirm with ${n} and come back to you on WhatsApp.`, `Hi Alfred, I'd like to book ${n} (${city}). Day: , time: , treatment or class: `)}
${faqBlock(faqs)}
${related(`More wellness in ${city}`, links)}`;

  const ld = [
    clean({
      "@context": "https://schema.org", "@type": /spa/i.test(`${w.type} ${w.category}`) ? "DaySpa" : "HealthAndBeautyBusiness", "@id": `${BASE}/catalog/wellness/${slug}`, name: n,
      description: w.description, url: `${BASE}/catalog/wellness/${slug}`, image: images(w).slice(0, 6), telephone: w.phone_number,
      priceRange: w.price_level ? "$".repeat(Number(w.price_level) || 1) : undefined,
      address: w.address ? { "@type": "PostalAddress", streetAddress: w.address, addressLocality: city, addressCountry: country(city) } : undefined,
      geo: w.latitude && w.longitude ? { "@type": "GeoCoordinates", latitude: w.latitude, longitude: w.longitude } : undefined,
      sameAs: [w.instagram_url, w.website_url && /^https?:/.test(w.website_url) ? w.website_url : null].filter(Boolean)
    }),
    crumbs([["Home", "/"], ["Wellness", "/catalog/wellness"], [n, `/catalog/wellness/${slug}`]]),
    faqLd(faqs)
  ].filter(Boolean);
  return { meta: { title, description, h1: `${n} — ${city}` }, body, ld };
}

/* ── car lists: guides, city page, catalog ──────────────────────────── */

function liveCarSlug(c, data) {
  const s = carSlug(c);
  if (data.sitemapCars.has(s)) return s;
  const benz = slugify(carName({ ...c, brand: "Mercedes-Benz" }));
  if (data.sitemapCars.has(benz)) return benz;
  return data.sitemapCars.has(data.listedAs[s]) ? data.listedAs[s] : s;
}
function carRows(cars, data) {
  const seen = new Set(), out = [];
  for (const c of cars) {
    const slug = liveCarSlug(c, data);
    if (seen.has(slug) || !data.cars.has(slug)) continue;
    seen.add(slug);
    out.push({ c, slug, name: carName(c) });
  }
  return out;
}
function yachtBandTable(rows, city) {
  if (!fleet.hasHourlyPrices(rows)) return "";
  const m = (n) => (n ? fleet.yachtMoney(n, city) : "On request");
  return `<h2>${esc(city)} yacht prices by size</h2><p>Taken from the yachts in Alfred's catalog. Alfred confirms the final price for your date.</p><table><thead><tr><th>Size</th><th>Yachts</th><th>4 hours from</th><th>4 hours, typical</th><th>8 hours from</th></tr></thead><tbody>${fleet.priceBands(rows).map((b) => `<tr><td>${esc(b.label)}</td><td>${b.count}</td><td>${esc(m(b.from4))}</td><td>${esc(m(b.typical4))}</td><td>${esc(m(b.from8))}</td></tr>`).join("")}</tbody></table>`;
}
function yachtTable(rows, city, extras) {
  const cols = fleet.yachtColumns(rows);
  return `<h2>${rows.length} yachts to charter in ${esc(city)}</h2><table><thead><tr><th>Yacht</th><th>Length</th><th>Guests</th>${cols.map((c) => `<th>${esc(c[1])}</th>`).join("")}${extras ? "<th>Also on board</th>" : ""}<th>Departs from</th></tr></thead><tbody>${rows.map((y) => {
    const p = fleet.yachtPrices(y);
    return `<tr><td><a href="/catalog/yachts/${esc(y.slug)}" style="${S.a}">${esc(y.name)}</a></td><td>${esc(fleet.yachtLength(y) || "Ask")}</td><td>${esc(fleet.yachtGuests(y) || "Ask")}</td>${cols.map((c) => `<td>${esc(p[c[0]] || "On request")}</td>`).join("")}${extras ? `<td>${esc(fleet.yachtExtras(y, rows) || "Ask")}</td>` : ""}<td>${esc(y.location || city)}</td></tr>`;
  }).join("")}</tbody></table>`;
}
const cityYachts = (city, data) => fleet.sortFleet(data.lists.yachts.filter((y) => y.city === city));
function yachtGuides(city, data) {
  return Object.entries(data.longtail).filter(([, g]) => g.table === "yachts" && g.city === city).map(([s, g]) => [g.h1, `/best/${s}`]);
}

function yachtCityPage(city, data) {
  const rows = cityYachts(city, data);
  if (!rows.length) return null;
  const url = `/city/${slugify(city)}/yachts`, h1 = `Yacht charter in ${city}`;
  const faqs = fleet.fleetFaqs(rows, city), sum = fleet.priceSummary(rows, city);
  const start = fleet.startingPrice(rows, city), from = start ? start.low : null;
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/yachts" style="${S.a}">Yacht charters</a> › ${esc(city)}</nav>
<h1>${esc(h1)}</h1>
<p>${esc(sum || `${rows.length} yachts to charter in ${city}. Alfred confirms the yacht, date and final price before you pay.`)}</p>
${related("Guides", yachtGuides(city, data))}
${yachtBandTable(rows, city)}
${yachtTable(rows, city)}
${ctaBlock("Request a yacht", "Tell Alfred your date, number of hours and number of guests. A concierge checks which yachts are free and sends the final quote.", `Hi Alfred, I'd like to charter a yacht in ${city}. Date: , hours: , guests: `)}
${faqBlock(faqs)}
${related("More in " + city, [[`Restaurants in ${city}`, `/city/${slugify(city)}/restaurants`], [`Nightlife in ${city}`, `/city/${slugify(city)}/nightlife`], [`Hotels in ${city}`, `/city/${slugify(city)}/hotels`]])}`;
  const ld = [itemListLd(h1, url, rows.map((y) => [y.name, `/catalog/yachts/${y.slug}`])), crumbs([["Home", "/"], ["Yacht charters", "/catalog/yachts"], [city, url]]), faqLd(faqs)].filter(Boolean);
  return { meta: { title: `Yacht Charter ${city}: ${rows.length} Yachts${from ? ` from ${from}` : ""} | Alfred`, description: trimSentence(`Compare ${rows.length} yachts to charter in ${city}, with length, guests, ${from ? `prices from ${from} ${start.unit}` : "prices"} and departure point. Request yours on WhatsApp with Alfred Concierge.`), h1 }, body, ld };
}

function yachtCatalogPage(data) {
  const cities = [...new Set(data.lists.yachts.map((y) => y.city).filter(Boolean))].map((c) => [c, cityYachts(c, data)]).sort((a, b) => b[1].length - a[1].length);
  if (!cities.length) return null;
  const total = cities.reduce((n, c) => n + c[1].length, 0), h1 = "Yacht charters", url = "/catalog/yachts";
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › Yacht charters</nav>
<h1>${esc(h1)}</h1>
<p>${esc(`${total} yachts to charter in ${cities.map((c) => c[0]).join(", ")}. Pick a city to compare size, guests and price, then send Alfred your date.`)}</p>
${cities.map(([c, rows]) => `<h2><a href="/city/${slugify(c)}/yachts" style="${S.a}">Yacht charter in ${esc(c)}</a></h2><p>${esc(fleet.priceSummary(rows, c) || `${rows.length} yachts.`)}</p><ul>${rows.map((y) => `<li><a href="/catalog/yachts/${esc(y.slug)}" style="${S.a}">${esc(y.name)}</a> (${esc([fleet.yachtLength(y), fleet.yachtGuests(y) ? fleet.yachtGuests(y) + " guests" : ""].filter(Boolean).join(", "))})</li>`).join("")}</ul>`).join("")}
${related("Guides", cities.flatMap(([c]) => yachtGuides(c, data)))}
${ctaBlock("Request a yacht", "Tell Alfred the city, date, number of hours and number of guests.", "Hi Alfred, I'd like to charter a yacht. City: , date: , guests: ")}`;
  const ld = [itemListLd(h1, url, cities.map(([c]) => [`Yacht charter in ${c}`, `/city/${slugify(c)}/yachts`])), crumbs([["Home", "/"], ["Yacht charters", url]])];
  return { meta: { title: `Yacht Charter: ${total} Yachts in ${cities.map((c) => c[0]).slice(0, 3).join(", ")} | Alfred`, description: `Compare ${total} yachts to charter in ${cities.map((c) => c[0]).join(", ")}, with size, guests and price. Send your date to Alfred Concierge on WhatsApp.`, h1 }, body, ld };
}

function carTable(rows) {
  if (!rows.length) return "";
  return `<table><thead><tr><th>Car</th><th>Price per day</th><th>Per day, 7 days or more</th><th>Deposit</th><th>Power</th></tr></thead><tbody>${rows.map(({ c, slug, name }) =>
    `<tr><td><a href="/catalog/exotic-cars/${esc(slug)}" style="${S.a}">${esc(name)}</a></td><td>${esc(money(c.price_1_day, c.city) || "On request")}${atPeak(c) ? " (peak season)" : ""}</td><td>${esc(money(c.price_7_day, c.city) || "Ask")}</td><td>${esc(money(c.deposit, c.city) || "Ask")}</td><td>${esc(c.hp ? `${c.hp} hp` : "Ask")}</td></tr>`).join("")}</tbody></table>`;
}
function priceFacts(rows, city, noun) {
  const priced = rows.filter((r) => r.c.price_1_day).sort((a, b) => a.c.price_1_day - b.c.price_1_day);
  if (!priced.length) return null;
  const lo = priced[0], hi = priced[priced.length - 1];
  const deps = rows.map((r) => Number(r.c.deposit)).filter(Boolean).sort((a, b) => a - b);
  return `${noun} rentals in ${city} start at ${money(lo.c.price_1_day, city)} a day${atPeak(lo.c) ? " in peak season" : ""} (${lo.name})` +
    (hi !== lo ? ` and go up to ${money(hi.c.price_1_day, city)} a day (${hi.name})` : "") + "." +
    (deps.length ? ` Refundable deposits run from ${money(deps[0], city)}${deps.length > 1 && deps[deps.length - 1] !== deps[0] ? ` to ${money(deps[deps.length - 1], city)}` : ""}.` : "") +
    " Alfred confirms the final price for your dates before you pay.";
}
function itemListLd(name, url, links) {
  return links.length ? { "@context": "https://schema.org", "@type": "ItemList", name, url: BASE + url, numberOfItems: links.length, itemListElement: links.map(([n, href], i) => ({ "@type": "ListItem", position: i + 1, name: n, url: BASE + href })) } : null;
}

const GUIDE_TABLES = {
  cars: { list: "cars" },
  yachts: { list: "yachts" },
  restaurants: { list: "restaurants", href: (r) => `/catalog/dining/${r.slug}`, note: (r) => [r.cuisine, r.neighborhood, r.avg_spend].filter(Boolean).join(", ") },
  accommodations: { list: "hotels", href: (r) => `/catalog/hotels/${r.slug}`, note: (r) => [r.neighborhood, r.star_rating ? `${r.star_rating}★` : null].filter(Boolean).join(", ") }
};

/* Blocks written in longtail.js: a heading, a line, then links or steps. */
function guidePicks(blocks) {
  return (blocks || []).map((b) => `<h2>${esc(b.name ? `${b.h}: ${b.name}` : b.h)}</h2>${b.price ? `<p>${esc(b.price)}</p>` : ""}${b.p ? `<p>${esc(b.p)}</p>` : ""}${b.items.length ? `<ul>` : ""}${b.items.map((i) => `<li>${i.href ? `<a href="${esc(i.href)}" style="${S.a}">${esc(i.label)}</a>` : esc(i.label)}${i.note ? `: ${esc(i.note)}` : ""}</li>`).join("")}${b.items.length ? `</ul>` : ""}`).join("");
}

/* The page itself, with the day its content last changed when we know it. */
function pageLd(cfg, url, changed) {
  return clean({ "@context": "https://schema.org", "@type": "WebPage", "@id": BASE + url, url: BASE + url, name: cfg.h1, inLanguage: cfg.lang || "en", dateModified: changed || undefined, publisher: { "@id": `${BASE}/#organization` } });
}
/* Guides with their own text and computed tables: price index, comparison, French pages. Same content as LongTailPage. */
function plainPage(slug, cfg, data) {
  const url = `/best/${slug}`, city = cfg.city || "", t = extra.labels(cfg), fr = cfg.lang === "fr";
  const all = cfg.page ? [] : (data.lists[cfg.table === "cars" ? "cars" : "restaurants"] || []).filter((r) => { try { return cfg.filter(r); } catch (e) { return false; } });
  const rank = (r) => (cfg.order || []).indexOf(r.slug);
  const rows = cfg.order ? all.slice().sort((a, b) => rank(a) - rank(b)) : all;
  if (!cfg.page && !rows.length) return null;
  const g = extra.plainGuide(cfg, rows, cfg.auto === "index" ? data.lists.yachts.filter((y) => y.city === city) : []);
  const links = cfg.table === "cars"
    ? carRows((cfg.auto === "index" ? extra.onePerBrand(rows) : rows).slice().sort((a, b) => (b.price_1_day || 0) - (a.price_1_day || 0)), data).map(({ c, slug: s, name }) => [name, `/catalog/exotic-cars/${s}`, fr ? extra.placeNote(c, cfg) : `from ${money(c.price_1_day, c.city)} a day${atPeak(c) ? " in peak season" : ""}`])
    : rows.map((r) => [tables.placeName(r), `/catalog/dining/${r.slug}`, extra.placeNote(r, cfg)]);
  const cells = (r, tag) => `<tr>${r.map((c) => `<${tag}>${esc(c)}</${tag}>`).join("")}</tr>`;
  const sections = g.sections.map((x) => `<h2>${esc(x.h)}</h2><p>${esc(x.p)}</p>${x.table ? `<table><thead>${cells(x.table[0], "th")}</thead><tbody>${x.table.slice(1).map((r) => cells(r, "td")).join("")}</tbody></table>` : ""}${x.links ? `<ul>${x.links.map((l) => `<li><a href="${esc(l.href)}" style="${S.a}" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>` : ""}`).join("");
  const body = `
<nav><a href="/" style="${S.a}">${esc(t.home)}</a>${city ? ` › <a href="/city/${slugify(city)}" style="${S.a}">${esc(city)}</a>` : ""}</nav>
<h1>${esc(cfg.h1)}</h1>
${cfg.intro.map((p) => `<p>${esc(p)}</p>`).join("")}
${guidePicks(cfg.packages)}
${sections}
${g.priced ? `<p>${esc(t.changed(extra.monthName(g.priced, cfg.lang)))}</p>` : ""}
${links.length ? related(cfg.listTitle || "Cars in this index", links) : ""}
${cfg.steps ? `<h2>${esc(t.how)}</h2><ol>${cfg.steps.map(([h, p]) => `<li><strong>${esc(h)}</strong>: ${esc(p)}</li>`).join("")}</ol>` : ""}
<p><a href="${esc(waLink(cfg.ask))}" style="${S.cta}" rel="nofollow">${esc(t.ask)}</a></p>
<section><h2>${esc(t.questions)}</h2>${g.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}</section>
${related(t.more, cfg.related.map((r) => [r.label, r.href]))}`;
  const ld = [pageLd(cfg, url, g.priced || cfg.updated), links.length ? itemListLd(cfg.h1, url, links) : null, crumbs([[t.home, "/"]].concat(city ? [[city, `/city/${slugify(city)}`]] : [], [[cfg.h1, url]])), faqLd(g.faqs)].filter(Boolean);
  return { meta: { title: cfg.title, description: cfg.description, h1: cfg.h1 }, body, ld, lang: cfg.lang };
}

function guidePage(slug, data) {
  const cfg = data.longtail[slug];
  if (cfg.plain) return plainPage(slug, cfg, data);
  const table = GUIDE_TABLES[cfg.table || "restaurants"];
  if (!table) return null;
  const pool = (data.lists[table.list] || []).filter((r) => { try { return cfg.filter(r); } catch (e) { return false; } });
  const city = cfg.city || "";
  const url = `/best/${slug}`;
  let listHtml = "", links = [], offer = null, faqs = (cfg.faqs || []).slice();

  if (cfg.monthly) {
    const rows = month.monthlyFleet(pool).filter((c) => data.cars.has(month.carPath(c).split("/").pop()));
    if (!rows.length) return null;
    const row = (cells) => `<tr>${cells.map((x) => `<td>${x}</td>`).join("")}</tr>`, u = month.usd;
    links = rows.map((c) => [month.carTitle(c), `/catalog/exotic-cars/${liveCarSlug(c, data)}`]);
    offer = { "@context": "https://schema.org", "@type": "Service", name: cfg.h1, serviceType: "Monthly car rental", url: BASE + url, areaServed: { "@type": "City", name: city }, provider: { "@type": "Organization", name: "Alfred Concierge", url: BASE }, offers: { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: month.monthOf(rows[0]), highPrice: month.monthOf(rows[rows.length - 1]), offerCount: rows.length } };
    listHtml = `<p>${esc(month.monthSummary(rows))}</p><h2>Monthly price of ${rows.length} cars in ${esc(city)}</h2><table><thead><tr><th>Car</th><th>30 days</th><th>Per day for 30 days</th><th>One day only</th><th>Deposit</th></tr></thead><tbody>${rows.map((c) => row([`<a href="${esc(`/catalog/exotic-cars/${liveCarSlug(c, data)}`)}" style="${S.a}">${esc(month.carTitle(c))}</a>`, u(month.monthOf(c)), u(c.price_30_day), u(c.price_1_day), c.deposit ? u(c.deposit) : "Ask"])).join("")}</tbody></table>
<h2>Monthly prices by budget</h2><table><thead><tr><th>For 30 days</th><th>Cars</th><th>For example</th></tr></thead><tbody>${month.monthBands(rows).map((b) => row([esc(b.label), b.count, esc(b.names.join(", "))])).join("")}</tbody></table>
<h2>Monthly prices by type of car</h2><table><thead><tr><th>Type</th><th>Cars</th><th>From</th><th>Typical</th></tr></thead><tbody>${month.bodyPrices(rows).map((b) => row([esc(b.label), b.count, u(b.from), u(b.typical)])).join("")}</tbody></table>`;
    faqs = month.orderFaqs(month.monthFaqs(rows), faqs);
  } else if (cfg.table === "cars") {
    const rows = carRows(pool.sort((a, b) => (b.price_1_day || 0) - (a.price_1_day || 0)), data);
    if (!rows.length) return null;
    links = rows.map(({ slug: s, name }) => [name, `/catalog/exotic-cars/${s}`]);
    listHtml = `<h2>${esc(rows.length)} cars to rent${city ? ` in ${esc(city)}` : ""}</h2>${carTable(rows)}`;
    const priced = priceFacts(rows, city || "Miami", cfg.h1.replace(/ Rental in .*$/, "").replace(/^Exotic & Luxury Car$/, "Exotic car"));
    if (priced && faqs.length) faqs[0] = { q: faqs[0].q, a: priced };
    faqs = facts.carGuideFaqs({ ...cfg, faqs }, rows.map((r) => r.c));
  } else if (cfg.table === "yachts") {
    const rows = fleet.sortFleet(pool);
    if (!rows.length) return null;
    links = rows.map((y) => [y.name, `/catalog/yachts/${y.slug}`]);
    const sum = fleet.priceSummary(rows, city, (cfg.yacht || {}).lead);
    const lead = sum ? `<p>${esc(sum)}</p>` : "";
    listHtml = `${cfg.cities ? guidePicks(cfg.packages) + lead : lead + guidePicks(cfg.packages)}${cfg.cities ? "" : yachtBandTable(rows, city)}${yachtTable(rows, city, cfg.extras)}`;
    faqs = fleet.fleetFaqs(rows, city, cfg.yacht).concat(faqs);
  } else {
    const rank = (r) => (cfg.order || []).indexOf(r.slug);
    const rows = pool.filter((r) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug || "")).sort((a, b) => (cfg.order ? rank(a) - rank(b) : (b.rating || 0) - (a.rating || 0))).slice(0, cfg.maxItems || 20);
    if (!rows.length) return null;
    links = rows.map((r) => [String(r.name).trim(), table.href(r), [cfg.nights && tables.nightsNote(r), table.note(r), cfg.order && (r.alfred_note || r.description)].filter(Boolean).join(". ")]);
    listHtml = `${guidePicks(cfg.packages)}<h2>${esc(cfg.listTitle || cfg.h1)}</h2><ol>${links.map(([n, href, note]) => `<li><a href="${esc(href)}" style="${S.a}">${esc(n)}</a>${note ? ": " + esc(note) : ""}</li>`).join("")}</ol>`;
    if (cfg.rules) {
      const list = tables.ruleRows(rows);
      if (list.length) listHtml += `<h2>${esc(cfg.rules)}</h2><table><thead><tr><th>Restaurant</th><th>Bookings open</th><th>If it is full</th></tr></thead><tbody>${list.map((x) => `<tr><td><a href="/catalog/dining/${esc(x.slug)}" style="${S.a}">${esc(x.name)}</a></td><td>${esc(x.opens || "Ask Alfred")}</td><td>${esc(x.full)}</td></tr>`).join("")}</tbody></table><p>Checked in ${esc(tables.CHECKED)} with the restaurants, Resy and The Infatuation. Rules can change, so Alfred checks again for your date.</p>`;
    }
    if (cfg.cards) listHtml += `<h2>How it works</h2><ol>${tables.TABLE_STEPS.map(([h, p]) => `<li><strong>${esc(h)}</strong>: ${esc(p)}</li>`).join("")}</ol>`;
  }

  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog" style="${S.a}">Catalog</a>${city ? ` › <a href="/city/${slugify(city)}" style="${S.a}">${esc(city)}</a>` : ""}</nav>
<h1>${esc(cfg.h1)}</h1>
${(cfg.intro || []).map((p) => `<p>${esc(p)}</p>`).join("")}
${listHtml}
${(cfg.sections || []).map((x) => `<h2>${esc(x.h)}</h2><p>${esc(x.p)}</p>${x.table ? `<table><thead><tr>${x.table[0].map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${x.table.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}`).join("")}
${guidePicks(cfg.picks)}
${ctaBlock(`Request on WhatsApp`, `Send Alfred your dates and what you are looking for. A concierge confirms availability and the full terms.`, cfg.ask || `Hi Alfred, I'm looking at ${cfg.h1}. Dates: `)}
${faqBlock(faqs)}
${related("Related guides", (cfg.related || []).map((r) => [r.label, r.href]))}`;

  const changed = cfg.table === "cars" || cfg.table === "yachts" ? extra.lastChange(pool) : null;
  const ld = [pageLd(cfg, url, changed), itemListLd(cfg.h1, url, links), crumbs([["Home", "/"], ["Catalog", "/catalog"], [cfg.h1, url]]), offer, faqLd(faqs)].filter(Boolean);
  return { meta: { ...facts.carGuideMeta(cfg, pool), h1: cfg.h1 }, body, ld };
}

const CITY_NAMES = { miami: "Miami", paris: "Paris", "saint-tropez": "Saint-Tropez", ibiza: "Ibiza", mykonos: "Mykonos", monaco: "Monaco", dubai: "Dubai", london: "London" };

function carListPage(city, data) {
  const pool = data.lists.cars.filter((c) => !city || c.city === city);
  const rows = carRows(pool.sort((a, b) => (b.price_1_day || 0) - (a.price_1_day || 0)), data);
  if (!rows.length) return null;
  const url = city ? `/city/${slugify(city)}/exotic-cars` : "/catalog/exotic-cars";
  const cities = [...new Set(data.lists.cars.map((c) => c.city).filter(Boolean))];
  const facts = priceFacts(rows, city || "Miami", "Exotic car");
  const guides = Object.entries(data.longtail).filter(([, g]) => g.table === "cars" && (!city || g.city === city)).map(([s, g]) => [g.h1, `/best/${s}`]);
  const faqs = [];
  if (facts) faqs.push({ q: `How much does it cost to rent an exotic car${city ? ` in ${city}` : ""}?`, a: facts });
  faqs.push({ q: "How do I book a car through Alfred?", a: "Send Alfred the car, dates and delivery location on WhatsApp. A concierge confirms availability with the rental partner and sends the final quote and a secure payment link." });
  if (!city) faqs.push({ q: "Where does Alfred arrange exotic car rentals?", a: `${cities.join(", ")}.` });

  const title = city ? `Exotic Car Rental ${city} — ${rows.length} Cars from ${money(Math.min(...rows.map((r) => r.c.price_1_day || 1e9)), city)}/day${rows.some((r) => atPeak(r.c)) ? " in peak season" : ""} | Alfred` : `Exotic Car Rental — Lamborghini, Ferrari, Rolls-Royce | Alfred`;
  const h1 = city ? `Exotic car rental in ${city}` : "Exotic and luxury car rental";
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/exotic-cars" style="${S.a}">Exotic cars</a>${city ? ` › ${esc(city)}` : ""}</nav>
<h1>${esc(h1)}</h1>
<p>${esc(`${rows.length} cars${city ? ` in ${city}` : ` across ${cities.join(", ")}`}, from everyday luxury to hypercars. Prices are indicative per day; Alfred confirms the exact car, dates, delivery and deposit before you pay.`)}</p>
${guides.length ? related("Browse by brand", guides) : ""}
<h2>All cars${city ? ` in ${esc(city)}` : ""}</h2>
${carTable(rows)}
${ctaBlock("Request a car", "Tell Alfred the car, dates and where you want it delivered.", `Hi Alfred, I'd like to rent a car${city ? ` in ${city}` : ""}. Car: , dates: , delivery: `)}
${faqBlock(faqs)}`;
  const ld = [itemListLd(h1, url, rows.map(({ slug, name }) => [name, `/catalog/exotic-cars/${slug}`])), crumbs([["Home", "/"], ["Exotic cars", "/catalog/exotic-cars"]].concat(city ? [[city, url]] : [])), faqLd(faqs)].filter(Boolean);
  return { meta: { title: pickTitle([title, `Exotic Car Rental ${city} | Alfred`]), description: trimSentence(`Rent ${rows.length} exotic and luxury cars${city ? ` in ${city}` : ""} — Lamborghini, Ferrari, Rolls-Royce, Porsche and more. ${facts || ""}`), h1 }, body, ld };
}

/* ── routing + HTML injection ────────────────────────────────────────── */

/* Every place of a city by name, so search engines and assistants can read the whole list. */
const CITY_LISTS = {
  restaurants: { list: "restaurants", note: (r) => [r.cuisine, r.avg_spend && `around ${r.avg_spend} per person`, r.address].filter(Boolean).join(", ") },
  hotels: { list: "hotels", note: (r) => [r.star_rating ? `${r.star_rating} stars` : null, r.neighborhood !== r.city ? r.neighborhood : null].filter(Boolean).join(", ") },
  nightlife: { list: "clubs", note: (r) => [r.category ? label(r.category) : null, r.address].filter(Boolean).join(", ") },
  wellness: { list: "wellness", note: (r) => [r.type || r.category ? label(r.type || r.category) : null, r.address].filter(Boolean).join(", ") }
};
function cityRows(service, city, data) {
  const cfg = CITY_LISTS[service], seen = new Set();
  if (!cfg) return [];
  return cityLists.cityOrder(data.lists[cfg.list].filter((r) => r.city === city && r.name && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug || "")), city).filter((r) => {
    const k = slugify(r.name);
    return !seen.has(k) && seen.add(k);
  }).map((r) => [tables.placeName(r), `/catalog/${cityLists.PLACES[service].path}/${r.slug}`, cfg.note(r)]);
}
function cityGuideLinks(city, table, data) {
  return Object.entries(data.longtail).filter(([, g]) => g.city === city && !(table && g.plain) && (!table || (g.table || "restaurants") === table)).sort(([a], [b]) => /^(last|hard|dinner)-/.test(b) - /^(last|hard|dinner)-/.test(a)).map(([k, g]) => [g.h1, `/best/${k}`]);
}
function cityServicePage(slug, service, data) {
  const city = data.cityGuides[slug], svc = data.cityServices[service];
  if (!city || !svc) return null;
  const url = `/city/${slug}/${service}`, h1 = `${svc.label} in ${city.name}`, rows = cityRows(service, city.name, data);
  const faqs = [...cityLists.extraFaqs(service, city.name), ...svc.faqs(city.name), ...(service === "jets" ? jets.JET_FAQS.slice(0, 5).filter((f) => f.q !== "Who operates the flight?") : [])];
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/city/${slug}" style="${S.a}">${esc(city.name)}</a> › ${esc(svc.label)}</nav>
<h1>${esc(h1)}</h1>
<p>${esc((service === "yachts" || service === "exotic-cars") && !rows.length ? `Alfred has no ${svc.label.toLowerCase()} listed in ${city.name} yet. Send your dates and what you are looking for, and a concierge checks what can be arranged.` : svc.introduction(city.name))}</p>
${service === "restaurants" ? related(`${city.name} guides`, cityGuideLinks(city.name, "restaurants", data)) : ""}
${rows.length ? related(`${rows.length} ${cityLists.PLACES[service].noun} in ${city.name}`, rows) : ""}
${service === "jets" ? (jets.routesFor(city.name).length ? jetRoutesHtml(jets.routesFor(city.name), `Routes to and from ${city.name}`) : "") + jetSizesHtml(jets.SIZES, "Sizes and prices") : ""}
<h2>What to send</h2><ul>${svc.needs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<h2>What Alfred confirms</h2><ul>${svc.confirms.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
${ctaBlock(`Ask Alfred about ${svc.label.toLowerCase()} in ${city.name}`, "Send your dates and what you are looking for. A concierge replies on WhatsApp.", `Hi Alfred, I'd like help with a ${svc.singular} request in ${city.name}.`)}
${faqBlock(faqs)}
${related(`More in ${city.name}`, Object.values(data.cityServices).filter((x) => x.slug !== service).map((x) => [`${x.label} in ${city.name}`, `/city/${slug}/${x.slug}`]))}`;
  const ld = [itemListLd(h1, url, rows.slice(0, 100)), crumbs([["Home", "/"], [city.name, `/city/${slug}`], [svc.label, url]]), faqLd(faqs)].filter(Boolean);
  return { meta: { title: cityLists.cityServiceTitle(service, svc.label, city.name), description: trimSentence(cityLists.cityServiceDescription(service, svc.label, city.name)), h1 }, body, ld };
}
function cityHomePage(slug, data) {
  const city = data.cityGuides[slug];
  if (!city) return null;
  const h1 = `Alfred Concierge in ${city.name}`, guides = cityGuideLinks(city.name, null, data);
  const body = `
<nav><a href="/" style="${S.a}">Alfred</a> › ${esc(city.name)}</nav>
<h1>${esc(h1)}</h1>
<p>${esc(city.heroDescription)}</p>
${related(`What you can ask for in ${city.name}`, Object.values(data.cityServices).map((x) => [`${x.label} in ${city.name}`, `/city/${slug}/${x.slug}`]))}
${guides.length ? related(`${city.name} guides`, guides) : ""}
${["restaurants", "hotels", "nightlife", "wellness"].map((k) => { const rows = cityRows(k, city.name, data).slice(0, 12); return rows.length ? related(`${data.cityServices[k].label} in ${city.name}`, rows) : ""; }).join("")}
${city.aboutSections.map((x) => `<h2>${esc(x.title)}</h2><p>${esc(x.body)}</p>`).join("")}
${ctaBlock(`Ask Alfred in ${city.name}`, "Send your dates and what you are looking for. A concierge replies on WhatsApp.", `Hi Alfred, I'd like help with a restaurant, hotel, car or experience in ${city.name}.`)}
${faqBlock(city.faqs)}`;
  return { meta: { title: `${city.name} Concierge: Restaurants, Hotels, Cars, Nightlife | Alfred`, description: trimSentence(`Restaurants, hotels, cars, yachts and nightlife in ${city.name}, with one concierge on WhatsApp. Send your date and Alfred checks tables, rooms and prices.`), h1 }, body, ld: [city.jsonLdData, crumbs([["Home", "/"], [city.name, `/city/${slug}`]]), faqLd(city.faqs)].filter(Boolean) };
}

/* No long dash in anything a visitor or a search result shows. */
const noDash = (t, by) => String(t || "").replace(/\s+—\s+/g, by);
function renderRoute(route, data) {
  const page = buildRoute(route, data);
  if (!page) return page;
  const m = page.meta;
  return { ...page, meta: { ...m, title: noDash(m.title, ": "), h1: noDash(m.h1, ", "), description: noDash(m.description, ", ") }, body: noDash(page.body, ", ") };
}
/* ── private jets ── */
function jetTable(head, rows) { return `<table><thead><tr>${head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
function jetRoutesHtml(routes, title) { return `<h2>${esc(title)}</h2>${jetTable(["Route", "Flight time", "Distance", "Smallest jet without a stop"], routes.map((r) => [`<a href="${r.path}" style="${S.a}">${esc(r.name)}</a>`, "About " + r.time, jets.sayMiles(r.nm), r.size.name]))}`; }
function jetSizesHtml(sizes, title) { return `<h2>${esc(title)}</h2>${jetTable(["Size", "Passengers", "Price per hour", "For example"], sizes.map((s) => [s.name, "Up to " + s.seats, `${jets.usd(s.hour[0])} to ${jets.usd(s.hour[1])}`, s.eg]))}<p>${esc(jets.PRICE_NOTE)}</p>`; }
function jetSteps(steps) { return `<h2>How it works</h2><ol>${steps.map(([h, p]) => `<li><strong>${esc(h)}</strong>: ${esc(p)}</li>`).join("")}</ol>`; }
function jetService(name, url, description) { return { "@context": "https://schema.org", "@type": "Service", name, serviceType: "Private jet charter", description, url: BASE + url, provider: { "@type": "Organization", name: "Alfred Concierge", url: BASE } }; }
function jetsPage() {
  const url = "/catalog/jets", m = jets.JETS_META, ask = "Hi Alfred, I'd like a private jet. From: , to: , date: , passengers: ";
  const body = `<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog" style="${S.a}">Catalog</a> › Private jets</nav>
<h1>${esc(m.h1)}</h1><p>${esc(jets.JETS_LEAD)}</p>
${jetRoutesHtml(jets.ROUTES, "Popular routes")}${jetSizesHtml(jets.SIZES, "Which size of jet?")}${jetSteps(jets.JET_STEPS)}
<h2>Empty legs</h2><p>A jet flying home without passengers, for less than a normal charter. <a href="/catalog/empty-legs" style="${S.a}">See empty legs</a></p>
${ctaBlock("Ask for a private jet", jets.LEGAL, ask)}${faqBlock(jets.JET_FAQS)}
${related("Private jets by city", Object.entries(CITY_NAMES).filter(([s]) => s !== "monaco").map(([s, n]) => [`Private jets in ${n}`, `/city/${s}/jets`]))}`;
  return { meta: m, body, ld: [jetService(m.h1, url, m.description), itemListLd("Private jet routes", url, jets.ROUTES.map((r) => [r.name, r.path])), crumbs([["Home", "/"], ["Catalog", "/catalog"], [m.h1, url]]), faqLd(jets.JET_FAQS)] };
}
function jetRoutePage(slug) {
  const r = jets.routeOf(slug);
  if (!r) return null;
  const m = jets.routeMeta(r), faqs = jets.routeFaqs(r), others = jets.ROUTES.filter((x) => x !== r);
  const body = `<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/jets" style="${S.a}">Private jets</a> › ${esc(r.name)}</nav>
<h1>${esc(m.h1)}</h1><p>${esc(jets.routeLead(r))}</p>
${factsTable(jets.routeFacts(r))}<h2>Where you land</h2><p>${esc(r.land)}</p>${r.price ? `<h2>What it costs</h2><p>${esc(r.price)}</p>` : ""}
${jetSizesHtml(jets.sizesFor(r), r.sizes || "Jets that fly it without a stop")}${jetSteps(jets.JET_STEPS)}
${ctaBlock(`Ask for ${r.name}`, jets.LEGAL, jets.routeAsk(r))}${faqBlock(faqs)}
${related("Other routes", [["Empty legs", "/catalog/empty-legs"]].concat(others.map((x) => [x.name, x.path])))}`;
  return { meta: m, body, ld: [jetService(m.h1, r.path, m.description), crumbs([["Home", "/"], ["Private jets", "/catalog/jets"], [r.name, r.path]]), faqLd(faqs)] };
}
/* No flight is written here: they change every hour and the page reads them live. */
function emptyLegsPage() {
  const url = "/catalog/empty-legs", m = jets.LEGS_META;
  const body = `<nav><a href="/" style="${S.a}">Alfred</a> › <a href="/catalog/jets" style="${S.a}">Private jets</a> › Empty legs</nav>
<h1>${esc(m.h1)}</h1><p>${esc(jets.LEGS_LEAD)}</p>${jetSteps(jets.LEG_STEPS)}
${ctaBlock("Ask for an empty leg", jets.LEGAL, "Hi Alfred, I'm looking for an empty leg. From: , to: , dates: , passengers: ")}${faqBlock(jets.LEG_FAQS)}
${jetRoutesHtml(jets.ROUTES, "Or charter your own flight")}`;
  return { meta: m, body, ld: [jetService("Empty leg flights", url, m.description), crumbs([["Home", "/"], ["Private jets", "/catalog/jets"], [m.h1, url]]), faqLd(jets.LEG_FAQS)] };
}
function buildRoute(route, data) {
  if (route === "/catalog/jets") return jetsPage();
  if (route === "/catalog/empty-legs") return emptyLegsPage();
  const flight = route.match(/^\/jets\/([^/]+)\/?$/);
  if (flight) return jetRoutePage(flight[1]);
  const guide = route.match(/^\/best\/([^/]+)\/?$/);
  if (guide) return data.longtail && data.longtail[guide[1]] ? guidePage(guide[1], data) : null;
  const cityCars = route.match(/^\/city\/([^/]+)\/exotic-cars\/?$/);
  if (cityCars) return CITY_NAMES[cityCars[1]] ? carListPage(CITY_NAMES[cityCars[1]], data) || cityServicePage(cityCars[1], "exotic-cars", data) : null;
  if (route === "/catalog/exotic-cars") return carListPage(null, data);
  const cityBoats = route.match(/^\/city\/([^/]+)\/yachts\/?$/);
  if (cityBoats) return CITY_NAMES[cityBoats[1]] ? yachtCityPage(CITY_NAMES[cityBoats[1]], data) || cityServicePage(cityBoats[1], "yachts", data) : null;
  if (route === "/catalog/yachts") return yachtCatalogPage(data);
  const cityHome = route.match(/^\/city\/([^/]+)\/?$/);
  if (cityHome) return cityHomePage(cityHome[1], data);
  const cityService = route.match(/^\/city\/([^/]+)\/(restaurants|hotels|nightlife|wellness|jets)\/?$/);
  if (cityService) return cityServicePage(cityService[1], cityService[2], data);
  const m = route.match(/^\/catalog\/(dining|exotic-cars|hotels|nightlife|yachts|wellness)\/([^/]+)\/?$/);
  if (!m) return null;
  const slug = decodeURIComponent(m[2]);
  if (m[1] === "dining" && data.restaurants.has(slug)) return restaurantPage(data.restaurants.get(slug), data);
  if (m[1] === "exotic-cars" && data.cars.has(slug)) return carPage(data.cars.get(slug), slug, data);
  if (m[1] === "hotels" && data.hotels.has(slug)) return hotelPage(data.hotels.get(slug), slug, data);
  if (m[1] === "nightlife" && data.clubs.has(slug)) return clubPage(data.clubs.get(slug), slug, data);
  if (m[1] === "yachts" && data.yachts.has(slug)) return yachtPage(data.yachts.get(slug), slug, data);
  if (m[1] === "wellness" && data.wellness.has(slug)) return wellnessPage(data.wellness.get(slug), slug, data);
  return null;
}

function applyRich(html, page) {
  const main = `<main data-static-seo="true" style="${S.main}">${page.body}</main>`;
  const ld = page.ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("");
  if (page.lang) html = html.replace('<html lang="en"', `<html lang="${page.lang}"`);
  let out = html.replace(/<main data-static-seo="true"[\s\S]*?<\/main>/, () => main);
  const img = (page.body.match(/<img src="([^"]+)"/) || [])[1];
  if (img) out = out.replace(/<meta property="og:image" content="[^"]*"\s*\/?\s*>/, () => `<meta property="og:image" content="${img}">`)
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/?\s*>/, () => `<meta name="twitter:image" content="${img}">`);
  return out.replace("</head>", () => `<meta name="alfred-rich" content="1">${ld}</head>`);
}

// Only routes the live app cannot render. Cars are excluded: CarDetailPage
// falls back to src/data/cars.js, so an unmatched car URL still works.
function isCatalogDetail(route) { return /^\/catalog\/(dining|hotels|nightlife|yachts|wellness)\/[^/]+\/?$/.test(route); }

function carSlug(c) { return slugify(carName(c)); }

module.exports = { loadCatalog, renderRoute, applyRich, isCatalogDetail, carSlug, slugify, carName };
