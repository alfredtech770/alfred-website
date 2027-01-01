/* Frame of the admin: header, full screen menu and the phone bar, as on the website. */
import { useEffect, useState } from "react";
import { LOGO } from "../../components/logoPaths";
import "./admin.css";

export var MAIN = [
  {id:"dashboard", label:"Today"},
  {id:"requests", label:"Requests"},
  {id:"inbox", label:"Messages"},
  {id:"bookings", label:"Bookings"},
  {id:"clients", label:"Members"},
  {id:"places", label:"Places"},
  {id:"finance", label:"Money"}
];
var PEOPLE = [
  {id:"contacts", label:"WhatsApp contacts"},
  {id:"membership_requests", label:"Membership requests"},
  {id:"points", label:"Points"},
  {id:"gifts", label:"Gifts"},
  {id:"notifications", label:"Notifications"}
];
var CONTENT = [
  {id:"featured", label:"Featured places"},
  {id:"featured_events", label:"Events"},
  {id:"empty_legs", label:"Empty legs"},
  {id:"blog", label:"Blog"},
  {id:"images", label:"Images"}
];

export function AlfredMark(){
  return <svg viewBox="0 0 112 11.4" role="img" aria-label="Alfred"><path fill="currentColor" d={LOGO}/></svg>;
}

export default function AdminShell({page, onNav, onCity, onLogout, badges, cities, cityCounts, children}){
  var [open, setOpen] = useState(false);
  useEffect(function(){
    if(!open) return;
    var before = document.body.style.overflow;
    function onKey(e){ if(e.key === "Escape") setOpen(false); }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return function(){ document.body.style.overflow = before; window.removeEventListener("keydown", onKey); };
  }, [open]);
  function go(id){ setOpen(false); onNav(id); }
  function city(c){ setOpen(false); onCity(c); }
  function link(l, short){
    var n = badges[l.id];
    return <button key={l.id} type="button" className="adm-l" aria-current={page === l.id ? "page" : undefined} onClick={function(){ go(l.id); }}>
      {l.label}{n && !short ? <sup>{n}</sup> : null}{n && short ? <sup aria-label={n + " waiting"}>{n}</sup> : null}
    </button>;
  }
  function small(l){ return <button key={l.id} type="button" onClick={function(){ go(l.id); }}>{l.label}{badges[l.id] ? <small>{badges[l.id]}</small> : null}</button>; }

  return <div className="adm">
    <header className="adm-head">
      <button type="button" className="adm-logo" onClick={function(){ go("dashboard"); }} aria-label="Alfred, back to today"><AlfredMark/></button>
      <nav className="adm-links" aria-label="Admin">{MAIN.map(function(l){ return link(l); })}</nav>
      <button type="button" className="adm-l adm-burger" aria-label="Open menu" aria-expanded={open} onClick={function(){ setOpen(true); }}>Menu <i aria-hidden="true"/></button>
    </header>

    {open && <div className="adm-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="adm-menu-top">
        <span className="adm-logo"><AlfredMark/></span>
        <button type="button" className="adm-l adm-burger x" aria-label="Close menu" autoFocus onClick={function(){ setOpen(false); }}>Close <i aria-hidden="true"/></button>
      </div>
      <div className="adm-menu-in">
        <nav className="adm-bigs" aria-label="Main">{MAIN.map(function(l){
          return <button key={l.id} type="button" className="adm-big" onClick={function(){ go(l.id); }}>{l.label}{badges[l.id] ? <b>{badges[l.id]}</b> : null}</button>;
        })}</nav>
        <nav className="adm-small" aria-label="More">
          <p>People</p><div>{PEOPLE.map(small)}</div>
          <p>Cities</p><div>{cities.map(function(c){
            var n = (cityCounts[c.key] || {}).__all__;
            return <button key={c.key} type="button" onClick={function(){ city(c.key); }}>{c.label}{n ? <small>{n.toLocaleString("en-US")}</small> : null}</button>;
          })}</div>
          <p>App and website</p><div>{CONTENT.map(small)}</div>
          <p>Account</p><div><button type="button" onClick={onLogout}>Sign out</button><button type="button" onClick={function(){ window.open("/", "_blank", "noopener"); }}>Open the website</button></div>
        </nav>
      </div>
    </div>}

    <main className="adm-main"><div className="adm-in" key={page}>{children}</div></main>
    <nav className="adm-tabs" aria-label="Quick access">{MAIN.slice(0, 4).map(function(l){ return link(l, true); })}</nav>
  </div>;
}
