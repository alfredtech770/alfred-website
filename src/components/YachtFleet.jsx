import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { yachtColumns, yachtPrices, yachtLength, yachtGuests, priceBands, hasHourlyPrices, sortFleet, yachtMoney, yachtExtras } from "../lib/yachtFleet.mjs";

var FONT="-apple-system,'SF Pro Display','Helvetica Neue',sans-serif";
var C={bd:"#2C2C31",el:"#141417",s1:"#F4F4F5",s3:"#D4D4D8",s5:"#8E8E96"};

/* Active yachts in one city. rows is null while loading. */
export function useCityYachts(city){
  var [rows,setRows]=useState(null);
  useEffect(function(){
    if(!city){setRows([]);return}
    var alive=true;setRows(null);
    supabase.from("yachts").select("*").eq("city",city).neq("is_active",false).then(function(res){
      if(alive)setRows(sortFleet((res.data||[]).filter(function(y){return y.slug})));
    },function(){if(alive)setRows([])});
    return function(){alive=false};
  },[city]);
  return rows;
}

var th={textAlign:"left",padding:"14px 16px",font:"600 12px "+FONT,color:C.s5,whiteSpace:"nowrap",borderBottom:"1px solid "+C.bd};
var td={padding:"14px 16px",font:"400 14px "+FONT,color:C.s3,borderBottom:"1px solid "+C.bd,whiteSpace:"nowrap"};
var h2={font:"600 clamp(24px,4vw,34px)/1.15 "+FONT,letterSpacing:"-0.02em",color:C.s1,margin:"0 0 10px"};
var note={font:"400 15px/1.6 "+FONT,color:C.s5,margin:"0 0 22px",maxWidth:680};
var box={overflowX:"auto",border:"1px solid "+C.bd,borderRadius:18,background:C.el,WebkitOverflowScrolling:"touch"};

export function YachtPriceBands({rows,city}){
  if(!rows||!hasHourlyPrices(rows))return null;
  return <section style={{marginBottom:56}}>
    <h2 style={h2}>{city} yacht prices by size</h2>
    <p style={note}>Taken from the yachts in Alfred's catalog. Alfred confirms the final price for your date.</p>
    <div style={box}><table style={{width:"100%",borderCollapse:"collapse"}}>
      <thead><tr>{["Size","Yachts","4 hours from","4 hours, typical","8 hours from"].map(function(x){return <th key={x} style={th}>{x}</th>})}</tr></thead>
      <tbody>{priceBands(rows).map(function(b){return <tr key={b.label}>
        <td style={{...td,color:C.s1,fontWeight:600}}>{b.label}</td><td style={td}>{b.count}</td>
        <td style={td}>{b.from4?yachtMoney(b.from4,city):"On request"}</td><td style={td}>{b.typical4?yachtMoney(b.typical4,city):"On request"}</td><td style={td}>{b.from8?yachtMoney(b.from8,city):"On request"}</td>
      </tr>})}</tbody></table></div>
  </section>;
}

export function YachtFleetTable({rows,city,extras}){
  if(!rows||!rows.length)return null;
  var cols=yachtColumns(rows);
  return <section>
    <h2 style={h2}>{rows.length} yachts to charter in {city}</h2>
    <p style={note}>Tap a yacht for photos and everything on board. A listing is not live availability: Alfred checks your date.</p>
    <div style={box}><table style={{width:"100%",borderCollapse:"collapse"}}>
      <thead><tr>{["Yacht","Length","Guests"].concat(cols.map(function(c){return c[1]}),extras?["Also on board"]:[],["Departs from"]).map(function(x){return <th key={x} style={th}>{x}</th>})}</tr></thead>
      <tbody>{rows.map(function(y){var p=yachtPrices(y);return <tr key={y.id}>
        <td style={td}><Link to={"/catalog/yachts/"+y.slug} style={{color:C.s1,fontWeight:600,textDecoration:"none"}}>{y.name}</Link></td>
        <td style={td}>{yachtLength(y)||"Ask"}</td><td style={td}>{yachtGuests(y)||"Ask"}</td>
        {cols.map(function(c){return <td key={c[0]} style={td}>{p[c[0]]||"On request"}</td>})}
        {extras&&<td style={td}>{yachtExtras(y,rows)||"Ask"}</td>}
        <td style={td}>{y.location||city}</td>
      </tr>})}</tbody></table></div>
  </section>;
}
