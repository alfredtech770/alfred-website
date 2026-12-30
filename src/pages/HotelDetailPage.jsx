import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Detail, { DetailState, DatePair, Choice, Section, Rows, Ticks, nice, addDays, today } from "../components/Detail";
import { hotelCard } from "../components/CatalogCards";
import { hotelJsonLd } from "../lib/jsonld";
import { askUrl, smallImage } from "../lib/siteMedia";
import { chosen } from "../lib/trip";
import { findRow, photosOf, tidy, cleanList, schemaRow } from "../lib/catalogData";

var ADULTS = ["1","2","3","4","5","6"];
function money(n, currency){ try { return new Intl.NumberFormat("en-US", {style:"currency", currency:currency || "USD", maximumFractionDigits:0}).format(n); } catch(e){ return n + " " + currency; } }
function roomName(r){ return r.name || r.title || r.room_name || r.category || ""; }

export default function HotelDetailPage(){
  var {slug} = useParams();
  var [h, setH] = useState(undefined), [rates, setRates] = useState(null), [all, setAll] = useState(false);
  var [checkin, setIn] = useState(chosen("checkin", "")), [checkout, setOut] = useState(chosen("checkout", "")), [adults, setAdults] = useState(chosen("adults", "", ADULTS));
  useEffect(function(){ setH(undefined); findRow("accommodations", slug).then(setH, function(){ setH(null); }); }, [slug]);
  /* Live rates, once the hotel supplier is connected. Until then no price is shown. */
  var supplierId = h && (h.little_emperors_id || h.partner_rate_id);
  useEffect(function(){
    setRates(null);
    if(!supplierId || !checkin || !(checkout > checkin)) return;
    var alive = true;
    fetch("/api/hotel-rates?hotelId=" + encodeURIComponent(supplierId) + "&checkin=" + checkin + "&checkout=" + checkout + "&adults=" + (adults || 2))
      .then(function(r){ return r.json(); }).then(function(j){ if(alive && j && j.offers && j.offers.length) setRates(j); }).catch(function(){});
    return function(){ alive = false; };
  }, [supplierId, checkin, checkout, adults]);

  var back = {href:"/catalog/hotels", label:"All hotels"};
  if(h === undefined) return <DetailState loading/>;
  if(!h) return <DetailState title="Hotel not found" text="This hotel is not in the list. Browse the others, or ask Alfred about it." back={back} seo={{title:"Hotel Not Found | Alfred Concierge", description:"This hotel is not currently listed. Browse Alfred's luxury hotel catalog.", path:"/catalog/hotels/" + slug, noindex:true}}/>;
  var soon = h.status === "coming_soon", photos = photosOf(h), where = h.city ? " in " + h.city : "";
  var area = [h.neighborhood, h.city].filter(function(x, i, a){ return x && a.indexOf(x) === i; }).join(", ");
  /* Stock pictures are not this hotel's rooms. */
  var rooms = (Array.isArray(h.rooms) ? h.rooms : []).filter(roomName).map(function(r){ return Object.assign({}, r, {photo:/unsplash/.test(r.hero_image_url || "") ? "" : r.hero_image_url}); });
  var perks = cleanList(h.perks), has = cleanList(h.amenities), offers = rates ? rates.offers : [];
  if(h.city) back = {href:"/catalog/hotels?city=" + encodeURIComponent(h.city), label:h.city + " hotels"};
  var stay = checkin ? (checkout > checkin ? " from " + nice(checkin) + " to " + nice(checkout) : " from " + nice(checkin)) : "", who = adults ? " for " + adults + (adults === "1" ? " adult" : " adults") : "";
  var ask = soon ? "Hi Alfred, could you tell me when " + h.name + where + " opens?" : "Hi Alfred, I'd like to stay at " + h.name + where + stay + who + ". Could you check the rooms and the best rate?";
  function schema(){
    var out = hotelJsonLd(schemaRow(Object.assign({}, h, {photos_order:photos})), slug);
    /* A price is only given to search engines when the supplier says taxes are included. */
    var full = offers.filter(function(o){ return o.taxesIncluded===true; });
    if(full.length) out[0].containsPlace = full.slice(0, 3).map(function(o, i){
      return {"@type":["HotelRoom", "Product"], "name":o.name, "identifier":supplierId + "-rate-" + i, "occupancy":{"@type":"QuantitativeValue", "value":rates.adults || 2},
        "offers":{"@type":["Offer", "LodgingReservation"], "checkinTime":rates.checkin, "checkoutTime":rates.checkout, "availability":"https://schema.org/InStock",
          "priceSpecification":{"@type":"CompoundPriceSpecification", "price":o.total, "priceCurrency":o.currency},
          "url":"https://alfredconcierge.app/catalog/hotels/" + slug + "?checkin=" + rates.checkin + "&checkout=" + rates.checkout + "&adults=" + (rates.adults || 2)}};
    });
    else if(rooms.length) out[0].containsPlace = rooms.map(function(r){ return {"@type":"HotelRoom", "name":roomName(r), "description":r.description, "occupancy":r.max_guests ? {"@type":"QuantitativeValue", "maxValue":r.max_guests} : undefined}; });
    return out;
  }
  return <Detail name={h.name} photos={photos} crops={h.image_crops} back={back} kicker={[soon ? "Opening soon" : h.star_rating >= 4 ? h.star_rating + " star hotel" : "Hotel", area].filter(Boolean).join(", ")}
    seo={{
      title:(h.city && h.name.toLowerCase().indexOf(h.city.toLowerCase()) === -1 ? h.name + " " + h.city : h.name) + " — Rates, Rooms & Member Perks | Alfred",
      description:(h.description || h.name + ", hotel in " + (h.neighborhood || h.city || "Miami") + ". Choose dates and ask Alfred to confirm current public rates, room availability and eligible benefits.").slice(0, 160),
      image:photos[0], path:"/catalog/hotels/" + slug, jsonLd:schema()
    }}
    say={tidy(h.description) || "Ask Alfred for a room at " + h.name + where + "."}
    request={{
      title:soon ? "Not open yet" : "Request a stay", href:askUrl(ask), label:soon ? "Ask about the opening" : "Request this stay",
      price:offers[0] ? "From " + money(offers[0].perNight, offers[0].currency) : "", priceNote:offers[0] ? "a night, " + (offers[0].taxesIncluded===true ? "taxes included" : "taxes may be added") : soon ? (h.opening_date ? "Announced for " + h.opening_date + "." : "") : "Send your dates. Alfred comes back with the rooms and the rates.",
      fields:soon ? null : <>
        <DatePair a={{label:"Check in", value:checkin, onChange:function(v){ setIn(v); if(checkout && checkout <= v) setOut(""); }}} b={{label:"Check out", value:checkout, min:addDays(checkin || today(), 1), onChange:setOut}}/>
        <Choice label="Adults" value={adults} onChange={setAdults} options={ADULTS}/>
      </>
    }}
    similar={{table:"accommodations", id:h.id, city:h.city, title:"More hotels in " + h.city, href:back.href, card:hotelCard}} end={soon ? "Ask about " + h.name : "Stay at " + h.name}>
    {offers.length > 0 && <Section title="Rates for your dates"><Rows rows={offers.slice(0, 4).map(function(o){ return [o.name, money(o.total, o.currency) + " for " + rates.nights + (rates.nights === 1 ? " night" : " nights"), o.refundable ? "Can be cancelled" : ""]; })}/></Section>}
    {rooms.length > 0 && <Section title="Rooms"><div className="dx-rooms">{rooms.slice(0, all ? rooms.length : 4).map(function(r, i){
      return <a key={r.id || i} href={askUrl("Hi Alfred, I'd like the " + roomName(r) + " at " + h.name + where + stay + who + ". Could you check the rate?")} target="_blank" rel="noopener noreferrer">
        {r.photo && <img src={smallImage(r.photo, 800)} alt={roomName(r) + " at " + h.name} loading="lazy" onError={function(e){ e.currentTarget.style.display = "none"; }}/>}
        <h3>{roomName(r)}</h3><p>{[r.bed_config, r.max_guests && "up to " + r.max_guests + " guests", r.size_sqft && r.size_sqft + " sq ft", r.view && r.view + " view"].filter(Boolean).join(", ")}</p></a>;
    })}</div>{!all && rooms.length > 4 && <button type="button" className="al-btn glass" onClick={function(){ setAll(true); }}>See all {rooms.length} rooms</button>}</Section>}
    {perks.length > 0 && <Section title="With Alfred"><Ticks items={perks}/><p className="dx-after">Alfred confirms with the hotel which of these apply to your stay.{perks.some(function(x){ return /\*/.test(x); }) ? " Items marked * depend on availability." : ""}</p></Section>}
    {has.length > 0 && <Section title="At the hotel"><Ticks items={has}/></Section>}
    {h.address && <Section title="Address"><Rows rows={[["Address", h.address], ["Area", area]]}/></Section>}
  </Detail>;
}
