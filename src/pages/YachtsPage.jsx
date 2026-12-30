import { useSearchParams } from "react-router-dom";
import SEOHead, { SEO } from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import CatalogFrame, { useRows, dayFrom, shortDay } from "../components/CatalogFrame";
import { YachtTile } from "../components/YachtFleet";
import { price4, startingPrice, yachtPrices } from "../lib/yachtFleet.mjs";

var COLUMNS = "id,slug,name,brand,size_ft,max_passengers,capacity,location,city,price_4hr,price_6hr,price_8hr,price_weekday_4hr,price_weekday_6hr,price_weekday_8hr,price_24hr,price_per_day,price_per_week,length_meters,hero_image_url,image_crops,is_featured";
var feet = function(y){ return Number(y.size_ft) || Math.round((Number(y.length_meters) || 0) * 3.281) || 0; };
/* The same builder is written in two ways in the list. */
var BUILDER = {"San Lorenzo":"Sanlorenzo", "Vandutch":"VanDutch"};
var builder = function(b){ return BUILDER[b] || b; };
var priced = function(y){ var p = yachtPrices(y); return p.h4 || p.h8 || p.day || p.week ? 1 : 0; };
var SIZES = {"Under 40 ft":[1,39.99], "40–60 ft":[40,60], "60–80 ft":[60,80], "80 ft+":[80,9999]};
var PRICES = {"Under $1,000":[1,999.99], "$1,000–$3,000":[1000,3000], "$3,000–$6,000":[3000,6000], "$6,000+":[6000,1e9]};
var within = function(n, r){ return !!r && n >= r[0] && n <= r[1]; };
var plainRange = function(v){ return v.replace("–", " to "); };

var GROUPS = [
  {key:"brand", label:"Builder", get:function(y){ return builder(y.brand); }, byName:true, test:function(y, v){ return builder(y.brand) === builder(v); }},
  {key:"size", label:"Size", options:Object.keys(SIZES).map(function(v){ return {v:v, l:v === "80 ft+" ? "80 ft and over" : plainRange(v)}; }), test:function(y, v){ return within(feet(y), SIZES[v]); }},
  {key:"price", label:"Price for 4 hours", options:Object.keys(PRICES).map(function(v){ return {v:v, l:v === "$6,000+" ? "$6,000 and over" : plainRange(v)}; }), test:function(y, v){ return within(price4(y) || 0, PRICES[v]); }}
];
var SORTS = [
  /* Yachts with a price come first inside the featured list, and again after it. */
  {v:"", l:"Featured", cmp:function(a, b){ return (b.is_featured ? 1 : 0) + priced(b) * 2 - (a.is_featured ? 1 : 0) - priced(a) * 2; }},
  {v:"Price: Low", l:"Lowest price", cmp:function(a, b){ return (price4(a) || 1e9) - (price4(b) || 1e9); }},
  {v:"Price: High", l:"Highest price", cmp:function(a, b){ return (price4(b) || 0) - (price4(a) || 0); }},
  {v:"Largest", l:"Largest", cmp:function(a, b){ return feet(b) - feet(a); }},
  {v:"Most Passengers", l:"Most guests", cmp:function(a, b){ return (b.max_passengers || 0) - (a.max_passengers || 0); }}
];
var range = function(p){ var a = p.get("from"), b = p.get("to"); return a ? shortDay(a) + (b && b !== a ? " to " + shortDay(b) : "") : ""; };
var WHEN = {label:"Dates", calendar:true, short:range, text:function(p){ return range(p) ? "for " + range(p) : ""; }, fields:[
  {key:"from", label:"Charter date", change:function(v, p){ return p.get("to") && p.get("to") < v ? {to:v} : {}; }},
  {key:"to", label:"Return", after:"from", afterStart:dayFrom(0)}
]};

export default function YachtsPage(){
  var [searchParams] = useSearchParams();
  var location = searchParams.get("location") || "";
  var {rows, failed} = useRows("yachts", COLUMNS);
  return <CatalogFrame category="yachts" one="yacht" many="yachts" rows={rows} failed={failed}
    seo={<SEOHead {...SEO.yachts} image="/og-yachts.jpg"/>}
    nav={<CatalogBrandNav active="Yachts" ask={"Hi Alfred, I'd like to charter a yacht" + (location ? " in " + location : "") + "."}/>}
    hero={{word:"Yachts", ratio:4.98, photo:"yacht-150", pos:"50% 30%", posTall:"50% 78%", lead:"Choose a yacht and a date. Alfred checks that it is free and sends you the final price."}}
    cityKey="location" cityOf={function(y){ return y.city || y.location; }}
    groups={GROUPS} sorts={SORTS} when={WHEN}
    searchIn={function(y){ return [y.brand, y.location]; }}
    priceFor={function(list, city){ var s = startingPrice(list, city); return s ? "from " + s.low + " " + s.unit : ""; }}
    tile={function(y, big, trip){ return <YachtTile yacht={y} big={big} trip={trip} showCity={!location}/>; }}
    ask={function(c){ return "Hi Alfred, I'm looking for a yacht" + (c.city ? " in " + c.city : "") + (c.when ? " " + c.when : "") + ". Could you help me find the right one?"; }}
    end={{title:"Tell Alfred where to sail", text:"Send the date, the number of hours and how many you are."}}/>;
}
