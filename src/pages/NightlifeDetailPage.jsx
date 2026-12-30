import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Detail, { DetailState, DateField, Choice, Section, Rows, nice } from "../components/Detail";
import { clubCard } from "../components/CatalogCards";
import { nightclubJsonLd } from "../lib/jsonld";
import { askUrl } from "../lib/siteMedia";
import { factsFor, factFaqs } from "../lib/pageFacts.mjs";
import { chosen } from "../lib/trip";
import { findRow, photosOf, hoursRows, priceSigns, sentence, tidy, clubType, cleanList, schemaRow } from "../lib/catalogData";

var GROUP = ["2","4","6","8","10+"];
export default function NightlifeDetailPage(){
  var {slug} = useParams();
  var [r, setR] = useState(undefined);
  var [date, setDate] = useState(chosen("date", "")), [guests, setGuests] = useState(chosen("guests", "", GROUP)), [want, setWant] = useState("");
  useEffect(function(){ setR(undefined); findRow("nightclubs", slug).then(setR, function(){ setR(null); }); }, [slug]);
  var back = {href:"/catalog/nightlife", label:"All nightlife"};
  if(r === undefined) return <DetailState loading/>;
  if(!r) return <DetailState title="Venue not found" text="This venue is not in the list. Browse the others, or ask Alfred about it." back={back} seo={{title:"Venue Not Found | Alfred Concierge", path:"/catalog/nightlife/" + slug, noindex:true}}/>;
  var where = r.city ? " in " + r.city : "", photos = photosOf(r), hours = hoursRows(r.opening_hours), kind = clubType(r.category) || "Venue", known = factsFor(r), faqs = factFaqs(r);
  if(r.city) back = {href:"/catalog/nightlife?city=" + encodeURIComponent(r.city), label:r.city + " nightlife"};
  var ask = "Hi Alfred, I'd like " + (want === "Guest list" ? "to get on the guest list" : want === "Table" ? "a table" : "to go out") + " at " + r.name + where + (date ? " on " + nice(date) : "") + (guests ? " for " + guests + " people" : "") + ". Could you tell me what is possible and the price?";
  return <Detail name={r.name} photos={photos} crops={r.image_crops} back={back} kicker={[kind, r.city].filter(Boolean).join(", ")}
    seo={{
      title:known ? known.title : r.name + " " + (r.city || "") + " — Table Booking & Guest List | Alfred",
      description:known ? known.description : "View " + r.name + where + " and request current table, bottle-service or guest-list options through Alfred Concierge.",
      image:photos[0] || "/og-nightlife.jpg", path:"/catalog/nightlife/" + slug,
      jsonLd:nightclubJsonLd(Object.assign(schemaRow(r), {imgs:photos, description:r.description || kind + where + ".", hours:undefined, rating:undefined}), slug)
    }}
    say={tidy(r.description) || "Ask Alfred what " + r.name + where + " can offer for your night."}
    request={{
      title:"Request a night", href:askUrl(ask), label:"Request this venue", priceNote:"Table and entry prices change with the night. Alfred asks the venue for yours.",
      fields:<>
        <DateField label="Night" value={date} onChange={setDate}/>
        <Choice label="Group size" value={guests} onChange={setGuests} options={GROUP}/>
        <Choice label="You want" value={want} onChange={setWant} options={["Table", "Guest list"]}/>
      </>
    }}
    similar={{table:"nightclubs", id:r.id, city:r.city, title:"More in " + r.city, href:back.href, card:clubCard}} end={"Go to " + r.name}>
    <Section title="Details"><Rows rows={[["Type", kind], ["Price", priceSigns(r.price_level)], ["Address", r.address !== r.city && r.address], ["Music", r.music || cleanList(r.tags).join(", ")], ["Entry", r.entry_type], ["Dress code", sentence(String(r.dress_code || "").replace(/_/g, " "))], ["Age", r.age_policy]].map(function(x){ return [x[0], tidy(x[1] || "")]; })}/></Section>
    {hours.length > 0 && <Section title="Opening hours"><Rows rows={hours}/><p className="dx-after">Hours can change with the season and the event. Alfred checks them with your request.</p></Section>}
    {faqs.length > 0 && <Section title="Good to know"><div className="dx-qa">{faqs.map(function(f, i){ return <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>; })}</div></Section>}
    {known && known.fr && <Section title="En français"><p className="dx-fr" lang="fr">{known.fr}</p></Section>}
  </Detail>;
}
