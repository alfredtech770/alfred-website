import { Link, useSearchParams } from "react-router-dom";
import SEOHead, { SEO } from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import { tidy } from "../lib/catalogData";
import CatalogFrame, { Tile, useRows, shortDay } from "../components/CatalogFrame";
import { cuisineGroup, cuisineLabel, sureCuisine } from "../data/cuisines";

var COLUMNS = "id,slug,name,city,cuisine,price_level,vibe,rating,hero_image_url,image_crops,is_featured,address";
function capital(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }
/* In one city the street says more than the city name. */
function street(r){ var a = tidy(r.address).split(",")[0]; return a && a !== r.city ? a : ""; }
function toRow(r){
  return {...r, slug:r.slug || String(r.id), vibe:capital(r.vibe), kitchen:cuisineGroup(sureCuisine(r)), price:"$".repeat(r.price_level || 0)};
}
var byPrice = function(sign, none){ return function(a, b){ return sign * ((a.price_level || none) - (b.price_level || none)); }; };

var GROUPS = [
  {key:"cuisine", label:"Cuisine", get:function(r){ return r.kitchen === "Other" ? "" : r.kitchen; }},
  {key:"price", label:"Price", options:["$","$$","$$$","$$$$"].map(function(v){ return {v:v, l:v}; }), test:function(r, v){ return r.price === v; }},
  {key:"vibe", label:"Mood", get:function(r){ return r.vibe; }}
];
var SORTS = [
  {v:"", l:"Featured", cmp:function(a, b){ return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0); }},
  {v:"Rating", l:"Best rated", cmp:function(a, b){ return (b.rating || 0) - (a.rating || 0); }},
  {v:"Price: Low", l:"Lowest price", cmp:byPrice(1, 9)},
  {v:"Price: High", l:"Highest price", cmp:byPrice(-1, 0)},
  {v:"Name", l:"A to Z", cmp:function(a, b){ return a.name.localeCompare(b.name); }}
];
var guests = function(p){ return p.get("guests") ? p.get("guests") + (p.get("guests") === "1" ? " guest" : " guests") : ""; };
var WHEN = {label:"Date and guests", short:function(p){ return [shortDay(p.get("date")), guests(p)].filter(Boolean).join(", "); },
  text:function(p){ return [p.get("date") && "on " + shortDay(p.get("date")), guests(p) && "for " + guests(p)].filter(Boolean).join(" "); },
  fields:[{key:"date", label:"Date"}, {key:"guests", label:"Guests", options:["2","4","6","8+"].map(function(v){ return {v:v, l:v}; })}]};

export default function DiningPage(){
  var [searchParams] = useSearchParams();
  var city = searchParams.get("city") || "";
  var {rows, failed} = useRows("restaurants", COLUMNS, toRow);
  return <CatalogFrame category="dining" one="restaurant" many="restaurants" rows={rows} failed={failed}
    seo={<SEOHead {...SEO.dining}/>}
    nav={<CatalogBrandNav active="Restaurants" ask={"Hi Alfred, I'd like to book a restaurant" + (city ? " in " + city : "") + "."}/>}
    hero={{word:"Restaurants", ratio:9.25, photo:"cat-dining", pos:"50% 70%", lead:"Choose a table and a date. Alfred asks the restaurant and writes back with a confirmation or another option."}}
    cityOf={function(r){ return r.city; }} groups={GROUPS} sorts={SORTS} when={WHEN}
    searchIn={function(r){ return [r.cuisine, r.address]; }}
    tile={function(r, big, trip){
      return <Link to={"/catalog/dining/" + r.slug + (trip || "")} className="cx-tile">
        <Tile img={r.hero_image_url} crops={r.image_crops} big={big} alt={r.name + (r.city ? ", " + r.city : "")} name={r.name} price={r.price} label={cuisineLabel(r)} meta={city ? street(r) : r.city}/>
      </Link>;
    }}
    ask={function(c){ return "Hi Alfred, I'm looking for a restaurant" + (c.city ? " in " + c.city : "") + (c.when ? " " + c.when : "") + ". Could you help arrange a reservation?"; }}
    end={{title:"Tell Alfred when you want to eat", text:"Send the city, the time and how many you are."}}/>;
}
