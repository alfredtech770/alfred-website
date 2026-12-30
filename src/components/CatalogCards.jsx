/* Small cards shown under each detail page. */
import { smallImage } from "../lib/siteMedia";
import { cropFor } from "../lib/imageCrop";
import { cityMoney } from "../lib/money";
import { priceSigns, sentence, clubType, spaType, carSlug, carView } from "../lib/catalogData";
import { yachtPrices, yachtLength, yachtGuests } from "../lib/yachtFleet.mjs";

function Card({href, src, crops, name, meta, price}){
  return <a href={href} className="vx-card">
    <div className="ph">{src && <img src={smallImage(src, 760)} alt="" loading="lazy" decoding="async" style={cropFor(crops, src)} onError={function(e){ if(e.currentTarget.src !== src) e.currentTarget.src = src; }}/>}</div>
    <div className="tx"><h3>{name}</h3><p>{meta.filter(Boolean).join(", ")}</p>{price && <p className="pr">{price}</p>}</div>
  </a>;
}
function to(path, r){ return "/catalog/" + path + "/" + encodeURIComponent(r.slug || r.id); }

export function diningCard(r){ return <Card key={r.id} href={to("dining", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} meta={[r.cuisine, priceSigns(r.price_level)]}/>; }
export function clubCard(r){ return <Card key={r.id} href={to("nightlife", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} meta={[clubType(r.category), priceSigns(r.price_level)]}/>; }
export function spaCard(r){ return <Card key={r.id} href={to("wellness", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} meta={[sentence(r.type) || spaType(r), priceSigns(r.price_level)]}/>; }
export function hotelCard(r){ return <Card key={r.id} href={to("hotels", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} meta={[r.neighborhood !== r.city && r.neighborhood, r.star_rating >= 4 && r.star_rating + " stars"]}/>; }
export function yachtCard(r){
  var p = yachtPrices(r);
  return <Card key={r.id} href={to("yachts", r)} src={r.hero_image_url} crops={r.image_crops} name={r.name} meta={[yachtLength(r), yachtGuests(r) && "up to " + yachtGuests(r) + " guests"]}
    price={p.h4 ? p.h4 + " for 4 hours" : p.h8 ? p.h8 + " for 8 hours" : p.day || p.week}/>;
}
/* The same model can be listed in several cities, so the city travels with the link. */
export function carCard(r){
  var c = carView(r);
  return <Card key={c.id} href={"/catalog/exotic-cars/" + carSlug(c.name) + "?city=" + encodeURIComponent(c.city)} src={c.img} crops={c.crops} name={c.name} meta={[c.body, c.hp && c.hp + " hp"]} price={c.price ? cityMoney(c.price, c.city) + " a day" : ""}/>;
}
