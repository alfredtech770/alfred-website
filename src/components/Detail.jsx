/* The frame shared by every detail page: photo, name, request panel, facts, photos, similar. */
import { useLoader } from "../lib/loader";
import { useState, useEffect, useRef } from "react";
import SEOHead from "./SEOHead";
import { SiteHeader, SiteFooter, MessageBar, WhatsAppIcon } from "./Site";
import { smallImage, askUrl } from "../lib/siteMedia";
import { cropFor } from "../lib/imageCrop";
import { tidy } from "../lib/catalogData";
import { supabase } from "../lib/supabase";
import "./site.css";
import "./detail.css";

export function today(offset){
  var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (offset || 0));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export function addDays(ymd, n){ var d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function nice(ymd){ return new Date(ymd + "T12:00:00").toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"}); }

export function Arrow(){ return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6"/></svg>; }
/* A word sized to fill the width of the page. */
export function BigTitle({children}){ return <h1 className="vx-big" style={{"--n":String(children).length}}>{children}</h1>; }
export function EndCall({title, text, ask}){
  return <section className="vx-end vx-wrap"><p className="vx-k">Message Alfred</p>
    <a href={askUrl(ask)} target="_blank" rel="noopener noreferrer"><h2>{title}</h2><Arrow/></a><p className="vx-body">{text}</p></section>;
}

function original(src){ return function(e){ if(e.currentTarget.src !== src) e.currentTarget.src = src; }; }

/* ── Request panel fields ── */
export function DateField({label, value, onChange, min}){
  return <div className="dx-field"><label><span style={{display:"block", marginBottom:8}}>{label}</span><input className="dx-in" type="date" min={min || today()} value={value} onChange={function(e){ onChange(e.target.value); }}/></label></div>;
}
export function DatePair({a, b}){
  return <div className="dx-field"><div className="dx-pair">{[a, b].map(function(f){
    return <label key={f.label}><span>{f.label}</span><input className="dx-in" type={f.type || "date"} min={f.type ? undefined : f.min || today()} value={f.value} onChange={function(e){ f.onChange(e.target.value); }}/></label>;
  })}</div></div>;
}
export function Choice({label, value, onChange, options, long}){
  return <fieldset className="dx-field"><legend>{label}</legend><div className={"dx-opts" + (long ? " long" : "")}>{options.map(function(o){
    var v = Array.isArray(o) ? o : [o, o];
    return <button key={v[0]} type="button" aria-pressed={value === v[0]} onClick={function(){ onChange(value === v[0] && !long ? "" : v[0]); }}>{v[1]}{v[2] && <span>{v[2]}</span>}</button>;
  })}</div></fieldset>;
}

/* ── Sections ── */
export function Section({title, children}){ return <section className="dx-sec"><h2>{title}</h2>{children}</section>; }
export function Rows({rows}){
  return <dl className="dx-rows">{rows.filter(function(r){ return r && r[1]; }).map(function(r, i){ return <div key={r[0] + i}><dt>{r[0]}</dt><dd>{r[1]}{r[2] && <small>{r[2]}</small>}</dd></div>; })}</dl>;
}
export function Ticks({items}){ return <ul className="dx-ticks">{items.map(function(x){ return <li key={x}>{x}</li>; })}</ul>; }

/* ── Full screen photos ── */
function Viewer({photos, at, name, onMove, onClose}){
  var startX = useRef(null), box = useRef(null), n = photos.length;
  function go(d){ onMove((at + d + n) % n); }
  useEffect(function(){
    var before = document.activeElement, old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if(box.current) box.current.querySelector("button").focus();
    return function(){ document.body.style.overflow = old; if(before && before.focus) before.focus({preventScroll:true}); };
  }, []);
  function key(e){
    if(e.key === "Escape") onClose();
    else if(e.key === "ArrowRight") go(1);
    else if(e.key === "ArrowLeft") go(-1);
    else if(e.key === "Tab"){
      var b = box.current.querySelectorAll("button"), first = b[0], last = b[b.length - 1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  }
  return <div className="dx-view" ref={box} role="dialog" aria-modal="true" aria-label={"Photos of " + name} onKeyDown={key}
    onTouchStart={function(e){ startX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
    onTouchEnd={function(e){ if(startX.current == null) return; var d = e.changedTouches[0].clientX - startX.current; startX.current = null; if(Math.abs(d) > 50 && n > 1) go(d < 0 ? 1 : -1); }}>
    <div><span className="vx-k" aria-live="polite">{at + 1} / {n}</span><button type="button" className="c" aria-label="Close photos" onClick={onClose}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 4l16 16M20 4L4 20"/></svg></button></div>
    <div className="m"><img key={photos[at]} src={smallImage(photos[at], 2000)} alt={name + ", photo " + (at + 1)} onError={original(photos[at])}/></div>
    <div><span>{name}</span>{n > 1 && <span className="dx-ctl"><button type="button" aria-label="Previous photo" onClick={function(){ go(-1); }}><span style={{transform:"scaleX(-1)", display:"flex"}}><Arrow/></span></button><button type="button" aria-label="Next photo" onClick={function(){ go(1); }}><Arrow/></button></span>}</div>
  </div>;
}

function Strip({photos, name, crops, open}){
  var roll = useRef(null);
  function move(d){ if(roll.current) roll.current.scrollBy({left:d * roll.current.clientWidth * .7, behavior:"smooth"}); }
  return <section className="dx-strip" aria-label={"Photos of " + name}>
    <div className="vx-wrap bar"><h2>Photos</h2><div className="dx-ctl"><button type="button" aria-label="Scroll photos back" onClick={function(){ move(-1); }}><span style={{transform:"scaleX(-1)", display:"flex"}}><Arrow/></span></button><button type="button" aria-label="Scroll photos forward" onClick={function(){ move(1); }}><Arrow/></button></div></div>
    <div className="dx-roll" ref={roll}>{photos.slice(1).map(function(u, i){
      return <button key={u} type="button" aria-label={"Open photo " + (i + 2) + " of " + photos.length} onClick={function(){ open(i + 1); }}><img src={smallImage(u, 1000)} alt="" loading="lazy" onError={original(u)}/></button>;
    })}</div>
  </section>;
}

var COLUMNS = {
  restaurants:"id,slug,name,city,cuisine,price_level,hero_image_url,image_crops",
  nightclubs:"id,slug,name,city,category,price_level,hero_image_url,image_crops",
  wellness:"id,slug,name,city,type,category,price_level,hero_image_url,image_crops",
  accommodations:"id,slug,name,city,neighborhood,star_rating,hero_image_url,image_crops",
  cars:"id,name,brand,city,type,category,hp,seats,price_1_day,price_seasons,hero_image_url,image_crops",
  yachts:"id,slug,name,city,size_ft,length_meters,max_passengers,capacity,price_4hr,price_8hr,price_weekday_4hr,price_weekday_8hr,price_24hr,price_per_day,price_per_week,hero_image_url,image_crops"
};
/* Up to four others in the same city. */
function useSimilar(s){
  var [rows, setRows] = useState([]);
  var key = s ? s.table + s.city + s.id : "";
  useEffect(function(){
    if(!s || !s.city) return;
    var alive = true;
    supabase.from(s.table).select(COLUMNS[s.table]).eq("city", s.city).eq("is_active", true).neq("id", s.id).not("hero_image_url", "is", null).order("is_featured", {ascending:false, nullsFirst:false}).order("name").limit(24).then(function(res){
      if(!alive || !res.data) return;
      /* Start from a place that depends on the venue, so pages do not all show the same four. */
      var list = res.data, from = list.length > 4 ? String(s.id).split("").reduce(function(a, c){ return a + c.charCodeAt(0); }, 0) % list.length : 0;
      setRows(list.slice(from).concat(list.slice(0, from)).slice(0, 4));
    }, function(){});
    return function(){ alive = false; };
  }, [key]);
  return rows;
}

export function DetailState({loading, seo, back, title, text}){
  useLoader(!!loading);
  return <div className="al-root vx">{seo && <SEOHead {...seo}/>}<SiteHeader mode="fixed"/>
    <main className="vx-wrap dx-wait" style={{paddingTop:"clamp(150px,20vw,280px)"}} aria-busy={loading || undefined}>
      {!loading && <><h1 className="dx-name" style={{"--n":title.length, "--w":10}}>{title}</h1><p className="vx-body" style={{margin:"24px 0 30px"}}>{text}</p><a className="al-btn white" href={back.href} style={{color:"#0A0A0B"}}>{back.label}</a></>}
    </main><SiteFooter/></div>;
}

/* The opening of a description is set large, the rest reads as normal text. */
function opening(text){
  if(text.length <= 230) return [text, ""];
  var parts = text.match(/[^.!?]+[.!?]+(?=\s|$)|.+$/g) || [text], head = parts.shift();
  while(parts.length && (head + parts[0]).length <= 230) head += parts.shift();
  return [head.trim(), parts.join("").trim()];
}

export default function Detail(props){
  var p = Object.assign({}, props, {name:tidy(props.name)});
  var [view, setView] = useState(null);
  var similar = useSimilar(p.similar);
  var photos = p.photos || [], longest = p.name.split(/[\s-]+/).reduce(function(a, w){ return Math.max(a, w.length); }, 1);
  var ask = "Hi Alfred, I'd like to ask about " + p.name + ".", say = opening(p.say);
  return <div className="al-root vx">
    <SEOHead {...p.seo}/>
    <SiteHeader mode="photo" back={p.back} ask={ask}/>
    <main>
      <section className={"dx-top" + (photos.length ? "" : " plain")}>
        {photos[0] && <img src={smallImage(photos[0], 2000)} alt={p.name} fetchpriority="high" style={cropFor(p.crops, photos[0])} onError={original(photos[0])}/>}
        <div className="vx-wrap">
          <div className="dx-line"><p className="vx-k">{p.kicker}</p>{photos.length > 1 && <button type="button" onClick={function(){ setView(0); }}>See {photos.length} photos</button>}</div>
          <h1 className="dx-name" style={{"--n":p.name.length, "--w":longest}}>{p.name}</h1>
        </div>
      </section>
      <div className="vx-wrap dx-main">
        <div className="dx-lead"><p className="say">{say[0]}</p>{say[1] && <p className="vx-body">{say[1]}</p>}{p.more && <p className="vx-body">{p.more}</p>}</div>
        <aside className="dx-req" aria-label="Your request"><div className="dx-card" data-own-ask="">
          <h2>{p.request.title}</h2>
          {p.request.price && <p className="price"><b>{p.request.price}</b>{p.request.priceNote}</p>}
          {!p.request.price && p.request.priceNote && <p className="price">{p.request.priceNote}</p>}
          {p.request.fields}
          <a className="dx-go" href={p.request.href} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>{p.request.label}</a>
          <p className="foot">{p.request.foot || "Opens WhatsApp with your request written. A concierge replies there."}</p>
        </div></aside>
        <div className="dx-rest">{p.children}</div>
      </div>
      {photos.length > 2 && <Strip photos={photos} name={p.name} open={setView}/>}
      {similar.length > 1 && <section className="vx-wrap dx-more"><div className="bar"><h2>{p.similar.title}</h2><a href={p.similar.href}>See all <Arrow/></a></div><div className="dx-four">{similar.map(function(r){ return p.similar.card(r); })}</div></section>}
      <EndCall title={p.end || "Ask about " + p.name} text="Send a message on WhatsApp. A concierge checks your date and the final price before you book." ask={ask}/>
    </main>
    <SiteFooter/>
    <MessageBar ask={ask}/>
    {view != null && <Viewer photos={photos} at={view} name={p.name} onMove={setView} onClose={function(){ setView(null); }}/>}
  </div>;
}
