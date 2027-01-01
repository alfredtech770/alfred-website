import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Photo from "../components/Photo";
import SEOHead from "../components/SEOHead";
import { withFacts, carGuideMeta, carGuideFaqs } from "../lib/pageFacts.mjs";
import { YachtPriceBands, YachtFleetTable } from "../components/YachtFleet";
import { price4, yachtMoney, fleetFaqs, priceSummary, sortFleet, yachtLength, yachtPrices, yachtGuests } from "../lib/yachtFleet.mjs";
import { CarSearch, CarResults, CarAfter, tripAsk } from "../components/CarMonth";
import { monthlyFleet, monthFaqs, orderFaqs } from "../lib/carMonth.mjs";
import { SiteHeader, SiteFooter, PhotoHero, AskButton, MessageBar } from "../components/Site";
import { askUrl, guidePhoto, smallImage } from "../lib/siteMedia";
import { chosen } from "../lib/trip";
import Roll from "../components/Roll";
import { ruleRows, cardNote, nightsNote, TABLE_STEPS, CHECKED } from "../lib/tables.mjs";
import { cropFor } from "../lib/imageCrop";
import { cuisineLabel } from "../data/cuisines";
import { plainGuide, labels, placeNote, onePerBrand, monthName } from "../lib/guideExtra.mjs";
import LONGTAIL from "../data/longtail";

var wide=function(s){return{fontFamily:"var(--wide)",fontStretch:"120%",fontWeight:480,letterSpacing:"-.015em",lineHeight:1.12,textTransform:"uppercase",textWrap:"balance",fontSize:s}};
var sf=function(s,w){return{fontFamily:"-apple-system,'SF Pro Display','Helvetica Neue',sans-serif",fontSize:s,fontWeight:w||400,WebkitFontSmoothing:"antialiased"}};
var C={bg:"#0A0A0B",el:"#18181B",srf:"#1F1F23",bd:"#2C2C31",s1:"#F4F4F5",s2:"#E4E4E7",s3:"#D4D4D8",s4:"#B4B4BB",s5:"#A1A1A8",s6:"#8E8E96",s7:"#3F3F46",gn:"#34C759",gold:"#FFD60A"};

var BASE = "https://alfredconcierge.app";
var WHATSAPP = "https://wa.me/33743713649";

function slugify(n){return (n||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"")}
// Cars: DB stores brand + name split; the catalog links use slugify(brand+name).
function carFullName(r){
  var name=(r.name||"").trim(), brand=(r.brand||"").trim();
  return brand && name && name.toLowerCase().indexOf(brand.toLowerCase())!==0 ? brand+" "+name : name;
}
var dollars=function(n){return n?Array(Math.min(5,n)+1).join("$"):null};

// Per-vertical adapters so one component powers /best/ pages for restaurants,
// exotic cars and hotels. Config entries set `table` (default "restaurants").
var VERTICALS = {
  restaurants: {
    type:"Restaurant", listNoun:"venues", cta:"a table",
    crumb:{label:"Dining", href:"/catalog/dining"},
    browse:{label:"restaurants", href:"/catalog/dining"},
    detailUrl:function(r){return "/catalog/dining/"+(r.slug||"")},
    displayName:function(r){return r.name},
    subtitle:function(r){return [r.cuisine, r.neighborhood||r.city, dollars(r.price_level)].filter(Boolean).join(" · ")},
  },
  cars: {
    type:"Product", listNoun:"cars", cta:"this car",
    crumb:{label:"Exotic Cars", href:"/catalog/exotic-cars"},
    browse:{label:"cars", href:"/catalog/exotic-cars"},
    detailUrl:function(r){return "/catalog/exotic-cars/"+slugify(carFullName(r))},
    displayName:function(r){return carFullName(r)},
    subtitle:function(r){return [r.category||r.type, r.hp?r.hp+" hp":null, r.price_1_day?"$"+r.price_1_day+"/day":null].filter(Boolean).join(" · ")},
  },
  yachts: {
    type:"Product", listNoun:"yachts", cta:"a yacht", plainList:true,
    crumb:{label:"Yachts", href:"/catalog/yachts"},
    browse:{label:"yachts", href:"/catalog/yachts"},
    detailUrl:function(r){return "/catalog/yachts/"+r.slug},
    displayName:function(r){return r.name},
    subtitle:function(r){return [yachtLength(r), r.location].filter(Boolean).join(" · ")},
  },
  accommodations: {
    type:"Hotel", listNoun:"hotels", cta:"this stay",
    crumb:{label:"Hotels", href:"/catalog/hotels"},
    browse:{label:"hotels", href:"/catalog/hotels"},
    detailUrl:function(r){return "/catalog/hotels/"+(r.slug||r.id)},
    displayName:function(r){return r.name},
    subtitle:function(r){return [r.star_rating?r.star_rating+"-star":null, r.neighborhood||r.city, dollars(r.price_level)].filter(Boolean).join(" · ")},
  },
};

function buildJsonLd(slug, cfg, vert, rows){
  var pageUrl = BASE + "/best/" + slug;

  var itemList = {
    "@context":"https://schema.org",
    "@type":"ItemList",
    "name": cfg.h1,
    "description": cfg.description,
    "numberOfItems": rows.length,
    "itemListOrder":"https://schema.org/ItemListOrderAscending",
    "itemListElement": rows.map(function(r, i){
      var url = BASE + vert.detailUrl(r);
      if(vert.plainList || cfg.monthly) return {"@type":"ListItem","position": i+1, "name": vert.displayName(r), "url": url};
      var item = {
        "@type": vert.type,
        "@id": url,
        "name": vert.displayName(r),
        "url": url,
        "image": r.hero_image_url || undefined,
        "aggregateRating": r.rating && Number(r.review_count || r.reviews || 0)>0 ? {
          "@type":"AggregateRating",
          "ratingValue": String(r.rating),
          "reviewCount": String(r.review_count || r.reviews)
        } : undefined
      };
      if(vert.type==="Restaurant"){
        item.servesCuisine = r.cuisine || undefined;
        item.priceRange = dollars(r.price_level) || "$$$";
        item.address = {"@type":"PostalAddress","addressLocality": r.city || cfg.city, "addressCountry": cfg.city==="Paris" ? "FR" : "US"};
        item.acceptsReservations = true;
      } else if(vert.type==="Product"){
        item.brand = r.brand ? {"@type":"Brand","name": r.brand} : undefined;
        item.category = "Luxury & Exotic Car Rental";
        if(r.live_bookable===true&&r.price_1_day){ item.offers = {"@type":"Offer","price": r.price_1_day, "priceCurrency":"USD","url": url,"availability":"https://schema.org/InStock"}; }
      } else if(vert.type==="Hotel"){
        if(r.star_rating){ item.starRating = {"@type":"Rating","ratingValue": r.star_rating}; }
        item.priceRange = dollars(r.price_level) || "$$$$";
        item.address = {"@type":"PostalAddress","addressLocality": r.city || cfg.city};
      }
      return {"@type":"ListItem","position": i+1, "url": url, "item": item};
    })
  };

  var faqPage = cfg.faqs && cfg.faqs.length ? {
    "@context":"https://schema.org",
    "@type":"FAQPage",
    "mainEntity": cfg.faqs.map(function(f){
      return {"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}};
    })
  } : null;

  var breadcrumb = {
    "@context":"https://schema.org",
    "@type":"BreadcrumbList",
    "itemListElement":[
      {"@type":"ListItem","position":1,"name":"Home","item": BASE},
      {"@type":"ListItem","position":2,"name": vert.crumb.label,"item": BASE+vert.crumb.href},
      {"@type":"ListItem","position":3,"name": cfg.h1, "item": pageUrl}
    ]
  };

  return [itemList, faqPage, breadcrumb].filter(Boolean);
}

function Row(props){
  var [hover, setHover] = useState(false);
  var r = props.row, vert = props.vert;
  var url = vert.detailUrl(r);
  return (
    <Link
      to={url}
      onPointerEnter={function(e){if(e.pointerType==="mouse")setHover(true)}}
      onPointerLeave={function(){setHover(false)}}
      style={{
        display:"grid",
        gridTemplateColumns:"88px 1fr auto",
        alignItems:"center",
        gap:18,
        padding:"14px 18px 14px 14px",
        borderBottom:"1px solid "+C.bd,
        background: hover ? "rgba(244,244,245,0.025)" : "transparent",
        textDecoration:"none",
        transition:"background 0.2s ease",
        color: C.s1
      }}
    >
      <span style={{width:88, height:68, borderRadius:12, overflow:"hidden", background:C.srf, display:"block"}}>
        {r.hero_image_url && <img src={smallImage(r.hero_image_url,240,186)} alt="" loading="lazy" style={{width:"100%", height:"100%", objectFit:"cover", display:"block"}}/>}
      </span>
      <div style={{minWidth:0}}>
        <div style={{...sf(18,600), color: C.s1, marginBottom:4, lineHeight:1.25}}>
          {vert.displayName(r)}
        </div>
        <div style={{...sf(15), color: C.s5, lineHeight:1.4}}>
          {vert.subtitle(r)}
        </div>
      </div>
      <div style={{display:"flex", alignItems:"center", gap:14, flexShrink:0}}>
        {r.rating && Number(r.review_count || r.reviews || 0)>0 ? (
          <div style={{display:"flex", alignItems:"center", gap:4}}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill={C.gold} stroke={C.gold} strokeWidth="1"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <span style={{...sf(13,600), color: C.s1}}>{r.rating}</span>
          </div>
        ) : null}
        <span aria-hidden="true" style={{color: hover ? C.s1 : C.s5, fontSize:18}}>→</span>
      </div>
    </Link>
  );
}

/* Blocks written in longtail.js: a heading, a line, then links or steps. */
/* One thin icon per thing included, picked from its wording. */
var PACK_ICONS = [
  [/yacht/i, "M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4ZM21 14 10 2 3 14h18ZM10 2v16"],
  [/driver/i, "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M9 17h6M9 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM19 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"],
  [/bouquet/i, "M12 22v-9M12 13c-4 0-6-2.5-6-6V3l3 2.5L12 2l3 3.5L18 3v4c0 3.5-2 6-6 6ZM12 20c-3 0-5-1.5-6-4M12 20c3 0 5-1.5 6-4"],
  [/champagne/i, "M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"],
  [/gift|surprise/i, "M3 8h18v4H3zM12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 11.500 5.500 12 8c.5-2.500 2-5 4.500-5a2.500 2.500 0 0 1 0 5"],
  [/breakfast/i, "M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4ZM6 2v2M10 2v2M14 2v2"],
  [/check out/i, "M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z"],
  [/nightclub/i, "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"],
  [/decoration/i, "m12 3 1.900 5.800a2 2 0 0 0 1.300 1.300L21 12l-5.800 1.900a2 2 0 0 0-1.300 1.300L12 21l-1.900-5.800a2 2 0 0 0-1.300-1.300L3 12l5.800-1.900a2 2 0 0 0 1.300-1.300Z"],
  [/hotel/i, "M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"],
  [/table|dinner/i, "M3 2v7c0 1.100.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.100.9 2 2 2h3Zm0 0v7"]
];
function PackIcon({label}){
  var hit = PACK_ICONS.find(function(x){ return x[0].test(label); });
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={hit ? hit[1] : "m5 12 5 5L20 7"}/></svg>;
}

function PackageRoll({blocks, t}){
  return <Roll label="Packages" one="package" wide>{blocks.map(function(b, k){return (
    <article key={b.h}>
      <figure><img src={"/img/" + b.img + ".webp"} alt="" width="1280" height="800" loading={k > 1 ? "lazy" : undefined} draggable="false"/></figure>
      <div className="al-pack">
        <p className="k">{b.h}</p><h2>{b.name}</h2><p className="price">{b.price}</p>
        <p className="d">{b.p}</p>
        <ul className={b.items.length < 5 ? "one" : undefined}>{b.items.map(function(i){ return <li key={i.label}><PackIcon label={i.label}/><span>{i.href ? <Link to={i.href}>{i.label}</Link> : i.label}</span></li>; })}</ul>
        <div className="al-root"><AskButton ask={b.ask}>{t ? t.pack : "Ask for this package"}</AskButton></div>
      </div>
    </article>
  )})}</Roll>;
}
/* Yachts whose only photo is too small to show large. They stay in the catalog. */
var SMALL_PHOTO = ["55-searay-flybridge-miami"];
/* Boats that sit low in their photo: moved up so the text stays clear of them. */
var LOW_BOAT = /^(27-|38-monterey|38-axopar|40-vandutch|47-carver|50-sealine|53-azimut|55-princess|55-searay-sundancer)/;
/* The best looking boats open the row, the others follow by size, biggest first. */
var BEST_FIRST = ["66-azimut-flybridge", "62-sunseeker-flybridge", "68-galeon", "66-azimut-flybridge-miami-3", "74-sunseeker-manhattan-flybridge", "64-pershing", "40-vandutch-sb", "55-azimut-flybridge", "38-pardo", "50-sunseeker-manhattan-flybridge", "50-meridian-flybridge", "48-searay-flybridge-blue", "58-aicon-flybridge", "55-princess-viking-flybridge", "55-searay-sundancer", "53-azimut-flybridge"];
function yachtRank(y){ var i = BEST_FIRST.indexOf(String(y.slug).replace(/-miami$/, "")); return i === -1 ? 99 : i; }
function YachtRoll({rows, city, lead}){
  rows = rows.filter(function(y){ return SMALL_PHOTO.indexOf(y.slug) === -1; }).sort(function(a, b){ return yachtRank(a) - yachtRank(b) || (b.size_ft || 0) - (a.size_ft || 0); });
  if(!rows.length) return null;
  return <section className="al-yroll" aria-labelledby="yroll">
    <div className="al-packs-head"><h2 id="yroll">Add a private yacht</h2><p>{lead}</p></div>
    <Roll label="Yachts" one="yachts">{rows.map(function(y){
      var p = yachtPrices(y), guests = yachtGuests(y);
      return <article key={y.id} className={LOW_BOAT.test(y.slug) ? "low" : undefined}><Link to={"/catalog/yachts/" + y.slug}>
        {y.hero_image_url && <Photo src={smallImage(y.hero_image_url, 1280)} full={y.hero_image_url} alt={y.name + " yacht in " + city}/>}
        <div className="on">
          <h3>{y.name}</h3>
          <div><p className="price">{p.h4 ? <>{p.h4} <small>for 4 hours</small></> : "Price on request"}</p>{guests && <p className="g">Up to {guests} guests</p>}</div>
        </div>
      </Link></article>;
    })}</Roll>
    <div className="al-packs-head al-root"><Link className="al-btn glass" to={"/city/" + city.toLowerCase() + "/yachts"}>See all yachts in {city}</Link></div>
  </section>;
}

/* Places to go: the photo fills the card, the words sit on it. */
function PlaceCards({block}){
  return <section className="vc roll" aria-label={block.h}><div className="vc-head"><h2>{block.h}</h2>{block.p && <p>{block.p}</p>}</div>
    <Roll label={block.h} one="places" kind="places">{block.items.map(function(i){
      return <article key={i.label}><Link to={i.href} draggable="false"><Photo src={smallImage(i.photo, 1000)} full={i.photo} alt={i.label}/><span><b>{i.label}</b><small>{i.note}</small></span></Link></article>; })}</Roll></section>;
}
function CarBanner({block}){
  var c = block.car, item = block.items[0];
  var inside = <><span className="ph"><Photo src={smallImage(c.photo, 1400)} full={c.photo} alt={c.alt}/></span>
    <span className="tx"><h2>{block.h}</h2><p>{c.p}</p><i>{c.cta}</i></span></>;
  var cls = "vc-car" + (c.half ? " half" : "");
  return <section className="vc" aria-label={block.h}>{item ? <Link className={cls} to={item.href}>{inside}</Link> : <a className={cls} href={askUrl(c.ask)} target="_blank" rel="noopener noreferrer">{inside}</a>}</section>;
}
/* How big a yacht: one picture per size, with the lowest price of the boats on this page. */
function YachtSizes({block, rows, city}){
  return <section className="vc" aria-label={block.h}><div className="vc-head"><h2>{block.h}</h2></div>
    <div className="vs">{block.sizes.map(function(z){
      var low = Math.min.apply(null, rows.filter(function(y){ return price4(y) && y.size_ft >= (z.min || 0) && y.size_ft <= (z.max || 9999); }).map(price4));
      return <Link key={z.h} to={"/city/" + city.toLowerCase() + "/yachts"}><Photo src={smallImage(z.photo, 1280)} full={z.photo} alt={z.alt}/>
        <span><b>{z.h}</b><small>{z.p}</small>{isFinite(low) && <em>From {yachtMoney(low, city)} <small>for 4 hours</small></em>}</span></Link>; })}</div>
    <ul className="vs-notes">{block.notes.map(function(n){ return <li key={n}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>{n}</li>; })}</ul></section>;
}
function PriceSteps({block}){
  return <section className="vc" aria-label={block.h}><div className="vc-head"><h2>{block.h}</h2></div>
    <ol className="ca-steps">{block.steps.map(function(x, i){ return <li key={x[0]}><i aria-hidden="true">{i + 1}</i><h3>{x[0]}</h3><p>{x[1]}</p></li>; })}</ol></section>;
}
function Picks({blocks, cards}){
  if(!blocks || !blocks.length) return null;
  if(blocks[0].img) return <PackageRoll blocks={blocks}/>;
  if(blocks.some(function(b){ return b.car; })) return <>{blocks.map(function(b){ return b.car ? <CarBanner key={b.h} block={b}/> : <PlaceCards key={b.h} block={b}/>; })}</>;
  var list = blocks.map(function(b){return (
    <section key={b.h} style={cards ? {background:C.el, border:"1px solid "+C.bd, borderRadius:20, padding:26, display:"flex", flexDirection:"column"} : {paddingTop:24, paddingBottom:20}} className={cards ? undefined : "al-text"}>
      <h2 style={{...wide(cards?20:24), color:C.s1, margin:"0 0 10px"}}>{b.h}</h2>
      {b.price && <p style={{...wide(26), color:C.s1, margin:"0 0 18px"}}>{b.price}</p>}
      {b.p && <p style={{...sf(15), color:C.s4, lineHeight:1.6, margin:"0 0 14px"}}>{b.p}</p>}
      <ul style={{listStyle:"none", padding:0, margin:0}}>
        {b.items.map(function(i){return (
          <li key={i.label} style={{...sf(15), color:C.s3, lineHeight:1.55, padding:"12px 0", borderTop:"1px solid "+C.bd}}>
            {i.href ? <Link to={i.href} style={{color:C.s1, fontWeight:600}}>{i.label}</Link> : <span style={{color:C.s1}}>{i.label}</span>}
            {i.note && <div style={{color:C.s4, marginTop:3}}>{i.note}</div>}
          </li>
        )})}
      </ul>
      {b.ask && <div className="al-root" style={{marginTop:"auto", paddingTop:22, background:"none", minHeight:0}}><AskButton ask={b.ask}>Ask for this package</AskButton></div>}
    </section>
  )});
  return cards ? <div style={{maxWidth:1200, margin:"0 auto", padding:"16px clamp(18px,4.4vw,56px) 56px", display:"grid", gap:16, gridTemplateColumns:"repeat(auto-fit,minmax(270px,1fr))"}}>{list}</div> : <>{list}</>;
}

/* Restaurants as photo cards, then the booking rules where we know them. */
function TableRoll({title, rows, nights, note}){
  return <section className="vc roll" aria-label={title}><div className="vc-head"><h2>{title}</h2></div>
    <Roll label={title} one="restaurants" kind="places">{rows.filter(function(r){ return r.hero_image_url; }).map(function(r){
      return <article key={r.id}><Link to={"/catalog/dining/" + r.slug} draggable="false"><Photo src={smallImage(r.hero_image_url, 1000)} full={r.hero_image_url} alt={r.name} style={cropFor(r.image_crops, r.hero_image_url)}/><span><b>{String(r.name).trim()}</b><small>{note ? note(r) : (nights && nightsNote(r)) || cardNote(r) || [cuisineLabel(r), dollars(r.price_level)].filter(Boolean).join(", ")}</small></span></Link></article>; })}</Roll></section>;
}
function RuleTable({title, rows}){
  var list = ruleRows(rows);
  if(!list.length) return null;
  return <section className="vc" aria-label={title}><div className="vc-head"><h2>{title}</h2></div>
    <dl className="tr">{list.map(function(x){ return <div key={x.slug}><dt><Link to={"/catalog/dining/" + x.slug}>{x.name}</Link></dt><dd>{x.opens && <><small>Bookings open</small>{x.opens}</>}</dd><dd><small>If it is full</small>{x.full}</dd></div>; })}</dl>
    <p className="tr-note">Checked in {CHECKED} with the restaurants, Resy and The Infatuation. Rules can change, so Alfred checks again for your date.</p></section>;
}

function GuideSection({x}){
  return (
    <section className="al-text" style={{paddingTop:16, paddingBottom:20}}>
      <h2 style={{...wide(24), color: C.s1, marginBottom: 10}}>{x.h}</h2>
      <p style={{...sf(16), color: C.s3, lineHeight: 1.65}}>{x.p}</p>
      {x.table && <div style={{overflowX:"auto", border:"1px solid "+C.bd, borderRadius:18, background:C.el, marginTop:18}}>
        <table style={{width:"100%", minWidth:x.table.some(function(l){ return l.some(function(c){ return c.length > 44; }); }) ? 720 : undefined, borderCollapse:"collapse"}}>
          <thead><tr>{x.table[0].map(function(c){return <th key={c} style={{...sf(12,600), color:C.s4, textAlign:"left", padding:"12px 16px", borderBottom:"1px solid "+C.bd}}>{c}</th>})}</tr></thead>
          <tbody>{x.table.slice(1).map(function(r){return <tr key={r[0]}>{r.map(function(c,i){return <td key={i} style={{...sf(14,i?400:600), color:i?C.s3:C.s1, padding:"12px 16px", borderBottom:"1px solid "+C.bd}}>{c}</td>})}</tr>})}</tbody>
        </table>
      </div>}
      {x.links && <ul style={{listStyle:"none", padding:0, margin:"14px 0 0", columns:"260px 2"}}>{x.links.map(function(l){ return <li key={l.href} style={{...sf(14), padding:"5px 0"}}><a href={l.href} target="_blank" rel="noopener noreferrer" style={{color:C.s3}}>{l.label}</a></li>; })}</ul>}
    </section>
  );
}
/* One car per brand, whole car in the picture, text under it. */
function CarRoll({title, rows, cfg}){
  return <section className="vc roll" aria-label={title}><div className="vc-head"><h2>{title}</h2></div>
    <Roll label={title} one="cars" kind="cars">{onePerBrand(rows).filter(function(r){ return Number(r.price_1_day) >= 250; }).map(function(r){
      return <article key={r.id}><Link to={"/catalog/exotic-cars/" + slugify(carFullName(r))} draggable="false"><Photo src={smallImage(r.hero_image_url, 900)} full={r.hero_image_url} alt={carFullName(r)}/><span><b>{carFullName(r)}</b><small>{placeNote(r, cfg)}</small></span></Link></article>; })}</Roll></section>;
}

export default function LongTailPage(){
  var params = useParams();
  var slug = params.slug;
  var cfg = LONGTAIL[slug];
  var vert = VERTICALS[(cfg && cfg.table) || "restaurants"];

  var [rows, setRows] = useState([]);
  var [extra, setExtra] = useState([]);
  var [loading, setLoading] = useState(true);
  var [trip, setTrip] = useState(function(){ var a = chosen("from", ""), b = chosen("to", ""); return a && b > a ? {from:a, to:b, len:30} : {from:"", to:"", len:30}; });
  /* The dates stay in the address, so the page can be shared or reopened with them. */
  function pickTrip(t){
    setTrip(t);
    window.history.replaceState(window.history.state, "", window.location.pathname + (t.from && t.to ? "?from=" + t.from + "&to=" + t.to : ""));
  }

  useEffect(function(){
    if(!cfg || cfg.page){ setRows([]); setLoading(false); return; }
    var alive = true;
    (async function(){
      /* Only this city: quicker, and a table can hold more rows than one answer returns (1,000). */
      var ask = supabase.from(cfg.table || "restaurants").select("*").neq("is_active", false);
      var resp = await (cfg.city ? ask.ilike("city", "%" + cfg.city + "%") : ask);
      if(cfg.auto === "index"){ var boats = await supabase.from("yachts").select("*").neq("is_active", false).eq("city", cfg.city); if(!alive) return; setExtra((boats.data || []).filter(function(y){ return y.slug; })); }
      if(!alive) return;
      var all = resp.data || [];
      if((cfg.table || "restaurants") === "restaurants") all = all.map(withFacts);
      var filtered = all.filter(cfg.filter);
      if(cfg.auto){ setRows(filtered); setLoading(false); return; }
      if(cfg.table==="yachts"){ setRows(sortFleet(filtered)); setLoading(false); return; }
      if(cfg.monthly){ setRows(monthlyFleet(filtered)); setLoading(false); return; }
      // Stable sort: highest rating, then most reviews, then name
      filtered.sort(function(a,b){
        if(cfg.order) return cfg.order.indexOf(a.slug)-cfg.order.indexOf(b.slug);
        var ar = a.rating || 0, br = b.rating || 0;
        if(br !== ar) return br - ar;
        var arv = a.review_count || a.reviews || 0, brv = b.review_count || b.reviews || 0;
        if(brv !== arv) return brv - arv;
        return (vert.displayName(a)||"").localeCompare(vert.displayName(b)||"");
      });
      setRows(filtered.slice(0,cfg.maxItems||20));
      setLoading(false);
    })().catch(function(){if(alive){setRows([]);setLoading(false)}});
    return function(){ alive = false; };
  }, [slug]);

  if(!cfg){
    return (
      <div style={{minHeight:"100vh", background: C.bg, color: C.s1, padding:"120px 24px", textAlign:"center"}}>
        <SEOHead title="Page Not Found | Alfred Concierge" path={"/best/"+slug} noindex/>
        <h1 style={{...sf(36,700)}}>Page not found</h1>
        <p style={{...sf(15), color: C.s5, marginTop: 16}}>
          We don't have a guide at <code style={{color:C.gold}}>/best/{slug}</code> yet.
        </p>
        <Link to="/catalog/dining" style={{...sf(13,600), color: C.s1, marginTop: 24, display:"inline-block"}}>← Browse the catalog</Link>
      </div>
    );
  }

  var isYachts = cfg.table==="yachts";
  var faqs = isYachts ? fleetFaqs(rows, cfg.city, cfg.yacht).concat(cfg.faqs) : cfg.monthly ? orderFaqs(monthFaqs(rows), cfg.faqs) : carGuideFaqs(cfg, rows);
  var plain = cfg.plain ? plainGuide(cfg, rows, extra) : null, t = labels(cfg);
  if(plain) faqs = plain.faqs;
  var jsonLd = buildJsonLd(slug, {...cfg, faqs: faqs}, vert, rows);

  var ask = cfg.monthly ? tripAsk(trip) : cfg.ask || "Hi Alfred, I'd like help with "+cfg.h1+".";
  /* Yacht pages: the written line opens the page, the price summary follows with the live numbers. */
  var intro = isYachts && rows.length && !cfg.cities ? cfg.intro.slice(0,1).concat([priceSummary(rows, cfg.city, (cfg.yacht||{}).lead)], cfg.intro.slice(1)).filter(Boolean) : cfg.intro;

  return (
    <div style={{minHeight:"100vh", background: C.bg, color: C.s1}}>
      <SEOHead
        {...carGuideMeta(cfg, rows)}
        keywords={cfg.keywords}
        path={"/best/" + slug}
        lang={cfg.lang}
        jsonLd={jsonLd}
      />

      <SiteHeader mode="photo" ask={ask}/>
      <PhotoHero photo={guidePhoto(slug, cfg)} long title={cfg.h1} lead={intro[0]}
        crumbs={cfg.plain ? [{label:t.home,href:"/"},cfg.city ? {label:cfg.city,href:"/city/"+cfg.city.toLowerCase()} : {label:"Guides"}] : [{label:"Home",href:"/"},{label:vert.crumb.label,href:vert.crumb.href},{label:cfg.city}]}>
        {cfg.cities && <nav className="al-city2" aria-label="Choose your city"><span>Choose your city</span>{["Paris","Miami"].map(function(c){
          return <Link key={c} to={"/best/valentines-day-" + c.toLowerCase()} aria-current={c === cfg.city ? "page" : undefined}>{c}</Link>; })}</nav>}
        {cfg.monthly && <ul className="cm-terms">{cfg.terms.map(function(t){ return <li key={t}>{t}</li>; })}</ul>}
        {!cfg.monthly && <AskButton ask={ask}>{t.button}</AskButton>}
      </PhotoHero>
      {cfg.monthly && <><div><CarSearch rows={rows} trip={trip} onTrip={pickTrip}/>{loading ? <div style={{minHeight:1200}}/> : rows.length > 0 && <CarResults rows={rows} show={cfg.show} trip={trip} onTrip={pickTrip}/>}</div><CarAfter faqs={faqs} related={cfg.related} ask={ask}/></>}
      {cfg.cards && <>
        {intro.length > 1 && <section className="al-text" style={{paddingTop:56, paddingBottom:8}}>{intro.slice(1).map(function(p){ return <p key={p} style={{...sf(18,400), color:C.s3, lineHeight:1.6, margin:"0 0 14px"}}>{p}</p>; })}</section>}
        {loading ? <div style={{minHeight:620}}/> : rows.length > 0 && <TableRoll title={cfg.listTitle || cfg.h1} rows={rows} nights={cfg.nights}/>}
        {cfg.rules && <RuleTable title={cfg.rules} rows={rows}/>}
        <CarAfter steps={TABLE_STEPS} more={"More in " + cfg.city} faqs={faqs} related={cfg.related} ask={ask}/>
      </>}
      {plain && <>
        {intro.length > 1 && <section className="al-text" style={{paddingTop:56, paddingBottom:8}}>{intro.slice(1).map(function(p){ return <p key={p} style={{...sf(18,400), color:C.s3, lineHeight:1.6, margin:"0 0 14px"}}>{p}</p>; })}</section>}
        {cfg.packages && <PackageRoll blocks={cfg.packages} t={t}/>}
        {cfg.listTitle && (loading ? <div style={{minHeight:620}}/> : rows.length > 0 && (cfg.table === "cars" ? <CarRoll title={cfg.listTitle} rows={rows} cfg={cfg}/> : <TableRoll title={cfg.listTitle} rows={rows} note={function(r){ return placeNote(r, cfg); }}/>))}
        {cfg.auto && loading ? <div style={{minHeight:900}}/> : <div style={{paddingTop:intro.length > 1 ? 8 : 40}}>{plain.sections.map(function(x){ return <GuideSection key={x.h} x={x}/>; })}
          {plain.priced && <p className="al-text" style={{...sf(14), color:C.s5, paddingTop:0, paddingBottom:16}}>{t.changed(monthName(plain.priced, cfg.lang))}</p>}</div>}
        <CarAfter steps={cfg.steps} more={t.more} faqs={faqs} related={cfg.related} ask={ask} t={t}/>
      </>}
      {!cfg.monthly && !cfg.cards && !cfg.plain && <>
      <section className="al-text" style={{paddingTop:56, paddingBottom:32}}>
        {intro.slice(1).map(function(p, i){
          return <p key={i} style={{...sf(18,400), color: C.s3, lineHeight: 1.6, marginBottom: 18}}>{p}</p>;
        })}
      </section>

      <Picks blocks={cfg.packages} cards/>
      {/* Blocks marked early sit above the yachts. */}
      <Picks blocks={(cfg.picks||[]).filter(function(b){ return b.early; })}/>
      {isYachts && cfg.cities && <YachtRoll rows={rows} city={cfg.city} lead={priceSummary(rows, cfg.city, (cfg.yacht||{}).lead)}/>}
      {isYachts && !cfg.cities && <div style={{maxWidth:1200, margin:"0 auto", padding:"24px clamp(18px,4.4vw,56px) 56px", minHeight: loading ? 600 : 0}}>
        <YachtPriceBands rows={rows} city={cfg.city}/>
        <YachtFleetTable rows={rows} city={cfg.city} extras={cfg.extras}/>
      </div>}
      {(cfg.sections||[]).map(function(x){return x.sizes ? <YachtSizes key={x.h} block={x} rows={rows} city={cfg.city}/> : x.steps ? <PriceSteps key={x.h} block={x}/> : (
        <GuideSection key={x.h} x={x}/>
      )})}
      <Picks blocks={(cfg.picks||[]).filter(function(b){ return !b.early; })}/>

      {/* List */}
      {!isYachts && !cfg.monthly && <section className="al-text" style={{paddingTop:24, paddingBottom:60}}>
        <div style={{display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom: 16}}>
          <h2 style={{...wide(24), color: C.s1, margin: 0}}>
            {cfg.listTitle || "The list"} {rows.length ? "· "+rows.length+" "+vert.listNoun : ""}
          </h2>
        </div>
        <div style={{background: C.el, border:"1px solid "+C.bd, borderRadius: 20, overflow:"hidden"}}>
          {loading ? (
            <div style={{padding:"60px 24px", textAlign:"center", color: C.s5, ...sf(14)}}>Loading...</div>
          ) : rows.length === 0 ? (
            <div style={{padding:"60px 24px", textAlign:"center", color: C.s5, ...sf(14)}}>
              No matches yet. <a href={WHATSAPP} style={{color: C.s1}}>Message Alfred</a> and we'll handle it directly.
            </div>
          ) : (
            rows.map(function(r, i){ return <Row key={r.id || r.slug || i} row={r} index={i} vert={vert}/>; })
          )}
        </div>
      </section>}

      {/* Trust block */}
      <section className="al-text" style={{paddingTop:40, paddingBottom:60}}>
        <div style={{background: C.el, border:"1px solid "+C.bd, borderRadius: 20, padding: 32}}>
          <h2 style={{...wide(22), color: C.s1, marginTop:0, marginBottom: 16}}>
            Why book through Alfred
          </h2>
          <ul style={{...sf(15), color: C.s3, lineHeight: 1.7, paddingLeft: 20, margin: 0}}>
            <li>One request can include timing, party size and special requirements.</li>
            <li>Alfred checks current options and proposes alternatives when needed.</li>
            <li>Prices, availability and final terms are confirmed before booking.</li>
            <li>A human concierge coordinates the request in one conversation.</li>
          </ul>
          <a href={WHATSAPP+"?text="+encodeURIComponent(cfg.ask||"Hi Alfred, I'd like "+vert.cta+". "+cfg.h1+".")} target="_blank" rel="noopener noreferrer"
             style={{display:"inline-block", marginTop: 24, padding:"14px 28px", background: C.s1, color: C.bg, borderRadius: 12, textDecoration:"none", ...sf(14,600)}}>
            Ask Alfred →
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="al-text" style={{paddingTop:40, paddingBottom:60}}>
        <h2 style={{...wide(28), color: C.s1, marginTop: 0, marginBottom: 24}}>
          Frequently asked
        </h2>
        {faqs.map(function(f, i){
          return (
            <details key={i} style={{borderBottom:"1px solid "+C.bd, padding:"20px 0"}}>
              <summary style={{...sf(16,600), color: C.s1, cursor:"pointer", listStyle:"none"}}>{f.q}</summary>
              <p style={{...sf(15), color: C.s3, lineHeight: 1.65, marginTop: 12, marginBottom: 0}}>{f.a}</p>
            </details>
          );
        })}
      </section>

      {/* Related */}
      {cfg.related && cfg.related.length ? (
        <section className="al-text" style={{paddingTop:40, paddingBottom:100}}>
          <h2 style={{...wide(24), color: C.s1, marginBottom: 16}}>
            Related guides
          </h2>
          <div style={{display:"flex", flexWrap:"wrap", gap: 12}}>
            {cfg.related.map(function(rel, i){
              return (
                <Link key={i} to={rel.href}
                      style={{...sf(13,500), color: C.s2, padding:"10px 18px", borderRadius: 999, border:"1px solid "+C.bd, background: C.el, textDecoration:"none"}}>
                  {rel.label} →
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
      </>}

      <SiteFooter/>
      <MessageBar ask={ask}/>
    </div>
  );
}
