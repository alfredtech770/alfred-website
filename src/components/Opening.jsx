/* Alfred's opening: the ALFRED intro on black, then the black ALFRED screen. */
import { useEffect, useState } from "react";
import { appStoreUrl } from "../lib/appStore";
import { CITIES } from "../lib/siteMedia";
import { AskButton } from "./Site";
import "./opening.css";

var NAMES = CITIES.map(function(c){ return c.name; });
var LETTERS = "ALFRED".split("");
var TAGLINE = "Restaurants, nightlife, and private services, through one quiet, beautiful app.".split(" ");

/* The intro plays once per visit, and never for people who asked for less motion. */
export function introWanted(){
  try{
    if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if(window.location.hash) return false;
    return sessionStorage.getItem("alfredIntroSeen") !== "1";
  }catch(e){ return false; }
}

export function Intro({onReveal, onDone}){
  var [percent, setPercent] = useState(0);
  var [ready, setReady] = useState(false);
  var [leaving, setLeaving] = useState(false);
  useEffect(function(){
    var start = Date.now(), timers = [];
    var before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    var count = setInterval(function(){
      var t = Math.min((Date.now() - start) / 1100, 1);
      setPercent(Math.floor((t < 0.5 ? t * 1.5 : 0.75 + (t - 0.5) * 0.5) * 100));
      if(t < 1) return;
      clearInterval(count);
      setReady(true);
      timers.push(setTimeout(function(){ setLeaving(true); onReveal(); }, 700));
      timers.push(setTimeout(function(){
        try{ sessionStorage.setItem("alfredIntroSeen", "1"); }catch(e){}
        onDone();
      }, 1400));
    }, 30);
    return function(){ clearInterval(count); timers.forEach(clearTimeout); document.body.style.overflow = before; };
  }, []);
  return <div className={"op-intro" + (leaving ? " leaving" : "")} aria-hidden="true">
    <p className="op-word">ALFRED</p>
    <div className="op-count">
      <div className={ready ? "off" : ""}><b>{percent}</b><i>%</i><span><em style={{width:percent + "%"}}/></span></div>
      <p className={ready ? "" : "off"}>Your concierge is ready</p>
    </div>
    <div className="op-cities"><div>{[0,1,2,3].map(function(r){
      return <span key={r}>{NAMES.map(function(n){ return <i key={n}>{n}</i>; })}</span>;
    })}</div></div>
  </div>;
}

function CityLine({on}){
  var [idx, setIdx] = useState(0);
  useEffect(function(){
    if(!on) return;
    var t = setInterval(function(){ setIdx(function(p){ return (p + 1) % NAMES.length; }); }, 2200);
    return function(){ clearInterval(t); };
  }, [on]);
  return <div className="op-explore" aria-hidden="true"><span>Explore</span><div>{NAMES.map(function(n, i){
    var last = i === (idx - 1 + NAMES.length) % NAMES.length;
    return <b key={n} className={i === idx ? "now" : last ? "past" : ""}>{n}</b>;
  })}</div><span>with Alfred</span></div>;
}

export function BlackHero({on}){
  var [y, setY] = useState(0);
  var [mouse, setMouse] = useState({x:0.5, y:0.5});
  useEffect(function(){
    if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function onScroll(){ setY(Math.min(window.scrollY, 700)); }
    function onMove(e){ setMouse({x:e.clientX / window.innerWidth, y:e.clientY / window.innerHeight}); }
    window.addEventListener("scroll", onScroll, {passive:true});
    window.addEventListener("mousemove", onMove, {passive:true});
    return function(){ window.removeEventListener("scroll", onScroll); window.removeEventListener("mousemove", onMove); };
  }, []);
  var p = Math.min(y / 600, 1);
  return <section className={"op-hero" + (on ? " on" : "")} aria-label="Alfred Concierge">
    <div className="op-glow" style={{left:mouse.x * 100 + "%", top:mouse.y * 100 + "%"}}/>
    <div className="op-line a"/><div className="op-line b"/>
    <div className="op-in" style={{opacity:Math.max(1 - p * 1.3, 0), filter:p ? "blur(" + p * 10 + "px)" : "none", transform:"translate(" + (mouse.x - 0.5) * 12 + "px," + (y * 0.3 + (mouse.y - 0.5) * 8) + "px) scale(" + (1 + p * 0.15) + ")"}}>
      <p className="op-label">Luxury Concierge</p>
      <h1>
        <span className="op-sr">Alfred Concierge for restaurants, hotels, cars, yachts and luxury services</span>
        {LETTERS.map(function(ch, i){ return <span key={i} aria-hidden="true" className="op-letter" style={{transitionDelay:0.1 + i * 0.07 + "s"}}>{ch}</span>; })}
        <span className="op-shine" aria-hidden="true"/>
      </h1>
      <CityLine on={on}/>
      <p className="op-tag">{TAGLINE.map(function(w, i){ return <span key={i} style={{transitionDelay:0.7 + i * 0.03 + "s"}}>{w + " "}</span>; })}</p>
      <div className="op-cta">
        <a className="al-btn op-app" href={appStoreUrl()} target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5c0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
          Download on the App Store
        </a>
        <AskButton/>
      </div>
    </div>
  </section>;
}
