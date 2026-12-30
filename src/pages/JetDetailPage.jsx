import { useState } from "react";
import { useParams } from "react-router-dom";
import Detail, { DetailState, DateField, Choice, Section, Rows, nice } from "../components/Detail";
import { askUrl } from "../lib/siteMedia";
import { JETS } from "../data/jets";

var BASE = "https://alfredconcierge.app";
export default function JetDetailPage(){
  var {slug} = useParams(), j = JETS.filter(function(x){ return x.slug === slug; })[0];
  var [from, setFrom] = useState(""), [to, setTo] = useState(""), [date, setDate] = useState(""), [pax, setPax] = useState("");
  var back = {href:"/catalog/jets", label:"Private jets"};
  if(!j) return <DetailState title="Aircraft not found" text="Send Alfred your route instead. A licensed operator proposes the aircraft." back={back} seo={{title:"Aircraft Not Found | Alfred Concierge", path:"/catalog/jets/" + slug, noindex:true}}/>;
  var ask = "Hi Alfred, I'd like a quote for a " + j.name + (from.trim() ? " from " + from.trim() : "") + (to.trim() ? " to " + to.trim() : "") + (date ? " on " + nice(date) : "") + (pax ? " for " + pax + " passengers" : "") + ". Could you confirm the aircraft, the price and the terms?";
  return <Detail name={j.name} back={back} kicker={j.type}
    seo={{title:j.name + " Charter Requests | Alfred Concierge", description:"Request a charter quote for the " + j.name + ". Alfred confirms aircraft availability and final pricing.", path:"/catalog/jets/" + slug,
      jsonLd:{"@context":"https://schema.org", "@type":"BreadcrumbList", "itemListElement":[["Home", ""], ["Catalog", "/catalog"], ["Private Jets", "/catalog/jets"], [j.name, "/catalog/jets/" + slug]].map(function(x, i){ return {"@type":"ListItem", "position":i + 1, "name":x[0], "item":BASE + x[1]}; })}}}
    say={"Up to " + j.pax + " passengers and about " + j.range + " without a stop."} more="These are typical figures for this type. A licensed operator confirms the real aircraft, the full price and the terms for your flight."
    request={{title:"Ask for a quote", href:askUrl(ask), label:"Ask for a quote", fields:<>
      <div className="dx-field"><div className="dx-pair"><label><span>From</span><input className="dx-in" value={from} onChange={function(e){ setFrom(e.target.value); }} placeholder="City"/></label><label><span>To</span><input className="dx-in" value={to} onChange={function(e){ setTo(e.target.value); }} placeholder="City"/></label></div></div>
      <DateField label="Date" value={date} onChange={setDate}/>
      <Choice label="Passengers" value={pax} onChange={setPax} options={["2","4","6","8","10+"]}/>
    </>}} end="Where are you flying?">
    <Section title="Aircraft"><Rows rows={j.specs}/></Section>
    <Section title="Other types"><Rows rows={JETS.filter(function(x){ return x.type === j.type && x.slug !== slug; }).concat(JETS.filter(function(x){ return x.type !== j.type; })).slice(0, 5).map(function(x){ return [x.type, <a key={x.slug} href={"/catalog/jets/" + x.slug} style={{display:"inline-block", padding:"12px 0", margin:"-12px 0", textDecoration:"underline", textUnderlineOffset:4}}>{x.name}</a>]; })}/></Section>
  </Detail>;
}
