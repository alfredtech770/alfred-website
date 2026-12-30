import { useEffect, useRef, useState } from "react";
import SEOHead, { SEO } from "../components/SEOHead";
import { SiteHeader, SiteFooter, AskButton, MessageBar, Wordmark } from "../components/Site";
import { useCityYachts } from "../components/YachtFleet";
import { price4, startingPrice, yachtGuests, yachtLength, yachtPrices } from "../lib/yachtFleet.mjs";
import { askUrl, CITIES, smallImage } from "../lib/siteMedia";
import { Intro, introWanted } from "../components/Opening";
import { appStoreUrl } from "../lib/appStore";
import "../components/home.css";

var APP = appStoreUrl();
export var SERVICES = [
  ["Restaurants","/catalog/dining","svc-dining","Tables by city, date, party size and occasion."],
  ["Yachts","/catalog/yachts","svc-yachts","Day charters and longer trips, with the boat, crew and price confirmed for your date."],
  ["Hotels","/catalog/hotels","svc-hotels","Palaces, resorts and beach hotels, with the live rate checked for your dates."],
  ["Cars","/catalog/exotic-cars","svc-cars","Supercars, classics and chauffeurs, requested by model and date."],
  ["Nightlife","/catalog/nightlife","svc-nightlife","Club tables and guest list requests, subject to the venue."],
  ["Wellness","/catalog/wellness","svc-wellness","Spa and wellness appointments in the city you are staying in."]
];
var SLIDES = [
  {photo:"hero-home", pos:"50% 85%", name:"Yachts in Miami", line:"Day charters on Biscayne Bay", href:"/city/miami/yachts"},
  {photo:"cars", lift:1, name:"Exotic cars", line:"Supercars, classics and chauffeurs", href:"/catalog/exotic-cars"},
  {photo:"paris", name:"Paris", line:"Tables, palaces, drivers", href:"/city/paris"},
  {photo:"mykonos", name:"Mykonos", line:"Beach clubs and yachts", href:"/city/mykonos"},
  {photo:"london", name:"London", line:"Restaurants and hotels", href:"/city/london"},
  {photo:"ibiza", name:"Ibiza", line:"Clubs, boats, villas", href:"/city/ibiza"}
];
/* Strings are words; {img} drops a small photo into the sentence. */
var STATEMENT = ["Alfred is a private concierge for seven cities. We arrange tables,", {img:"svc-dining"}, "yachts,", {img:"yachts-day-m"}, "cars,", {img:"cars-m"}, "hotels", {img:"miami-m"}, "and nights out. You approve every price before anything is booked."];
var STEPS = [
  ["Send a message","City, date, number of people and budget. One message is enough.","restaurants-m"],
  ["Get options","Alfred checks what is open for your date and sends the price and terms.","svc-yachts"],
  ["Approve","Nothing is booked until you have seen the price, deposit and cancellation terms.","sunset-m"]
];
var PLANS = [
  {name:"Gold", line:"Current pricing in the app", items:["The Alfred app and full catalog","Restaurant and hotel requests","Every request kept in one place"], cta:"Get the app", href:APP},
  {name:"Platinum", line:"Current pricing in the app", items:["Everything in Gold","Human concierge coordination","Trips with several bookings and groups","Request support on WhatsApp"], cta:"Get the app", href:APP},
  {name:"Centurion", line:"By invitation", items:["Everything in Platinum","A dedicated personal agent","Requests across several cities","Private event support"], cta:"Apply on WhatsApp", href:askUrl("Hi Alfred, I'd like to apply for Centurion.")}
];

function two(n){ return (n < 10 ? "0" : "") + n; }
function calm(){ return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
function Arrow({back}){ return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={back ? {transform:"scaleX(-1)"} : undefined}><path d="M4 12h16M14 6l6 6-6 6"/></svg>; }

/* Runs fn once per frame while the page scrolls or resizes. */
function useScroll(fn, deps){
  useEffect(function(){
    var id = 0;
    function run(){ id = 0; fn(); }
    function ask(){ if(!id) id = requestAnimationFrame(run); }
    fn();
    window.addEventListener("scroll", ask, {passive:true});
    window.addEventListener("resize", ask);
    return function(){ cancelAnimationFrame(id); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, deps || []);
}
/* True once a section is about to be seen: its hidden photos then load together,
   so a fast scroll never shows an empty frame. */
function useNear(ref){
  var [near, setNear] = useState(false);
  useEffect(function(){
    if(!ref.current || !window.IntersectionObserver){ setNear(true); return; }
    var o = new IntersectionObserver(function(e){ if(e[0].isIntersecting){ setNear(true); o.disconnect(); } }, {rootMargin:"100% 0px"});
    o.observe(ref.current);
    return function(){ o.disconnect(); };
  }, []);
  return near;
}
/* Index of the row nearest the middle of the screen. On phones the photo stays above
   the list, so the row that counts is the one just under it. */
function useActiveRow(ref){
  var [active, setActive] = useState(0);
  useScroll(function(){
    if(!ref.current) return;
    var frame = ref.current.parentNode.querySelector(".lx-frame").getBoundingClientRect();
    var mid = window.innerWidth <= 900 && frame.height ? frame.bottom + 80 : window.innerHeight * 0.5, best = 0, gap = Infinity;
    Array.prototype.forEach.call(ref.current.children, function(el, i){
      var r = el.getBoundingClientRect(), d = Math.abs(r.top + Math.min(r.height, 120) / 2 - mid);
      if(d < gap){ gap = d; best = i; }
    });
    setActive(best);
  });
  return active;
}

function Hero({on}){
  var [i, setI] = useState(0);
  var [paused, setPaused] = useState(calm);
  var [seen, setSeen] = useState(1);
  var word = useRef(null);
  var n = SLIDES.length, s = SLIDES[i];
  useEffect(function(){ if(on) setSeen(function(v){ return Math.max(v, Math.min(i + 2, n)); }); }, [i, on]);
  useEffect(function(){
    if(!on || paused) return;
    var t = setTimeout(function(){ setI((i + 1) % n); }, 5500);
    return function(){ clearTimeout(t); };
  }, [i, on, paused]);
  useScroll(function(){
    if(!word.current || calm()) return;
    var y = Math.min(window.scrollY, window.innerHeight);
    word.current.style.transform = "translateY(" + y * 0.16 + "px)";
  });
  function go(d){ var next = (i + d + n) % n; setSeen(function(v){ return Math.max(v, next + 1); }); setI(next); }
  return <section className={"lx-hero" + (on ? " on" : "")} aria-label="Alfred Concierge">
    <div className="lx-slides" aria-hidden="true">{SLIDES.map(function(x, k){
      return k < seen || k === i ? <picture key={x.photo} className={(k === i ? "now" : "") + (x.lift ? " lift" : "")}>
        <source media="(max-width:700px)" srcSet={"/img/" + x.photo + "-m.webp"}/>
        <img src={"/img/" + x.photo + ".webp"} alt="" style={x.pos ? {objectPosition:x.pos} : undefined} fetchpriority={k === 0 ? "high" : undefined}/>
      </picture> : null;
    })}</div>
    <div className="lx-wrap lx-hero-in">
      <p className="lx-place"><b>Luxury concierge</b><span>Seven cities</span></p>
      <div className="lx-cap">
        <a href={s.href} key={i}><i>{two(i + 1)} <em>/ {two(n)}</em></i><span><b>{s.name}</b><small>{s.line}</small></span><Arrow/></a>
        <div className="lx-ctl">
          <button type="button" aria-label="Previous photo" onClick={function(){ go(-1); }}><Arrow back/></button>
          <button type="button" className="t" onClick={function(){ setPaused(!paused); }}>{paused ? "Play" : "Pause"}</button>
          <button type="button" aria-label="Next photo" onClick={function(){ go(1); }}><Arrow/></button>
        </div>
        <div className="lx-prog"><span key={i} className={on && !paused ? "run" : ""}/></div>
      </div>
      <div className="lx-act"><AskButton/><a className="al-btn glass" href={APP} target="_blank" rel="noopener noreferrer">Get the iPhone app</a></div>
      <h1 ref={word}><span className="lx-sr">Alfred Concierge for restaurants, hotels, cars, yachts and luxury services</span><Wordmark/></h1>
    </div>
  </section>;
}

function Statement(){
  var ref = useRef(null);
  useScroll(function(){
    if(!ref.current) return;
    var bits = ref.current.children, r = ref.current.getBoundingClientRect(), h = window.innerHeight;
    var p = calm() ? 1 : (h * 0.82 - r.top) / (r.height + h * 0.22);
    for(var k = 0; k < bits.length; k++) bits[k].style.setProperty("--on", Math.max(0, Math.min(1, (p * (bits.length + 5) - k) / 5)).toFixed(3));
  });
  var parts = [];
  STATEMENT.forEach(function(x, a){
    if(x.img) parts.push(<span key={a} className="im" aria-hidden="true"><img src={"/img/" + x.img + ".webp"} alt="" loading="lazy"/></span>);
    else x.split(" ").forEach(function(w, b){ parts.push(<span key={a + "." + b}>{w} </span>); });
  });
  return <section className="lx-wrap lx-state">
    <p className="lx-k">The concierge</p>
    <div><p className="big" ref={ref}>{parts}</p>
      <div className="lx-chips">{SERVICES.map(function(s){ return <a key={s[0]} href={s[1]}>{s[0]}</a>; })}<a href="/catalog/jets">Private jets</a></div></div>
  </section>;
}

function Services(){
  var ref = useRef(null), active = useActiveRow(ref), near = useNear(ref);
  return <section className="lx-wrap lx-sec" aria-labelledby="lx-services">
    <p className="lx-k">Services</p><h2 id="lx-services">What we do</h2>
    <div className="lx-split">
      <div className="lx-stick"><div className="lx-frame">{SERVICES.map(function(s, k){ return <img key={s[2]} className={k === active ? "now" : ""} src={"/img/" + s[2] + ".webp"} alt="" loading={near ? "eager" : "lazy"}/>; })}<i>{two(active + 1)} / {two(SERVICES.length)}</i></div></div>
      <ol className="lx-list" ref={ref}>{SERVICES.map(function(s, k){
        return <li key={s[0]} className={k === active ? "now" : ""}><a href={s[1]}><i>{two(k + 1)}</i><div><h3>{s[0]}</h3><div className="more"><div><p>{s[3]}</p><span className="lx-go">View {s[0].toLowerCase()} <Arrow/></span></div></div></div><img src={"/img/" + s[2] + ".webp"} alt="" loading="lazy"/></a></li>;
      })}</ol>
    </div>
  </section>;
}

function Cities(){
  var [i, setI] = useState(0), c = CITIES[i];
  return <section className="lx-paper" id="destinations" aria-labelledby="lx-cities"><div className="lx-wrap">
    <p className="lx-k">Destinations</p>
    <div className="lx-top"><h2 id="lx-cities">Seven cities, one message</h2>
      <div><p>Pick a city to see its restaurants, hotels, boats and cars in the Alfred catalog.</p>
        <div className="lx-chips">{CITIES.map(function(x, k){ return <button key={x.slug} type="button" aria-pressed={k === i} onClick={function(){ setI(k); }}>{x.name}</button>; })}</div></div></div>
    <a className="lx-city" href={"/city/" + c.slug} aria-label={"See " + c.name}>{CITIES.map(function(x, k){
      return <picture key={x.slug} className={k === i ? "now" : ""}><source media="(max-width:700px)" srcSet={"/img/" + x.slug + "-m.webp"}/><img src={"/img/" + x.slug + ".webp"} alt="" loading="lazy"/></picture>;
    })}</a>
    <div className="lx-under"><p className="lx-k">{c.name}. {c.note}</p><a className="lx-pill" href={"/city/" + c.slug}>View {c.name} <Arrow/></a></div>
  </div></section>;
}

/* Ten Miami yachts with a listed price, from small to large. */
function pick(rows){
  var ok = (rows || []).filter(function(y){ return price4(y) && y.hero_image_url; });
  if(ok.length <= 10) return ok;
  return Array.from({length:10}, function(_, k){ return ok[Math.round(k * (ok.length - 1) / 9)]; });
}
function Reel({yachts}){
  var box = useRef(null), track = useRef(null), last = useRef({x:0, t:0, pace:0});
  var cards = pick(yachts), from = yachts && yachts.length ? startingPrice(yachts, "Miami") : null;
  useScroll(function(){
    var b = box.current, t = track.current;
    if(!b || !t) return;
    /* home.css decides where the gallery is pinned; elsewhere it is swiped by hand. */
    var pin = t.parentNode;
    if(getComputedStyle(pin).position !== "sticky"){ last.current.pace = 0; b.style.height = ""; t.style.transform = ""; return; }
    /* On phones the photos move faster than the thumb, so the gallery stays short. */
    var run = Math.max(0, t.scrollWidth - window.innerWidth), pace = window.innerWidth <= 900 ? 0.65 : 1;
    last.current.pace = pace;
    b.style.height = pin.offsetHeight + run * pace + "px";
    var x = Math.max(0, Math.min(run, -b.getBoundingClientRect().top / pace));
    var skew = Math.max(-3, Math.min(3, (x - last.current.x) * -0.05));
    last.current.x = x;
    t.style.transform = "translate3d(" + -x + "px,0,0) skewX(" + skew + "deg)";
    clearTimeout(last.current.t);
    last.current.t = setTimeout(function(){ if(track.current) track.current.style.transform = "translate3d(" + -x + "px,0,0)"; }, 90);
  }, [cards.length]);
  /* A sideways swipe on the pinned gallery moves it too. */
  useEffect(function(){
    var t = track.current, from = null;
    if(!t) return;
    function start(e){ var p = e.touches[0]; from = last.current.pace && e.touches.length === 1 ? {x:p.clientX, y:p.clientY, top:window.scrollY, side:null, v:0, px:p.clientX, pt:e.timeStamp} : null; }
    function move(e){
      if(!from) return;
      var p = e.touches[0], dx = p.clientX - from.x, dy = p.clientY - from.y;
      if(from.side === null && Math.abs(dx) + Math.abs(dy) > 8) from.side = Math.abs(dx) > Math.abs(dy);
      if(!from.side) return;
      from.v = (p.clientX - from.px) / Math.max(1, e.timeStamp - from.pt); from.px = p.clientX; from.pt = e.timeStamp;
      window.scrollTo({top:from.top - dx * last.current.pace, behavior:"instant"});
    }
    function end(){
      if(from && from.side && Math.abs(from.v) > 0.2) window.scrollTo({top:window.scrollY - from.v * 220 * last.current.pace, behavior:"smooth"});
      from = null;
    }
    t.addEventListener("touchstart", start, {passive:true}); t.addEventListener("touchmove", move, {passive:true});
    t.addEventListener("touchend", end); t.addEventListener("touchcancel", end);
    return function(){ t.removeEventListener("touchstart", start); t.removeEventListener("touchmove", move); t.removeEventListener("touchend", end); t.removeEventListener("touchcancel", end); };
  }, [cards.length]);
  if(!cards.length) return null;
  return <section className="lx-reel" ref={box} aria-labelledby="lx-reel"><div className="lx-pin">
    <div className="lx-wrap"><p className="lx-k">{from ? "From " + from.low + " " + from.unit : "Charters"}</p>
      <div className="lx-row"><h2 id="lx-reel">Miami yachts</h2><a className="lx-go" href="/city/miami/yachts">All yachts <em>({yachts.length})</em> <Arrow/></a></div></div>
    <div className="lx-track" ref={track}>{cards.map(function(y, k){
      var p = yachtPrices(y);
      return <a key={y.id} href={"/catalog/yachts/" + y.slug}>
        <div className="ph"><img src={smallImage(y.hero_image_url, 600, 760)} alt={y.name + " yacht"} loading="lazy" onError={function(e){ if(e.currentTarget.src !== y.hero_image_url) e.currentTarget.src = y.hero_image_url; }}/></div>
        <i>{two(k + 1)}</i><div><h3>{y.name}</h3><p>{[yachtLength(y), yachtGuests(y) && "up to " + yachtGuests(y) + " guests"].filter(Boolean).join(", ")}</p><p className="lx-k">{p.h4} for 4 hours</p></div>
      </a>;
    })}</div>
  </div></section>;
}

function Steps(){
  var ref = useRef(null), active = useActiveRow(ref), near = useNear(ref);
  return <section className="lx-wrap lx-sec" aria-labelledby="lx-steps">
    <p className="lx-k">Process</p><h2 id="lx-steps">How it works</h2>
    <div className="lx-split steps">
      <div className="lx-stick"><div className="lx-frame">{STEPS.map(function(s, k){ return <img key={s[2]} className={k === active ? "now" : ""} src={"/img/" + s[2] + ".webp"} alt="" loading={near ? "eager" : "lazy"}/>; })}<b>{STEPS.map(function(s, k){ return <u key={k} className={k <= active ? "on" : ""}/>; })}</b></div></div>
      <ol className="lx-stepsl" ref={ref}>{STEPS.map(function(s, k){ return <li key={s[0]} className={k === active ? "now" : ""}><i>{two(k + 1)}</i><div><h3>{s[0]}</h3><p>{s[1]}</p></div></li>; })}</ol>
    </div>
  </section>;
}

export default function HomePage(){
  var yachts = useCityYachts("Miami");
  var [intro, setIntro] = useState(introWanted);
  var [open, setOpen] = useState(false);
  useEffect(function(){
    if(intro) return;
    var t = setTimeout(function(){ setOpen(true); }, 60);
    return function(){ clearTimeout(t); };
  }, []);
  /* "/#destinations" links arrive before this page is drawn. */
  useEffect(function(){
    var id = window.location.hash.slice(1), el = id && document.getElementById(id);
    if(el) el.scrollIntoView();
  }, []);

  return <div className="al-root lx">
    <SEOHead {...SEO.home}/>
    {intro && <Intro onReveal={function(){ setOpen(true); }} onDone={function(){ setIntro(false); }}/>}
    <SiteHeader mode="photo"/>
    <main>
      <Hero on={open}/>
      <Statement/>
      <Services/>
      <Cities/>
      <Reel yachts={yachts}/>
      <Steps/>
      <section className="lx-paper" id="membership" aria-labelledby="lx-plans"><div className="lx-wrap">
        <p className="lx-k">Membership</p>
        <div className="lx-top"><h2 id="lx-plans">Three levels</h2><div><p>Choose how much you want handled for you.</p></div></div>
        <div className="lx-plans">{PLANS.map(function(p){
          return <div key={p.name}><h3>{p.name}</h3><p>{p.line}</p><ul>{p.items.map(function(x){ return <li key={x}>{x}</li>; })}</ul><a className="lx-pill" href={p.href} target="_blank" rel="noopener noreferrer">{p.cta} <Arrow/></a></div>;
        })}</div>
      </div></section>
      <section className="lx-wrap lx-end"><p className="lx-k">Start a request</p>
        <a href={askUrl()} target="_blank" rel="noopener noreferrer"><h2>Tell Alfred what you want</h2><Arrow/></a>
        <p>Send the city and the date on WhatsApp. That is enough to start.</p></section>
    </main>
    <SiteFooter/>
    <MessageBar/>
  </div>;
}
