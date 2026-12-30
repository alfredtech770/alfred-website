/* Small cards shown under each detail page. */
import { smallImage } from "../lib/siteMedia";
import { cropFor } from "../lib/imageCrop";
import { cityMoney } from "../lib/money";
import { Labels } from "./Site";
import { cuisineLabel } from "../data/cuisines";
import { tidy, priceSigns, clubType, spaType, carSlug, carView } from "../lib/catalogData";
import { yachtPrices, yachtLength, yachtGuests } from "../lib/yachtFleet.mjs";

function Card({href, src, crops, name, label, meta, price}){
  return <a href={href} className="vx-card">
    <div className="ph">{src && <img src={smallImage(src, 760)} alt="" loading="lazy" decoding="async" style={cropFor(crops, src)} onError={function(e){ if(e.currentTarget.src !== src) e.currentTarget.src = src; }}/>}<Labels label={label}/></div>
    <div className="tx"><h3>{tidy(name)}</h3>{meta.filter(Boolean).length > 0 && <p>{meta.filter(Boolean).join(", ")}</p>}{price && <p className="pr">{price}</p>}</div>
  </a>;
}
function to(path, r){ return "/catalog/" + path + "/" + encodeURIComponent(r.slug || r.id); }

export function diningCard(r){ return <Card key={r.id} href={to("dining", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} label={cuisineLabel(r)} meta={[priceSigns(r.price_level)]}/>; }
export function clubCard(r){ return <Card key={r.id} href={to("nightlife", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} label={clubType(r.category)} meta={[priceSigns(r.price_level)]}/>; }
export function spaCard(r){ return <Card key={r.id} href={to("wellness", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} label={spaType(r)} meta={[priceSigns(r.price_level)]}/>; }
export function hotelCard(r){ return <Card key={r.id} href={to("hotels", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} label={r.star_rating ? r.star_rating + " stars" : ""} meta={[r.neighborhood !== r.city && r.neighborhood]}/>; }
export function yachtCard(r){
  var p = yachtPrices(r);
  return <Card key={r.id} href={to("yachts", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} label={yachtLength(r)} meta={[yachtGuests(r) && "Up to " + yachtGuests(r) + " guests"]}
    price={p.h4 ? p.h4 + " for 4 hours" : p.h8 ? p.h8 + " for 8 hours" : p.day || p.week}/>;
}
/* The same model can be listed in several cities, so the city travels with the link. */
export function carCard(r){
  var c = carView(r);
  return <Card key={c.id} href={"/catalog/exotic-cars/" + carSlug(c.name) + "?city=" + encodeURIComponent(c.city)} src={c.img} crops={c.crops} name={c.name} label={c.body} meta={[c.hp && c.hp + " hp"]} price={c.price ? cityMoney(c.price, c.city) + " a day" + (c.peak ? " in peak season" : "") : ""}/>;
}
