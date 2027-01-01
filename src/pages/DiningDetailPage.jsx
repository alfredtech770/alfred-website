import { sureCuisine } from "../data/cuisines";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Detail, { DetailState, DatePair, Choice, Section, Rows, nice } from "../components/Detail";
import { diningCard } from "../components/CatalogCards";
import { restaurantJsonLd } from "../lib/jsonld";
import { askUrl } from "../lib/siteMedia";
import { tableFaqs, lastMinuteGuide, walkInWords } from "../lib/tables.mjs";
import { factsFor, factFaqs } from "../lib/pageFacts.mjs";
import { chosen } from "../lib/trip";
import { findRow, photosOf, hoursRows, priceSigns, sentence, tidy, schemaRow } from "../lib/catalogData";

var GUESTS = ["1","2","3","4","5","6","7","8+"];
function openRows(r){
  var week = [r.hours_dinner, r.opening_hours].filter(function(t){ return / · |\n/.test(t || ""); })[0];
  if(week) return hoursRows(week);
  var meals = [["Lunch", r.hours_lunch], ["Dinner", r.hours_dinner]].filter(function(x){ return x[1]; }).map(function(x){ var h = hoursRows(x[1])[0]; return h && [x[0], h[1]]; }).filter(Boolean);
  if(meals.length && r.hours_closed && !/^(none|open)/i.test(r.hours_closed)) meals.push(["Closed", r.hours_closed.replace(/([a-z])-([A-Z])/g, "$1 to $2")]);
  return meals.length ? meals : hoursRows(r.opening_hours);
}

export default function DiningDetailPage(){
  var {slug} = useParams();
  var [r, setR] = useState(undefined);
  var [date, setDate] = useState(chosen("date", "")), [time, setTime] = useState(""), [guests, setGuests] = useState(chosen("guests", "", GUESTS));
  useEffect(function(){ setR(undefined); findRow("restaurants", slug).then(setR, function(){ setR(null); }); }, [slug]);
  var back = {href:"/catalog/dining", label:"All restaurants"};
  if(r === undefined) return <DetailState loading/>;
  if(!r) return <DetailState title="Restaurant not found" text="This restaurant is not in the list. Browse the others, or ask Alfred about it." back={back} seo={{title:"Restaurant Not Found | Alfred Concierge", description:"This restaurant is not currently listed. Browse Alfred's curated dining catalog.", path:"/catalog/dining/" + slug, noindex:true}}/>;
  var walkIn = r.booking_platform === "walk_in" && !r.reservation_required, where = r.city ? " in " + r.city : "";
  var photos = photosOf(r), hours = openRows(r), full = tableFaqs(r), known = factsFor(r), faqs = factFaqs(r).concat(full), guide = lastMinuteGuide(r.city);
  var text = tidy(r.description), note = tidy(r.alfred_note);
  if(r.city) back = {href:"/catalog/dining?city=" + encodeURIComponent(r.city), label:r.city + " restaurants"};
  /* Only what the visitor chose goes into the message. */
  var ask = walkIn ? "Hi Alfred, I'd like to go to " + r.name + where + ". When is the best time?"
    : "Hi Alfred, I'd like a table at " + r.name + where + (date ? " on " + nice(date) : "") + (time ? " at " + time : "") + (guests ? " for " + guests + (guests === "1" ? " person" : " people") : "") + ". Could you check if it is possible?";
  return <Detail name={r.name} photos={photos} crops={r.image_crops} back={back} kicker={["Restaurant", r.city].filter(Boolean).join(", ")}
    seo={{
      title:known ? known.title : tidy(r.name) + " " + (r.city || "") + (walkIn ? ": " + walkInWords(r) + " | Alfred" : full.length ? ": Reservations, Last Minute Tables | Alfred" : ": Reservations and Hours | Alfred"),
      description:known ? known.description : walkIn ? r.name + where + ": opening hours, address and the best time to walk in. Tips from Alfred Concierge." : "Request a table at " + r.name + where + " through Alfred Concierge. View cuisine, location and venue details, then confirm date, time and party size.",
      image:photos[0], path:"/catalog/dining/" + slug, jsonLd:restaurantJsonLd(Object.assign(schemaRow(r), {walk_in:walkIn, description:r.description || r.name + where, rating:undefined}), slug)
    }}
    say={text || note || "Ask Alfred for a table at " + r.name + where + "."} more={text ? note : ""}
    request={{
      title:walkIn ? "No booking needed" : "Request a table", href:askUrl(ask), label:walkIn ? "Ask for the best time" : "Request this table",
      priceNote:walkIn ? "This place takes guests as they come. Alfred can tell you when it is quiet." : "",
      fields:walkIn ? null : <>
        <DatePair a={{label:"Date", value:date, onChange:setDate}} b={{label:"Time", type:"time", value:time, onChange:setTime}}/>
        <Choice label="Guests" value={guests} onChange={setGuests} options={GUESTS}/>
      </>
    }}
    similar={{table:"restaurants", id:r.id, city:r.city, title:"More in " + r.city, href:back.href, card:diningCard}}
    end={walkIn ? "Ask about " + r.name : "Get a table at " + r.name}>
    <Section title="Details"><Rows rows={[["Cuisine", sureCuisine(r)], ["Price", priceSigns(r.price_level)], ["Address", r.address !== r.city && r.address], ["Dress code", sentence(String(r.dress_code || "").replace(/_/g, " "))], ["Kosher", r.kosher ? "Yes" : ""]]}/></Section>
    {hours.length > 0 && <Section title="Opening hours"><Rows rows={hours}/><p className="dx-after">Hours can change with the season. Alfred checks them with your request.</p></Section>}
    {faqs.length > 0 && <Section title={known ? "Good to know" : "When it is full"}><div className="dx-qa">{faqs.map(function(f, i){ return <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>; })}</div>
      {guide && full.length > 0 && <a className="dx-guide" href={guide}>Last minute tables in {r.city}</a>}</Section>}
    {known && known.fr && <Section title="En français"><p className="dx-fr" lang="fr">{known.fr}</p></Section>}
  </Detail>;
}
