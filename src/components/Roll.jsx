import { useEffect, useRef, useState } from "react";

/* A row of cards to swipe, with arrows. Used for the packages and the yachts. */
export default function Roll({label, one, wide, kind, children}){
  var track = useRef(null);
  var [at, setAt] = useState({left:0, seen:1});
  function read(){
    var t = track.current; if(!t) return;
    setAt({left: t.scrollLeft / Math.max(1, t.scrollWidth), seen: Math.min(1, t.clientWidth / t.scrollWidth)});
  }
  var count = children.length;
  useEffect(function(){ read(); window.addEventListener("resize", read); return function(){ window.removeEventListener("resize", read); }; }, [count]);
  function go(d){
    var t = track.current, a = t.children[0], b = t.children[1];
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var step = b ? b.offsetLeft - a.offsetLeft : t.clientWidth, side = parseFloat(getComputedStyle(t).paddingLeft) || 0;
    /* Long rows move by everything in view, short ones by a card. */
    var by = wide ? 1 : Math.max(1, Math.floor((t.clientWidth - side) / step));
    t.scrollBy({left: d * by * step, behavior: calm ? "auto" : "smooth"});
  }
  var end = at.left + at.seen > .995;
  return <div className={"al-packs " + (kind || (wide ? "" : "small"))}>
    <div className="al-packs-roll" ref={track} onScroll={read} tabIndex={0} role="group" aria-label={label + ", swipe to see them all"}>{children}</div>
    {at.seen < .995 && <div className="al-packs-ctl">
      <div aria-hidden="true"><span style={{width: at.seen * 100 + "%", left: at.left * 100 + "%"}}/></div>
      {[-1, 1].map(function(d){ return <button key={d} type="button" aria-label={(d < 0 ? "Previous " : "Next ") + one} disabled={d < 0 ? at.left < .005 : end} onClick={function(){ go(d); }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={d < 0 ? "M20 12H4m6-6-6 6 6 6" : "M4 12h16m-6-6 6 6-6 6"}/></svg></button>; })}
    </div>}
  </div>;
}
