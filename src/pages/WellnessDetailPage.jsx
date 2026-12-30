import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Detail, { DetailState, DateField, Choice, Section, Rows, Ticks, nice } from "../components/Detail";
import { spaCard } from "../components/CatalogCards";
import { spaJsonLd } from "../lib/jsonld";
import { askUrl } from "../lib/siteMedia";
import { chosen } from "../lib/trip";
import { findRow, photosOf, priceSigns, sentence, tidy, spaType, cleanList, schemaRow } from "../lib/catalogData";

var TIMES = ["Morning","Afternoon","Evening"];
export default function WellnessDetailPage(){
  var {slug} = useParams();
  var [r, setR] = useState(undefined);
  var [date, setDate] = useState(chosen("date", "")), [time, setTime] = useState(chosen("time", "", TIMES)), [people, setPeople] = useState("");
  useEffect(function(){ setR(undefined); findRow("wellness", slug).then(setR, function(){ setR(null); }); }, [slug]);
  var back = {href:"/catalog/wellness", label:"All wellness"};
  if(r === undefined) return <DetailState loading/>;
  if(!r) return <DetailState title="Place not found" text="This place is not in the list. Browse the others, or ask Alfred about it." back={back} seo={{title:"Venue Not Found | Alfred Concierge", path:"/catalog/wellness/" + slug, noindex:true}}/>;
  var where = r.city ? " in " + r.city : "", photos = photosOf(r), kind = sentence(r.type) || spaType(r), has = cleanList(r.amenities), tags = cleanList(r.tags);
  if(r.city) back = {href:"/catalog/wellness?city=" + encodeURIComponent(r.city), label:r.city + " wellness"};
  var ask = "Hi Alfred, I'd like to book " + r.name + where + (date ? " on " + nice(date) : "") + (time ? " in the " + time.toLowerCase() : "") + (people ? " for " + people + (people === "1" ? " person" : " people") : "") + ". Could you check the times and the price?";
  return <Detail name={r.name} photos={photos} crops={r.image_crops} back={back} kicker={[kind, r.city].filter(Boolean).join(", ")}
    seo={{
      title:(r.city && r.name.toLowerCase().indexOf(r.city.toLowerCase()) < 0 ? r.name + " " + r.city : r.name) + " — Booking, Prices & Classes | Alfred",
      description:"View " + r.name + where + " and request current treatment times, pricing and availability through Alfred Concierge.",
      image:photos[0] || "/og-wellness.jpg", path:"/catalog/wellness/" + slug,
      jsonLd:spaJsonLd(Object.assign(schemaRow(r), {description:r.description || kind + where + ".", rating:undefined}), slug)
    }}
    say={tidy(r.description) || "Ask Alfred for a time at " + r.name + where + "."}
    request={{
      title:"Request a session", href:askUrl(ask), label:"Request this session", priceNote:"Alfred confirms the time and the price before you pay.",
      fields:<>
        <DateField label="Date" value={date} onChange={setDate}/>
        <Choice label="Time of day" value={time} onChange={setTime} options={TIMES}/>
        <Choice label="People" value={people} onChange={setPeople} options={["1","2","3","4+"]}/>
      </>
    }}
    similar={{table:"wellness", id:r.id, city:r.city, title:"More in " + r.city, href:back.href, card:spaCard}} end={"Book " + r.name}>
    <Section title="Details"><Rows rows={[["Type", kind], ["Price", priceSigns(r.price_level)], ["Address", r.address !== r.city && r.address], ["Session", r.duration], ["Known for", tags.join(", ")]]}/></Section>
    {has.length > 0 && <Section title="On site"><Ticks items={has}/></Section>}
  </Detail>;
}
