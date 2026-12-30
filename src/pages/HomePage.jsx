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
  {photo:"hero-sf90", lift:1, name:"Exotic cars", line:"Supercars, classics and chauffeurs", href:"/catalog/exotic-cars"},
  {photo:"paris", name:"Paris", line:"Tables, palaces, drivers", href:"/city/paris"},
  {photo:"mykonos", name:"Mykonos", line:"Beach clubs and yachts", href:"/city/mykonos"},
  {photo:"london", name:"London", line:"Restaurants and hotels", href:"/city/london"},
  {photo:"ibiza", name:"Ibiza", line:"Clubs, boats, villas", href:"/city/ibiza"}
];
var STEPS = [
  ["Send a message","City, date, number of people and budget. One message is enough.","restaurants-m"],
  ["Get options","Alfred checks what is open for your date and sends the price and terms.","svc-yachts"],
  ["Approve","Nothing is booked until you have seen the price, deposit and cancellation terms.","approve-sunset"]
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

/* Valentine's Day: a small card on the opening photos, with one button per city. It goes away by itself after February 14, 2027. */
function Valentine(){
  if(Date.now() > Date.UTC(2027, 1, 15, 5)) return null;
  return <div className="lx-val" role="group" aria-label="Valentine's Day, choose your city">
    <img src="/img/valentine-s.webp" width="104" height="104" alt=""/>
    <p><b>Valentine's Day</b><small>We organize everything</small></p>
    <nav><a href="/best/valentines-day-paris">Paris</a><a href="/best/valentines-day-miami">Miami</a></nav>
  </div>;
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
      <div className="lx-act"><AskButton/><a className="al-btn glass" href={APP} target="_blank" rel="noopener noreferrer">Get the iPhone app</a><Valentine/></div>
      <h1 ref={word}><span className="lx-sr">Alfred Concierge for restaurants, hotels, cars, yachts and luxury services</span><Wordmark/></h1>
    </div>
  </section>;
}

/* Who Alfred is: two lines that rise one after the other when they come into view. */
function Statement(){
  var ref = useRef(null), [seen, setSeen] = useState(false);
  useEffect(function(){
    if(!window.IntersectionObserver || calm()){ setSeen(true); return; }
    var io = new IntersectionObserver(function(list){ if(list.some(function(e){ return e.isIntersecting; })){ setSeen(true); io.disconnect(); } }, {rootMargin:"0px 0px -18% 0px"});
    io.observe(ref.current);
    return function(){ io.disconnect(); };
  }, []);
  return <section ref={ref} className={"lx-wrap lx-state" + (seen ? " seen" : "")} aria-labelledby="lx-who">
    <h2 id="lx-who"><span><i>Your private </i></span><span><i>concierge</i></span></h2>
    <div className="lx-who"><p className="lx-k">The concierge</p>
      <p>Alfred arranges your tables, yachts, cars, hotels and nights out. You see the price and the terms before anything is booked.</p>
      <a className="lx-go" href="/catalog">See the catalog <Arrow/></a></div>
  </section>;
}

/* Monthly car rentals in Miami: one wide photo and one button to the prices. */
function Monthly(){
  return <section className="lx-wrap lx-month" aria-labelledby="lx-month"><a href="/best/monthly-car-rental-miami">
    <picture><source media="(max-width:700px)" srcSet="/img/car-month-m.webp"/><img src="/img/car-month.webp" alt="" loading="lazy"/></picture>
    <div><p className="lx-k">Miami</p><h2 id="lx-month">Monthly car rentals</h2><p>No down payment. No SSN. Choose your dates and see the price of every car.</p><span className="al-btn white">See monthly prices</span></div>
  </a></section>;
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

/* Seven large photos side by side: swipe, trackpad, arrows or keyboard. The middle one is the current city. */
function Cities(){
  var track = useRef(null), id = useRef(0), aim = useRef(null), late = useRef(0), [i, setI] = useState(0), n = CITIES.length;
  function stops(){
    var t = track.current, max = t.scrollWidth - t.clientWidth;
    return Array.from(t.children).map(function(c){ return Math.max(0, Math.min(max, c.offsetLeft + c.offsetWidth / 2 - t.clientWidth / 2)); });
  }
  function moved(){
    if(id.current) return;
    id.current = requestAnimationFrame(function(){
      id.current = 0;
      if(!track.current) return;
      var x = track.current.scrollLeft, all = stops(), best = 0;
      all.forEach(function(v, k){ if(Math.abs(v - x) < Math.abs(all[best] - x)) best = k; });
      /* While an arrow press is still sliding, keep showing the city it goes to. */
      if(aim.current !== null && aim.current !== best) return;
      aim.current = null; setI(best);
    });
  }
  function free(){ aim.current = null; }
  /* Whatever happens to the slide, the label ends on the photo that is really in the middle. */
  function settle(){ clearTimeout(late.current); late.current = setTimeout(function(){ free(); moved(); }, 1400); }
  useEffect(function(){ return function(){ clearTimeout(late.current); }; }, []);
  function go(k){ aim.current = k; setI(k); settle(); track.current.scrollTo({left:stops()[k], behavior:calm() ? "auto" : "smooth"}); }
  return <section className="lx-paper lx-cities" id="destinations" aria-labelledby="lx-cities">
    <div className="lx-wrap"><p className="lx-k">Destinations</p>
      <div className="lx-top"><h2 id="lx-cities">Seven cities, one message</h2>
        <div><p>Open a city to see its restaurants, hotels, boats and cars in the Alfred catalog.</p></div></div></div>
    <div className="lx-roll" ref={track} onScroll={moved} onWheel={free} onPointerDown={free} onKeyDown={free} role="group" aria-label="Cities">{CITIES.map(function(x, k){
      return <a key={x.slug} href={"/city/" + x.slug} className={k === i ? "now" : ""}>
        <picture><source media="(max-width:700px)" srcSet={"/img/" + x.slug + "-m.webp"}/><img src={"/img/" + x.slug + ".webp"} alt="" loading="lazy" draggable="false"/></picture>
        <span><b>{x.name}</b><small>{x.note}</small></span><Arrow/></a>;
    })}</div>
    <div className="lx-wrap lx-under"><p className="lx-k">{two(i + 1)} / {two(n)}</p><div className="lx-bar" aria-hidden="true"><span style={{width:100 / n + "%", transform:"translateX(" + i * 100 + "%)"}}/></div>
      <div className="lx-ctl"><button type="button" aria-label="Previous city" disabled={i === 0} onClick={function(){ go(i - 1); }}><Arrow back/></button>
        <button type="button" aria-label="Next city" disabled={i === n - 1} onClick={function(){ go(i + 1); }}><Arrow/></button></div></div>
  </section>;
}

/* Ten Miami yachts with a listed price, the nicest first. These have the sharpest wide photos (checked 2026-12-30);
   if too few of them are still listed, ten are taken across the whole price range. */
var SHARP = ["72-s7-azimut-flybridge-miami","68-galeon-miami","74-sunseeker-manhattan-flybridge-miami","60-azimut-flybridge-miami-2","40-vandutch-sb-miami","55-azimut-flybridge-miami","70-sunreef-power-cat-2026-miami","58-aicon-flybridge-miami","48-searay-flybridge-blue-miami","55-searay-sundancer-miami"];
function pick(rows){
  var ok = (rows || []).filter(function(y){ return price4(y) && y.hero_image_url; }), best = ok.filter(function(y){ return SHARP.indexOf(y.slug) !== -1; });
  if(best.length >= 7) return best.sort(function(a, b){ return SHARP.indexOf(a.slug) - SHARP.indexOf(b.slug); });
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
        <div className="ph"><img src={smallImage(y.hero_image_url, 1200, 800)} alt={y.name + " yacht"} loading="lazy" onError={function(e){ if(e.currentTarget.src !== y.hero_image_url) e.currentTarget.src = y.hero_image_url; }}/></div>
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
      <Services/><Monthly/>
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
