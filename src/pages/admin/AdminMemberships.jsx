/* People who asked for a paid tier. Approving gives the tier in the app at once (database trigger). */
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

var TIER = {gold:"Gold", plat:"Platinum", cent:"Centurion"};
var SHOW = [["pending","Waiting"],["approved","Approved"],["declined","Declined"]];

export default function AdminMemberships({onChat, onChanged}){
  var [rows, setRows] = useState(null);
  var [err, setErr] = useState("");
  var [show, setShow] = useState("pending");
  var [ask, setAsk] = useState(null);
  var [busy, setBusy] = useState(false);
  async function load(){
    var r = await supabase.from("membership_requests").select("*").order("created_at", {ascending:false});
    if(r.error) setErr("Could not load: " + r.error.message); else setRows(r.data || []);
  }
  useEffect(function(){ load(); }, []);
  async function decide(){
    setBusy(true); setErr("");
    var r = await supabase.from("membership_requests").update({status: ask.status}).eq("id", ask.id).select("id");
    setBusy(false);
    if(r.error || !(r.data || []).length){ setErr("Could not save: " + (r.error ? r.error.message : "no access")); return; }
    setAsk(null); load(); onChanged();
  }
  function count(s){ return (rows || []).filter(function(r){ return r.status === s; }).length; }
  var list = (rows || []).filter(function(r){ return r.status === show; });
  return <div>
    <div className="adm-top"><h2 className="adm-h" style={{margin:0}}>Membership requests</h2>
      <div className="adm-chips" role="group" aria-label="Show">{SHOW.map(function(s){ return <button key={s[0]} type="button" className="adm-chip" aria-pressed={show === s[0]} onClick={function(){ setShow(s[0]); setAsk(null); }}>{s[1]} · {count(s[0])}</button>; })}</div>
    </div>
    {err && <p className="adm-empty" role="alert">{err}</p>}
    {!rows && !err && <><div className="adm-skel"/><div className="adm-skel"/><div className="adm-skel"/></>}
    {rows && !list.length && <p className="adm-empty">{show === "pending" ? "Nobody is waiting." : "Nobody here yet."}</p>}
    {list.map(function(r){
      var phone = (r.phone || "").replace(/\D/g, ""), tier = TIER[r.requested_tier] || r.requested_tier, mine = ask && ask.id === r.id;
      return <div key={r.id} className="adm-req">
        <div><b>{r.full_name || "No name"}</b><p>{[phone && "+" + phone, new Date(r.created_at).toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"}), r.note].filter(Boolean).join(" · ")}</p></div>
        <span className="adm-req-tier">{tier}</span>
        {mine ? <div className="adm-req-act ask"><p>{ask.status === "approved" ? "Give " + tier + " now? Nothing is charged automatically." : "Decline this request?"}</p>
            <button type="button" className="adm-btn" onClick={function(){ setAsk(null); }}>Cancel</button>
            <button type="button" className="adm-btn white" disabled={busy} onClick={decide}>{busy ? "Saving" : ask.status === "approved" ? "Yes, approve" : "Yes, decline"}</button></div>
          : <div className="adm-req-act">
            {phone && <button type="button" className="adm-btn" onClick={function(){ onChat(phone); }}>Chat</button>}
            {r.status === "pending" && <button type="button" className="adm-btn" onClick={function(){ setAsk({id:r.id, status:"declined"}); }}>Decline</button>}
            {r.status === "pending" && <button type="button" className="adm-btn white" onClick={function(){ setAsk({id:r.id, status:"approved"}); }}>Approve</button>}
          </div>}
      </div>;
    })}
  </div>;
}
