import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { yachtColumns, yachtPrices, yachtLength, yachtGuests, priceBands, hasHourlyPrices, sortFleet, yachtMoney, yachtExtras } from "../lib/yachtFleet.mjs";
import { smallImage } from "../lib/siteMedia";
import { Tile } from "./CatalogFrame";
import "./site.css";

var FONT="-apple-system,'SF Pro Display','Helvetica Neue',sans-serif";
var C={bd:"#2C2C31",el:"#151517",s1:"#F4F4F5",s3:"#D4D4D8",s5:"#A1A1A8"};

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

var th={textAlign:"left",padding:"14px 16px",font:"600 14px "+FONT,color:C.s5,whiteSpace:"nowrap",borderBottom:"1px solid "+C.bd};
var td={padding:"15px 16px",font:"400 16px "+FONT,color:C.s3,borderBottom:"1px solid "+C.bd,whiteSpace:"nowrap"};
var h2={fontFamily:"var(--wide)",fontStretch:"120%",fontWeight:480,fontSize:"clamp(24px,3.1vw,42px)",lineHeight:1.1,letterSpacing:"-0.015em",textTransform:"uppercase",textWrap:"balance",color:C.s1,margin:"0 0 10px"};
var note={font:"400 17px/1.55 "+FONT,color:C.s5,margin:"0 0 22px",maxWidth:680};
var box={overflowX:"auto",border:"1px solid "+C.bd,borderRadius:18,background:C.el,WebkitOverflowScrolling:"touch"};

export function YachtCard({yacht, extras, showCity}){
  var y=yacht, p=yachtPrices(y);
  var prices=[[p.h4,"for 4 hours"],[p.h8,"for 8 hours"],[p.day,""],[p.week,""]].filter(function(x){return x[0]}).slice(0,2);
  return <Link to={"/catalog/yachts/"+y.slug} className="al-yacht">
    <div className="ph">{y.hero_image_url&&<img src={smallImage(y.hero_image_url,640,480)} alt={y.name+" yacht"} loading="lazy" onError={function(e){if(e.currentTarget.src!==y.hero_image_url)e.currentTarget.src=y.hero_image_url}}/>}</div>
    <b>{y.name}</b>
    <div className="m">{[showCity&&y.city,yachtGuests(y)&&"up to "+yachtGuests(y)+" guests"].filter(Boolean).join(", ")}</div>
    {extras&&<div className="m">{extras}</div>}
    <div className="p">{prices.length?prices.map(function(x,i){return <span key={i}>{i>0&&<i>, </i>}{x[0]}{x[1]&&<i> {x[1]}</i>}</span>}):"Price on request"}</div>
  </Link>;
}

/* Large photo version, for the catalog list. */
export function YachtTile({yacht, big, trip, showCity}){
  var y=yacht, p=yachtPrices(y);
  var price=[[p.h4,"for 4 hours"],[p.h8,"for 8 hours"],[p.day,""],[p.week,""]].filter(function(x){return x[0]})[0];
  return <Link to={"/catalog/yachts/"+y.slug+(trip||"")} className="cx-tile">
    <Tile img={y.hero_image_url} crops={y.image_crops} big={big} alt={y.name+" yacht"+(y.city?" in "+y.city:"")} name={y.name} label={yachtLength(y)}
      meta={[showCity&&y.city,yachtGuests(y)&&"up to "+yachtGuests(y)+" guests"].filter(Boolean).join(", ")}
      price={price?<>{price[0]}{price[1]&&<small> {price[1]}</small>}</>:<small>Price on request</small>}/>
  </Link>;
}

export function YachtPriceBands({rows,city}){
  if(!rows||!hasHourlyPrices(rows))return null;
  var head=[["Size"],["Yachts",1],["4 hours from"],["4 hours, typical",1],["8 hours from"]];
  return <section style={{marginBottom:72}}>
    <h2 style={h2}>{city} yacht prices by size</h2>
    <p style={note}>Taken from the yachts in Alfred's catalog. Alfred confirms the final price for your date.</p>
    <div style={box}><table className="al-ptable" style={{width:"100%",borderCollapse:"collapse"}}>
      <thead><tr>{head.map(function(x){return <th key={x[0]} className={x[1]?"al-wide":undefined} style={th}>{x[0]}</th>})}</tr></thead>
      <tbody>{priceBands(rows).map(function(b){return <tr key={b.label}>
        <td style={{...td,color:C.s1,fontWeight:600}}>{b.label}</td><td className="al-wide" style={td}>{b.count}</td>
        <td style={td}>{b.from4?yachtMoney(b.from4,city):"Ask"}</td><td className="al-wide" style={td}>{b.typical4?yachtMoney(b.typical4,city):"Ask"}</td><td style={td}>{b.from8?yachtMoney(b.from8,city):"Ask"}</td>
      </tr>})}</tbody></table></div>
  </section>;
}

export function YachtFleetTable({rows,city,extras}){
  var [all,setAll]=useState(false);
  if(!rows||!rows.length)return null;
  var cols=yachtColumns(rows), shown=all?rows:rows.slice(0,12);
  return <section className="al-root">
    <h2 style={h2}>{rows.length} yachts to charter in {city}</h2>
    <p style={note}>Tap a yacht for photos and everything on board. A listing is not live availability: Alfred checks your date.</p>
    <div className="al-yachts">{shown.map(function(y){return <YachtCard key={y.id} yacht={y} extras={extras?yachtExtras(y,rows):null}/>})}</div>
    {!all&&rows.length>shown.length&&<button type="button" className="al-btn glass" style={{marginTop:32}} onClick={function(){setAll(true)}}>Show all {rows.length} yachts</button>}
    <details className="al-wide" style={{marginTop:36}}>
      <summary style={{color:C.s1,fontSize:16,fontWeight:600,cursor:"pointer",marginBottom:18}}>Compare all {rows.length} in a table</summary>
      <div style={box}><table style={{width:"100%",borderCollapse:"collapse"}}>
      <thead><tr>{["Yacht","Length","Guests"].concat(cols.map(function(c){return c[1]}),["Departs from"]).map(function(x){return <th key={x} style={th}>{x}</th>})}</tr></thead>
      <tbody>{rows.map(function(y){var p=yachtPrices(y);return <tr key={y.id}>
        <td style={td}><Link to={"/catalog/yachts/"+y.slug} style={{color:C.s1,fontWeight:600,textDecoration:"none"}}>{y.name}</Link></td>
        <td style={td}>{yachtLength(y)||"Ask"}</td><td style={td}>{yachtGuests(y)||"Ask"}</td>
        {cols.map(function(c){return <td key={c[0]} style={td}>{p[c[0]]||"Ask"}</td>})}
        <td style={td}>{y.location||city}</td>
      </tr>})}</tbody></table></div>
    </details>
  </section>;
}
