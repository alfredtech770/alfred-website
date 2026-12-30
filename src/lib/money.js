/* Same currencies as scripts/seo-rich-pages.js, so a page and its search listing agree. */
var EURO = ["Paris","Saint-Tropez","Monaco","Ibiza","Mykonos","Madrid","Cannes"];
export function cityMoney(n, city){
  var sign = EURO.indexOf(city) !== -1 ? "€" : city === "London" ? "£" : city === "Dubai" ? "AED " : "$";
  return sign + Number(n).toLocaleString("en-US");
}
