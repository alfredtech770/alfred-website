/* Money from the bookings the team saved and from the card payments. Only real amounts, no estimates. */
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { niceDate } from "./AdminHome";

var PERIODS = [["all","All time"],["year","12 months"],["month","30 days"],["week","7 days"]];
var DAYS = {week:7, month:30, year:365};
function usd(v){ return "$" + v.toLocaleString("en-US", {minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2}); }

export default function AdminMoney({onNav}){
  var [data, setData] = useState(null);
  var [err, setErr] = useState("");
  var [period, setPeriod] = useState("all");
  useEffect(function(){
    Promise.all([
      supabase.from("bookings").select("id,restaurant_name,service_type,city,status,reservation_date,created_at,gross_amount,commission_amount,commission_received").order("reservation_date", {ascending:false}),
      supabase.rpc("admin_activity", {p_limit:200, p_kinds:["payment"]}),
      supabase.from("users").select("tier")
    ]).then(function(r){
      var bad = r.find(function(x){ return x.error; });
      if(bad){ setErr(bad.error.message); return; }
      setData({bookings: r[0].data || [], payments: r[1].data || [], users: r[2].data || []});
    });
  }, []);
  if(err) return <p className="adm-empty" role="alert">Could not load: {err}</p>;
  if(!data) return <div><div className="adm-top"><h1>Money</h1></div><div className="adm-skel"/><div className="adm-skel"/><div className="adm-skel"/></div>;

  var from = DAYS[period] ? Date.now() - DAYS[period] * 86400000 : 0;
  var good = data.bookings.filter(function(b){ return b.status !== "cancelled" && b.status !== "no_show" && Date.parse(b.reservation_date || b.created_at) >= from; });
  var pays = data.payments.filter(function(p){ return Date.parse(p.at) >= from; });
  function sum(rows, k){ return rows.reduce(function(s, r){ return s + (Number(r[k]) || 0); }, 0); }
  function amount(p){ return Number(p.title.split(" ")[0].replace(/,/g, "")) || 0; }
  var gross = sum(good, "gross_amount"), ours = sum(good, "commission_amount");
  var got = sum(good.filter(function(b){ return b.commission_received; }), "commission_amount");
  var paid = pays.filter(function(p){ return p.state === "succeeded"; }), open = pays.filter(function(p){ return p.state === "requires_payment_method"; });
  var tiers = {}; data.users.forEach(function(u){ var t = (u.tier || "free").toLowerCase(); t = t === "platinum" ? "plat" : t === "centurion" ? "cent" : t; tiers[t] = (tiers[t] || 0) + 1; });
  var kinds = {}; good.forEach(function(b){ var k = b.service_type === "Accommodations" ? "Hotels" : b.service_type || "Dining"; kinds[k] = kinds[k] || {n:0, c:0}; kinds[k].n++; kinds[k].c += Number(b.commission_amount) || 0; });
  var earned = good.filter(function(b){ return Number(b.commission_amount) > 0; });

  return <div>
    <div className="adm-top"><h1>Money</h1>
      <div className="adm-chips" role="group" aria-label="Period">{PERIODS.map(function(p){ return <button key={p[0]} type="button" className="adm-chip" aria-pressed={period === p[0]} onClick={function(){ setPeriod(p[0]); }}>{p[1]}</button>; })}</div>
    </div>
    <div className="adm-money">
      <div><span>Our commission</span><p style={{margin:0}}><strong>{usd(ours)}</strong><small>{usd(got)} marked as received</small></p></div>
      <div><span>Clients spent</span><p style={{margin:0}}><strong>{usd(gross)}</strong><small>{good.length} {good.length === 1 ? "booking" : "bookings"}, cancelled ones left out</small></p></div>
      <div><span>Paid by card</span><p style={{margin:0}}><strong>{usd(sum(paid.map(function(p){ return {a: amount(p)}; }), "a"))}</strong><small>{paid.length} {paid.length === 1 ? "payment" : "payments"} in Stripe</small></p></div>
      <div><span>Started, never paid</span><p style={{margin:0}}><strong>{open.length}</strong><small>{usd(sum(open.map(function(p){ return {a: amount(p)}; }), "a"))} in total</small></p></div>
    </div>
    <div className="adm-two">
      <section><div className="adm-sec"><h2>Commissions</h2><button type="button" className="adm-link" onClick={function(){ onNav("bookings"); }}>All bookings</button></div>
        {!earned.length && <p className="adm-empty">No commission saved for this period.</p>}
        {earned.slice(0, 12).map(function(b){ return <div key={b.id} className="adm-line"><div><b>{b.restaurant_name || "Booking"}</b><p>{[b.reservation_date && niceDate(b.reservation_date) + " " + b.reservation_date.slice(0, 4), b.city].filter(Boolean).join(", ")}</p></div><span><b>{usd(Number(b.commission_amount))}</b><p>{b.commission_received ? "Received" : "Not received yet"}</p></span></div>; })}
      </section>
      <section><div className="adm-sec"><h2>Card payments</h2></div>
        {!pays.length && <p className="adm-empty">No payment for this period.</p>}
        {pays.slice(0, 12).map(function(p){ return <div key={p.ref} className="adm-line"><div><b>{p.who || "No name"}</b><p>{new Date(p.at).toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"})}</p></div><span><b>{usd(amount(p))}</b><p className={"adm-tag " + (p.state === "succeeded" ? "good" : "")}>{p.detail}</p></span></div>; })}
      </section>
      <section><div className="adm-sec"><h2>By kind</h2></div>
        {Object.keys(kinds).sort(function(a, b){ return kinds[b].c - kinds[a].c; }).map(function(k){ return <div key={k} className="adm-line"><div><b>{k}</b><p>{kinds[k].n} {kinds[k].n === 1 ? "booking" : "bookings"}</p></div><span><b>{usd(kinds[k].c)}</b></span></div>; })}
        {!good.length && <p className="adm-empty">Nothing for this period.</p>}
      </section>
      <section><div className="adm-sec"><h2>Members</h2><button type="button" className="adm-link" onClick={function(){ onNav("clients"); }}>All members</button></div>
        {[["cent","Centurion"],["plat","Platinum"],["gold","Gold"],["free","Free"]].map(function(t){ return <div key={t[0]} className="adm-line"><div><b>{t[1]}</b></div><span><b>{(tiers[t[0]] || 0).toLocaleString("en-US")}</b></span></div>; })}
      </section>
    </div>
  </div>;
}
