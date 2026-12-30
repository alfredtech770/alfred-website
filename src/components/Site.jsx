/* Shared page frame: header, photo header, footer and phone message bar. */
import { useEffect, useState } from "react";
import { appStoreUrl } from "../lib/appStore";
import { askUrl, CITIES } from "../lib/siteMedia";
import "./site.css";

var LINKS = [
  {label:"Yachts", href:"/catalog/yachts"},
  {label:"Restaurants", href:"/catalog/dining"},
  {label:"Hotels", href:"/catalog/hotels"},
  {label:"Cars", href:"/catalog/exotic-cars"},
  {label:"Cities", href:"/#destinations"},
  {label:"Contact", href:"/contact"}
];
var MENU = [
  {label:"Yachts", href:"/catalog/yachts"},
  {label:"Restaurants", href:"/catalog/dining"},
  {label:"Hotels", href:"/catalog/hotels"},
  {label:"Cars", href:"/catalog/exotic-cars"},
  {label:"Nightlife", href:"/catalog/nightlife"},
  {label:"Wellness", href:"/catalog/wellness"},
  {label:"Private jets", href:"/catalog/jets"},
  {label:"Cities", href:"/#destinations"},
  {label:"Membership", href:"/pricing"},
  {label:"Contact", href:"/contact"}
];

function Logo(){
  return <a className="al-logo" href="/" aria-label="Alfred Concierge home">
    <svg width="25" height="25" viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="82" textAnchor="middle" fontFamily="'Times New Roman',Didot,Georgia,serif" fontSize="100" fontStyle="italic" fontWeight="500" fill="#fff">A</text></svg>
    <span className="al-word">ALFRED</span>
  </a>;
}
/* ALFRED drawn edge to edge. */
export function Wordmark(){
  return <svg className="al-mark" viewBox="0 0 1000 149" aria-hidden="true"><text x="-9" y="146" textLength="1016" lengthAdjust="spacing" fill="currentColor">ALFRED</text></svg>;
}
export function WhatsAppIcon(){
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>;
}

/* mode: "sticky" (default), "fixed" (catalog pages), "photo" (clear over a photo) */
export function SiteHeader({mode, active, ask}){
  var [open, setOpen] = useState(false);
  var [top, setTop] = useState(true);
  useEffect(function(){
    if(mode !== "photo") return;
    function onScroll(){ setTop(window.scrollY < 40); }
    onScroll();
    window.addEventListener("scroll", onScroll, {passive:true});
    return function(){ window.removeEventListener("scroll", onScroll); };
  }, [mode]);
  useEffect(function(){
    if(!open) return;
    var before = document.body.style.overflow;
    function onKey(e){ if(e.key === "Escape") setOpen(false); }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return function(){ document.body.style.overflow = before; window.removeEventListener("keydown", onKey); };
  }, [open]);

  return <div className="al-root" style={{display:"contents"}}>
    <header className={"al-head" + (mode === "photo" || mode === "fixed" ? " fixed" : "") + (mode === "photo" && top ? " clear" : "")}>
      <div className="al-wrap al-head-in">
        <Logo/>
        <nav className="al-links" aria-label="Primary">
          {LINKS.map(function(l){ return <a key={l.href} className="l" href={l.href} aria-current={l.label === active ? "page" : undefined}>{l.label}</a>; })}
          <a className="al-btn white small" href={askUrl(ask)} target="_blank" rel="noopener noreferrer">Ask Alfred</a>
          <button className="al-burger" type="button" aria-label="Open menu" aria-expanded={open} onClick={function(){ setOpen(true); }}>
            Menu <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 9h20M2 15h20"/></svg>
          </button>
        </nav>
      </div>
    </header>
    {open && <div className="al-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="al-head-in">
        <Logo/>
        <button className="al-burger" style={{display:"flex"}} type="button" aria-label="Close menu" autoFocus onClick={function(){ setOpen(false); }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <nav aria-label="Menu">{MENU.map(function(l){ return <a key={l.href} href={l.href} onClick={function(){ setOpen(false); }}>{l.label}</a>; })}</nav>
      <a className="al-btn white" href={askUrl(ask)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>Message on WhatsApp</a>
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
export function MessageBar({ask}){
  var [on, setOn] = useState(false);
  useEffect(function(){
    function onScroll(){ setOn(window.scrollY > 520); }
    onScroll();
    window.addEventListener("scroll", onScroll, {passive:true});
    return function(){ window.removeEventListener("scroll", onScroll); };
  }, []);
  return <div className="al-root" style={{display:"contents"}}><div className={"al-bar" + (on ? " on" : "")}><AskButton ask={ask}/></div></div>;
}

export function SiteFooter(){
  var col = function(title, links){
    return <div><h2>{title}</h2>{links.map(function(l){ return <a key={l[1]} href={l[1]}>{l[0]}</a>; })}</div>;
  };
  return <footer className="al-root al-foot"><div className="al-wrap">
    <div className="al-foot-g">
      <div><Logo/><p>Restaurants, yachts, cars, hotels and nightlife in seven cities.</p></div>
      {col("Cities", CITIES.map(function(c){ return [c.name, "/city/" + c.slug]; }))}
      {col("Catalog", [["Yachts","/catalog/yachts"],["Restaurants","/catalog/dining"],["Hotels","/catalog/hotels"],["Cars","/catalog/exotic-cars"],["Nightlife","/catalog/nightlife"],["Wellness","/catalog/wellness"],["Private jets","/catalog/jets"]])}
      {col("Miami guides", [["Yacht rental prices","/best/yacht-rental-miami-prices"],["Valentine's Day","/best/valentines-day-miami"],["Birthday on a yacht","/best/birthday-yacht-party-miami"],["Sunset cruise","/best/sunset-cruise-miami"],["Haulover sandbar","/best/haulover-sandbar-yacht-miami"],["Best restaurants","/best/best-restaurants-miami"]])}
      {col("Alfred", [["About","/about"],["How it works","/how-it-works"],["Membership","/pricing"],["For business","/business"],["Contact","/contact"],["iPhone app",appStoreUrl()],["Instagram","https://www.instagram.com/askalfred.app"],["TikTok","https://www.tiktok.com/@alfred.app"]])}
    </div>
    <Wordmark/>
    <div className="al-legal"><span>© {new Date().getFullYear()} Alfred Concierge Inc.</span><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
  </div></footer>;
}
