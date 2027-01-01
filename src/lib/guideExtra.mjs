/* Tables and labels for the plain guides (price index, comparison, French pages).
 * Shared by the React page and scripts/seo-rich-pages.js so visitors and crawlers read the same thing.
 * Never type a price here: everything comes from the rows. */
import { carTitle, bodyPrices, monthlyFleet, usd } from "./carMonth.mjs";
import { priceBands, sortFleet, yachtMoney } from "./yachtFleet.mjs";
import { atPeak } from "./carSeason.mjs";

function median(l){ var s=l.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2); return s.length%2?s[m]:Math.round((s[m-1]+s[m])/2); }
function brandOf(c){ var b=String(c.brand||"").trim(); return /^mercedes/i.test(b)?"Mercedes":b; }
export function eur(n){ return Math.round(Number(n)).toLocaleString("en-US").replace(/,/g,"\u00a0")+"\u00a0€"; }

/* One line per brand, the most expensive first. The same car listed twice counts once. */
export function brandPrices(rows){
  var seen={}, by={};
  rows.forEach(function(c){
    var k=carTitle(c).toLowerCase(), p=Number(c.price_1_day);
    if(!p||seen[k]||!brandOf(c))return;
    seen[k]=1; (by[brandOf(c)]=by[brandOf(c)]||[]).push(c);
  });
  return Object.keys(by).map(function(b){
    var l=by[b], day=l.map(function(c){return Number(c.price_1_day)}), week=l.map(function(c){return Number(c.price_7_day)}).filter(Boolean), dep=l.map(function(c){return Number(c.deposit)}).filter(Boolean);
    return {brand:b,count:l.length,from:Math.min.apply(null,day),typical:median(day),week:week.length?Math.min.apply(null,week):null,deposit:dep.length?Math.min.apply(null,dep):null,peak:l.some(atPeak)};
  }).sort(function(a,b){return b.typical-a.typical||a.brand.localeCompare(b.brand)});
}
/* The dearest car of each brand first: the row of photos shows one of each. */
export function onePerBrand(rows){
  var have={};
  return rows.filter(function(c){return Number(c.price_1_day)&&c.hero_image_url}).sort(function(a,b){return b.price_1_day-a.price_1_day}).filter(function(c){var b=brandOf(c);if(have[b])return false;have[b]=1;return true});
}
/* The last day any of these rows changed. Real, from the catalog: never the day the page was built. */
export function lastChange(rows){
  return rows.map(function(r){return String(r.updated_at||"").slice(0,10)}).filter(Boolean).sort().pop()||null;
}
var MONTHS={en:["January","February","March","April","May","June","July","August","September","October","November","December"],fr:["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]};
export function monthName(day,lang){ var p=String(day||"").split("-"); return p.length>1?MONTHS[lang==="fr"?"fr":"en"][Number(p[1])-1]+" "+p[0]:""; }

/* Miami price index: yachts by size, cars by brand, cars by the month. */
export function indexSections(yachts, cars){
  var y=priceBands(sortFleet(yachts)).filter(function(b){return b.from4}), b=brandPrices(cars).filter(function(x){return x.typical>=250}), m=bodyPrices(monthlyFleet(cars));
  var usdY=function(n){return n?yachtMoney(n,"Miami"):"On request"};
  var out=[];
  if(y.length)out.push({h:"Private yachts, by size", p:"With a captain and crew. The typical price is the middle one: half of the yachts of that size cost less, half cost more.", table:[["Size","Yachts","4 hours from","4 hours, typical","8 hours from"]].concat(y.map(function(x){return [x.label,String(x.count),usdY(x.from4),usdY(x.typical4),usdY(x.from8)]}))});
  if(b.length)out.push({h:"Luxury and exotic cars, by brand", p:"Price for one day, then the lowest price per day when you keep the car a week or more."+(b.some(function(x){return x.peak})?" Some cars are shown at their peak season price and cost less the rest of the year.":""), table:[["Brand","Cars","1 day from","1 day, typical","Per day from, 7 days"]].concat(b.map(function(x){return [x.brand,String(x.count),usd(x.from),usd(x.typical),x.week?usd(x.week):"Ask"]}))});
  if(m.length)out.push({h:"Cars for a month", p:"Price for 30 days.", table:[["Type","Cars","30 days from","30 days, typical"]].concat(m.map(function(x){return [x.label,String(x.count),usd(x.from),usd(x.typical)]}))});
  return out;
}
export function indexFaqs(yachts, cars){
  var y=priceBands(sortFleet(yachts)), mid=y.filter(function(b){return b.label.indexOf("50")===0})[0], b=brandPrices(cars), out=[];
  if(mid&&mid.typical4)out.push({q:"How much does a yacht cost in Miami for 4 hours?",a:"In Alfred's catalog, a yacht of 50 to 59 ft starts at "+yachtMoney(mid.from4,"Miami")+" for 4 hours, and a typical one is "+yachtMoney(mid.typical4,"Miami")+"."});
  ["Lamborghini","Ferrari","Rolls-Royce"].forEach(function(n){
    var x=b.filter(function(r){return r.brand===n})[0];
    if(x)out.push({q:"How much does it cost to rent a "+n+" in Miami for a day?",a:"In Alfred's catalog, a "+n+" starts at "+usd(x.from)+" for one day"+(x.peak?" in peak season":"")+". A typical one is "+usd(x.typical)+"."});
  });
  return out;
}
/* Paris cars by brand, in French. */
export function brandSectionFr(cars){
  var b=brandPrices(cars);
  if(!b.length)return [];
  return [{h:"Les prix par marque", p:"Prix pour une journée, puis prix par jour à partir d'une semaine.", table:[["Marque","Voitures","1 jour dès","Par jour dès, 7 jours","Caution dès"]].concat(b.map(function(x){return [x.brand,String(x.count),eur(x.from),x.week?eur(x.week):"Sur demande",x.deposit?eur(x.deposit):"Sur demande"]}))}];
}
export function brandFaqsFr(cars){
  var b=brandPrices(cars), low=b.slice().sort(function(x,y){return x.from-y.from})[0], out=[];
  if(!low)return out;
  out.push({q:"Combien coûte la location d'une voiture de luxe à Paris\u00a0?",a:"Dans le catalogue d'Alfred, les prix commencent à "+eur(low.from)+" par jour ("+low.brand+"). Alfred confirme le prix final pour vos dates avant tout paiement."});
  ["Lamborghini","Ferrari","Rolls-Royce"].forEach(function(n){
    var x=b.filter(function(r){return r.brand===n})[0];
    if(x)out.push({q:"Quel est le prix d'une "+n+" à Paris pour une journée\u00a0?",a:"À partir de "+eur(x.from)+" par jour dans le catalogue d'Alfred"+(x.deposit?", avec une caution à partir de "+eur(x.deposit):"")+"."});
  });
  return out;
}

export var LABELS = {
  en:{home:"Home",how:"How it works",questions:"Questions",ask:"Ask Alfred on WhatsApp",button:"Message on WhatsApp",all:function(n){return "Show all "+n+" questions"},more:"Read next",changed:function(m){return "Prices from Alfred's catalog, last changed in "+m+"."},pack:"Ask for this package"},
  fr:{home:"Accueil",how:"Comment ça marche",questions:"Questions",ask:"Écrire à Alfred sur WhatsApp",button:"Écrire sur WhatsApp",all:function(n){return "Voir les "+n+" questions"},more:"À lire aussi",changed:function(m){return "Prix du catalogue d'Alfred, dernière mise à jour en "+m+"."},pack:"Demander cette formule"}
};
export function labels(cfg){ return LABELS[cfg&&cfg.lang==="fr"?"fr":"en"]; }
var CUISINE_FR={japanese:"Japonais",italian:"Italien",french:"Français",mediterranean:"Méditerranéen",chinese:"Chinois",thai:"Thaï",asian:"Asiatique",seafood:"Poisson et fruits de mer",steakhouse:"Viandes",lebanese:"Libanais",peruvian:"Péruvien",american:"Américain",greek:"Grec",indian:"Indien",mexican:"Mexicain",spanish:"Espagnol",brasserie:"Brasserie",bistro:"Bistrot"};
/* A known cuisine in French, or nothing: better empty than half translated. */
export function cuisineFr(r){ var k=String((r&&r.cuisine)||"").toLowerCase(); return Object.keys(CUISINE_FR).filter(function(x){return k.indexOf(x)!==-1}).slice(0,1).map(function(x){return CUISINE_FR[x]})[0]||""; }
export function placeNote(r,cfg){
  if(cfg.table==="cars")return cfg.lang==="fr"?"Dès "+eur(r.price_1_day)+" par jour":"From "+usd(r.price_1_day)+" a day"+(atPeak(r)?" in peak season":"");
  return [cuisineFr(r),r.neighborhood&&r.neighborhood!==r.city&&!/french|dining|district/i.test(r.neighborhood)?r.neighborhood:""].filter(Boolean).join(", ");
}
/* Everything a plain guide shows, from its text and the live rows. */
export function plainGuide(cfg, rows, extra){
  var auto=[], first=[];
  if(cfg.auto==="index"){auto=indexSections(extra||[],rows);first=indexFaqs(extra||[],rows)}
  if(cfg.auto==="brandsFr"){auto=brandSectionFr(rows);first=brandFaqsFr(rows)}
  var priced=cfg.auto?lastChange(rows.concat(extra||[])):null;
  return {sections:auto.concat(cfg.sections||[]),faqs:first.concat(cfg.faqs||[]),priced:priced};
}
