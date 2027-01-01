/* Shared page frame: header, photo header, footer and phone message bar. */
import { useEffect, useState } from "react";
import { appStoreUrl } from "../lib/appStore";
import { askUrl, CITIES } from "../lib/siteMedia";
import { LOGO, WORDMARK } from "./logoPaths";
import "./site.css";

var LINKS = [
  {label:"Yachts", href:"/catalog/yachts"},
  {label:"Restaurants", href:"/catalog/dining"},
  {label:"Hotels", href:"/catalog/hotels"},
  {label:"Cars", href:"/catalog/exotic-cars"},
  {label:"Cities", href:"/#destinations"}
];
/* Smaller links under the main five in the phone menu. */
var MORE = [
  {label:"Monthly car rentals", href:"/best/monthly-car-rental-miami"},
  {label:"Nightlife", href:"/catalog/nightlife"},
  {label:"Wellness", href:"/catalog/wellness"},
  {label:"Private jets", href:"/catalog/jets"},
  {label:"Empty legs", href:"/catalog/empty-legs"},
  {label:"Membership", href:"/pricing"},
  {label:"Contact", href:"/contact"},
  {label:"iPhone app", href:appStoreUrl()}
];

function Logo(){
  return <a className="al-logo" href="/" aria-label="Alfred Concierge home">
    <svg viewBox="0 0 112 11.4" aria-hidden="true"><path fill="currentColor" d={LOGO}/></svg>
  </a>;
}
/* ALFRED drawn edge to edge. */
export function Wordmark(){
  return <svg className="al-mark" viewBox="0 0 1000 147" aria-hidden="true"><path fill="currentColor" d={WORDMARK}/></svg>;
}
export function WhatsAppIcon(){
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>;
}

/* No bar on computers: white lettering that inverts over light areas, leaves when you scroll
   down and returns when you scroll up. Phones keep a thin dark bar.
   mode: "sticky" (default, takes its own space), "fixed" and "photo" (float over the page).
   back: {href, label}, a link back to the list, under the header. */
export function SiteHeader({mode, active, ask, back}){
  var [open, setOpen] = useState(false);
  var [away, setAway] = useState(false);
  var [top, setTop] = useState(true);
  useEffect(function(){
    var last = window.scrollY;
    setTop(last < 60);
    function onScroll(){
      var y = window.scrollY;
      setTop(y < 60);
      if(Math.abs(y - last) < 5 && y > 80) return;
      setAway(y > 80 && y > last);
      last = y;
    }
    window.addEventListener("scroll", onScroll, {passive:true});
    return function(){ window.removeEventListener("scroll", onScroll); };
  }, []);
  useEffect(function(){
    if(!open) return;
    var before = document.body.style.overflow;
    function onKey(e){ if(e.key === "Escape") setOpen(false); }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return function(){ document.body.style.overflow = before; window.removeEventListener("keydown", onKey); };
  }, [open]);
  function close(){ setOpen(false); }

  return <div className="al-root" style={{display:"contents"}}>
    <header className={"al-head" + (mode === "photo" || mode === "fixed" ? " fixed" : "") + (away ? " away" : "") + (top ? " top" : "")}>
      <Logo/>
      <nav className="al-links" aria-label="Primary">
        {LINKS.map(function(l){ return <a key={l.href} className="al-hl" href={l.href} aria-current={l.label === active ? "page" : undefined}>{l.label}</a>; })}
      </nav>
      <div className="al-side">
        <a className="al-hl al-ask" href={askUrl(ask)} target="_blank" rel="noopener noreferrer">Ask Alfred</a>
        <button className="al-burger" type="button" aria-label="Open menu" aria-expanded={open} onClick={function(){ setOpen(true); }}>Menu <i aria-hidden="true"/></button>
      </div>
    </header>
    {back && <a className="al-back" href={back.href}><span aria-hidden="true">←</span> {back.label}</a>}
    {open && <div className="al-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="al-menu-top"><Logo/><button className="al-burger x" type="button" aria-label="Close menu" autoFocus onClick={close}>Close <i aria-hidden="true"/></button></div>
      <a className="al-menu-ask" href={askUrl(ask)} target="_blank" rel="noopener noreferrer">Ask Alfred
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19L19 5M8 5h11v11"/></svg></a>
      <nav aria-label="Menu">
        {LINKS.map(function(l, i){ return <a key={l.href} className="big" href={l.href} onClick={close}><i>{"0" + (i + 1)}</i>{l.label}</a>; })}
        <div>{MORE.map(function(l){ return <a key={l.label} href={l.href} onClick={close}>{l.label}</a>; })}</div>
      </nav>
    </div>}
  </div>;
}

export function PhotoHero({photo, title, lead, crumbs, long, tall, children}){
  return <section className={"al-root al-hero" + (tall ? " tall" : "")}>
    {photo && <picture>
      <source media="(max-width:700px)" srcSet={"/img/" + photo + "-m.webp"}/>
      <img src={"/img/" + photo + ".webp"} alt="" fetchpriority="high"/>
    </picture>}
    <div className="al-wrap al-hero-in">
      {crumbs && <nav className="al-crumbs" aria-label="Breadcrumb">{crumbs.map(function(c, i){
        return <span key={c.label}>{i > 0 && <span aria-hidden="true" style={{marginRight:8}}>/</span>}{c.href ? <a href={c.href}>{c.label}</a> : c.label}</span>;
      })}</nav>}
      <h1 className={long ? "long" : undefined}>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children && <div className="al-cta">{children}</div>}
    </div>
  </section>;
}
export function AskButton({ask, children}){
  return <a className="al-btn white" href={askUrl(ask)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>{children || "Message on WhatsApp"}</a>;
}

/* Phones only: the message button stays within thumb reach once the header photo is gone. */
/* Small labels on a photo: what it is, and a white one for something to know before opening. */
export function Labels({label, tag}){
  if(!label && !tag) return null;
  return <b className="al-lab">{label && <span>{label}</span>}{tag && <span className="on">{tag}</span>}</b>;
}
/* Hidden while the page shows its own WhatsApp button (data-own-ask), so there is only ever one. */
export function MessageBar({ask}){
  var [on, setOn] = useState(false);
  useEffect(function(){
    function onScroll(){
      var own = Array.prototype.some.call(document.querySelectorAll("[data-own-ask]"), function(e){ var r = e.getBoundingClientRect(); return r.top < window.innerHeight - 20 && r.bottom > 80; });
      setOn(window.scrollY > 520 && !own);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, {passive:true});
    return function(){ window.removeEventListener("scroll", onScroll); };
  }, []);
  return <div className="al-root" style={{display:"contents"}}><div className={"al-bar" + (on ? " on" : "")}><AskButton ask={ask}/></div></div>;
}

/* Short on purpose: what we book, where, and the guides folded away (their links stay in the page). */
export function SiteFooter(){
  var links = function(list){ return list.map(function(l){ return <a key={l[1]} href={l[1]}>{l[0]}</a>; }); };
  var fold = function(title, list){ return <details name="footer"><summary>{title}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><div>{links(list)}</div></details>; };
  return <footer className="al-root al-foot"><div className="al-wrap">
    <nav className="al-foot-big" aria-label="Catalog">{links([["Yachts","/catalog/yachts"],["Restaurants","/catalog/dining"],["Hotels","/catalog/hotels"],["Cars","/catalog/exotic-cars"],["Nightlife","/catalog/nightlife"],["Wellness","/catalog/wellness"],["Private jets","/catalog/jets"]])}</nav>
    <nav className="al-foot-city" aria-label="Cities">{links(CITIES.map(function(c){ return [c.name, "/city/" + c.slug]; }))}</nav>
    <div className="al-foot-more">
      {fold("Miami guides", [["Monthly car rentals","/best/monthly-car-rental-miami"],["Yacht rental prices","/best/yacht-rental-miami-prices"],["Valentine's Day","/best/valentines-day-miami"],["Birthday on a yacht","/best/birthday-yacht-party-miami"],["Sunset cruise","/best/sunset-cruise-miami"],["Haulover sandbar","/best/haulover-sandbar-yacht-miami"],["Last minute tables","/best/last-minute-restaurant-reservations-miami"],["Hard to book restaurants","/best/hard-to-book-restaurants-miami"],["Dinner parties","/best/dinner-party-restaurants-miami"],["Best restaurants","/best/best-restaurants-miami"]])}
      {fold("Paris guides", [["Last minute tables","/best/last-minute-restaurant-reservations-paris"],["Hard to book restaurants","/best/hard-to-book-restaurants-paris"],["Best restaurants","/best/best-restaurants-paris"],["Italian restaurants","/best/italian-restaurants-paris"],["Japanese restaurants","/best/japanese-restaurants-paris"],["Car rental","/city/paris/exotic-cars"]])}
      {fold("About Alfred", [["About","/about"],["How it works","/how-it-works"],["Membership","/pricing"],["For business","/business"],["Contact","/contact"],["iPhone app",appStoreUrl()]])}
    </div>
    <Wordmark/>
    <div className="al-legal"><span>© {new Date().getFullYear()} Alfred Concierge Inc.</span><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a className="end" href="https://www.instagram.com/askalfred.app">Instagram</a><a href="https://www.tiktok.com/@alfred.app">TikTok</a></div>
  </div></footer>;
}
