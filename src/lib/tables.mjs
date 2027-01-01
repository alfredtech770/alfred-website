/* How the most requested restaurants take bookings, and what to do when they are full.
 * Every rule was read on the restaurant's own site or in its booking partner's guide in
 * December 2026 (source in `src`). Add a rule only with a source; never guess one.
 * Shared by the React pages and scripts/seo-rich-pages.js. */
export var CHECKED = "December 2026";
export var RULES = {
  "mila": {opens:"3 months ahead", full:"The bar takes guests without a booking, first come, first served.", fee:"$25 per guest if you cancel less than 6 hours before, or do not show up", src:"mila-miami.com, Resy"},
  "carbone": {opens:"30 days ahead, at 10 AM", full:"Hard without a booking. Weekdays, very early or late, open up more often.", src:"Resy, The Infatuation"},
  "cote-miami": {opens:"30 days ahead, at 10 AM", full:"Tables without a booking come only from cancellations. Lunch is easier than dinner.", src:"Resy"},
  "sunnys-steakhouse": {opens:"30 days ahead", full:"The indoor bar and the terrace take guests without a booking. Arrive around 5:30 PM, when it opens.", src:"Resy, The Infatuation"},
  "mutra-miami": {opens:"Close to a year ahead", full:"Very few places are kept for guests without a booking. It is open Sunday to Thursday, so a Sunday or a Monday is worth asking for.", src:"Resy, mutramiami.com"},
  "mandolin-aegean-bistro": {opens:"60 days ahead", full:"Guests without a booking are welcome, usually inside. Lunch is easier than dinner.", src:"Resy, The Infatuation"},
  "aviv": {opens:"30 days ahead, at 10 AM", full:"The bar takes guests without a booking. Arrive when it opens for a chance at a table.", src:"Resy"},
  "daniels-miami-coral-gables": {opens:"4 months ahead, usually", full:"No tables are kept for guests without a booking.", src:"Resy"},
  "nobu-miami": {full:"The sushi bar, bar and lounge take guests without a booking, with a waiting list at the door.", fee:"$25 per person if you cancel the same day, or do not show up", src:"noburestaurants.com"},
  "marion": {full:"The bar and lounge take guests without a booking and serve the full dinner menu.", src:"marionmiami.com"},
  "queen-miami": {full:"The bar and lounge take guests without a booking and serve the full dinner menu.", src:"queenmiamibeach.com"},
  "sexy-fish": {opens:"2 months ahead", full:"The bar takes guests without a booking if there is room.", fee:"$40 per guest if you cancel less than 24 hours before", src:"Resy, sexyfishmiami.com"},
  "mother-wolf-miami-miami": {opens:"14 days ahead, at 9 AM", full:"You can try without a booking, but it is tough. Resy can alert you when a table comes back.", src:"Resy"},
  "amazonico-miami": {opens:"30 days ahead", src:"amazonicorestaurant.com"},
  "casa-neos": {full:"The lounge takes guests without a booking if there is room, except on Sundays.", src:"casa-neos.com"},
  "siena": {full:"The booking page offers a waiting list when a date is full.", src:"SevenRooms"},
  "kinugawa": {full:"You can send a request online. The restaurant answers within 2 to 72 hours.", src:"SevenRooms"},
  "loulou": {opens:"2 weeks ahead", src:"loulou-paris.com"}
};
/* Restaurants where Alfred knows the team. Confirmed by Ethan on 30 December 2026, Diep on 1 January 2027: add a name only when Ethan gives it.
 * A contact is not a partnership and never a promise of a table. */
export var CONTACTS = ["diep", "mila", "casa-neos", "cote-miami", "sexy-fish", "kiki-on-the-river", "sea-spice", "queen-miami", "baoli", "marion", "gekko-miami", "novikov-miami-miami", "lafayette-miami", "le-jardinier-miami", "casadona", "cipriani", "delilah-miami", "doya-miami-miami", "amazonico-miami", "mother-wolf-miami-miami", "mandolin-aegean-bistro", "pastis-miami-miami-beach", "watr-at-1-hotel-rooftop-miami-beach", "aviv", "claudie-coconut-grove", "ava-mediterraegean", "klaw-miami", "call-me-gaby", "joia-beach", "bagatelle", "habibi"];
/* The big nights, from Ethan's list (30 December 2026). */
export var NIGHTS = {"baoli":["Wednesday"], "marion":["Thursday","Friday","Saturday"], "kiki-on-the-river":["Sunday"], "sexy-fish":["Friday","Saturday"], "sea-spice":["Sunday"], "queen-miami":["Wednesday","Saturday"], "gekko-miami":["Tuesday","Saturday"], "joia-beach":["Saturday","Sunday"], "bagatelle":["Tuesday","Saturday"], "habibi":["Friday"]};
export function nightsNote(r){ var n = r && NIGHTS[r.slug]; return n ? n.join(", ") : ""; }
export function hasContact(r){ return !!r && CONTACTS.indexOf(r.slug) !== -1; }
export function isWalkIn(r){ return r.booking_platform === "walk_in" && !r.reservation_required; }
/* People search the name with "reservation", so the title answers it. */
export function walkInWords(){ return "Reservation or Walk In, Hours"; }
export function ruleFor(r){ return (r && RULES[r.slug]) || null; }
export function placeName(r){ return String(r.name || "").replace(/\s+/g, " ").trim(); }

/* One line for a photo card. */
export function cardNote(r){
  var x = ruleFor(r);
  if(!x) return "";
  return x.opens ? "Bookings open " + x.opens.charAt(0).toLowerCase() + x.opens.slice(1) : x.full.split(".")[0];
}
export function lastMinuteGuide(city){ return city === "Miami" || city === "Paris" ? "/best/last-minute-restaurant-reservations-" + city.toLowerCase() : null; }

/* Questions about full nights, for places that take bookings. */
export function tableFaqs(r){
  if(!r || isWalkIn(r) || !r.reservation_required) return [];
  var n = placeName(r), x = ruleFor(r) || {}, out = [];
  out.push({q:"What if " + n + " is fully booked?", a:(x.full ? x.full + " " : "") + "Send Alfred your date, the times that work for you and your number of guests. " + (hasContact(r) ? "Alfred has contacts at " + n + " and asks the team directly" : "A concierge asks " + n) + " about cancellations and other times, and suggests similar places" + (r.city ? " in " + r.city : "") + " if nothing opens."});
  if(x.opens) out.push({q:"How far ahead can I book " + n + "?", a:n + " opens its bookings " + x.opens.charAt(0).toLowerCase() + x.opens.slice(1) + " (checked in " + CHECKED + "). The best times go first, so send Alfred your date early."});
  out.push({q:"Can I get a last minute table at " + n + "?", a:"Sometimes. Tables come back when other guests cancel, often on the same day. Message Alfred on WhatsApp with a wide range of times. Only the restaurant can confirm a table, so it is never guaranteed."});
  if(NIGHTS[r.slug]) out.push({q:"What is the best night for dinner and a party at " + n + "?", a:NIGHTS[r.slug].join(" and ").replace(" and ", NIGHTS[r.slug].length > 2 ? ", " : " and ") + ". Those tables go first, so send Alfred your date early."});
  if(x.fee) out.push({q:"What is the cancellation fee at " + n + "?", a:n + " charges " + x.fee + " (checked in " + CHECKED + ")."});
  return out;
}

/* The table of booking rules on the guide pages. */
export function ruleRows(rows){
  return rows.filter(function(r){ return ruleFor(r); }).map(function(r){ var x = ruleFor(r); return {slug:r.slug, name:placeName(r), opens:x.opens || "", full:x.full || "Ask Alfred"}; });
}
export var TABLE_STEPS = [
  ["Send your night", "The restaurant, the date, your number of guests and every time that works for you."],
  ["Alfred asks the restaurant", "A concierge checks tables, cancellations and other times, then suggests similar places if it stays full."],
  ["You say yes", "You get the time and any deposit in writing. The table is yours once the restaurant confirms it."]
];
export function tidyHours(t){
  return String(t || "").replace(/\s*[|·]\s*Closed:?\s*(none|never|open 7 days)\b/ig, "").replace(/(^|\|\s*)L:\s*/g, "$1Lunch ").replace(/(^|\|\s*)D:\s*/g, "$1Dinner ").replace(/\s*\|\s*/g, ", ").trim();
}
