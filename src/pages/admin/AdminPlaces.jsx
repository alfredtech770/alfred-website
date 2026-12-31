/* Every city and every kind of place, with how many we have. */
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { smallImage } from "../../lib/siteMedia";

var PHOTO = {Paris:"paris", Miami:"miami", Ibiza:"ibiza", "Saint-Tropez":"saint-tropez", Mykonos:"mykonos"};

export default function AdminPlaces({cities, cats, counts, onCity, onNav}){
  var [more, setMore] = useState({});
  useEffect(function(){
    cities.forEach(function(c){
      if(PHOTO[c.key] || c.key === "__other__") return;
      supabase.from("accommodations").select("hero_image_url").eq("city", c.key).eq("is_active", true).not("hero_image_url", "is", null).order("is_featured", {ascending:false}).order("name").limit(1)
        .then(function(r){ var u = r.data && r.data[0] && r.data[0].hero_image_url; if(u) setMore(function(m){ return {...m, [c.key]: smallImage(u, 640, 430)}; }); });
    });
  }, []);
  function n(c, k){ var b = counts[c]; return b ? (b[k || "__all__"] || 0).toLocaleString("en-US") : ""; }
  return <div>
    <div className="adm-top"><h1>Places</h1></div>
    <div className="adm-cities">{cities.map(function(c){
      var src = PHOTO[c.key] ? "/img/" + PHOTO[c.key] + "-m.webp" : more[c.key];
      return <button key={c.key} type="button" className="adm-city" onClick={function(){ onCity(c.key); }}>
        {src && <img src={src} alt="" loading="lazy"/>}
        <span><b>{c.label}</b><small>{n(c.key) ? n(c.key) + " places" : "Counting"}</small></span>
      </button>;
    })}</div>
    <div className="adm-sec"><h2>By kind</h2></div>
    <div className="adm-cats">{cats.map(function(c){
      return <button key={c.id} type="button" onClick={function(){ onNav(c.id); }}>{c.label}<small>{n("__all__", c.id)}</small></button>;
    })}</div>
  </div>;
}
