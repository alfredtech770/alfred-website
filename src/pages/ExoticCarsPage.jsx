import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SEOHead, { SEO } from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import CatalogFrame, { Tile, useRows, shortDay, dayFrom } from "../components/CatalogFrame";
import { cityMoney } from "../lib/money";
import { atPeak } from "../lib/carSeason.mjs";

var COLUMNS = "id,name,brand,category,type,hp,acceleration,seats,price_1_day,price_30_day,price_seasons,hero_image_url,image_crops,is_featured,city";
/* The page behind each photo is named after "Brand Name", not after the database slug. */
function slugify(n){ return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
function maker(b){ return /^mercedes/i.test(b || "") ? "Mercedes" : b || ""; }
var KINDS = [[/suv/i,"SUV"],[/convertible/i,"Convertible"],[/coupe/i,"Coupe"],[/sedan/i,"Sedan"],[/hatch/i,"Hatchback"],[/van/i,"Van"],[/atv/i,"ATV"]];
function toRow(c){
  var name = (c.name || "").trim(), brand = (c.brand || "").trim();
  var full = brand && name && name.toLowerCase().indexOf(brand.toLowerCase()) !== 0 ? brand + " " + name : name;
  return {...c, name:full, slug:slugify(full), maker:maker(brand), price:Number(c.price_1_day) || 0, peak:atPeak(c),
    kinds:KINDS.filter(function(k){ return k[0].test(c.type || c.category || ""); }).map(function(k){ return k[1]; })};
}
var between = function(n, a, b){ return !!n && n >= a && n <= b; };
var options = function(list){ return list.map(function(x){ return {v:x[0], l:x[1]}; }); };
/* The first value of each pair stays as it was: old links keep working. */
function groupsFor(city){
  var money = function(n){ return city ? cityMoney(n, city) : Number(n).toLocaleString("en-US"); };
  return [
    {key:"type", label:"Body", get:function(c){ return c.kinds; }},
    {key:"brand", label:"Maker", get:function(c){ return c.maker; }, byName:true, test:function(c, v){ return c.maker === maker(v); }},
    {key:"price", label:"Price per day", options:options([["Under $1,500","Under " + money(1500)],["$1,500–$3,000",money(1500) + " to " + money(3000)],["$3,000+",money(3000) + " and over"]]),
      test:function(c, v){ return v[0] === "U" ? between(c.price, 1, 1499) : v === "$3,000+" ? c.price >= 3000 : between(c.price, 1500, 3000); }},
    {key:"power", label:"Power", options:options([["Under 600hp","Under 600 hp"],["600-800hp","600 to 800 hp"],["800hp+","800 hp and over"]]),
      test:function(c, v){ return v[0] === "U" ? between(c.hp, 1, 599) : v === "800hp+" ? c.hp >= 800 : between(c.hp, 600, 800); }},
    {key:"seats", label:"Seats", options:options([["2 Seats","2 seats"],["4 Seats","4 seats"],["5+ Seats","5 seats or more"]]),
      test:function(c, v){ return v === "5+ Seats" ? c.seats >= 5 : c.seats === parseInt(v, 10); }}
  ];
}
var SORTS = [
  {v:"", l:"Featured", cmp:function(a, b){ return a.again - b.again || (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0); }},
  {v:"Price: Low", l:"Lowest price", cmp:function(a, b){ return (a.price || 1e9) - (b.price || 1e9); }},
  {v:"Price: High", l:"Highest price", cmp:function(a, b){ return b.price - a.price; }},
  {v:"Most Powerful", l:"Most powerful", cmp:function(a, b){ return (b.hp || 0) - (a.hp || 0); }},
  {v:"Fastest", l:"Fastest to 60", cmp:function(a, b){ return (parseFloat(a.acceleration) || 99) - (parseFloat(b.acceleration) || 99); }}
];
var range = function(p){ var a = p.get("from"), b = p.get("to"); return a ? shortDay(a) + (b && b !== a ? " to " + shortDay(b) : "") : ""; };
var WHEN = {label:"Dates", calendar:true, short:range, text:function(p){ return range(p) ? "for " + range(p) : ""; }, fields:[
  {key:"from", label:"Pick up", change:function(v, p){ return p.get("to") && p.get("to") < v ? {to:v} : {}; }},
  {key:"to", label:"Return", after:"from", afterStart:dayFrom(0)}
]};

/* The same model listed in a second city goes after the others, so the top of the list stays varied. */
function spread(rows){
  var seen = {};
  return rows && rows.map(function(c){ seen[c.name] = (seen[c.name] || 0) + 1; return {...c, again:seen[c.name] - 1}; });
}

export default function ExoticCarsPage(){
  var [searchParams] = useSearchParams();
  var city = searchParams.get("city") || "";
  var {rows, failed} = useRows("cars", COLUMNS, toRow);
  var cars = useMemo(function(){ return spread(rows); }, [rows]);
  /* Monthly prices exist for Miami only. price_30_day is a price per day. */
  var month = useMemo(function(){ var l = (rows || []).filter(function(c){ return c.city === "Miami" && Number(c.price_30_day) > 0 && c.price; }).map(function(c){ return c.price_30_day * 30; }); return l.length ? Math.min.apply(null, l) : 0; }, [rows]);
  return <CatalogFrame category="exotic-cars" one="car" many="cars" rows={cars} failed={failed}
    seo={<SEOHead {...SEO.exoticCars} image="/og-exotic-cars.jpg"/>}
    nav={<CatalogBrandNav active="Cars" ask={"Hi Alfred, I'd like to rent a car" + (city ? " in " + city : "") + "."}/>}
    hero={{word:"Cars", ratio:3.49, photo:"car-chiron", pos:"50% 12%", posTall:"50% 55%", lead:"Choose a car and your dates. Alfred confirms that it is free, the delivery and the final price.",
      extra:!city || city === "Miami" ? <div className="cx-month"><Link className="al-btn white" to="/best/monthly-car-rental-miami">Monthly rentals in Miami</Link><p>{month ? <b>From {cityMoney(month, "Miami")} for 30 days. </b> : null}No down payment. No SSN.</p></div> : null}}
    cityOf={function(c){ return c.city; }} groups={groupsFor(city)} sorts={SORTS} when={WHEN}
    searchIn={function(c){ return [c.type, c.category]; }}
    priceFor={function(list, where){ var low = list.filter(function(c){ return c.price; }).sort(function(a, b){ return a.price - b.price; })[0]; return low ? "from " + cityMoney(low.price, where) + " per day" + (low.peak ? " in peak season" : "") : ""; }}
    tile={function(c, big, trip){
      /* Some models are listed in several cities under one address: the city picks the right one. */
      return <Link to={"/catalog/exotic-cars/" + c.slug + (trip ? trip + "&" : "?") + "city=" + encodeURIComponent(c.city || "")} className="cx-tile">
        <Tile img={c.hero_image_url} crops={c.image_crops} big={big} alt={c.name + (c.city ? " in " + c.city : "")} name={c.name} label={c.kinds[0]}
          price={c.price ? <>{cityMoney(c.price, c.city)}<small> per day</small>{c.peak && <small className="s">peak season</small>}</> : <small>Price on request</small>}
          meta={[!city && c.city, c.hp ? c.hp + " hp" : "", c.seats ? c.seats + " seats" : ""].filter(Boolean).join(", ")}/>
      </Link>;
    }}
    ask={function(c){ return "Hi Alfred, I'm looking for a car" + (c.city ? " in " + c.city : "") + (c.when ? " " + c.when : "") + ". Could you help me source it?"; }}
    end={{title:"Tell Alfred what you want to drive", text:"Send the city, the dates and the car. It does not have to be on this page."}}/>;
}
