/* Restaurant kitchens, grouped for the filter. */
export var CUISINE_MAP={
  "French":["French","French Fine Dining","French Bistro","French Brasserie","French Cafe","French Café","French Classic","French Contemporary","French Gastronomic","French Mediterranean","French Seafood","French Steakhouse","French, Bar Lounge","French, Bistro","French, Brasserie","French, Cafe","French, Contemporary","French, Fine Dining","French, Wine Bar","French-American","French-American Fusion","French-Mediterranean","Contemporary French","Modern French","Franco-Japanese Fusion","Pastries, French","Cafe, French"],
  "Italian":["Italian","Italian Fine Dining","Italian Casual","Italian Pasta","Italian Pasta Bar","Italian Pizza","Italian Wine Bar","Italian, Contemporary","Italian, Seafood","Italian, Trattoria","Italian-American","Italian-Ligurian","Italian-Mediterranean","Italian-Mediterranean Cafe","Italian-Piedmont","Italian-Roman","Italian-Sicilian","Italian-Venetian","Italian Bakery","Mediterranean-Italian","Roman Italian","Southern Italian","Sicilian Pizza","Modern Italian"],
  "Japanese":["Japanese","Japanese Omakase","Japanese Sushi","Japanese Kaiseki","Japanese Ramen","Japanese Robata","Japanese Modern","Japanese Hand Rolls","Japanese Steakhouse","Japanese Tea Cafe","Japanese, Cafe","Japanese, Sushi","Japanese-Inspired Café","Japanese-Korean Fusion","Japanese-Kosher","Japanese-Kosher Fusion","Japanese-Peruvian","Japanese-Peruvian Fusion","Nikkei Fusion"],
  "Mediterranean":["Mediterranean","Mediterranean Bakery","Mediterranean-Asian Fusion","Mediterranean-Kosher Fusion","Mediterranean-Middle Eastern","MediterrAsian","Latin-Asian-Mediterranean","Israeli, Mediterranean","Israeli-Mediterranean","Israeli Farm-to-Table","Israeli-Middle Eastern","Greek","Greek Mediterranean"],
  "American":["American","American, Bistro","American-Mediterranean","New American","New American / Mediterranean-Asian Fusion","New York-Contemporary","Farm-to-Table"],
  "Steakhouse":["Steakhouse","Argentine Steakhouse","Korean Steakhouse","Kosher Steakhouse"],
  "Seafood":["Seafood","Seafood Fine Dining"],
  "Asian":["Asian Fusion","Asian-Latin Fusion","Korean-Contemporary","Vietnamese Modern","Chinese"],
  "Latin & Mexican":["Mexican","Mexican Fine Dining","Cuban Cafe","Latin American","Latin American Brunch","Brazilian","Vegetarian-Latin"],
  "Spanish":["Spanish","Spanish, Cafe","Basque","Basque, Spanish","Portuguese, Bistro","Croatian"],
  "Middle Eastern":["Lebanese","Middle Eastern","Modern Middle Eastern","Egyptian","Moroccan, North African"],
  "Cafe & Bakery":["Cafe","Cafe & Market","Cafe, Coffee","Cafe, Contemporary","Cafe, Nordic","Cafe, Pastries","Café","Coffee & Juice","Coffee & Pastries","Specialty Coffee","Bakery, Pastries","Artisan Bakery","European Bakery","Patisserie","Cookies & Desserts","Dessert & Ice Cream","Bagels & Breakfast","Brunch & Coffee","Breakfast & Brunch","Healthy Brunch","Health & Juice Bar","Pastries, Contemporary"],
  "Contemporary":["Contemporary","Contemporary Global","International Bistro","International Modern","Modern Bistro","Modern European","Nordic-Contemporary","Scandinavian","Austrian Modern","Russian-Fine Dining","Cocktail Bar & Bites","Multi-Cuisine","Jewish","Kosher"]
};
var LOOKUP={};
Object.keys(CUISINE_MAP).forEach(function(group){CUISINE_MAP[group].forEach(function(c){LOOKUP[c]=group})});
/* Names the list above does not know, such as "French Restaurant". */
var WORDS=[[/steak/i,"Steakhouse"],[/japan|sushi|nikkei|izakaya/i,"Japanese"],[/ital|pizz/i,"Italian"],[/french|fran[cç]|bistro|brasserie/i,"French"],[/seafood|fruits de mer|poisson/i,"Seafood"],[/greek|mediterr/i,"Mediterranean"],[/leban|middle east|moroc/i,"Middle Eastern"],[/mexic|latin|peru|brazil/i,"Latin & Mexican"],[/spanish|tapas/i,"Spanish"],[/asian|chinese|thai|korean|vietnam|indian/i,"Asian"],[/american|burger/i,"American"],[/caf[eé]|coffee|bakery|pastr|p[aâ]tiss|brunch|dessert/i,"Cafe & Bakery"]];
/* Entries in the database that contradict the same house in another city or look wrong.
   Shown as a plain restaurant until the row is corrected; a corrected row shows normally. */
var UNSURE=[["sant ambroeus","Spanish, Cafe"],["casa tua","Brazilian"],["abaita","Basque"],["dalmata","Croatian"],["cassaro","Portuguese, Bistro"]];
export function sureCuisine(r){
  var n=(r.name||"").trim().toLowerCase();
  return UNSURE.some(function(x){return n.indexOf(x[0])===0&&r.cuisine===x[1]})?"":r.cuisine||"";
}
/* The label on a photo: the kitchen when it is known, else simply what the place is. */
export function cuisineLabel(r){
  var c=sureCuisine(r),g=cuisineGroup(c);
  return g!=="Other"?g:/cocktail|lounge|^bar$/i.test(c||"")?"Bar":"Restaurant";
}
export function cuisineGroup(c){
  if(LOOKUP[c])return LOOKUP[c];
  var hit=WORDS.filter(function(w){return w[0].test(c||"")})[0];
  return hit?hit[1]:"Other";
}
