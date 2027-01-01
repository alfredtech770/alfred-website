/* Empty legs shown on the website: the team adds its own here, the ones of the charter broker come in by themselves. */
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { usd, legDay } from "../../lib/jets.mjs";

var BLANK = {from_name:"", from_iata:"", to_name:"", to_iata:"", depart_date:"", depart_time:"", aircraft:"", seats:"", price:"", currency:"USD", note:""};
function today(){ var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

export default function AdminLegs(){
  var [rows, setRows] = useState(null), [form, setForm] = useState(BLANK), [busy, setBusy] = useState(false), [say, setSay] = useState("");
  function load(){
    supabase.from("empty_legs").select("id,source,from_name,to_name,depart_date,aircraft,price,currency,is_active,note,last_seen_at").gte("depart_date", today()).eq("is_active", true).order("depart_date").limit(500)
      .then(function(r){ if(r.error) setSay("The list could not load: " + r.error.message); setRows(r.data || []); });
  }
  useEffect(load, []);
  function field(key, label, more){ return <label><span>{label}</span><input value={form[key]} onChange={function(e){ setForm({...form, [key]:e.target.value}); }} {...more}/></label>; }
  async function add(e){
    e.preventDefault(); if(busy) return; setBusy(true); setSay("");
    var a = form.from_iata.trim().toUpperCase(), b = form.to_iata.trim().toUpperCase();
    var r = await supabase.from("empty_legs").insert({source:"team", source_id:crypto.randomUUID(), from_name:form.from_name.trim(), to_name:form.to_name.trim(), from_code:a, to_code:b, from_iata:a, to_iata:b,
      depart_date:form.depart_date, depart_time:form.depart_time || null, aircraft:form.aircraft.trim() || null, seats:form.seats ? Number(form.seats) : null, price:form.price ? Number(form.price) : null, currency:form.currency, note:form.note.trim() || null});
    setBusy(false);
    if(r.error) return setSay("Not saved: " + r.error.message);
    setForm(BLANK); setSay("Flight added. It is on the website now."); load();
  }
  async function off(row){
    var r = await supabase.from("empty_legs").update({is_active:false}).eq("id", row.id);
    setSay(r.error ? "Not removed: " + r.error.message : "Flight removed from the website."); load();
  }
  var ours = (rows || []).filter(function(r){ return r.source === "team"; }), fed = (rows || []).filter(function(r){ return r.source !== "team"; });
  return <div>
    <div className="adm-top"><h1>Empty legs</h1><a className="adm-btn" href="/catalog/empty-legs" target="_blank" rel="noopener noreferrer">Open the page</a></div>
    <form className="adm-legs" onSubmit={add}>
      {field("from_name", "From, city", {required:true, placeholder:"Miami"})}{field("from_iata", "Airport code", {required:true, pattern:"[A-Za-z]{3}", maxLength:3, placeholder:"OPF"})}
      {field("to_name", "To, city", {required:true, placeholder:"New York"})}{field("to_iata", "Airport code", {required:true, pattern:"[A-Za-z]{3}", maxLength:3, placeholder:"TEB"})}
      {field("depart_date", "Day", {required:true, type:"date", min:today()})}{field("depart_time", "Time", {type:"time"})}
      {field("aircraft", "Aircraft", {placeholder:"Challenger 350"})}{field("seats", "Seats", {type:"number", min:1, max:60})}
      {field("price", "Price, whole aircraft", {type:"number", min:1, step:"any"})}
      <label><span>Currency</span><select value={form.currency} onChange={function(e){ setForm({...form, currency:e.target.value}); }}><option>USD</option><option>EUR</option><option>GBP</option></select></label>
      {field("note", "Note for the team, not shown", {placeholder:"Operator, contact"})}
      <button type="submit" className="adm-btn white" disabled={busy}>{busy ? "Saving" : "Add flight"}</button>
    </form>
    <p className="adm-legs-say" role="status">{say}</p>
    <div className="adm-sec"><h2>Added by the team</h2></div>
    {!rows ? <p className="adm-empty">Loading</p> : !ours.length ? <p className="adm-empty">No flight yet. Only add a flight the operator has confirmed.</p> : ours.map(function(r){
      return <div key={r.id} className="adm-leg"><div><b>{r.from_name} to {r.to_name}</b><p>{[legDay(r.depart_date), r.aircraft, r.price && usd(r.price, r.currency), r.note].filter(Boolean).join(", ")}</p></div><button type="button" className="adm-btn" onClick={function(){ off(r); }}>Remove</button></div>; })}
    <div className="adm-sec" style={{marginTop:40}}><h2>From Villiers</h2></div>
    <p className="adm-empty">{fed.length ? fed.length + " flights, updated every 30 minutes." : "Not connected yet. It starts as soon as the Villiers partner code is added."}</p>
  </div>;
}
