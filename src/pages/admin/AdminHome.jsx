/* Today: what needs the team, the week in numbers and everything that happens, live. */
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";

var KIND = {message:"Message", ai:"Alfred AI", team:"Team", failed:"Not sent", request:"Request", booking:"Booking", payment:"Payment", member:"Member", membership:"Membership", other:"Other"};
var FILTERS = [
  {id:"all", label:"Everything", kinds:null},
  {id:"requests", label:"Requests", kinds:["request"]},
  {id:"messages", label:"Messages", kinds:["message","ai","team","failed"]},
  {id:"bookings", label:"Bookings", kinds:["booking"]},
  {id:"payments", label:"Payments", kinds:["payment"]},
  {id:"members", label:"Members", kinds:["member","membership"]},
  {id:"failed", label:"Not sent", kinds:["failed"]},
  {id:"other", label:"Other", kinds:["other"]}
];
var STATE = {
  collecting:"Alfred is collecting details", needs_human:"With the team", ready:"Ready to book", failed:"Failed",
  pending:"Waiting", requested:"Waiting", confirmed:"Confirmed", completed:"Completed", cancelled:"Cancelled", no_show:"No show",
  succeeded:"Paid", requires_payment_method:"Not paid", canceled:"Cancelled", approved:"Approved", declined:"Declined"
};
var TONE = {needs_human:"warn", ready:"warn", pending:"warn", requested:"warn", failed:"bad", succeeded:"good", confirmed:"good", completed:"good", approved:"good"};
var SERVICE = {dining:"Dining", nightlife:"Nightlife", cars:"Cars", hotels:"Hotels", wellness:"Wellness", yachts:"Yachts"};
var PAGE = 60;

export function ago(ts){
  if(!ts) return "never";
  var m = Math.max(0, Math.floor((Date.now() - Date.parse(ts)) / 60000));
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 2880 ? Math.floor(m / 60) + " h ago" : Math.floor(m / 1440) + " days ago";
}
export function niceDate(iso, long){
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {weekday: long ? "long" : "short", day:"numeric", month: long ? "long" : "short", timeZone:"UTC"});
}
function clean(text){ return (text || "").replace(/\b\d{4}-\d{2}-\d{2}\b/g, function(d){ return niceDate(d); }); }
function when(r){
  return [r.reservation_date && niceDate(r.reservation_date), r.reservation_time && r.reservation_time.slice(0, 5) !== "00:00" && r.reservation_time.slice(0, 5),
    r.party_size && r.party_size + (r.party_size === 1 ? " guest" : " guests")].filter(Boolean).join(", ");
}
function dayOf(ts){
  var d = new Date(ts), t = new Date(), y = new Date(Date.now() - 86400000);
  if(d.toDateString() === t.toDateString()) return "Today";
  if(d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long"});
}

/* Several messages in a row from the same exchange make one line. */
function fold(rows){
  var out = [], chat = {message:1, ai:1, team:1};
  rows.forEach(function(r){
    var last = out[out.length - 1];
    if(last && chat[r.kind] && last.kind === r.kind && last.phone && last.phone === r.phone && dayOf(last.at) === dayOf(r.at)) last.count++;
    else out.push({...r, count:1});
  });
  return out;
}

function Feed({filter, setFilter, tick, open}){
  var [rows, setRows] = useState(null);
  var [err, setErr] = useState("");
  var [end, setEnd] = useState(false);
  var [busy, setBusy] = useState(false);
  var now = useRef(filter); now.current = filter;
  var kinds = FILTERS.find(function(f){ return f.id === filter; }).kinds;

  var load = useCallback(async function(before){
    var asked = filter;
    var r = await supabase.rpc("admin_activity", {p_limit: PAGE, p_before: before || null, p_kinds: kinds});
    if(now.current !== asked) return;
    if(r.error){ setErr(r.error.message); return; }
    setErr("");
    var got = r.data || [];
    if(before || got.length < PAGE) setEnd(got.length < PAGE);
    setRows(function(old){
      if(!old) return got;
      var seen = {}, all = before ? old.concat(got) : got.concat(old);
      return all.filter(function(x){ var k = x.kind + x.ref; if(seen[k]) return false; seen[k] = 1; return true; });
    });
  }, [filter]);
  useEffect(function(){ setRows(null); setEnd(false); }, [filter]);
  useEffect(function(){ load(); }, [load, tick]);

  var day = "";
  return <section aria-label="Everything that happens">
    <div className="adm-sec"><h2>Everything</h2></div>
    <div className="adm-chips" role="group" aria-label="Show">
      {FILTERS.map(function(f){ return <button key={f.id} type="button" className="adm-chip" aria-pressed={filter === f.id} onClick={function(){ setFilter(f.id); }}>{f.label}</button>; })}
    </div>
    {err && <p className="adm-empty" role="alert">Could not load: {err}</p>}
    {!rows && !err && [1,2,3,4,5,6].map(function(i){ return <div key={i} className="adm-skel"/>; })}
    {rows && !rows.length && <p className="adm-empty">Nothing here yet.</p>}
    {rows && fold(rows).map(function(e){
      var d = dayOf(e.at), head = d !== day; day = d;
      var tag = e.kind === "member" ? (e.state !== "free" ? e.state : "") : (e.kind === "message" || e.kind === "ai" || e.kind === "team") ? (e.state === "read" ? "Read" : "") : e.kind === "failed" ? "" : STATE[e.state] || "";
      return <div key={e.kind + e.ref}>
        {head && <p className="adm-day">{d}</p>}
        <button type="button" className={"adm-ev " + e.kind} onClick={function(){ open(e); }}>
          <time dateTime={e.at}>{new Date(e.at).toLocaleTimeString("en-GB", {hour:"2-digit", minute:"2-digit"})}</time>
          <em>{KIND[e.kind] || e.kind}</em>
          <div><b>{e.who || (e.phone ? "+" + e.phone : "No name")}<i> · {e.title}{e.count > 1 ? ", " + e.count + " messages" : ""}</i></b>
            {e.detail && <p>{clean(e.detail)}</p>}</div>
          {tag ? <span className={"adm-tag " + (TONE[e.state] || "")}>{tag}</span> : <span/>}
        </button>
      </div>;
    })}
    {rows && rows.length > 0 && !end && <button type="button" className="adm-btn adm-more" disabled={busy} onClick={async function(){ setBusy(true); await load(rows[rows.length - 1].at); setBusy(false); }}>{busy ? "Loading" : "Show older"}</button>}
  </section>;
}

function Days({days}){
  var [on, setOn] = useState(days.length - 1);
  var max = Math.max.apply(null, days.map(function(d){ return d.people; }).concat([1])), d = days[on] || days[days.length - 1];
  return <div>
    <p aria-live="polite">{d.people} {d.people === 1 ? "person" : "people"} wrote, {on === days.length - 1 ? "today" : niceDate(d.day)}</p>
    <div className="adm-bars" role="group" aria-label="People who wrote on WhatsApp, last 14 days" onMouseLeave={function(){ setOn(days.length - 1); }}>
      {days.map(function(x, i){ return <button key={x.day} type="button" aria-label={niceDate(x.day) + ": " + x.people} onMouseEnter={function(){ setOn(i); }} onFocus={function(){ setOn(i); }} onClick={function(){ setOn(i); }}><i style={{height: x.people / max * 100 + "%"}}/></button>; })}
    </div>
  </div>;
}

function reason(rows){
  var all = rows.map(function(r){ return r.error || ""; }).join(" ");
  if(all.indexOf("131042") >= 0) return {text:"WhatsApp has unpaid charges on the account, so it refuses the welcome message and any message after 24 hours.", pay:true};
  return {text:"WhatsApp refused them. Open the list to see who did not receive an answer."};
}

export default function AdminHome({pulse, waiting, error, refreshed, onRefresh, onNav, onChat, onInbox}){
  var [filter, setFilter] = useState("all");
  var feed = useRef(null);
  function show(id){ setFilter(id); if(feed.current) feed.current.scrollIntoView({behavior:"smooth", block:"start"}); }
  function open(e){
    if(e.kind === "booking") return onNav("bookings");
    if(e.kind === "payment") return onNav("finance");
    if(e.kind === "membership") return onNav("membership_requests");
    if(e.kind === "request") return onNav("requests");
    if(e.kind === "member") return onNav("clients");
    if(e.phone) return onChat(e.phone);
    if(e.title === "Asked for a gift") return onNav("gifts");
  }
  var p = pulse, failed = p ? p.failed_7d.reduce(function(s, r){ return s + r.n; }, 0) : 0, why = failed ? reason(p.failed_7d) : null;
  var need = p ? [
    {label:"Requests to answer", n: waiting ? waiting.count : 0, note:"Handed to the team, no reply yet", go:function(){ onNav("requests"); }},
    {label:"Chats without a reply", n: p.unanswered, note: p.unanswered_open + " can still get a free reply", go:onInbox},
    {label:"Memberships to approve", n: p.membership.length, note: p.membership.length ? "Oldest since " + new Date(p.membership[p.membership.length - 1].created_at).toLocaleDateString("en-GB", {day:"numeric", month:"long"}) : "Nobody is waiting", go:function(){ onNav("membership_requests"); }},
    {label:"Bookings to confirm", n: p.bookings_pending.length, note: p.bookings_pending.length ? (function(){ var t = new Date().toISOString().slice(0, 10), late = p.bookings_pending.filter(function(b){ return b.reservation_date < t; }).length; return late ? late + (late === 1 ? " has a date already passed" : " have a date already passed") : "Waiting for your answer"; })() : "All confirmed", go:function(){ onNav("bookings"); }}
  ] : [];
  var week = p ? [["New people on WhatsApp","contacts"],["Requests","requests"],["New members","members"],["Bookings","bookings"]] : [];

  return <div>
    <div className="adm-top">
      <h1>Today</h1>
      <button type="button" className={"adm-live" + (error ? " off" : "")} onClick={onRefresh} title="Refresh now"><i aria-hidden="true"/>
        {error ? "Not up to date. Try again" : p ? "Live. Client wrote " + ago(p.last_in) + ", AI replied " + ago(p.last_ai) : "Loading"}</button>
    </div>

    {error && !p && <p className="adm-empty" role="alert">Could not load the numbers: {error}</p>}
    {failed > 0 && <div className="adm-alert" role="status">
      <div><b>{failed} {failed === 1 ? "message" : "messages"} never reached {failed === 1 ? "the client" : "clients"} this week</b><span>{why.text}</span></div>
      <button type="button" className="adm-btn" onClick={function(){ show("failed"); }}>See them</button>
      {why.pay && <a className="adm-btn white" href="https://business.facebook.com/billing_hub" target="_blank" rel="noopener noreferrer">Pay in Meta</a>}
    </div>}

    {p && <>
      <div className="adm-need">{need.map(function(n){
        return <button key={n.label} type="button" className={n.n ? "" : "zero"} onClick={n.go}>
          <span>{n.label}</span>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19L19 5M8 5h11v11"/></svg>
          <div><strong>{n.n}</strong><small>{n.note}</small></div>
        </button>;
      })}</div>
      <div className="adm-week">
        {week.map(function(w){ var n = p.week[w[1]], b = p.week[w[1] + "_prev"]; return <div key={w[1]}><p>{w[0]}</p><b>{n}</b><small>{b} the week before</small></div>; })}
        <Days days={p.days}/>
      </div>
    </>}
    {!p && !error && <div style={{margin:"12px 0 50px"}}><div className="adm-skel"/><div className="adm-skel"/><div className="adm-skel"/></div>}

    <div className="adm-cols" ref={feed} style={{scrollMarginTop:84}}>
      <Feed filter={filter} setFilter={setFilter} tick={refreshed} open={open}/>
      <aside className="adm-side">
        <section>
          <div className="adm-sec"><h2>Answer first</h2><button type="button" className="adm-link" onClick={function(){ onNav("requests"); }}>All</button></div>
          {waiting && !waiting.list.length && <p className="adm-empty">No request is waiting for the team.</p>}
          {waiting && waiting.list.slice(0, 5).map(function(r){
            return <button key={r.id} type="button" className="adm-row" onClick={function(){ onChat(r.phone); }}>
              <span><b>{r.name || "+" + r.phone}</b><span className="adm-tag warn">{ago(r.updated_at)}</span></span>
              <p>{[r.venue_text || SERVICE[r.service_type] || "Request", r.city, when(r)].filter(Boolean).join(", ")}</p>
            </button>;
          })}
        </section>
        <section>
          <div className="adm-sec"><h2>Coming up</h2><button type="button" className="adm-link" onClick={function(){ onNav("bookings"); }}>All</button></div>
          {p && !p.upcoming.length && <p className="adm-empty">No booking saved for the next 14 days. Bookings made only in Slack or WhatsApp do not appear here.</p>}
          {p && p.upcoming.slice(0, 6).map(function(b){
            return <button key={b.id} type="button" className="adm-row" onClick={function(){ onNav("bookings"); }}>
              <span><b>{b.restaurant_name || "Booking"}</b><span className={"adm-tag " + (TONE[b.status] || "")}>{STATE[b.status] || b.status}</span></span>
              <p>{[when(b), b.city, b.guest_name].filter(Boolean).join(", ")}</p>
            </button>;
          })}
        </section>
        {p && <section>
          <div className="adm-sec"><h2>Alfred AI</h2></div>
          <p className="adm-empty">{p.ai_paused ? "Silent for " + p.ai_paused + " clients because the team took over. They only get answers from a person." : "Answering everyone."}</p>
        </section>}
      </aside>
    </div>
  </div>;
}
