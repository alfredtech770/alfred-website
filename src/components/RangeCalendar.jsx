import { useEffect, useRef, useState } from "react";

/* Dates are "YYYY-MM-DD" text, counted at noon UTC so a clock change never moves a day. */
var DAY = 864e5;
function at(d){ return new Date(d + "T12:00:00Z"); }
export function addDays(d, n){ return new Date(at(d).getTime() + n * DAY).toISOString().slice(0, 10); }
export function daysBetween(a, b){ return a && b && b > a ? Math.round((at(b) - at(a)) / DAY) : 0; }
export function today(){ var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12)).toISOString().slice(0, 10); }
export function sayDate(d, long){ return at(d).toLocaleDateString("en-US", {timeZone:"UTC", weekday:long ? "short" : undefined, month:"short", day:"numeric", year:"numeric"}); }
function monthStart(d, n){ var t = at(d); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + n, 1, 12)).toISOString().slice(0, 10); }
function monthName(d){ return at(d).toLocaleDateString("en-US", {timeZone:"UTC", month:"long", year:"numeric"}); }

function Month({first, from, to, over, min, max, focus, onPick, onOver}){
  var blank = at(first).getUTCDay(), count = daysBetween(first, monthStart(first, 1)), end = to || (from && over > from ? over : "");
  return <div className="rc-m">
    <p aria-hidden="true">{monthName(first)}</p>
    <div className="rc-w" aria-hidden="true">{["Su","Mo","Tu","We","Th","Fr","Sa"].map(function(x){ return <span key={x}>{x}</span>; })}</div>
    <div className="rc-d" role="group" aria-label={monthName(first)}>{Array.from({length:count}, function(_, i){
      var d = addDays(first, i), off = d < min || d > max, edge = d === from || d === to;
      var name = [edge && "edge", d === from && end && "start", d === end && from && "end", !to && d === end && "soft", from && end && d > from && d < end && "in"].filter(Boolean).join(" ");
      return <button key={d} type="button" data-d={d} disabled={off} className={name || undefined} style={i ? undefined : {gridColumnStart:blank + 1}} tabIndex={d === focus ? 0 : -1}
        aria-label={sayDate(d, true) + (d === from ? ", pick up" : d === to ? ", return" : "")} aria-pressed={edge} onClick={function(){ onPick(d); }} onMouseEnter={function(){ onOver(d); }}><span>{i + 1}</span></button>;
    })}</div>
  </div>;
}

/* Two months side by side, one on phones. Click the first day, then the last. */
export default function RangeCalendar({from, to, onChange}){
  var min = addDays(today(), 1), max = addDays(min, 540);
  var [view, setView] = useState(monthStart(from || min, 0)), [over, setOver] = useState(""), [focus, setFocus] = useState(from || min);
  var box = useRef(null), move = useRef(false);
  useEffect(function(){ if(move.current){ move.current = false; var b = box.current.querySelector('[data-d="' + focus + '"]'); if(b) b.focus(); } }, [focus, view]);
  function pick(d){
    setFocus(d); setOver("");
    if(!from || to || d <= from) onChange(d, ""); else onChange(from, d);
  }
  function key(e){
    var n = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7}[e.key], cur = e.target.getAttribute && e.target.getAttribute("data-d");
    if(!n || !cur) return;
    e.preventDefault();
    var d = addDays(cur, n); if(d < min || d > max) return;
    var b = box.current.querySelector('[data-d="' + d + '"]');
    move.current = true; setFocus(d);
    if(!b || !b.offsetParent) setView(monthStart(d, 0));
  }
  return <div className="rc" ref={box} onKeyDown={key} onMouseLeave={function(){ setOver(""); }}>
    <div className="rc-nav">{[-1, 1].map(function(n){
      var gone = n < 0 ? view <= monthStart(min, 0) : monthStart(view, 1) > max;
      return <button key={n} type="button" disabled={gone} aria-label={n < 0 ? "Earlier month" : "Later month"} onClick={function(){ var v = monthStart(view, n); setView(v); setFocus(v < min ? min : v); }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={n < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"}/></svg></button>; })}</div>
    {[0, 1].map(function(n){ return <Month key={n} first={monthStart(view, n)} from={from} to={to} over={over} min={min} max={max} focus={focus} onPick={pick} onOver={function(d){ if(from && !to) setOver(d); }}/>; })}
  </div>;
}
