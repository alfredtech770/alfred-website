/* What the city pages list, shared by the React pages and scripts/seo-rich-pages.js. */
export var PLACES = {
  restaurants:{table:"restaurants", path:"dining", noun:"restaurants"},
  hotels:{table:"accommodations", path:"hotels", noun:"hotels"},
  nightlife:{table:"nightclubs", path:"nightlife", noun:"clubs and bars"},
  wellness:{table:"wellness", path:"wellness", noun:"spas and studios"}
};
/* The names people search for come first. */
var FIRST = {
  Miami:["mila","casa-neos","carbone","sexy-fish","kiki-on-the-river","sea-spice","papi-steak","sunnys-steakhouse","cote-miami","gekko-miami","queen-miami","chateau-zzs-miami","zuma-miami-2","casa-tua",
    "vend-me-miami","mr-jones-miami","coco-miami","mona-miami","lunasol-miami","baccara-club-miami","do-not-sit-on-the-furniture-miami","one-k-miami","strawberry-moon-miami","hard-rock-pool-party-miami","sugaar-miami","tea-room-miami"],
  Paris:["loulou","costes","l-avenue","gigi-rigolatto","cafe-girafe","caviar-kaspia","langosteria","laperouse","siena","kinugawa","diep","la-soci-t","le-stresa","noto"]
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
  if(service === "jets") return "Private Jet Charter " + city + ": Routes and Prices | Alfred";
  return label + " in " + city + " | Alfred Concierge";
}
export function cityServiceDescription(service, label, city){
  if(service === "restaurants") return (hasLastMinute(city) ? "Tables in " + city + ", tonight or weeks ahead. If a place is full, a concierge asks about cancellations and other times. " : "Restaurants in " + city + " with prices and addresses. ") + "Request yours on WhatsApp.";
  if(service === "hotels") return "Compare hotels in " + city + ", then ask Alfred for current rooms, rates and conditions for your dates on WhatsApp.";
  if(service === "nightlife") return "Clubs and bars in " + city + ". Ask Alfred about tables, guest lists and minimum spend for your night on WhatsApp.";
  if(service === "wellness") return "Spas and studios in " + city + ". Send Alfred the day and the treatment you want on WhatsApp.";
  if(service === "jets") return "Charter a private jet to or from " + city + ". Flight times, airports, hourly prices by size and empty legs. Ask Alfred on WhatsApp for your date.";
  return "Browse " + label.toLowerCase() + " in " + city + " and ask Alfred to confirm current availability, prices and terms for your dates.";
}
export function extraFaqs(service, city){
  if(service === "nightlife" && city === "Miami") return [
    {q:"Which Miami nightclubs does Alfred have contacts at?", a:"Vendôme, Mr. Jones, Coco, Mona, LunaSol, Baccara and Do Not Sit on the Furniture, among others. Alfred asks the team about tables and guest lists. The door always has the final word."},
    {q:"Which night should I go out in Miami?", a:"Monday: Vendôme. Tuesday: Mr. Jones. Wednesday: Coco. Friday: Vendôme, Mona or LunaSol. Saturday: Mr. Jones, Mona, LunaSol, Baccara or Do Not Sit on the Furniture."},
    {q:"Where are the best pool parties and rooftops in Miami?", a:"For a pool party, DAER Dayclub at the Guitar Hotel and Strawberry Moon. For a rooftop drink, Sugar and Tea Room. Alfred can ask for a table or a daybed."}
  ];
  if(service !== "restaurants" || !hasLastMinute(city)) return [];
  var full = city === "Miami" ? "MILA, Casa Neos or COTE" : "Loulou, Costes or L'Avenue";
  return [
    {q:"Can I get a last minute table in " + city + "?", a:"Often, if you are open on the time. Send Alfred the restaurant, your number of guests and every time that works. A concierge asks about cancellations and other times, and suggests similar places if it stays full. Only the restaurant can confirm a table."},
    {q:"What if " + full + " is fully booked?", a:"Fully booked online does not always mean full. Tables come back when guests cancel, often on the day itself. " + (city === "Miami" ? "Alfred has contacts at these restaurants, asks the team for you" : "Alfred asks the restaurant for you") + " and gives you a second choice in " + city + "."}
  ];
}
