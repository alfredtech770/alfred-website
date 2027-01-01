/* Page photos. All come from Alfred's own catalog, resized for the web.
 * Each name has a wide file and a "-m" crop for phones. */
export var WHATSAPP = "https://wa.me/33743713649";
export function askUrl(text){ return WHATSAPP + "?text=" + encodeURIComponent(text || "Hi Alfred, I'd like help with a request."); }

export var CITIES = [
  {name:"Miami", slug:"miami", note:"Yachts, cars, beach hotels"},
  {name:"Paris", slug:"paris", note:"Tables, palaces, drivers"},
  {name:"Saint-Tropez", slug:"saint-tropez", note:"Beach clubs and charters"},
  {name:"Ibiza", slug:"ibiza", note:"Clubs, boats, villas"},
  {name:"Mykonos", slug:"mykonos", note:"Beach clubs and yachts"},
  {name:"Dubai", slug:"dubai", note:"Hotels, dining, desert"},
  {name:"London", slug:"london", note:"Restaurants and hotels"}
];

var GUIDE = {
  "haulover-sandbar-yacht-miami":"yachts-sandbar",
  "mega-yacht-charter-miami":"hero-home",
  "birthday-yacht-party-miami":"yachts-big",
  "bachelorette-yacht-party-miami":"yachts-day",
  "sunset-cruise-miami":"sunset",
  "valentines-day-miami":"valentine-miami",
  "valentines-day-paris":"valentine",
  "yacht-rental-miami-prices":"yachts",
  "monthly-car-rental-miami":"car-month",
  "corvette-rental-miami":"ride-corvette",
  "porsche-rental-miami":"ride-porsche",
  "g-wagon-rental-miami":"ride-gwagon",
  "mercedes-rental-miami":"ride-mercedes",
  "bentley-rental-miami":"ride-bentley",
  "bmw-rental-miami":"ride-bmw",
  "range-rover-rental-miami":"ride-rangerover",
  "escalade-rental-miami":"ride-escalade"
};
var CITY = {miami:1, paris:1, ibiza:1, "saint-tropez":1, mykonos:1, dubai:1, london:1};

export function guidePhoto(slug, cfg){
  if(GUIDE[slug]) return GUIDE[slug];
  if(cfg.photo) return cfg.photo;
  if(cfg.table === "yachts") return "yachts";
  if(cfg.table === "cars") return "cars";
  var city = (cfg.city || "").toLowerCase().replace(/\s+/g, "-");
  if(city === "miami" && cfg.table !== "accommodations") return "restaurants";
  return CITY[city] ? city : "restaurants";
}
export function servicePhoto(city, service){
  if(city === "miami" && service === "yachts") return "yachts-big";
  if(city === "miami" && service === "exotic-cars") return "cars";
  if(city === "miami" && service === "restaurants") return "restaurants";
  return CITY[city] ? city : null;
}

/* Supabase resizes catalog photos on the fly: some originals are over 5 MB. */
export function smallImage(url, w, h){
  if(!url) return null;
  if(url.indexOf(".supabase.co/storage/v1/object/public/") === -1) return url;
  return url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/") + "?width=" + w + (h ? "&height=" + h + "&resize=cover" : "&resize=contain") + "&quality=70";
}
