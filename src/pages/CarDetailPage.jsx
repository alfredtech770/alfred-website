import { useState, useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import Detail, { DetailState, DatePair, Section, Rows, nice, addDays, today } from "../components/Detail";
import { carCard } from "../components/CatalogCards";
import { carJsonLd } from "../lib/jsonld";
import { askUrl } from "../lib/siteMedia";
import { cityMoney } from "../lib/money";
import { chosen } from "../lib/trip";
import { supabase } from "../lib/supabase";
import { carView, carSlug, carTotal, plain } from "../lib/catalogData";

var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function day(md){ var p = md.split("-"); return Number(p[1]) + " " + MONTHS[p[0] - 1]; }
function when(s){ return [[s.from, s.to], [s.from2, s.to2]].filter(function(x){ return x[0] && x[1]; }).map(function(x){ return day(x[0]) + " to " + day(x[1]); }).join(", "); }

export default function CarDetailPage(){
  var {slug} = useParams(), [searchParams] = useSearchParams(), city = searchParams.get("city") || "";
  var [found, setFound] = useState(undefined);
  var [from, setFrom] = useState(chosen("from", "")), [to, setTo] = useState(chosen("to", ""));
  useEffect(function(){
    var alive = true; setFound(undefined);
    supabase.from("cars").select("*").neq("is_active", false).order("is_featured", {ascending:false, nullsFirst:false}).order("id").then(function(res){
      if(!alive) return;
      /* The same model can be listed in several cities: open the one that was asked for. */
      var same = (res.data || []).map(carView).filter(function(c){ return carSlug(c.name) === slug; });
      setFound(same.length ? same : null);
    }, function(){ if(alive) setFound(null); });
    return function(){ alive = false; };
  }, [slug]);
  var back = {href:"/catalog/exotic-cars", label:"All cars"};
  if(found === undefined) return <DetailState loading/>;
  if(!found) return <DetailState title="Car not found" text="This car is not in the list. Browse the others, or ask Alfred for it." back={back} seo={{title:"Car Not Found | Alfred Concierge", description:"This car is not currently listed. Browse Alfred's available exotic and luxury cars.", path:"/catalog/exotic-cars/" + slug, noindex:true}}/>;
  var c = found.filter(function(x){ return plain(x.city) === plain(city); })[0] || found[0];
  var others = found.map(function(x){ return x.city; }).filter(function(x, i, a){ return x && x !== c.city && a.indexOf(x) === i; });
  if(c.city) back = {href:"/catalog/exotic-cars?city=" + encodeURIComponent(c.city), label:c.city + " cars"};
  var money = function(n){ return cityMoney(n, c.city); };
  var days = from && to && to > from ? Math.round((new Date(to + "T12:00:00Z") - new Date(from + "T12:00:00Z")) / 864e5) : 0, total = carTotal(c, from, days);
  var ask = "Hi Alfred, I'd like to rent the " + c.name + (c.city ? " in " + c.city : "") + (from ? (days ? " from " + nice(from) + " to " + nice(to) : " from " + nice(from)) : "") + ". Could you confirm that it is free, the deposit and the final price?";
  var prices = c.seasons.length ? c.seasons.map(function(s){ return [s.label + " season", s.days && s.days[0] ? money(s.days[0]) + " a day" : "", when(s)]; })
    : [["1 or 2 days", c.price], ["3 days or more", c.price3], ["7 days or more", c.price7], ["30 days or more", c.price30]].filter(function(x, i, a){ return x[1] && (!i || x[1] !== a[i - 1][1]); }).map(function(x){ return [x[0], money(x[1]) + " a day"]; });
  var place = c.city || "Miami";
  /* One tap fills in 30 days. Monthly terms are for Miami only. */
  var month = c.city === "Miami" && !c.seasons.length && c.price30 ? c.price30 * 30 : 0;
  function pickMonth(){ var a = from || addDays(today(), 1); setFrom(a); setTo(addDays(a, 30)); }
  return <Detail name={c.name} photos={c.imgs} crops={c.crops} back={back} kicker={[c.body, c.city].filter(Boolean).join(", ")}
    seo={{
      title:"Rent a " + c.name + " in " + place + " | Alfred",
      description:"Request the " + c.name + " in " + place + " through Alfred Concierge. View specifications, indicative daily pricing and delivery details, then confirm current availability.",
      image:c.img, path:"/catalog/exotic-cars/" + slug,
      jsonLd:carJsonLd({name:c.name, brand:c.brand, description:"Request the " + c.name + " in " + place + " through Alfred Concierge. Current availability and final terms are confirmed on request.", hero_image_url:c.img, photos_order:c.imgs, engine:c.engine, hp:c.hp, transmission:c.gearbox, seats:c.seats, body:c.body, top_speed:c.top, acceleration:c.accel, price_1_day:c.price, city:c.city}, slug)
    }}
    say={c.description || "Rent the " + c.name + " in " + place + ". Send your dates and Alfred checks the car."}
    request={{
      title:"Request this car", href:askUrl(ask), label:"Check this car",
      price:total ? "About " + money(total) : c.price ? money(c.price) : "", priceNote:total ? "for " + days + (days === 1 ? " day" : " days") + ", guide price" : c.price ? "a day" + (c.peak ? " in peak season" : "") + ", guide price" : "Price on request.",
      fields:<><DatePair a={{label:"Pick up", value:from, onChange:function(v){ setFrom(v); if(to && to <= v) setTo(""); }}} b={{label:"Return", value:to, min:addDays(from || today(), 1), onChange:setTo}}/>
        {month > 0 && <div className="dx-month"><button type="button" aria-pressed={days === 30} onClick={pickMonth}><span>Rent for a month</span><b>{money(month)}</b></button><p>No down payment. No SSN. <Link to="/best/monthly-car-rental-miami">All monthly prices</Link></p></div>}</>,
      foot:"Opens WhatsApp with your request written. Alfred confirms the exact car, the deposit and the price before you pay."
    }}
    similar={{table:"cars", id:c.id, city:c.city, title:"More cars in " + c.city, href:back.href, card:carCard}} end={"Drive the " + c.name}>
    {prices.length > 0 && <Section title="Guide prices"><Rows rows={prices.concat([["Deposit", c.deposit ? money(c.deposit) : ""]])}/></Section>}
    <Section title="The car"><Rows rows={[["Power", c.hp && c.hp.toLocaleString("en-US") + " hp"], ["Engine", c.engine], ["0 to 100 km/h", c.accel && c.accel + " seconds"], ["Top speed", c.top && c.top + " km/h"], ["Gearbox", c.gearbox], ["Drive", c.drive], ["Seats", c.seats], ["Type", c.body], ["Also listed in", others.join(", ")]]}/></Section>
  </Detail>;
}
