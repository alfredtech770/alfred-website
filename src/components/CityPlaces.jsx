/* The places of a city as photo cards, and links to its guides. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { smallImage } from "../lib/siteMedia";
import { cropFor } from "../lib/imageCrop";
import { cuisineLabel } from "../data/cuisines";
import { tidy, priceSigns, clubType, spaType } from "../lib/catalogData";
import { cardNote } from "../lib/tables.mjs";
import { PLACES, cityOrder } from "../lib/cityLists.mjs";
import LONGTAIL from "../data/longtail";
import Photo from "./Photo";
import Roll from "./Roll";

function note(service, r){
  if(service === "restaurants") return cardNote(r) || [cuisineLabel(r), priceSigns(r.price_level)].filter(Boolean).join(", ");
  if(service === "hotels") return [r.star_rating ? r.star_rating + " stars" : "", r.neighborhood !== r.city && r.neighborhood].filter(Boolean).join(", ");
  return [service === "nightlife" ? clubType(r.category) : spaType(r), priceSigns(r.price_level)].filter(Boolean).join(", ");
}
export default function CityPlaces({service, city}){
  var p = PLACES[service];
  var [rows, setRows] = useState(null);
  useEffect(function(){
    if(!p) return;
    var alive = true;
    setRows(null);
    supabase.from(p.table).select("*").eq("city", city).neq("is_active", false).then(function(res){ if(alive) setRows(res.data || []); }, function(){ if(alive) setRows([]); });
    return function(){ alive = false; };
  }, [service, city]);
  if(!p || (rows && !rows.length)) return null;
  var title = service === "restaurants" ? "Ask for a table" : service === "hotels" ? "Where to stay" : service === "nightlife" ? "Where to go out" : "Where to unwind";
  var list = cityOrder((rows || []).filter(function(r){ return r.slug && r.hero_image_url; }), city), more = "/catalog/" + p.path + "?city=" + encodeURIComponent(city);
  return <section className="vc roll" aria-label={title}><div className="vc-head"><h2>{title}</h2>{rows && <p><Link to={more} style={{color:"#EFEEEA", textUnderlineOffset:5, display:"inline-block", padding:"10px 0"}}>See all {rows.length} {p.noun} in {city}</Link></p>}</div>
    {rows ? <Roll label={title} one={p.noun} kind="places">{list.slice(0, 16).map(function(r){
      return <article key={r.id}><Link to={"/catalog/" + p.path + "/" + r.slug} draggable="false"><Photo src={smallImage(r.hero_image_url, 1000)} full={r.hero_image_url} alt={tidy(r.name)} style={cropFor(r.image_crops, r.hero_image_url)}/><span><b>{tidy(r.name)}</b><small>{note(service, r)}</small></span></Link></article>; })}</Roll> : <div style={{minHeight:560}}/>}</section>;
}

var TABLE_OF = {restaurants:"restaurants", yachts:"yachts", "exotic-cars":"cars"};
export function CityGuides({city, service}){
  var want = service && TABLE_OF[service];
  if(service && !want) return null;
  var list = Object.keys(LONGTAIL).filter(function(k){ var g = LONGTAIL[k]; return g.city === city && !g.cities && (!want || (g.table || "restaurants") === want); });
  var top = function(k){ return /^(last-minute|hard-to-book|dinner-party)/.test(k) ? 0 : 1; };
  list.sort(function(a, b){ return top(a) - top(b); });
  if(!list.length || service === "yachts") return null;
  return <section className="vc" aria-label={city + " guides"}><div className="vc-head"><h2>{city} guides</h2></div>
    <div className="city-pills" style={{marginTop:22}}>{list.map(function(k){ return <Link key={k} to={"/best/" + k}>{LONGTAIL[k].h1.replace(/^The /, "").replace(/:.*$/, "").replace(new RegExp(" in " + city + "$"), "")}</Link>; })}</div></section>;
}
