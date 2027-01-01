#!/usr/bin/env node

/**
 * Generate a small, route-specific HTML shell for every sitemap URL.
 * React replaces the visible fallback immediately for normal visitors, while
 * non-JS crawlers and link unfurlers receive the correct title, description,
 * canonical and a useful crawlable parent link instead of homepage metadata.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const BASE = "https://alfredconcierge.app";
const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const sitemap = fs.readFileSync(path.join(ROOT, "public", "sitemap.xml"), "utf8");

const retiredFile = path.join(__dirname, "seo-retired-routes.txt");
const retiredRoutes = fs.existsSync(retiredFile)
  ? fs.readFileSync(retiredFile, "utf8").split("\n").map((l) => l.trim()).filter((l) => l.startsWith("/"))
  : [];
const routes = [...sitemap.matchAll(/<loc>(https:\/\/alfredconcierge\.app(?:\/[^<]*)?)<\/loc>/g)]
  .map((m) => new URL(m[1].replace(/&amp;/g, "&")).pathname)
  .filter((route) => route !== "/");

function words(value) {
  return decodeURIComponent(value || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/\bSf(\d+)/g, "SF$1")
    .replace(/\bVip\b/g, "VIP");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function details(route) {
  const parts = route.split("/").filter(Boolean);
  const slug = parts[parts.length - 1] || "Alfred Concierge";
  const name = words(slug);
  const cityNames = {"saint-tropez":"Saint-Tropez",miami:"Miami",paris:"Paris",ibiza:"Ibiza",mykonos:"Mykonos",dubai:"Dubai",london:"London"};
  const serviceNames = {hotels:"Hotels",restaurants:"Restaurants",nightlife:"Nightlife","exotic-cars":"Exotic Cars",yachts:"Yachts",jets:"Private Jets",wellness:"Wellness"};
  const cityName = cityNames[parts[1]] || name;
  const parent = "/" + parts.slice(0, -1).join("/");

  const fixed = {
    "/privacy": ["Privacy Policy | Alfred Concierge", "Privacy Policy", "How Alfred Concierge collects, uses and protects personal data, and how to ask for access or deletion."],
    "/terms": ["Terms & Conditions | Alfred Concierge", "Terms & Conditions", "The terms that apply when you use the Alfred Concierge website, app and WhatsApp concierge."],
    "/support": ["Support | Alfred Concierge", "Alfred Concierge Support", "Get help with your Alfred account, subscription, sign in or a concierge request."]
  }[route];
  if (fixed) return {title:fixed[0], h1:fixed[1], description:fixed[2], parent:"/", parentLabel:"Back to Alfred"};
  if (route.startsWith("/catalog/dining/")) return {title:`${name} — Restaurant Request | Alfred`, h1:name, description:`View ${name} restaurant details and request a table through Alfred Concierge. Confirm the date, time, party size and current availability with the concierge.`, parent:"/catalog/dining", parentLabel:"Browse restaurants"};
  if (route.startsWith("/catalog/hotels/")) return {title:`${name} — Hotel Request | Alfred Concierge`, h1:name, description:`View ${name} hotel details and request current rates, availability and eligible stay benefits through Alfred Concierge.`, parent:"/catalog/hotels", parentLabel:"Browse hotels"};
  if (route.startsWith("/catalog/exotic-cars/")) return {title:`${name} — Car Rental Request | Alfred`, h1:name, description:`View ${name} specifications and indicative pricing, then request current availability and final rental terms through Alfred Concierge.`, parent:"/catalog/exotic-cars", parentLabel:"Browse exotic cars"};
  if (route.startsWith("/catalog/nightlife/")) return {title:`${name} — Nightlife Request | Alfred`, h1:name, description:`View ${name} venue details and request current table or guest-list options through Alfred Concierge.`, parent:"/catalog/nightlife", parentLabel:"Browse nightlife"};
  if (route.startsWith("/catalog/wellness/")) return {title:`${name} — Wellness Request | Alfred`, h1:name, description:`View ${name} wellness details and request current treatment availability through Alfred Concierge.`, parent:"/catalog/wellness", parentLabel:"Browse wellness"};
  if (route.startsWith("/catalog/yachts/")) return {title:`${name} — Yacht Charter Request | Alfred`, h1:name, description:`View ${name} charter details and request current availability and final terms through Alfred Concierge.`, parent:"/catalog/yachts", parentLabel:"Browse yachts"};
  if (route.startsWith("/catalog/jets/")) return {title:`${name} — Private Jet Charter Request | Alfred`, h1:name, description:`View ${name} aircraft details and request current charter options and a full quote through Alfred Concierge.`, parent:"/catalog/jets", parentLabel:"Browse private jets"};
  if (route.startsWith("/best/")) return {title:`${name} | Alfred Concierge Guide`, h1:name, description:`A concierge-curated guide to ${name.toLowerCase()}, with links to relevant catalog pages and a direct request option.`, parent:"/catalog", parentLabel:"Browse the catalog"};
  if (route.startsWith("/city/") && parts.length === 3) {
    const serviceName = serviceNames[parts[2]] || words(parts[2]);
    return {title:`${serviceName} in ${cityName} — Concierge Requests | Alfred`, h1:`${serviceName} in ${cityName}`, description:`Browse ${serviceName.toLowerCase()} in ${cityName} and ask Alfred to confirm current availability, pricing and provider terms for your dates.`, parent:`/city/${parts[1]}`, parentLabel:`Explore ${cityName}`};
  }
  if (route.startsWith("/city/")) return {title:`${cityName} Concierge — Restaurants, Hotels & Cars | Alfred`, h1:`Alfred Concierge in ${cityName}`, description:`Explore restaurants, hotels, nightlife, cars and other concierge requests in ${cityName}.`, parent:"/catalog", parentLabel:"Browse the catalog"};

  const labels = {
    "/catalog":"Luxury Services Catalog", "/catalog/dining":"Restaurants", "/catalog/hotels":"Luxury Hotels",
    "/catalog/exotic-cars":"Exotic Cars", "/catalog/nightlife":"VIP Nightlife", "/catalog/yachts":"Yacht Charters",
    "/catalog/jets":"Private Jet Charters", "/catalog/wellness":"Wellness and Spas", "/events":"VIP Event Hospitality",
    "/blog":"Alfred Concierge Journal", "/about":"About Alfred Concierge", "/how-it-works":"How Alfred Works",
    "/pricing":"Alfred Membership", "/contact":"Contact Alfred Concierge", "/business":"Partner with Alfred",
    "/partners/car-rentals":"Car Rental Partners"
  };
  const h1 = labels[route] || name;
  return {title:`${h1} | Alfred Concierge`, h1, description:`Explore ${h1.toLowerCase()} and send a request to Alfred Concierge.`, parent:parent === "/" ? "/" : parent, parentLabel:"Back to Alfred"};
}

/* The picture WhatsApp, Instagram and others show with a link: one per category (made by scripts/brand/build.py). */
const SHARE = [["valentine", /valentines-day-paris/], ["valentine-miami", /valentines-day-miami/], ["yachts", /yacht|sandbar|sunset|boat/], ["exotic-cars", /car/], ["jets", /jet|empty-leg/], ["hotels", /hotel/], ["nightlife", /night|club/], ["wellness", /wellness|spa(-|$)/], ["dining", /dining|restaurant/]];
function shareImage(route) {
  const part = route.startsWith("/catalog/") ? route.split("/")[2] : route.startsWith("/city/") ? route.split("/")[3] || "" : route.startsWith("/best/") ? route.split("/")[2] : route.startsWith("/jets/") ? "jets" : "";
  const hit = part && SHARE.find(([, test]) => test.test(part));
  return hit ? `${BASE}/og-${hit[0]}.jpg?v=3` : `${BASE}/og-alfred.jpg`; // new address each time a picture changes: apps remember the old one
}

function replaceMeta(html, route, meta) {
  const canonical = BASE + route;
  const safeTitle = escapeHtml(meta.title.replace(/\s+—\s+/g, ": ").slice(0, 68));
  const safeDescription = escapeHtml(meta.description.slice(0, 165));
  const fallback = `<main data-static-seo="true" style="max-width:760px;margin:0 auto;padding:72px 24px;color:#F4F4F5;font:16px/1.65 system-ui,sans-serif"><h1>${escapeHtml(meta.h1)}</h1><p>${safeDescription}</p><p><a href="${escapeHtml(meta.parent)}" style="color:#F4F4F5">${escapeHtml(meta.parentLabel)} →</a></p></main>`;
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?\s*>/, `<meta name="description" content="${safeDescription}">`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?\s*>/, `<link rel="canonical" href="${canonical}">`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?\s*>/, `<meta property="og:title" content="${safeTitle}">`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?\s*>/, `<meta property="og:description" content="${safeDescription}">`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?\s*>/, `<meta property="og:url" content="${canonical}">`)
    .replace(/<meta property="og:image" content="[^"]*"\s*\/?\s*>/, `<meta property="og:image" content="${shareImage(route)}">`)
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/?\s*>/, `<meta name="twitter:image" content="${shareImage(route)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?\s*>/, `<meta name="twitter:title" content="${safeTitle}">`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/?\s*>/, `<meta name="twitter:description" content="${safeDescription}">`)
    .replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${fallback}</div>`);
}

const rich = require("./seo-rich-pages.js");

(async function main(){
  let data = null;
  try { data = await rich.loadCatalog(); }
  catch (error) { console.warn("rich SEO: catalog fetch failed, using generic shells -", error.message); }
  let written = 0, enriched = 0; const orphaned = [];
  // Retired URLs aren't in the sitemap any more but may still be indexed:
  // keep serving them a noindex page rather than the homepage shell.
  for (const route of [...new Set(routes.concat(retiredRoutes))]) {
    if (route.includes("..")) continue;
    const output = path.join(DIST, route.replace(/^\//, ""), "index.html");
    fs.mkdirSync(path.dirname(output), {recursive:true});
    const page = data ? rich.renderRoute(route, data) : null;
    let html = page
      ? rich.applyRich(replaceMeta(template, route, {...details(route), ...page.meta}), page)
      : replaceMeta(template, route, details(route));
    // Catalog detail URL with no active record behind it: the app shows
    // "not found", so keep it out of the index instead of serving a soft 404.
    if (!page && data && rich.isCatalogDetail(route)) {
      html = html.replace("</head>", '<meta name="robots" content="noindex, follow"></head>');
      orphaned.push(route);
    }
    if (page) enriched += 1;
    fs.writeFileSync(output, html, "utf8");
    written += 1;
  }
  // Any other address answers 404. The app still opens, so a place added since this build shows normally.
  fs.writeFileSync(path.join(DIST, "404.html"), template
    .replace(/<title>[\s\S]*?<\/title>/, "<title>Page not found | Alfred Concierge</title>")
    .replace(/<link rel="canonical"[^>]*>\s*/, "")
    .replace(/<meta name="robots" content="[^"]*"\s*\/?\s*>/, '<meta name="robots" content="noindex, follow">')
    .replace(/<main data-static-seo="true"[\s\S]*?<\/main>/, '<main data-static-seo="true" style="max-width:760px;margin:0 auto;padding:72px 24px;color:#F4F4F5;font:16px/1.65 system-ui,sans-serif"><h1>Page not found</h1><p>This page does not exist or has moved.</p><p><a href="/catalog" style="color:#F4F4F5">Browse the catalog</a></p></main>'), "utf8");
  console.log(`static SEO pages: ${written} (${enriched} with full catalog content, ${orphaned.length} orphaned URLs set to noindex)`);
  if (orphaned.length) fs.writeFileSync(path.join(ROOT, "dist", "seo-orphaned-urls.txt"), orphaned.join("\n") + "\n");
})().catch(function(error){ console.error(error); process.exit(1); });
