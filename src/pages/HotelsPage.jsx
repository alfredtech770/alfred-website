import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SEOHead from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import CatalogFrame, { Tile, useRows, shortDay, dayFrom } from "../components/CatalogFrame";
import { CITIES } from "../lib/siteMedia";

var COLUMNS = "id,slug,name,city,neighborhood,star_rating,status,hero_image_url,image_crops,is_featured";
var MAIN = CITIES.map(function(c){ return c.name; });
var IN = dayFrom(21), OUT = dayFrom(22);
function nextDay(v){ var d = new Date(v + "T12:00:00"); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
function partnerRateId(hotel){ return hotel.little_emperors_id || hotel.partner_rate_id || ""; }
function money(amount, currency){
  try{ return new Intl.NumberFormat("en-US", {style:"currency", currency:currency || "USD", maximumFractionDigits:0}).format(amount); }
  catch(error){ return "$" + Number(amount || 0).toLocaleString("en-US"); }
}
var byName = function(a, b){ return String(a.name).localeCompare(String(b.name)); };
var stars = function(h){ return Number(h.star_rating || 0); };
var place = function(h){ var i = MAIN.indexOf(h.city); return i === -1 ? 1 : 0; };
var SORTS = [
  {v:"", l:"Featured", cmp:function(a, b){ return place(a) - place(b) || (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || stars(b) - stars(a) || byName(a, b); }},
  {v:"rating", l:"Most stars", cmp:function(a, b){ return stars(b) - stars(a) || byName(a, b); }},
  {v:"name", l:"A to Z", cmp:byName}
];
function groupsFor(city){
  return [
    {key:"area", label:"Area", get:function(h){ return city ? h.neighborhood : ""; }, byName:true},
    {key:"stars", label:"Stars", options:[{v:"5", l:"5 stars"}, {v:"4", l:"4 stars or more"}], test:function(h, v){ return stars(h) >= Number(v); }},
    {key:"status", label:"Opening", options:[{v:"open", l:"Open now"}, {v:"coming_soon", l:"Opening soon"}], test:function(h, v){ return (h.status === "coming_soon") === (v === "coming_soon"); }}
  ];
}
var stay = function(p){ return {checkin:p.get("checkin") || IN, checkout:p.get("checkout") || OUT, adults:Number(p.get("adults")) || 2}; };
var adultsText = function(n){ return n + (n === 1 ? " adult" : " adults"); };
var WHEN = {label:"Dates and guests",
  short:function(p){ return p.get("checkin") || p.get("adults") ? shortDay(stay(p).checkin) + " to " + shortDay(stay(p).checkout) + ", " + adultsText(stay(p).adults) : ""; },
  text:function(p){ return p.get("checkin") || p.get("adults") ? "from " + shortDay(stay(p).checkin) + " to " + shortDay(stay(p).checkout) + " for " + adultsText(stay(p).adults) : ""; },
  fields:[
    {key:"checkin", label:"Check in", start:IN, min:1, change:function(v, p){ return v && (p.get("checkout") || OUT) <= v ? {checkout:nextDay(v)} : {}; }},
    {key:"checkout", label:"Check out", start:OUT, after:"checkin", afterStart:IN},
    {key:"adults", label:"Adults", start:"2", options:["1","2","3","4","5","6"].map(function(v){ return {v:v, l:v}; })}
  ]};

/* Lowest public price for the chosen dates, where a supplier gives one. */
function useRates(shown, trip){
  var [rates, setRates] = useState({});
  var ids = shown.map(partnerRateId).filter(Boolean).join(",");
  useEffect(function(){
    if(!ids){ setRates({}); return; }
    var alive = true;
    fetch("/api/hotel-min-rates", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({hotelIds:ids.split(","), checkin:trip.checkin, checkout:trip.checkout, adults:trip.adults})})
      .then(function(r){ return r.json(); })
      .then(function(p){ if(!alive) return; var next = {}; (p.rates || []).forEach(function(rate){ next[rate.hotelId] = rate; }); setRates(next); })
      .catch(function(){ if(alive) setRates({}); });
    return function(){ alive = false; };
  }, [ids, trip.checkin, trip.checkout, trip.adults]);
  return rates;
}

export default function HotelsPage(){
  var [searchParams] = useSearchParams();
  var city = searchParams.get("city") || "", trip = stay(searchParams);
  var {rows, failed} = useRows("accommodations", COLUMNS);
  var [shown, setShown] = useState([]);
  var rates = useRates(shown, trip);
  var query = "?checkin=" + trip.checkin + "&checkout=" + trip.checkout + "&adults=" + trip.adults;
  return <CatalogFrame category="hotels" one="hotel" many="hotels" rows={rows} failed={failed} onShown={setShown}
    seo={<SEOHead
      title="Hotels in Miami, Paris, Ibiza & More | Alfred Concierge"
      description="Compare hotels in Miami, Paris, Ibiza, Saint-Tropez, Mykonos, Dubai and London. Choose dates and request the lowest current public rate through Alfred Concierge."
      keywords="luxury hotels, Miami hotels, Paris hotels, Ibiza hotels, Saint Tropez hotels, Mykonos hotels, Dubai hotels, London hotels, hotel prices, Alfred concierge"
      path="/catalog/hotels" image="/og-hotels.jpg"
      jsonLd={{
        "@context":"https://schema.org","@type":"CollectionPage","name":"Hotels and current rate requests","url":"https://alfredconcierge.app/catalog/hotels",
        "description":"Browse hotel listings, choose an itinerary and request current public rates and availability through Alfred Concierge.",
        "breadcrumb":{"@type":"BreadcrumbList","itemListElement":[
          {"@type":"ListItem","position":1,"name":"Home","item":"https://alfredconcierge.app/"},
          {"@type":"ListItem","position":2,"name":"Hotels","item":"https://alfredconcierge.app/catalog/hotels"}
        ]}
      }}/>}
    nav={<CatalogBrandNav active="Hotels" ask={"Hi Alfred, I'd like to book a hotel" + (city ? " in " + city : "") + "."}/>}
    hero={{word:"Hotels", ratio:5.01, photo:"mykonos", pos:"50% 60%", lead:"Choose a hotel and your dates. Alfred checks the rooms and sends you the current price."}}
    cityOf={function(h){ return h.city; }} cityClears={["area"]} groups={groupsFor(city)} sorts={SORTS} when={WHEN}
    searchIn={function(h){ return [h.neighborhood]; }}
    tile={function(h, big){
      var rate = rates[partnerRateId(h)];
      return <Link to={"/catalog/hotels/" + h.slug + query} className="cx-tile">
        <Tile img={h.hero_image_url} crops={h.image_crops} big={big} alt={h.name + (h.city ? " in " + h.city : "")} name={h.name} label={h.star_rating ? h.star_rating + " stars" : ""} tag={h.status === "coming_soon" ? "Opening soon" : ""}
          price={rate ? <>From {money(rate.perNight, rate.currency)}<small> per night</small></> : null}
          meta={[h.neighborhood, !city && h.city !== h.neighborhood && h.city].filter(Boolean).join(", ")}/>
      </Link>;
    }}
    ask={function(c){ return "Hi Alfred, I'm looking for a hotel" + (c.city ? " in " + c.city : "") + (c.when ? " " + c.when : "") + ". Could you help me find the right one?"; }}
    end={{title:"Tell Alfred where to stay", text:"Send the city, the dates and how many you are."}}/>;
}
