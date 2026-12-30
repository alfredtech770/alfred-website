/* Yacht fleet facts, computed from the live catalog. Shared by the React pages
 * and scripts/seo-rich-pages.js so visitors and crawlers read the same numbers.
 * Never type a price here: everything comes from the rows. */
var EURO=["Saint-Tropez","Ibiza","Mykonos","Monaco","Cannes"];
export function yachtMoney(n,city){return (EURO.indexOf(city)!==-1?"€":"$")+Number(n).toLocaleString("en-US")}
export function yachtLength(y){return y.size_ft?y.size_ft+" ft":y.length_meters?y.length_meters+" m":""}
export function yachtGuests(y){return y.max_passengers||y.capacity||null}
export function price4(y){return Number(y.price_4hr||y.price_weekday_4hr)||null}
export function price8(y){return Number(y.price_8hr||y.price_weekday_8hr)||null}
function priceText(v,city,unit){
  if(!v)return "";
  v=String(v).trim();
  /* "€1.005" is how the supplier writes 1,005: show it the English way. */
  return /^\d+(\.\d+)?$/.test(v)?yachtMoney(v,city)+" / "+unit:v.replace(/(\d)\.(\d{3})(?!\d)/g,"$1,$2");
}
/* Price cells for one yacht, whichever way that city sells charters. */
export function yachtPrices(y){
  return {
    h4:price4(y)?yachtMoney(price4(y),y.city):"",
    h8:price8(y)?yachtMoney(price8(y),y.city):"",
    day:priceText(y.price_per_day||y.price_24hr,y.city,"day"),
    week:priceText(y.price_per_week,y.city,"week")
  };
}
export function yachtColumns(rows){
  var cols=[["h4","4 hours"],["h8","8 hours"],["day","Full day"],["week","Week"]];
  return cols.filter(function(c){return rows.some(function(y){return yachtPrices(y)[c[0]]})});
}
function size(y){return Number(y.size_ft)||Math.round((Number(y.length_meters)||0)*3.281)}
export function sortFleet(rows){
  /* Under 16 ft is a jet ski, not a yacht. */
  return rows.filter(function(y){return !size(y)||size(y)>=16}).sort(function(a,b){return size(a)-size(b)||(price4(a)||1e9)-(price4(b)||1e9)||String(a.name).localeCompare(String(b.name))});
}
function median(list){var s=list.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2);return s.length%2?s[m]:Math.round((s[m-1]+s[m])/2)}

/* Price by size, for cities that sell by the hour. */
export function priceBands(rows){
  return [[0,39,"Under 40 ft"],[40,49,"40 to 49 ft"],[50,59,"50 to 59 ft"],[60,79,"60 to 79 ft"],[80,99,"80 to 99 ft"],[100,9999,"100 ft and over"]].map(function(b){
    var inBand=rows.filter(function(y){return size(y)>=b[0]&&size(y)<=b[1]});
    var p4=inBand.map(price4).filter(Boolean),p8=inBand.map(price8).filter(Boolean);
    return {label:b[2],count:inBand.length,from4:p4.length?Math.min.apply(null,p4):null,typical4:p4.length?median(p4):null,to4:p4.length?Math.max.apply(null,p4):null,from8:p8.length?Math.min.apply(null,p8):null};
  }).filter(function(b){return b.count});
}
function pricedByHour(rows){return rows.filter(price4).sort(function(a,b){return price4(a)-price4(b)})}
export function hasHourlyPrices(rows){return pricedByHour(rows).length>=5}

/* The amount and unit a city mostly sells by: 4 hours, 8 hours, a day or a week. */
function amount(y,key){
  if(key==="h4")return price4(y);
  if(key==="h8")return price8(y);
  var m=yachtPrices(y)[key].match(/[€$]([\d,]+)/);return m?Number(m[1].replace(/,/g,"")):null;
}
export function startingPrice(rows,city){
  var best=null;
  [["h4","for 4 hours"],["h8","for 8 hours"],["day","per day"],["week","per week"]].forEach(function(u){
    var list=rows.filter(function(y){return amount(y,u[0])}).sort(function(a,b){return amount(a,u[0])-amount(b,u[0])});
    if(list.length>=5&&(!best||list.length>best.list.length))best={key:u[0],unit:u[1],list:list};
  });
  if(!best)return null;
  var lo=best.list[0],hi=best.list[best.list.length-1];
  return {unit:best.unit,low:yachtMoney(amount(lo,best.key),city),lowYacht:lo,high:yachtMoney(amount(hi,best.key),city),highYacht:hi};
}

export function priceSummary(rows,city,lead){
  lead=lead||"Renting a yacht in "+city+" with Alfred";
  var p=pricedByHour(rows);
  if(p.length<5){
    var s=startingPrice(rows,city);if(!s)return "";
    var len=function(y){return yachtLength(y)?", "+yachtLength(y):""};
    return "Yacht charters in "+city+" with Alfred start at "+s.low+" "+s.unit+" ("+s.lowYacht.name+len(s.lowYacht)+"). The most expensive yacht in this list starts at "+s.high+" "+s.unit+" ("+s.highYacht.name+len(s.highYacht)+").";
  }
  var lo=p[0],hi=p[p.length-1],bands=priceBands(rows).filter(function(b){return b.typical4});
  var mid=bands.slice().sort(function(a,b){return b.count-a.count}).filter(function(b){return b.label.indexOf("50")===0})[0]||bands[Math.floor(bands.length/2)];
  var none=rows.length-p.length;
  return lead+" starts at "+yachtMoney(price4(lo),city)+" for 4 hours ("+lo.name+") and goes up to "+yachtMoney(price4(hi),city)+" for 4 hours ("+hi.name+") among the yachts with a listed price. "+
    "A typical yacht of "+mid.label+" is about "+yachtMoney(mid.typical4,city)+" for 4 hours."+
    (none?" "+none+" more yachts, mostly the largest, are priced on request.":"");
}
function onAll(rows,field){
  return (rows[0][field]||[]).filter(function(x){return rows.every(function(y){return (y[field]||[]).indexOf(x)!==-1})});
}
/* Only what every yacht in the list includes. */
export function includedOnAll(rows){
  if(!rows.length)return [];
  return onAll(rows,"whats_included");
}
function sentenceList(items){var l=items.map(function(x,i){x=x.replace(/ included$/i,"").replace(/ & /g," and ");return i?x.charAt(0).toLowerCase()+x.slice(1):x});return l.length>1?l.slice(0,-1).join(", ")+" and "+l[l.length-1]:l[0]||""}

/* What a yacht has beyond what every yacht in the list includes. */
export function yachtExtras(y,rows){
  var all=includedOnAll(rows);
  return (y.whats_included||[]).filter(function(x){return all.indexOf(x)===-1}).map(function(x,i){return i?x.charAt(0).toLowerCase()+x.slice(1):x}).join(", ");
}

/* opt.lead / opt.priceQ reword the price answer for one occasion. Those guides
 * bring their own questions, so the general ones are left out. */
export function fleetFaqs(rows,city,opt){
  opt=opt||{};
  if(!rows.length)return [];
  var out=[],sum=priceSummary(rows,city,opt.lead),inc=includedOnAll(rows);
  if(sum)out.push({q:opt.priceQ||"How much does it cost to rent a yacht in "+city+"?",a:sum+" Alfred confirms the final price for your date before you pay."});
  if(inc.length)out.push({q:"What is included in a "+city+" yacht charter?",a:sentenceList(inc)+" are included on every yacht in this list."+(rows.every(function(y){return (y.not_included||[]).join(" ").match(/food/i)})?" Food and alcoholic drinks are not included.":"")+" Ask Alfred to confirm taxes and crew tip on your quote."});
  if(onAll(rows,"not_included").indexOf("APA")!==-1)out.push({q:"What is not included in the price?",a:"VAT and the APA are not included. The APA is an advance paid before the charter that covers running costs such as fuel, food, drinks and port fees. Alfred gives you the full amount before you book."});
  var g=rows.map(yachtGuests).filter(Boolean);
  if(g.length)out.push({q:"How many people can go on a yacht in "+city+"?",a:"The yachts in this list are shown for up to "+Math.max.apply(null,g)+" guests"+(Math.min.apply(null,g)<Math.max.apply(null,g)?", and the smallest for "+Math.min.apply(null,g):"")+". The operator confirms the legal capacity of the exact yacht before you book."});
  if(opt.priceQ)return out;
  var big=sortFleet(rows).reverse()[0];
  if(big&&yachtLength(big))out.push({q:"What is the largest yacht you can charter in "+city+" with Alfred?",a:"The "+big.name+", at "+yachtLength(big)+"."});
  out.push({q:"How do I book a yacht in "+city+"?",a:"Send Alfred the date, number of hours and number of guests on WhatsApp. A concierge checks which yachts are free and sends you the final quote."});
  return out;
}
