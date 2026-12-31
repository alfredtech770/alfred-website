/* Reading and cleaning catalog rows, shared by the list and detail pages.
 * Rule: a field that is empty in the database stays empty on the page. */
import { atPeak } from "./carSeason.mjs";
import { withFacts } from "./pageFacts.mjs";
import { supabase } from "./supabase";
var UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;

/* One row by its slug. Venues without a slug are linked by their id. */
export async function findRow(table, slug){
  var row = await readRow(table, slug);
  return row && (table === "restaurants" || table === "nightclubs") ? withFacts(row) : row;
}
async function readRow(table, slug){
  var res = await supabase.from(table).select("*").eq("slug", slug).limit(1).maybeSingle();
  if(res.data) return res.data;
  if(UUID.test(slug || "") || /^\d+$/.test(slug || "")){
    var byId = await supabase.from(table).select("*").eq("id", slug).limit(1).maybeSingle();
    if(byId.data) return byId.data;
  }
  if(res.error) throw res.error;
  return null;
}

export function plain(v){ return String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
export function sentence(v){ v = String(v || "").trim(); return v ? v.charAt(0).toUpperCase() + v.slice(1) : ""; }
/* Some lists were imported as "{Sauna", "Hammam}". */
export function cleanList(v){
  return (Array.isArray(v) ? v : v ? String(v).split(",") : []).map(function(x){ return String(x).replace(/[{}"]/g, "").trim(); }).filter(function(x, i, a){ return x && a.indexOf(x) === i; });
}
/* Restaurants have one reviewed gallery, shared with the app (gallery_photos). Everything else uses photos_order. */
export function galleryOf(row){ return row.gallery_photos && row.gallery_photos.length ? row.gallery_photos : row.photos_order || []; }
export function photosOf(row){
  return [row.hero_image_url].concat(galleryOf(row)).filter(function(u, i, a){ return u && a.indexOf(u) === i; });
}
export function priceSigns(level){ var n = Number(level) || 0; return n > 0 ? "$".repeat(Math.min(4, n)) : ""; }

/* Hours come in many shapes: "Monday: Closed · Tuesday: 7 PM – 2 AM", one day per line,
 * "Daily: 12:00-15:00". Lists of booking slots are not opening hours. */
function toWords(v){ return v.replace(/\s*–\s*/g, " to ").replace(/([\dm])\s*-\s*(\d)/gi, "$1 to $2").replace(/^([A-Z][a-z]{2})-([A-Z][a-z]{2})\b/, "$1 to $2").trim(); }
export function hoursRows(text){
  text = String(text || "").trim();
  if(!text || text.charAt(0) === "[" || text.indexOf("|") !== -1) return [];
  var rows = text.split(/ · |\n/).map(function(part){
    var m = part.match(/^([^\d:]+):\s*(.+)$/);
    return m ? [toWords(m[1]), toWords(m[2])] : ["Open", toWords(part)];
  }).filter(function(r){ return r[1]; });
  return rows.length === 7 && rows.every(function(r){ return r[1] === rows[0][1]; }) ? [["Every day", rows[0][1]]] : rows;
}
/* Texts in the database use long dashes, the site does not. */
export function tidy(v){ return String(v || "").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim(); }
var COUNTRY = {Paris:"FR", "Saint-Tropez":"FR", Cannes:"FR", Monaco:"MC", Ibiza:"ES", Madrid:"ES", Mykonos:"GR", London:"GB", Dubai:"AE", Miami:"US", "Miami Beach":"US", "New York":"US"};
export function countryOf(city){ return COUNTRY[city]; }
/* What the page shows and its data for search engines start from the same row. */
export function schemaRow(r){ return Object.assign({}, r, {country:countryOf(r.city), region:/miami/i.test(r.city || "") ? "FL" : r.city === "New York" ? "NY" : undefined, street_address:r.address && r.address !== r.city ? r.address.split(",")[0] : undefined}); }

var CLUB = {bar:"Bar", nightclub:"Nightclub", rooftop:"Rooftop", lounge:"Lounge", "beach club":"Beach club"};
export function clubType(v){ var k = plain(v).replace("night club", "nightclub"); return CLUB[k] || sentence(k); }
export var SPA_KINDS = [[/pilates|lagree/i,"Pilates"],[/yoga/i,"Yoga"],[/padel|tennis/i,"Padel"],[/fitness|gym|training|cycling|boxing/i,"Fitness"],[/spa\b|hammam|massage/i,"Spa"],[/wellness|recovery|longevity/i,"Wellness"]];
/* From its type, else from its own name. Gyms are filed under "spa" in the database, so the category alone proves nothing. */
export function spaType(row){
  var said = row.type || row.name || "", hit = SPA_KINDS.filter(function(k){ return k[0].test(said); })[0];
  return hit ? hit[1] : "Wellness";
}
var BODY = {suv:"SUV", "convertible suv":"SUV", cabriolet:"Convertible", atv:"Quad", quad:"Quad", minivan:"Van"};
export function carBody(v){ var k = plain(v); return BODY[k] || sentence(k); }

/* ── Cars ── */
export function carSlug(name){ return (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
/* Notes about the supplier are for the team, not for the page. */
function carText(v){ return /partner|a-?drive|\bgroup [a-z]{1,3}\b/i.test(v || "") ? "" : tidy(v); }
export function carView(c){
  var name = (c.name || "").trim(), brand = (c.brand || "").trim(), drive = /^[arf4]wd$|^4x4$/i.test(c.transmission || "");
  return {
    id:c.id, brand:brand, city:c.city || "", body:carBody(c.type || c.category),
    name:brand && name.toLowerCase().indexOf(brand.toLowerCase()) !== 0 ? brand + " " + name : name,
    description:carText(c.description), hp:Number(c.hp) || 0, seats:Number(c.seats) || 0,
    accel:parseFloat(c.acceleration) || 0, top:Number(c.top_speed) || 0, engine:c.engine || "",
    gearbox:drive ? "" : sentence(c.transmission), drive:drive ? {A:"All-wheel drive", R:"Rear-wheel drive", F:"Front-wheel drive"}[c.transmission.charAt(0).toUpperCase()] || "Four-wheel drive" : "",
    deposit:Number(c.deposit) || 0, price:Number(c.price_1_day) || 0, peak:atPeak(c), price3:Number(c.price_3_day) || 0, price7:Number(c.price_7_day) || 0, price30:Number(c.price_30_day) || 0,
    seasons:Array.isArray(c.price_seasons) ? c.price_seasons : [], imgs:photosOf(c), img:photosOf(c)[0] || "", crops:c.image_crops || {}
  };
}
/* The 3, 7 and 30 day prices are prices per day for longer rentals. Some cities price by season. */
export function seasonOf(car, ymd){
  var d = String(ymd || "").slice(5);
  function within(from, to){ return from && to && (from <= to ? d >= from && d <= to : d >= from || d <= to); }
  return car.seasons.filter(function(s){ return within(s.from, s.to) || within(s.from2, s.to2); })[0] || null;
}
export function carTotal(car, from, days){
  if(!(days > 0)) return 0;
  if(car.seasons.length){ var s = seasonOf(car, from); return s && s.days && s.days[days - 1] || 0; }
  return days * (days >= 30 && car.price30 || days >= 7 && car.price7 || days >= 3 && car.price3 || car.price);
}
