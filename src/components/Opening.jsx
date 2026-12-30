/* Alfred's opening: the ALFRED intro on black, shown before the home page. */
import { useEffect, useState } from "react";
import { CITIES } from "../lib/siteMedia";
import "./opening.css";

var NAMES = CITIES.map(function(c){ return c.name; });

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
