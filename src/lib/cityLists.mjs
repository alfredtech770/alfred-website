/* What the city pages list, shared by the React pages and scripts/seo-rich-pages.js. */
export var PLACES = {
  restaurants:{table:"restaurants", path:"dining", noun:"restaurants"},
  hotels:{table:"accommodations", path:"hotels", noun:"hotels"},
  nightlife:{table:"nightclubs", path:"nightlife", noun:"clubs and bars"},
  wellness:{table:"wellness", path:"wellness", noun:"spas and studios"}
};
/* The names people search for come first. */
var FIRST = {
  Miami:["mila","casa-neos","carbone","papi-steak","sunnys-steakhouse","cote-miami","gekko-miami","sexy-fish","queen-miami","chateau-zzs-miami","zuma-miami-2","casa-tua"],
  Paris:["loulou","costes","l-avenue","caviar-kaspia","langosteria","laperouse","siena","kinugawa","diep","la-soci-t","le-stresa","noto"]
};
export function cityOrder(rows, city){
  var first = FIRST[city] || [];
  function rank(r){ var i = first.indexOf(r.slug); return i === -1 ? 99 : i; }
  return rows.slice().sort(function(a, b){ return rank(a) - rank(b) || (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || (b.price_level || 0) - (a.price_level || 0) || String(a.name).localeCompare(String(b.name)); });
}
export function hasLastMinute(city){ return city === "Miami" || city === "Paris"; }
export function cityServiceTitle(service, label, city){
  if(service === "restaurants" && hasLastMinute(city)) return "Restaurants in " + city + ": Book a Table, Even Last Minute | Alfred";
  if(service === "restaurants") return "Restaurants in " + city + ": Book a Table | Alfred Concierge";
  if(service === "hotels") return "Luxury Hotels in " + city + ": Rooms and Rates | Alfred";
  if(service === "nightlife") return city + " Nightlife: Clubs, Tables and Guest Lists | Alfred";
  if(service === "wellness") return "Spas and Wellness in " + city + ": Book a Session | Alfred";
  if(service === "jets") return "Private Jets in " + city + ": Request a Quote | Alfred";
  return label + " in " + city + " | Alfred Concierge";
}
export function cityServiceDescription(service, label, city){
  if(service === "restaurants") return (hasLastMinute(city) ? "Tables in " + city + ", tonight or weeks ahead. If a place is full, a concierge asks about cancellations and other times. " : "Restaurants in " + city + " with prices and addresses. ") + "Request yours on WhatsApp.";
  if(service === "hotels") return "Compare hotels in " + city + ", then ask Alfred for current rooms, rates and conditions for your dates on WhatsApp.";
  if(service === "nightlife") return "Clubs and bars in " + city + ". Ask Alfred about tables, guest lists and minimum spend for your night on WhatsApp.";
  if(service === "wellness") return "Spas and studios in " + city + ". Send Alfred the day and the treatment you want on WhatsApp.";
  return "Browse " + label.toLowerCase() + " in " + city + " and ask Alfred to confirm current availability, prices and terms for your dates.";
}
export function extraFaqs(service, city){
  if(service !== "restaurants" || !hasLastMinute(city)) return [];
  var full = city === "Miami" ? "MILA, Casa Neos or Carbone" : "Loulou, Costes or L'Avenue";
  return [
    {q:"Can I get a last minute table in " + city + "?", a:"Often, if you are open on the time. Send Alfred the restaurant, your number of guests and every time that works. A concierge asks about cancellations and other times, and suggests similar places if it stays full. Only the restaurant can confirm a table."},
    {q:"What if " + full + " is fully booked?", a:"Fully booked online does not always mean full. Tables come back when guests cancel, often on the day itself. Alfred asks the restaurant for you and gives you a second choice in " + city + "."}
  ];
}
