/* Parts of the private jet pages: the request line, the routes, the sizes and the empty legs. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { askUrl } from "../lib/siteMedia";
import Roll from "./Roll";
import { addDays, sayDate, today } from "./RangeCalendar";
import { ROUTES, SIZES, PRICE_NOTE, LEG_COLUMNS, usd, legNear, legCode, legDay, legAsk, sortLegs } from "../lib/jets.mjs";
import "./jets.css";

var TOWNS = Array.from(new Set(ROUTES.reduce(function(l, r){ return l.concat([r.from, r.to]); }, ["Geneva", "Milan", "Monaco", "Cannes", "Chicago", "Houston", "Dallas", "Boston", "Washington", "Tulum", "Riyadh"]))).sort();

/* One line, as on a flight search: it opens WhatsApp with the whole request written. */
export function JetSearch({from, to}){
  var [a, setA] = useState(from || ""), [b, setB] = useState(to || ""), [day, setDay] = useState(""), [back, setBack] = useState(""), [pax, setPax] = useState(4);
  var min = today();
  var ask = "Hi Alfred, I'd like a private jet" + (a.trim() ? " from " + a.trim() : "") + (b.trim() ? " to " + b.trim() : "") + (day ? " on " + sayDate(day) : "") + (back ? ", back on " + sayDate(back) : "") + ", " + pax + (pax === 1 ? " passenger" : " passengers") + ". Could you send me the aircraft and the full price?";
  return <div className="js" role="search" aria-label="Ask for a private jet"><div className="js-bar">
    <label><span>From</span><input value={a} list="js-towns" autoComplete="off" placeholder="City or airport" onChange={function(e){ setA(e.target.value); }}/></label>
    <label><span>To</span><input value={b} list="js-towns" autoComplete="off" placeholder="City or airport" onChange={function(e){ setB(e.target.value); }}/></label>
    <label className={day ? undefined : "no"}><span>Leave</span><input type="date" value={day} min={min} max={addDays(min, 540)} onChange={function(e){ setDay(e.target.value); if(back && back < e.target.value) setBack(""); }}/></label>
    <label className={back ? undefined : "no"}><span>Return</span><input type="date" value={back} min={day || min} max={addDays(min, 540)} onChange={function(e){ setBack(e.target.value); }}/></label>
    <div className="n"><span>Passengers</span><div><button type="button" aria-label="One less" disabled={pax < 2} onClick={function(){ setPax(pax - 1); }}>−</button><b aria-live="polite">{pax}</b><button type="button" aria-label="One more" disabled={pax > 18} onClick={function(){ setPax(pax + 1); }}>+</button></div></div>
    <a className="go" href={askUrl(ask)} target="_blank" rel="noopener noreferrer">Get a price</a>
    <datalist id="js-towns">{TOWNS.map(function(t){ return <option key={t} value={t}/>; })}</datalist>
  </div></div>;
}

function Path(){
  return <svg className="arc" viewBox="0 0 320 96" fill="none" aria-hidden="true">
    <path className="dots" d="M14 84Q160-26 306 84"/><path className="line" pathLength="1" d="M14 84Q160-26 306 84"/>
    <circle cx="14" cy="84" r="4"/><circle cx="306" cy="84" r="4"/>
    <path className="plane" d="M9 0 1-2.200-3-9h-2.600l1.700 6.700-4 .3-1.800-2.400h-1.700L-10.600 0l-.8 4.400h1.700l1.800-2.400 4 .3L-5.600 9H-3l4-6.800L9 0Z"/></svg>;
}
export function RouteRoll({routes, title, lead}){
  return <section className="vc roll jr" aria-label={title}><div className="vc-head"><h2>{title}</h2>{lead && <p>{lead}</p>}</div>
    <Roll label={title} one="routes" kind="routes">{routes.map(function(r){
      return <article key={r.slug}><Link to={r.path} draggable="false">
        <span className="ends"><b>{r.a}</b><b>{r.b}</b></span><Path/>
        <h3>{r.from} <span>to</span> {r.to}</h3><p>{"About " + r.time}</p></Link></article>; })}</Roll></section>;
}
export function SizeRoll({sizes, title}){
  return <section className="vc roll jz" aria-label={title}><div className="vc-head"><h2>{title}</h2></div>
    <Roll label={title} one="sizes" kind="sizes">{(sizes || SIZES).map(function(s){
      return <article key={s.id}><h3>{s.name}</h3><p>{s.good}</p>
        <div className="seats" role="img" aria-label={"Up to " + s.seats + " passengers"}>{Array.from({length:16}, function(_, i){ return <i key={i} className={i < s.seats ? "on" : undefined}/>; })}</div>
        <dl><div><dt>Passengers</dt><dd>Up to {s.seats}</dd></div><div><dt>For example</dt><dd>{s.eg}</dd></div></dl>
        <p className="pr"><b>{usd(s.hour[0])} to {usd(s.hour[1])}</b> an hour</p></article>; })}</Roll>
    <p className="jz-note">{PRICE_NOTE}</p></section>;
}

/* ── empty legs: only what is in the table ── */
var kept = null;
export function useLegs(){
  var [legs, setLegs] = useState(kept);
  useEffect(function(){
    if(kept) return;
    var alive = true;
    supabase.from("empty_legs").select(LEG_COLUMNS).eq("is_active", true).gte("depart_date", today()).order("depart_date").limit(500).then(function(r){
      if(r.error) console.error("empty legs could not load:", r.error.message);
      else kept = r.data || [];
      if(alive) setLegs(kept || []);
    });
    return function(){ alive = false; };
  }, []);
  return legs;
}
export function LegCard({leg}){
  return <a className="jl" href={askUrl(legAsk(leg))} target="_blank" rel="noopener noreferrer">
    <span className="ends"><b>{legCode(leg.from_code, leg.from_iata)}</b><Path/><b>{legCode(leg.to_code, leg.to_iata)}</b></span>
    <h3>{leg.from_name} <span>to</span> {leg.to_name}</h3>
    <p className="d">{legDay(leg.depart_date)}{leg.duration ? ", " + leg.duration.replace(/(\d)([hm])/g, "$1 $2").replace(/ m$/, " min") : ""}</p>
    <p className="a">{[leg.aircraft, leg.seats && "up to " + leg.seats + " people"].filter(Boolean).join(", ")}</p>
    <span className="end"><span>{leg.price ? <><b>{usd(leg.price, leg.currency)}</b> whole aircraft</> : <b>Price on request</b>}</span><i>Ask</i></span>
  </a>;
}
export function LegRoll({city, title}){
  var legs = useLegs(), list = sortLegs((legs || []).filter(function(l){ return !city || legNear(l, city); })).slice(0, 12);
  if(!list.length) return null;
  return <section className="vc roll" aria-label={title}><div className="vc-head jl-head"><h2>{title}</h2><Link to="/catalog/empty-legs">See all</Link></div>
    <Roll label={title} one="flights" kind="legs">{list.map(function(l){ return <article key={l.id}><LegCard leg={l}/></article>; })}</Roll></section>;
}
/* The photo with the open door, and where it leads. */
export function LegBanner(){
  return <section className="vc" aria-label="Empty legs"><Link className="vc-car jb" to="/catalog/empty-legs"><span className="ph"><img src="/img/jet-door.webp" alt="Private jet on the ground with its door open" width="1400" height="788" loading="lazy"/></span>
    <span className="tx"><h2>Empty legs</h2><p>A jet flying home without passengers, for less than a normal charter.</p><i>See empty legs</i></span></Link></section>;
}
