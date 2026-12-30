import { Link, useSearchParams } from "react-router-dom";
import SEOHead, { SEO } from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import CatalogFrame, { Tile, useRows, shortDay } from "../components/CatalogFrame";

var COLUMNS = "id,slug,name,city,address,type,category,price_level,rating,hero_image_url,image_crops,is_featured";
/* The list names the same thing in many ways: "Pilates", "Pilates Studio", "Lagree Studio". */
var KINDS = [[/pilates|lagree/i,"Pilates"],[/yoga/i,"Yoga"],[/padel|tennis/i,"Padel"],[/fitness|gym|training|cycling|boxing/i,"Fitness"],[/spa\b|hammam|massage/i,"Spa"],[/wellness|recovery|longevity/i,"Wellness"]];
function toRow(w){
  var said = [w.type, w.category === "spa" ? "spa" : "", !w.type && w.name].join(" ");
  var hit = KINDS.filter(function(k){ return k[0].test(said); })[0];
  return {...w, slug:w.slug || String(w.id), kind:hit ? hit[1] : "", price:"$".repeat(w.price_level || 0)};
}
var GROUPS = [
  {key:"type", label:"Type", get:function(w){ return w.kind; }, test:function(w, v){ var k = KINDS.filter(function(x){ return x[0].test(v); })[0]; return w.kind === (k ? k[1] : v); }},
  {key:"price", label:"Price", options:["$","$$","$$$","$$$$"].map(function(v){ return {v:v, l:v}; }), test:function(w, v){ return w.price.length === v.length; }}
];
var SORTS = [
  {v:"", l:"Featured", cmp:function(a, b){ return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || (b.rating || 0) - (a.rating || 0); }},
  {v:"Rating", l:"Best rated", cmp:function(a, b){ return (b.rating || 0) - (a.rating || 0); }},
  {v:"Price: Low", l:"Lowest price", cmp:function(a, b){ return (a.price_level || 9) - (b.price_level || 9); }},
  {v:"Price: High", l:"Highest price", cmp:function(a, b){ return (b.price_level || 0) - (a.price_level || 0); }},
  {v:"Name", l:"A to Z", cmp:function(a, b){ return a.name.localeCompare(b.name); }}
];
var WHEN = {label:"Date and time", short:function(p){ return [shortDay(p.get("date")), p.get("time")].filter(Boolean).join(", "); },
  text:function(p){ return [p.get("date") && "on " + shortDay(p.get("date")), p.get("time") && "in the " + p.get("time").toLowerCase()].filter(Boolean).join(" "); },
  fields:[{key:"date", label:"Date"}, {key:"time", label:"Time of day", options:["Morning","Afternoon","Evening"].map(function(v){ return {v:v, l:v}; })}]};

export default function WellnessPage(){
  var [searchParams] = useSearchParams();
  var city = searchParams.get("city") || "";
  var {rows, failed} = useRows("wellness", COLUMNS, toRow);
  return <CatalogFrame category="wellness" one="address" many="addresses" rows={rows} failed={failed}
    seo={<SEOHead {...SEO.wellness} image="/og-wellness.jpg"/>}
    nav={<CatalogBrandNav active="Wellness" ask={"Hi Alfred, I'd like to book a spa or a class" + (city ? " in " + city : "") + "."}/>}
    hero={{word:"Wellness", ratio:6.75, photo:"cat-wellness", pos:"50% 55%", lead:"Spas, studios and clubs. Choose one and a time, and Alfred confirms the treatment and the price."}}
    cityOf={function(w){ return w.city; }} groups={GROUPS} sorts={SORTS} when={WHEN}
    searchIn={function(w){ return [w.type, w.address]; }}
    tile={function(w, big, trip){
      return <Link to={"/catalog/wellness/" + w.slug + (trip || "")} className="cx-tile">
        <Tile img={w.hero_image_url} crops={w.image_crops} big={big} alt={w.name + (w.city ? ", " + w.city : "")} name={w.name} price={w.price} meta={[w.kind, !city && w.city].filter(Boolean).join(", ")}/>
      </Link>;
    }}
    ask={function(c){ return "Hi Alfred, I'm looking for a treatment or a class" + (c.city ? " in " + c.city : "") + (c.when ? " " + c.when : "") + ". Could you help arrange it?"; }}
    end={{title:"Tell Alfred how you want to unwind", text:"Send the city, the day and the treatment or class you have in mind."}}/>;
}
