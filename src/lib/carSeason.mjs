/* Some cars are priced by season, and price_1_day then holds the highest season.
   True when that price is the peak one, so the page can say so. Shared with the static pages. */
export function atPeak(car){
  var price = Number(car.price_1_day) || 0, seasons = Array.isArray(car.price_seasons) ? car.price_seasons : [];
  return price > 0 && seasons.some(function(s){ var first = Number(s.days && s.days[0]); return first > 0 && first < price; });
}
