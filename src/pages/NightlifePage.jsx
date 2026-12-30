import { Link, useSearchParams } from "react-router-dom";
import SEOHead, { SEO } from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import CatalogFrame, { Tile, useRows, shortDay } from "../components/CatalogFrame";

var COLUMNS = "id,slug,name,city,category,hero_image_url,image_crops,rating,vibe,music,reservation,entry_type,price_level,best_night,is_featured";
var KIND = {nightclub:"Club", night_club:"Club", bar:"Bar", rooftop:"Rooftop"};
var split = function(v){ return String(v || "").split(",").map(function(x){ return x.trim(); }).filter(Boolean); };
function toRow(n){ return {...n, slug:n.slug || String(n.id), kind:KIND[n.category] || n.category || "", price:"$".repeat(n.price_level || 0), sounds:split(n.music), doors:split(n.reservation || n.entry_type)}; }

/* A filter only shows when the venues really carry that information. */
var GROUPS = [
  {key:"type", label:"Type", get:function(n){ return n.kind; }, test:function(n, v){ return n.kind === (KIND[v] || v); }},
  {key:"music", label:"Music", get:function(n){ return n.sounds; }},
  {key:"door", label:"Entry", get:function(n){ return n.doors; }}
];
var SORTS = [
  {v:"", l:"Featured", cmp:function(a, b){ return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0); }},
  {v:"Rating", l:"Best rated", cmp:function(a, b){ return (b.rating || 0) - (a.rating || 0); }},
  {v:"Table Min: Low", l:"Lowest price", cmp:function(a, b){ return (a.price_level || 9) - (b.price_level || 9); }},
  {v:"Table Min: High", l:"Highest price", cmp:function(a, b){ return (b.price_level || 0) - (a.price_level || 0); }},
  {v:"Name", l:"A to Z", cmp:function(a, b){ return a.name.localeCompare(b.name); }}
];
var people = function(p){ return p.get("guests") ? p.get("guests") + " people" : ""; };
var WHEN = {label:"Date and group", short:function(p){ return [shortDay(p.get("date")), people(p)].filter(Boolean).join(", "); },
  text:function(p){ return [p.get("date") && "on " + shortDay(p.get("date")), people(p) && "for " + people(p)].filter(Boolean).join(" "); },
  fields:[{key:"date", label:"Date"}, {key:"guests", label:"Group size", options:["2","4","6","8","10+"].map(function(v){ return {v:v, l:v}; })}]};

export default function NightlifePage(){
  var [searchParams] = useSearchParams();
  var city = searchParams.get("city") || "";
  var {rows, failed} = useRows("nightclubs", COLUMNS, toRow);
  return <CatalogFrame category="nightlife" one="venue" many="venues" rows={rows} failed={failed}
    seo={<SEOHead {...SEO.nightlife} image="/og-nightlife.jpg"/>}
    nav={<CatalogBrandNav active="Nightlife" ask={"Hi Alfred, I'd like to go out" + (city ? " in " + city : "") + ". Could you help with a table or the guest list?"}/>}
    hero={{word:"Nightlife", ratio:6.52, photo:"cat-nightlife", pos:"50% 60%", lead:"Choose a place and a night. Alfred asks for a table or the guest list. The venue always has the last word at the door."}}
    cityOf={function(n){ return n.city; }} groups={GROUPS} sorts={SORTS} when={WHEN}
    searchIn={function(n){ return [n.kind, n.music]; }}
    tile={function(n, big, trip){
      return <Link to={"/catalog/nightlife/" + n.slug + (trip || "")} className="cx-tile">
        <Tile img={n.hero_image_url} crops={n.image_crops} big={big} alt={n.name + (n.city ? ", " + n.city : "")} name={n.name} price={n.price} label={n.kind} meta={[!city && n.city, n.sounds.slice(0, 2).join(" and ")].filter(Boolean).join(", ")}/>
      </Link>;
    }}
    ask={function(c){ return "Hi Alfred, I need a table or guest list spot" + (c.city ? " in " + c.city : "") + (c.when ? " " + c.when : "") + ". Could you help arrange it?"; }}
    end={{title:"Tell Alfred where the night starts", text:"Send the city, the date and the size of your group."}}/>;
}
