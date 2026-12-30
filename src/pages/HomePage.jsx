import { useEffect, useState } from "react";
import SEOHead, { SEO } from "../components/SEOHead";
import { SiteHeader, SiteFooter, PhotoHero, AskButton, MessageBar } from "../components/Site";
import { YachtCard, useCityYachts } from "../components/YachtFleet";
import { price4, startingPrice } from "../lib/yachtFleet.mjs";
import { CITIES } from "../lib/siteMedia";
import { Intro, BlackHero, introWanted } from "../components/Opening";
import { appStoreUrl } from "../lib/appStore";

var APP = appStoreUrl();
export var SERVICES = [
  ["Restaurants","/catalog/dining","svc-dining"],
  ["Yachts","/catalog/yachts","svc-yachts"],
  ["Hotels","/catalog/hotels","svc-hotels"],
  ["Cars","/catalog/exotic-cars","svc-cars"],
  ["Nightlife","/catalog/nightlife","svc-nightlife"],
  ["Wellness","/catalog/wellness","svc-wellness"]
];
var PLANS = [
  {name:"Gold", line:"Current pricing in the app", items:["The Alfred app and full catalog","Restaurant and hotel requests","Every request kept in one place"], cta:"Get the app", href:APP},
  {name:"Platinum", line:"Current pricing in the app", items:["Everything in Gold","Human concierge coordination","Trips with several bookings and groups","Request support on WhatsApp"], cta:"Get the app", href:APP},
  {name:"Centurion", line:"By invitation", items:["Everything in Platinum","A dedicated personal agent","Requests across several cities","Private event support"], cta:"Apply on WhatsApp", ask:"Hi Alfred, I'd like to apply for Centurion."}
];

/* Four priced yachts with a photo, spread from small to large. */
function pick(rows){
  var ok = (rows || []).filter(function(y){ return price4(y) && y.hero_image_url; });
  if(ok.length < 4) return ok;
  return [0.12, 0.4, 0.7, 0.98].map(function(f){ return ok[Math.floor(f * (ok.length - 1))]; });
}

export default function HomePage(){
  var [intro, setIntro] = useState(introWanted);
  var [open, setOpen] = useState(false);
  useEffect(function(){
    if(intro) return;
    var t = setTimeout(function(){ setOpen(true); }, 60);
    return function(){ clearTimeout(t); };
  }, []);
  var yachts = useCityYachts("Miami");
  var cards = pick(yachts);
  var from = yachts && yachts.length ? startingPrice(yachts, "Miami") : null;

  /* "/#destinations" links arrive before this page is drawn. */
  useEffect(function(){
    var id = window.location.hash.slice(1);
    var el = id && document.getElementById(id);
    if(el) el.scrollIntoView();
  }, []);

  return <div className="al-root" style={{background:"#0A0A0B", color:"#FAFAFA", minHeight:"100vh"}}>
    <SEOHead {...SEO.home}/>
    {intro && <Intro onReveal={function(){ setOpen(true); }} onDone={function(){ setIntro(false); }}/>}
    <SiteHeader mode="photo" quiet/>
    <main>
      <BlackHero on={open}/>

      <section className="al-wrap al-sec" id="destinations" style={{scrollMarginTop:20}}>
        <h2>Where are you going?</h2>
        <p className="al-sub">Pick a city to see its restaurants, hotels, boats and cars.</p>
        <div className="al-cities">{CITIES.map(function(c, i){
          return <a key={c.slug} className="al-tile" href={"/city/" + c.slug}><img src={"/img/" + c.slug + (i === 0 ? "" : "-m") + ".webp"} alt="" loading="lazy"/><div><b>{c.name}</b><span>{c.note}</span></div></a>;
        })}</div>
      </section>

      <section className="al-wrap al-sec">
        <h2>What do you need?</h2>
        <p className="al-sub">Browse the catalog, or skip it and just ask.</p>
        <div className="al-services">{SERVICES.map(function(s){
          return <a key={s[0]} className="al-tile" href={s[1]}><img src={"/img/" + s[2] + ".webp"} alt="" loading="lazy"/><div><b>{s[0]}</b></div></a>;
        })}</div>
      </section>

      {cards.length > 0 && <section className="al-wrap al-sec">
        <div className="al-row"><div>
          <h2>Yachts in Miami{from ? " from " + from.low : ""}</h2>
          <p className="al-sub">{from ? "That is the price " + from.unit + ". " : ""}Alfred confirms the final price for your date.</p>
        </div><a className="al-more" href="/city/miami/yachts">See all {yachts.length} yachts</a></div>
        <div className="al-yachts rail">{cards.map(function(y){ return <YachtCard key={y.id} yacht={y}/>; })}</div>
      </section>}

      <section className="al-wrap al-sec">
        <h2>How it works</h2>
        <ol className="al-steps" style={{marginTop:32}}>
          <li><h3>Send a message</h3><p>City, date, number of people and budget. One message is enough.</p></li>
          <li><h3>Get options</h3><p>Alfred checks what is open for your date and sends the price and terms.</p></li>
          <li><h3>Approve</h3><p>Nothing is booked until you have seen the price, deposit and cancellation terms.</p></li>
        </ol>
      </section>

      <section className="al-wrap al-sec" id="membership">
        <h2>Membership</h2>
        <p className="al-sub">Three levels, depending on how much you want handled for you.</p>
        <div className="al-plans">{PLANS.map(function(p){
          return <div className="al-plan" key={p.name}><h3>{p.name}</h3><p>{p.line}</p><ul>{p.items.map(function(x){ return <li key={x}>{x}</li>; })}</ul>
            {p.ask ? <AskButton ask={p.ask}>{p.cta}</AskButton> : <a className="al-btn glass" href={p.href} target="_blank" rel="noopener noreferrer">{p.cta}</a>}
          </div>;
        })}</div>
      </section>

      <div className="al-sec"><section className="al-hero" style={{minHeight:460}}>
        <picture><source media="(max-width:700px)" srcSet="/img/sunset-m.webp"/><img src="/img/sunset.webp" alt="" loading="lazy"/></picture>
        <div className="al-wrap al-hero-in" style={{paddingTop:90}}>
          <h2 className="al-h2" style={{fontSize:"clamp(32px,4.6vw,60px)"}}>What can Alfred arrange for you?</h2>
          <p className="lead">Send the city and the date. That is enough to start.</p>
          <div className="al-cta"><AskButton/></div>
        </div>
      </section></div>
    </main>
    <div style={{marginTop:"calc(-1 * clamp(56px,8vw,108px))"}}><SiteFooter/></div>
    <MessageBar/>
  </div>;
}
