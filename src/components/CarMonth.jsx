import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Photo from "./Photo";
import { smallImage, askUrl } from "../lib/siteMedia";
import { carFrame } from "../data/carFraming";
import RangeCalendar, { sayDate, addDays, daysBetween, today } from "./RangeCalendar";
import { carTitle, carPath, usd, rateFor, totalFor, bodyOf } from "../lib/carMonth.mjs";

var LENGTHS = [[7, "1 week"], [14, "2 weeks"], [30, "1 month"], [90, "3 months"]];
var BODIES = [["", "All cars"], ["SUV", "SUVs"], ["Convertible", "Convertibles"], ["Coupe", "Coupes"], ["Sedan", "Sedans"]];

export function daysOf(trip){ return daysBetween(trip.from, trip.to) || trip.len; }
export function sayDays(n){ return n + (n === 1 ? " day" : " days"); }
/* The chosen dates follow the client to the page of each car. */
export function carLink(c, trip){ return carPath(c) + "?city=" + encodeURIComponent(c.city) + (trip.from && trip.to ? "&from=" + trip.from + "&to=" + trip.to : ""); }
export function tripAsk(trip){
  return trip.from && trip.to ? "Hi Alfred, I'd like to rent a car in Miami from " + sayDate(trip.from) + " to " + sayDate(trip.to) + " (" + sayDays(daysOf(trip)) + "). Car: , delivery address: "
    : "Hi Alfred, I'd like to rent a car in Miami for " + sayDays(trip.len) + ". Car: , start date: , delivery address: ";
}

/* What a client may type: 2/1/2027, 2/1, Feb 1, 1 February 2027 or 2027-02-01. Without a year, the next such day. */
var NAMES = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
export function readDate(text){
  var t = String(text || "").toLowerCase().replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+/, "").replace(/,/g, " ").trim(), m, y, mo, d;
  if((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))){ y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if((m = t.match(/^(\d{1,2})[\/.\- ](\d{1,2})(?:[\/.\- ](\d{2}|\d{4}))?$/))){ mo = +m[1]; d = +m[2]; y = +m[3] || 0; if(mo > 12){ d = +m[1]; mo = +m[2]; } }
  else if((m = t.match(/^([a-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s+(\d{4}))?$/))){ mo = NAMES.indexOf(m[1].slice(0, 3)) + 1; d = +m[2]; y = +m[3] || 0; }
  else if((m = t.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,})\.?(?:\s+(\d{4}))?$/))){ mo = NAMES.indexOf(m[2].slice(0, 3)) + 1; d = +m[1]; y = +m[3] || 0; }
  if(!mo || !d || mo > 12) return "";
  if(y && y < 100) y += 2000;
  function make(year){ var x = new Date(Date.UTC(year, mo - 1, d, 12)); return x.getUTCDate() === d ? x.toISOString().slice(0, 10) : ""; }
  if(y) return make(y);
  var now = today(), v = make(+now.slice(0, 4)); return v && v > now ? v : make(+now.slice(0, 4) + 1);
}

function DateBox({label, value, on, onOpen, onDate, min}){
  var [text, setText] = useState(null), [bad, setBad] = useState(false), id = "cs-" + label.replace(/ /g, "");
  function done(){
    if(text === null) return;
    var d = readDate(text), ok = d && d >= min && d <= addDays(today(), 541);
    if(!text.trim() || ok){ setBad(false); if(ok && d !== value) onDate(d); } else setBad(true);
    setText(null);
  }
  return <div className={"cs-box" + (on ? " on" : "") + (bad ? " bad" : "")}>
    <label htmlFor={id}>{label}</label>
    <input id={id} type="text" autoComplete="off" placeholder="Add a date" value={text === null ? (value ? sayDate(value) : "") : text}
      inputMode={typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer:coarse)").matches ? "none" : undefined}
      onFocus={function(e){ onOpen(); e.target.select(); }} onClick={onOpen} onChange={function(e){ setText(e.target.value); setBad(false); }} onBlur={done}
      onKeyDown={function(e){ if(e.key === "Enter"){ e.preventDefault(); done(); } }} aria-invalid={bad || undefined} aria-describedby={bad ? id + "-e" : undefined}/>
    {bad && <p id={id + "-e"} role="alert">{label === "Return" ? "Choose a day after the pick up" : "Try 2/1/2027 or Feb 1"}</p>}
  </div>;
}

/* The search line, like a car rental site: two dates you can type or pick, then the cars. It stays on screen while the list scrolls. */
export function CarSearch({rows, trip, onTrip}){
  var [open, setOpen] = useState(""), [turn, setTurn] = useState(0), box = useRef(null), days = daysOf(trip), set = trip.from && trip.to;
  useEffect(function(){
    if(!open) return;
    function out(e){ if(!box.current.contains(e.target)) setOpen(""); }
    function key(e){ if(e.key === "Escape") setOpen(""); }
    document.addEventListener("pointerdown", out); window.addEventListener("keydown", key);
    return function(){ document.removeEventListener("pointerdown", out); window.removeEventListener("keydown", key); };
  }, [open]);
  /* The calendar must fit on the screen: bring the line up when it opens too low. */
  useEffect(function(){
    if(!open) return;
    var t = setTimeout(function(){
      var pop = box.current && box.current.querySelector(".cs-pop"); if(!pop) return;
      var over = pop.getBoundingClientRect().bottom - window.innerHeight + 16, room = box.current.getBoundingClientRect().top - 90;
      if(over > 0 && room > 0) window.scrollBy({top:Math.min(over, room), behavior:"smooth"});
    }, 60);
    return function(){ clearTimeout(t); };
  }, [!!open]);
  function show(){ setOpen(""); var el = document.getElementById("prices"); if(el) window.scrollTo({top:el.getBoundingClientRect().top + window.scrollY - 170, behavior:"smooth"}); }
  /* Typed dates and the length buttons bring the calendar to the right month; a click in it never moves it. */
  function jump(t){ onTrip(t); setTurn(turn + 1); }
  function start(d){ jump({from:d, to:trip.to && trip.to > d ? trip.to : addDays(d, trip.len), len:trip.len}); }
  function stop(d){ jump({from:trip.from || addDays(d, -trip.len), to:d, len:trip.len}); }
  var first = addDays(today(), 1);
  return <div className="cs" ref={box}><div className="cs-in">
    <div className="cs-bar" role="search" aria-label="Find a car for your dates">
      <div className="cs-box city"><span>City</span><b>Miami</b></div>
      <DateBox key={"a" + trip.from} label="Pick up" value={trip.from} min={first} on={open === "from"} onOpen={function(){ setOpen("from"); }} onDate={start}/>
      <DateBox key={"b" + trip.to + trip.from} label="Return" value={trip.to} min={addDays(trip.from || first, 1)} on={open === "to"} onOpen={function(){ setOpen("to"); }} onDate={stop}/>
      <button type="button" className="go" onClick={show}>Show cars</button>
    </div>
    {open && <div className="cs-pop" data-lenis-prevent>
      <div className="cs-len" role="group" aria-label="How long">{LENGTHS.map(function(x){ return <button key={x[0]} type="button" aria-pressed={days === x[0]} onClick={function(){ var a = trip.from || first; jump({from:a, to:addDays(a, x[0]), len:x[0]}); }}>{x[1]}</button>; })}</div>
      <RangeCalendar key={turn} from={trip.from} to={trip.to} onChange={function(a, b){ onTrip({from:a, to:b, len:trip.len}); setOpen(b ? "from" : "to"); }}/>
      <div className="cs-end"><p>{set ? <><b>{sayDays(days)}</b>, {sayDate(trip.from)} to {sayDate(trip.to)}</> : trip.from ? "Now choose the return day" : "Choose the pick up day"}</p>
        {trip.from && <button type="button" onClick={function(){ jump({from:"", to:"", len:30}); setOpen("from"); }}>Clear</button>}
        <button type="button" className="go" onClick={show}>{rows.length ? "Show " + rows.length + " cars" : "Show cars"}</button></div>
    </div>}
  </div></div>;
}

var SORTS = {best:["Recommended", function(a, b, n, show){ function at(c){ var i = show.indexOf(carPath(c).split("/").pop()); return i < 0 ? 99 : i; } return at(a) - at(b) || totalFor(a, n) - totalFor(b, n); }], low:["Lowest price", function(a, b, n){ return totalFor(a, n) - totalFor(b, n); }], high:["Highest price", function(a, b, n){ return totalFor(b, n) - totalFor(a, n); }], power:["Most powerful", function(a, b){ return (b.hp || 0) - (a.hp || 0); }]};
/* The label on a photo: the lowest price of each type, worked out from the prices on the page. */
function marksFor(rows, days){
  var out = {}; if(!rows.length) return out;
  BODIES.slice(1).forEach(function(b){ var low = rows.filter(function(c){ return bodyOf(c) === b[0]; }).sort(function(x, y){ return totalFor(x, days) - totalFor(y, days); })[0]; if(low) out[low.id] = "Lowest price"; });
  return out;
}
/* One picture: the photo melts into a dark, blurred copy of itself, with the words on top. The car is never cut:
   a photo in another shape than 16:9 loses only empty space, or is shown whole. */
function CarCard({car, trip, days, mark}){
  var [shape, setShape] = useState(0), at = carFrame(car.hero_image_url), odd = !at && shape && Math.abs(shape - 16 / 9) > .05, src = smallImage(car.hero_image_url, 900);
  return <Link className="cr-card" to={carLink(car, trip)}>
    <span className="glow" aria-hidden="true" style={{backgroundImage:"url(\"" + smallImage(car.hero_image_url, 200) + "\")"}}/>
    <span className={"ph" + (odd ? " odd" : "")}><Photo onSize={setShape} style={at ? {objectPosition:at} : undefined} src={src} full={car.hero_image_url} alt={carTitle(car) + " to rent in Miami"}/></span>
    <h3>{carTitle(car)}</h3>
    <span className="tags">{[bodyOf(car), car.seats && car.seats + " seats", car.hp && car.hp + " hp"].filter(Boolean).map(function(t){ return <span key={t}>{t}</span>; })}</span>
    <span className="end">{mark && <span className="mark">{mark}</span>}
      <span className="ok">No down payment</span>
      <span className="pr"><b>{usd(rateFor(car, days))}</b><strong>/day</strong> <span>{usd(totalFor(car, days))} for {sayDays(days)}</span></span></span>
  </Link>;
}
export function CarResults({rows, show, trip, onTrip}){
  var [body, setBody] = useState(""), [brand, setBrand] = useState(""), [sort, setSort] = useState("best"), [n, setN] = useState(12), days = daysOf(trip), set = trip.from && trip.to;
  var brands = Array.from(new Set(rows.map(function(c){ return c.brand; }).filter(Boolean))).sort();
  var list = rows.filter(function(c){ return (!body || bodyOf(c) === body) && (!brand || c.brand === brand); }).sort(function(a, b){ return SORTS[sort][1](a, b, days, show || []) || carTitle(a).localeCompare(carTitle(b)); });
  /* The price per day drops at 30 days, so a slightly shorter rental can cost more than a month. */
  var better = set && days > 7 && days < 30 ? rows.filter(function(c){ return totalFor(c, 30) < totalFor(c, days); }).length : 0;
  var marks = marksFor(rows, days);
  function pick(f){ return function(v){ f(v); setN(12); }; }
  return <section className="cr" id="prices" aria-labelledby="cr-h">
    <div className="cr-top"><div><h2 id="cr-h" aria-live="polite">{list.length} {list.length === 1 ? "car" : "cars"} for {sayDays(days)}</h2>
      <p>{set ? sayDate(trip.from) + " to " + sayDate(trip.to) + ". " : "Add your dates to see the exact price. "}Alfred confirms that your car is free before you pay.</p></div></div>
    <div className="cr-tools"><div className="cr-types" role="group" aria-label="Type of car">{BODIES.map(function(x){ return <button key={x[1]} type="button" aria-pressed={body === x[0]} onClick={function(){ pick(setBody)(x[0]); }}>{x[1]}</button>; })}</div>
      <label><span className="lx-sr">Maker</span><select value={brand} onChange={function(e){ pick(setBrand)(e.target.value); }}><option value="">All makers</option>{brands.map(function(b){ return <option key={b}>{b}</option>; })}</select></label>
      <label><span className="lx-sr">Sort by</span><select value={sort} onChange={function(e){ pick(setSort)(e.target.value); }}>{Object.keys(SORTS).map(function(k){ return <option key={k} value={k}>{SORTS[k][0]}</option>; })}</select></label></div>
    {better > rows.length / 2 && <div className="cr-tip"><p>A full month costs less than {sayDays(days)} on {better} of our {rows.length} cars.</p><button type="button" onClick={function(){ onTrip({from:trip.from, to:addDays(trip.from, 30), len:30}); }}>Change to 30 days</button></div>}
    <div className="cr-grid">{list.slice(0, n).map(function(c){
      return <CarCard key={c.id} car={c} trip={trip} days={days} mark={marks[c.id]}/>; })}</div>
    {!list.length && <p className="cr-none">No car matches. Choose another type or maker, or ask Alfred on WhatsApp.</p>}
    {list.length > n && <div className="cr-more"><button type="button" onClick={function(){ setN(n + 12); }}>Show more cars</button></div>}
  </section>;
}

/* Under the cars: three short steps, the questions closed, and the other Miami car pages. */
var STEPS = [["Choose", "Pick your dates and your car."], ["Confirm", "Alfred checks the car and sends the full price."], ["Drive", "Pick it up, or have it delivered to your home or hotel."]];
function shortName(l){ var n = l.replace(/ Rental in Miami$| in Miami$/, ""); return {"Exotic Car":"Exotic cars", "Exotic & Luxury Car":"Exotic cars", "Convertible Car":"Convertibles", "Yacht Rental Prices":"Yachts"}[n] || n; }
export function CarAfter({faqs, related, ask, steps, more, t}){
  var [all, setAll] = useState(false);
  return <div className="ca">
    {!(t && !steps) && <ol className="ca-steps" aria-label={t ? t.how : "How it works"}>{(steps || STEPS).map(function(x, i){ return <li key={x[0]}><i aria-hidden="true">{i + 1}</i><h3>{x[0]}</h3><p>{x[1]}</p></li>; })}</ol>}
    <section className="ca-faq" aria-labelledby="ca-q">
      <div><h2 id="ca-q">{t ? t.questions : "Questions"}</h2><a href={askUrl(ask)} target="_blank" rel="noopener noreferrer">{t ? t.ask : "Ask Alfred on WhatsApp"}</a></div>
      <div>{faqs.map(function(f, i){ return <details key={f.q} hidden={!all && i > 5}><summary>{f.q}</summary><p>{f.a}</p></details>; })}
        {!all && faqs.length > 6 && <button type="button" onClick={function(){ setAll(true); }}>{t ? t.all(faqs.length) : "Show all " + faqs.length + " questions"}</button>}</div>
    </section>
    {related && related.length > 0 && <nav className="ca-more" aria-label={more || "More cars in Miami"}><h2>{more || "More in Miami"}</h2><div>{related.map(function(r){ return <Link key={r.href} to={r.href}>{shortName(r.label)}</Link>; })}</div></nav>}
  </div>;
}
