/* Monthly car prices, computed from the live catalog. Shared by the React page and
 * scripts/seo-rich-pages.js so visitors and crawlers read the same numbers.
 * Never type a price here. price_3_day, price_7_day and price_30_day are prices per day
 * for rentals of at least that length. */
export function carTitle(c){ var n=String(c.name||"").trim(), b=String(c.brand||"").trim(); return b&&n.toLowerCase().indexOf(b.toLowerCase())!==0?b+" "+n:n; }
export function carPath(c){ return "/catalog/exotic-cars/"+carTitle(c).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,""); }
export function usd(n){ return "$"+Math.round(Number(n)).toLocaleString("en-US"); }
export function rateFor(c,days){ return Number((days>=30&&c.price_30_day)||(days>=7&&c.price_7_day)||(days>=3&&c.price_3_day)||c.price_1_day)||0; }
export function totalFor(c,days){ return rateFor(c,days)*days; }
export function monthOf(c){ return Number(c.price_30_day)*30; }
/* The catalog files a few cars under the wrong body. */
var BODY_FIX={"m2":"Coupe","s580":"Sedan","panamera 4":"Sedan","sf90 spider":"Convertible","sienna":"Minivan"};
export function bodyOf(c){
  var fix=BODY_FIX[String(c.name||"").trim().toLowerCase()]; if(fix)return fix;
  if(c.is_convertible)return "Convertible";
  return {suv:"SUV",convertible:"Convertible",coupe:"Coupe",sedan:"Sedan"}[String(c.type||c.category||"").toLowerCase()]||"Coupe";
}
export function monthlyFleet(rows){
  var seen={};
  return rows.filter(function(c){ var k=carPath(c); if(!Number(c.price_30_day)||!Number(c.price_1_day)||seen[k])return false; seen[k]=1; return true; })
    .sort(function(a,b){ return monthOf(a)-monthOf(b)||carTitle(a).localeCompare(carTitle(b)); });
}
function median(l){ var s=l.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; }
export function monthBands(rows){
  return [[0,3000,"Under $3,000"],[3000,6000,"$3,000 to $5,999"],[6000,10000,"$6,000 to $9,999"],[10000,20000,"$10,000 to $19,999"],[20000,1e9,"$20,000 and over"]].map(function(b){
    var l=rows.filter(function(c){ var m=monthOf(c); return m>=b[0]&&m<b[1]; }), step=Math.max(1,Math.floor(l.length/3));
    return {label:b[2],count:l.length,names:l.filter(function(_,i){return i%step===0}).slice(0,3).map(carTitle)};
  }).filter(function(b){return b.count});
}
export function bodyPrices(rows){
  return ["SUV","Convertible","Coupe","Sedan"].map(function(k){
    var l=rows.filter(function(c){return bodyOf(c)===k}).map(monthOf);
    return l.length?{label:{SUV:"SUVs",Convertible:"Convertibles",Coupe:"Coupes",Sedan:"Sedans"}[k],count:l.length,from:Math.min.apply(null,l),typical:median(l)}:null;
  }).filter(Boolean);
}
export function monthSummary(rows){
  if(rows.length<5)return "";
  var suv=bodyPrices(rows)[0], lo=rows[0], off=Math.round(median(rows.map(function(c){return 1-c.price_30_day/c.price_1_day}))*100);
  return "Renting a car in Miami for a month with Alfred starts at "+usd(monthOf(lo))+" for 30 days ("+carTitle(lo)+"). A typical SUV is about "+usd(suv.typical)+". On most cars, the price per day for a month is about "+off+"% lower than the price for a single day.";
}
function find(rows,path){ return rows.filter(function(c){return carPath(c)==="/catalog/exotic-cars/"+path})[0]; }
export function monthFaqs(rows){
  if(rows.length<5)return [];
  var suv=bodyPrices(rows)[0], sports=rows.filter(function(c){return /ferrari|lamborghini|mclaren/i.test(c.brand)}), out=[
    {q:"How much is a monthly car rental in Miami?",a:monthSummary(rows)+" Alfred confirms the final price for your dates before you pay."},
    {q:"How much is a luxury SUV for a month in Miami?",a:"In Alfred's catalog, SUVs start at "+usd(suv.from)+" for 30 days, and a typical one is about "+usd(suv.typical)+"."}];
  if(sports.length)out.push({q:"Can I rent a Ferrari or a Lamborghini for a month in Miami?",a:"Yes. In Alfred's catalog, a Ferrari, Lamborghini or McLaren starts at "+usd(monthOf(sports[0]))+" for 30 days ("+carTitle(sports[0])+")."});
  ["lamborghini-urus","mercedes-amg-g63","land-rover-range-rover"].map(function(p){return find(rows,p)}).filter(Boolean).forEach(function(c){
    out.push({q:"How much is a "+carTitle(c)+" for a month in Miami?",a:"About "+usd(monthOf(c))+" for 30 days, which is "+usd(c.price_30_day)+" a day instead of "+usd(c.price_1_day)+" for a single day."+(c.deposit?" The deposit is about "+usd(c.deposit)+".":"")});
  });
  return out;
}
/* The price first, then the practical questions, then the price of each model. */
export function orderFaqs(prices,practical){ return prices.slice(0,1).concat(practical,prices.slice(1)); }
