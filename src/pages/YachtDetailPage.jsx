import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Detail, { DetailState, DateField, DatePair, Choice, Section, Rows, Ticks, nice, addDays } from "../components/Detail";
import { yachtCard } from "../components/CatalogCards";
import { yachtJsonLd } from "../lib/jsonld";
import { askUrl } from "../lib/siteMedia";
import { chosen } from "../lib/trip";
import { yachtMoney, yachtPrices, yachtLength, yachtGuests } from "../lib/yachtFleet.mjs";
import { findRow, photosOf, tidy, cleanList } from "../lib/catalogData";

export default function YachtDetailPage(){
  var {id} = useParams();
  var [y, setY] = useState(undefined);
  var [from, setFrom] = useState(chosen("from", "")), [to, setTo] = useState(chosen("to", "")), [hours, setHours] = useState("");
  useEffect(function(){ setY(undefined); findRow("yachts", id).then(setY, function(){ setY(null); }); }, [id]);
  var back = {href:"/catalog/yachts", label:"All yachts"};
  if(y === undefined) return <DetailState loading/>;
  if(!y) return <DetailState title="Yacht not found" text="This yacht is not in the list. Browse the others, or ask Alfred about it." back={back} seo={{title:"Yacht Not Found | Alfred Concierge", description:"This yacht is not currently listed. Browse Alfred's yacht catalog.", path:"/catalog/yachts/" + id, noindex:true}}/>;
  var p = yachtPrices(y), h6 = Number(y.price_6hr || y.price_weekday_6hr) || 0, where = y.city ? " in " + y.city : "", photos = photosOf(y);
  var byHour = [["4", "4 hours", p.h4], ["6", "6 hours", h6 && yachtMoney(h6, y.city)], ["8", "8 hours", p.h8]].filter(function(x){ return x[2]; });
  var prices = byHour.map(function(x){ return [x[1], x[2]]; }).concat([["Day", p.day.replace(" / day", "")], ["Week", p.week.replace(" / week", "")]]).filter(function(x){ return x[1]; });
  var picked = byHour.filter(function(x){ return x[0] === hours; })[0], first = prices[0];
  if(y.city) back = {href:"/city/" + y.city.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "/yachts", label:y.city + " yachts"};
  var ask = "Hi Alfred, I'd like to charter the " + y.name + where + (from ? (to > from ? " from " + nice(from) + " to " + nice(to) : " on " + nice(from)) : "") + (picked ? " for " + picked[1] : "") + ". Could you confirm that it is free, what is included and the final price?";
  var has = cleanList(y.whats_included), not = cleanList(y.not_included), board = cleanList(y.amenities).filter(function(x){ return has.indexOf(x) === -1; });
  return <Detail name={y.name} photos={photos} crops={y.image_crops} back={back} kicker={[y.city, yachtLength(y), yachtGuests(y) && "up to " + yachtGuests(y) + " guests"].filter(Boolean).join(", ")}
    seo={{
      title:y.name + " Yacht Charter " + (y.city || "Miami") + " | Alfred",
      description:"View " + y.name + " charter details in " + (y.city || "the listed destination") + " and request current availability, inclusions and final terms through Alfred Concierge.",
      image:photos[0], path:"/catalog/yachts/" + (y.slug || id), jsonLd:yachtJsonLd(Object.assign({}, y, {rating:undefined}), y.slug || id)
    }}
    say={tidy(y.description) || "Ask Alfred for a day on " + y.name + where + "."}
    request={{
      title:"Request this yacht", href:askUrl(ask), label:"Check this yacht",
      price:picked ? picked[2] : first ? first[1] : "", priceNote:picked ? "for " + picked[1] + ", listed price" : first ? "for " + (first[0] === "Day" ? "a day" : first[0] === "Week" ? "a week" : first[0]) + ", listed price" : "Price on request. Alfred asks the owner for your date.",
      fields:<>
        {byHour.length ? <DateField label="Date" value={from} onChange={setFrom}/>
          : <DatePair a={{label:"From", value:from, onChange:function(v){ setFrom(v); if(to && to < v) setTo(""); }}} b={{label:"To", value:to, min:from ? addDays(from, 0) : undefined, onChange:setTo}}/>}
        {byHour.length > 1 && <Choice long label="How long" value={hours} onChange={setHours} options={byHour}/>}
      </>,
      foot:"Opens WhatsApp with your request written. Alfred checks the date and the final price before you pay."
    }}
    similar={{table:"yachts", id:y.id, city:y.city, title:"More yachts in " + y.city, href:back.href, card:yachtCard}} end={"Go out on the " + y.name}>
    {prices.length > 0 && <Section title="Prices"><Rows rows={prices}/>{not.length > 0 && <p className="dx-after">Not included: {not.join(", ")}.</p>}</Section>}
    {has.length > 0 && <Section title="Included"><Ticks items={has}/></Section>}
    <Section title="The boat"><Rows rows={[["Length", yachtLength(y)], ["Guests", yachtGuests(y) && "Up to " + yachtGuests(y)], ["Builder", y.builder || y.brand], ["Year", y.year_built], ["Cabins", y.cabins], ["Crew", y.crew], ["Leaves from", y.location || y.city], ["Deposit", Number(y.security_deposit) > 0 && yachtMoney(y.security_deposit, y.city)], [prices.length ? "" : "Not included", prices.length ? "" : not.join(", ")]]}/></Section>
    {board.length > 0 && <Section title="On board"><Ticks items={board}/></Section>}
  </Detail>;
}
