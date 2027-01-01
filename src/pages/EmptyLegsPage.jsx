import { useState } from "react";
import SEOHead from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import { CatalogHero } from "../components/CatalogFrame";
import { AskButton, MessageBar, SiteFooter } from "../components/Site";
import { CarAfter } from "../components/CarMonth";
import { LegCard, RouteRoll, useLegs } from "../components/Jets";
import { LEGS_META, LEGS_LEAD, LEG_FAQS, LEG_STEPS, LEGAL, ROUTES, legNear, legCities, sortLegs } from "../lib/jets.mjs";

var ASK = "Hi Alfred, I'm looking for an empty leg. From: , to: , dates: , passengers: ";
var MORE = [["Private jets", "/catalog/jets"], ["Jets from Miami", "/city/miami/jets"], ["Jets from Paris", "/city/paris/jets"]].map(function(x){ return {label:x[0], href:x[1]}; });

export default function EmptyLegsPage(){
  var legs = useLegs(), [city, setCity] = useState(""), [n, setN] = useState(12);
  var cities = legCities(legs || []), list = sortLegs((legs || []).filter(function(l){ return !city || legNear(l, city); })), partner = (legs || []).some(function(l){ return l.source === "villiers"; });
  return <div className="al-root lx" style={{minHeight:"100vh"}}>
    <SEOHead title={LEGS_META.title} description={LEGS_META.description} path="/catalog/empty-legs" keepStatic/>
    <CatalogBrandNav ask={ASK}/>
    <main className="jp">
      <CatalogHero word="Empty legs" ratio={8.02} ratio2={4.45} photo="jet-door" pos="50% 50%" posTall="30% 50%" lead={LEGS_LEAD}/>
      <section className="vc" style={{minHeight:legs ? 0 : 420}}>
        {legs && (list.length ? <><h2>{legs.length} {legs.length === 1 ? "flight" : "flights"} listed now</h2>
          {cities.length > 1 && <div className="jl-tools" role="group" aria-label="City">{[""].concat(cities).map(function(c){ return <button key={c} type="button" aria-pressed={city === c} onClick={function(){ setCity(c); setN(12); }}>{c || "All"}</button>; })}</div>}
          <div className="jl-list">{list.slice(0, n).map(function(l){ return <LegCard key={l.id} leg={l}/>; })}</div>
          {list.length > n && <div className="cr-more"><button type="button" onClick={function(){ setN(n + 24); }}>Show more flights</button></div>}
          {partner && <p className="jl-src">Flights listed by Villiers, a charter broker. Alfred is an independent partner. A flight can sell or change at any time, so Alfred checks it before you pay.</p>}</>
        : <><h2>Tell Alfred your route</h2><p className="jl-none">Empty legs appear and sell within days. Send your route and your dates, with a day or two of margin, and Alfred asks the operators what is open.</p>
          <div style={{marginTop:26}}><AskButton ask={ASK}>Ask for an empty leg</AskButton></div></>)}
      </section>
      <RouteRoll title="Or charter your own flight" routes={ROUTES}/>
      <CarAfter faqs={LEG_FAQS} steps={LEG_STEPS} ask={ASK} related={MORE} more="More private flights"/>
      <p className="jlaw">{LEGAL}</p>
    </main>
    <SiteFooter/>
    <MessageBar ask={ASK}/>
  </div>;
}
