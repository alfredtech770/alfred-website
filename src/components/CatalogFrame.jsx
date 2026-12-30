/* One frame for every catalog list: photo opening, city names, filter line, photo grid, last call.
 * Every choice lives in the address, so a filtered list can be shared and the back button works. */
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { askUrl, smallImage, CITIES } from "../lib/siteMedia";
import { cropFor } from "../lib/imageCrop";
import { SiteFooter, MessageBar, Labels } from "./Site";
import { tidy } from "../lib/catalogData";
import Photo from "./Photo";
import RangeCalendar from "./RangeCalendar";
import CatalogSeoBody from "./CatalogSeoBody";
import "./home.css";
import "./catalog.css";

var STEP = 20;
var NAMES = CITIES.map(function(c){ return c.name; });

export function Arrow(){ return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>; }
export function Chevron(){ return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>; }

function DayIcon(){ return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 2.8v4M16 2.8v4M3.5 10h17"/></svg>; }
function FindIcon(){ return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>; }

/* ── data ─────────────────────────────────────────────────────── */
var kept = {};
/* Loads a whole table. Supabase answers with 1,000 rows at most, so longer tables come in parts. */
export function useRows(table, columns, map){
  var [rows, setRows] = useState(kept[table] || null), [failed, setFailed] = useState(false);
  useEffect(function(){
    if(kept[table]) return;
    var alive = true;
    function part(from){
      return supabase.from(table).select(columns).neq("is_active", false).order("is_featured", {ascending:false, nullsFirst:false}).order("name").order("id").range(from, from + 999)
        .then(function(res){ if(res.error) throw res.error; return res.data || []; });
    }
    (async function(){
      var all = [], more = await part(0);
      all = more;
      while(more.length === 1000){ more = await part(all.length); all = all.concat(more); }
      return all.map(map || function(r){ return r; }).filter(function(r){ return r.slug; });
    })().then(function(list){ kept[table] = list; if(alive) setRows(list); }, function(e){ console.error(table + " could not load:", e); if(alive){ setRows([]); setFailed(true); } });
    return function(){ alive = false; };
  }, [table]);
  return {rows:rows, failed:failed};
}
export function plain(v){ return String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
export function inCity(value, city){
  if(!city) return true;
  var a = plain(value), w = plain(city);
  return a === w || a.indexOf(w + " ") === 0 || a.indexOf(" " + w) !== -1;
}
/* Values that really occur, most common first. */
export function valuesOf(rows, get, byName){
  var n = {};
  rows.forEach(function(r){ [].concat(get(r) || []).forEach(function(v){ if(v) n[v] = (n[v] || 0) + 1; }); });
  return Object.keys(n).sort(byName ? undefined : function(a, b){ return n[b] - n[a] || a.localeCompare(b); });
}
export function dayFrom(offset){ var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); }
export function shortDay(v){ return v ? new Date(v + "T12:00:00").toLocaleDateString("en-US", {month:"short", day:"numeric"}) : ""; }

/* ── one photo ────────────────────────────────────────────────── */
export function Tile({img, crops, alt, name, meta, price, label, tag, big}){
  var wide = big ? 1280 : 900;
  return <>
    <span className="ph">
      <span>{img && <Photo src={smallImage(img, wide)} full={img} alt={alt} style={cropFor(crops, img)}/>}</span>
      <Labels label={label} tag={tag}/>
    </span>
    <div className={"cx-tx" + (typeof price === "string" ? " short" : "")}><h3>{tidy(name)}</h3>{price && <div className="p">{price}</div>}{meta && <div className="m">{meta}</div>}</div>
  </>;
}

/* ── opening ──────────────────────────────────────────────────── */
/* ratio: width of the word at 1px, so it always runs edge to edge. two/ratio2: phones, on two lines. */
export function CatalogHero({word, ratio, ratio2, photo, pos, posTall, lead, label, extra}){
  return <section className="cx-hero" style={pos ? {"--pos":pos, "--pos-tall":posTall || pos} : undefined}>
    <picture><source media="(max-width:700px),(max-aspect-ratio:1/1)" srcSet={"/img/" + photo + "-m.webp"}/><img src={"/img/" + photo + ".webp"} alt="" fetchpriority="high"/></picture>
    <div className="cx-hero-in"><div className="lx-wrap">
      <div className="cx-fit"><h1 className={"cx-word" + (ratio2 ? " two" : "")} style={{"--r":ratio, "--r2":ratio2}}>{word}</h1></div>
      <div className="cx-say"><p>{lead}</p>{label && <p className="lx-k">{label}</p>}</div>
      {extra}
    </div></div>
  </section>;
}
export function LastCall({title, ask, children}){
  return <section className="lx-wrap lx-end"><p className="lx-k">Start a request</p>
    <a href={askUrl(ask)} target="_blank" rel="noopener noreferrer"><h2>{title}</h2><Arrow/></a>
    <p>{children}</p></section>;
}

/* ── filter line ──────────────────────────────────────────────── */
function Chips({group, value, onPick}){
  return <div className="lx-chips">
    {!group.keep && <button type="button" aria-pressed={!value} onClick={function(){ onPick(""); }}>{group.any || "Any"}</button>}
    {group.options.map(function(o){
      return <button key={o.v} type="button" aria-pressed={value === o.v} onClick={function(){ onPick(o.v); }}>{o.l}{o.n ? <small>{o.n}</small> : null}</button>;
    })}
  </div>;
}
function Fields({when, params, set}){
  if(when.calendar) return <RangeCalendar from={params.get("from") || ""} to={params.get("to") || ""} onChange={function(a, b){ set({from:a, to:b}); }}/>;
  return <div className="cx-fields">{when.fields.map(function(f){
    var value = params.get(f.key) || f.start || "";
    if(f.options) return <div key={f.key}><p className="lx-k">{f.label}</p><Chips group={{options:f.options, any:"Not set", keep:!!f.start}} value={value} onPick={function(v){ var p = {}; p[f.key] = v; set(p); }}/></div>;
    var min = f.after ? params.get(f.after) || f.afterStart || dayFrom(0) : dayFrom(f.min || 0);
    return <label key={f.key}><span>{f.label}</span><input type="date" min={min} value={value}
      onChange={function(e){ var p = {}; p[f.key] = e.target.value; if(f.change) Object.assign(p, f.change(e.target.value, params)); set(p); }}/></label>;
  })}</div>;
}

export default function CatalogFrame(props){
  var {nav, seo, hero, category, one, many, rows, failed, cityKey = "city", cityOf, groups = [], sorts, when, tile, priceFor, ask, end, onShown, searchIn} = props;
  var [params, setParams] = useSearchParams();
  var [open, setOpen] = useState(""), [stuck, setStuck] = useState(false);
  var mark = useRef(null), bar = useRef(null), opener = useRef(null);
  var here = window.location.pathname + "?" + params.toString();
  var [shown, setShown] = useState(function(){ return (kept.shown || {})[here] || STEP; });
  var city = params.get(cityKey) || "", sort = params.get("sort") || "", q = params.get("q") || "";

  function set(patch){
    setParams(function(prev){
      var n = new URLSearchParams(prev);
      Object.keys(patch).forEach(function(k){ if(patch[k]) n.set(k, patch[k]); else n.delete(k); });
      return n;
    }, {replace:true, preventScrollReset:true});
  }
  /* A new choice starts the list again from its first photo. */
  function choose(patch){
    set(patch); setShown(STEP);
    if(mark.current && mark.current.getBoundingClientRect().top < -40) window.scrollTo({top:window.scrollY + mark.current.getBoundingClientRect().top + 2});
  }
  function close(){ setOpen(""); if(opener.current) opener.current.focus({preventScroll:true}); }
  function toggle(key){ return function(e){ opener.current = e.currentTarget; setOpen(open === key ? "" : key); }; }

  useEffect(function(){
    if(!mark.current) return;
    var o = new IntersectionObserver(function(e){ setStuck(!e[0].isIntersecting && e[0].boundingClientRect.top < 80); }, {rootMargin:"-69px 0px 0px 0px"});
    o.observe(mark.current);
    return function(){ o.disconnect(); };
  }, []);
  useEffect(function(){
    if(!open) return;
    function key(e){ if(e.key === "Escape") close(); }
    window.addEventListener("keydown", key);
    return function(){ window.removeEventListener("keydown", key); };
  }, [open]);

  var list = rows || [];
  var here0 = useMemo(function(){ return list.filter(function(r){ return inCity(cityOf(r), city); }); }, [rows, city]);
  var ready = groups.map(function(g){
    var value = params.get(g.key) || "";
    var options = (g.options || valuesOf(here0, g.get, g.byName).map(function(v){ return {v:v, l:v}; })).map(function(o){
      return {v:o.v, l:o.l, n:here0.filter(function(r){ return g.test ? g.test(r, o.v) : [].concat(g.get(r) || []).indexOf(o.v) !== -1; }).length};
    }).filter(function(o){ return o.n || o.v === value; });
    return {key:g.key, label:g.label, any:g.any, value:value, options:options, test:g.test || function(r, v){ return [].concat(g.get(r) || []).indexOf(v) !== -1; }};
  }).filter(function(g){ return g.value || g.options.length > 1; });

  var filtered = here0.filter(function(r){ return ready.every(function(g){ return !g.value || g.test(r, g.value); }) && (!q || plain([r.name, cityOf(r)].concat(searchIn ? searchIn(r) : []).join(" ")).indexOf(plain(q)) !== -1); });
  var by = sorts.filter(function(s){ return s.v === sort; })[0] || sorts[0];
  if(by.cmp) filtered = filtered.slice().sort(by.cmp);
  var visible = filtered.slice(0, shown);
  var picked = ready.filter(function(g){ return g.value; });
  var whenText = when ? when.text(params) : "";
  var asking = ask({city:city, when:whenText, params:params});

  useEffect(function(){ (kept.shown = kept.shown || {})[here] = shown; }, [here, shown]);
  useEffect(function(){ if(onShown) onShown(visible); }, [visible.map(function(r){ return r.id; }).join()]);

  function clear(){ var p = {}; ready.forEach(function(g){ p[g.key] = ""; }); p.q = ""; choose(p); }
  var dirty = picked.length || q;
  /* The chosen dates and guests travel to the page behind each photo. */
  var trip = new URLSearchParams();
  if(when) when.fields.forEach(function(f){ if(params.get(f.key)) trip.set(f.key, params.get(f.key)); });
  var keep = trip.toString() ? "?" + trip.toString() : "";
  var cities = NAMES.concat(city && NAMES.indexOf(city) === -1 ? [city] : []).map(function(name){
    return {name:name, n:list.filter(function(r){ return inCity(cityOf(r), name); }).length};
  }).filter(function(c){ return c.n || c.name === city; });
  var places = new Set(list.map(function(r){ return plain(cityOf(r)); }).filter(Boolean)).size;
  var count = filtered.length.toLocaleString("en-US") + " " + (filtered.length === 1 ? one : many);
  var total = here0.length.toLocaleString("en-US") + " " + (here0.length === 1 ? one : many);
  var from = rows && city && priceFor ? priceFor(here0, city) : "";
  var label = rows && !failed ? total + (city ? " in " + city : places > 30 ? "" : " in " + places + " cities") + (from ? ", " + from : "") : "";
  var sortGroup = {options:sorts.map(function(s){ return {v:s.v, l:s.l}; }), keep:true};
  var panel = open === "all" ? ready : ready.filter(function(g){ return g.key === open; });

  return <div className="al-root lx" style={{minHeight:"100vh"}}>
    {seo}
    {nav}
    <main>
      <CatalogHero {...hero} label={label}/>
      <div className="lx-wrap cx-cities" role="group" aria-label="City">
        <button type="button" aria-pressed={!city} onClick={function(){ var p = {}; p[cityKey] = ""; choose(p); }}>All{rows ? <sup>{list.length.toLocaleString("en-US")}</sup> : null}</button>
        {(rows ? cities : NAMES.map(function(n){ return {name:n}; })).map(function(c){
          return <button key={c.name} type="button" aria-pressed={city === c.name} onClick={function(){ var p = {}; p[cityKey] = c.name; (props.cityClears || []).forEach(function(k){ p[k] = ""; }); choose(p); }}>{c.name}{c.n != null && <sup>{c.n}</sup>}</button>;
        })}
      </div>
      <div ref={mark}/>
      {open && <div className="cx-shade" onClick={close}/>}
      <div ref={bar} className={"cx-bar" + (stuck ? " stuck" : "")}>
        <div className="lx-wrap cx-line">
          <button type="button" className={"phone" + (dirty ? " set" : "")} aria-expanded={open === "all"} onClick={toggle("all")}>Filter{picked.length ? " (" + picked.length + ")" : ""} <Chevron/></button>
          {when && <button type="button" className={"wide" + (whenText ? " set" : "")} aria-expanded={open === "when"} onClick={toggle("when")}><DayIcon/>{when.short(params) || when.label} <Chevron/></button>}
          {ready.map(function(g){
            var on = g.options.filter(function(o){ return o.v === g.value; })[0];
            return <button key={g.key} type="button" className={"wide" + (g.value ? " set" : "")} aria-expanded={open === g.key} onClick={toggle(g.key)}>{on ? on.l : g.label} <Chevron/></button>;
          })}
          <button type="button" className={"find" + (q ? " set" : "")} aria-expanded={open === "q"} onClick={toggle("q")}><FindIcon/>{q || "Search"}</button>
          <button type="button" className={sort ? "set" : undefined} aria-expanded={open === "sort"} onClick={toggle("sort")}>{sort ? by.l : "Sort"} <Chevron/></button>
          {dirty ? <button type="button" className="clear" onClick={clear}>Clear</button> : null}
          <span className="n" aria-live="polite">{rows ? <>{filtered.length.toLocaleString("en-US")}<i> {filtered.length === 1 ? one : many}</i></> : "Loading"}</span>
        </div>
        {open && <div className="cx-panel" key={open} data-lenis-prevent><div className="lx-wrap">
          {when && (open === "when" || open === "all") && <div className="cx-group"><p className="lx-k">{when.label}</p><Fields when={when} params={params} set={set}/></div>}
          {open === "q" && <form className="cx-find" onSubmit={function(e){ e.preventDefault(); close(); }}><label className="lx-k" htmlFor="cx-q">Search {many}</label>
            <input id="cx-q" type="search" autoFocus autoComplete="off" value={q} placeholder="Name or area" onChange={function(e){ choose({q:e.target.value}); }}/></form>}
          {open === "sort" && <div className="cx-group"><p className="lx-k">Sort by</p><Chips group={sortGroup} value={by.v} onPick={function(v){ choose({sort:v}); close(); }}/></div>}
          {panel.map(function(g){
            return <div key={g.key} className="cx-group"><p className="lx-k">{g.label}</p><Chips group={g} value={g.value} onPick={function(v){ var p = {}; p[g.key] = v; choose(p); if(open !== "all") close(); }}/></div>;
          })}
          {(open === "all" || open === "when") && <div className="cx-done">{open === "all" && dirty ? <button type="button" className="b" onClick={clear}>Clear</button> : null}<button type="button" onClick={close}>Show {count}</button></div>}
        </div></div>}
      </div>

      <div className="lx-wrap cx-grid">
        {!rows && [0,1,2,3,4].map(function(i){ return <div key={i} className="cx-tile wait"><span className="ph"/></div>; })}
        {visible.map(function(r, i){ return <Fragment key={r.id || r.slug}>{tile(r, i % 5 < 2, keep)}</Fragment>; })}
        {rows && !filtered.length && <div className="cx-none">
          <h2>{failed ? "The list did not load" : here0.length ? "No match" : "Nothing listed in " + city + " yet"}</h2>
          <p>{failed ? "Reload the page, or send Alfred your request directly." : here0.length ? "Remove a filter, or tell Alfred what you are looking for." : "Alfred can still look for you. Send the date and what you have in mind."}</p>
          <div>{here0.length ? <button type="button" className="al-btn white" onClick={clear}>Clear filters</button> : null}<a className="al-btn glass" href={askUrl(asking)} target="_blank" rel="noopener noreferrer">Message Alfred</a></div>
        </div>}
      </div>
      <div className="lx-wrap cx-more">{filtered.length > shown && <button type="button" onClick={function(){ setShown(shown + STEP); }}>Show more {many}<span>{visible.length} of {filtered.length.toLocaleString("en-US")}</span></button>}</div>

      <CatalogSeoBody category={category}/>
      <LastCall title={end.title} ask={asking}>{end.text}</LastCall>
    </main>
    <SiteFooter/>
    <MessageBar ask={asking}/>
  </div>;
}
