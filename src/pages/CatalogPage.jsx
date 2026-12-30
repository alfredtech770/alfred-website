import SEOHead, { SEO } from "../components/SEOHead";
import { SiteHeader, SiteFooter, MessageBar } from "../components/Site";
import { BigTitle, EndCall, Arrow } from "../components/Detail";
import { CITIES } from "../lib/siteMedia";
import { SERVICES } from "./HomePage";

/* Wide tiles need a wide photo, the others use the portrait one. */
var WIDE = {"/catalog/dining":["paris", "50% 70%"], "/catalog/wellness":["cat-wellness", "50% 60%"]};

export default function CatalogPage(){
  var ask = "Hi Alfred, I'd like help with a request.";
  return <div className="al-root vx">
    <SEOHead {...SEO.catalog}/>
    <SiteHeader mode="fixed" active="Catalog"/>
    <main>
      <section className="vx-wrap hx-top">
        <div className="vx-intro"><p className="vx-k">Seven cities</p><p>Choose what you need. If it is not here, ask: Alfred can look for it.</p></div>
        <BigTitle>Catalog</BigTitle>
        <div className="hx-grid">
          {SERVICES.map(function(s, i){
            var w = WIDE[s[1]];
            return <a key={s[1]} href={s[1]}><img src={"/img/" + (w ? w[0] : s[2]) + ".webp"} alt="" loading={i < 2 ? "eager" : "lazy"} style={w ? {objectPosition:w[1]} : undefined}/>
              <div className="t"><span aria-hidden="true">{"0" + (i + 1)}</span><Arrow/></div><div className="b"><h2>{s[0]}</h2><p>{s[3]}</p></div></a>;
          })}
          <a href="/catalog/jets"><img src="/img/cat-jets-m.webp" alt="" loading="lazy" style={{objectPosition:"42% 50%"}}/><div className="t"><span aria-hidden="true">07</span><Arrow/></div><div className="b"><h2>Private jets</h2><p>Send the route and the date. A licensed operator confirms the aircraft and the price.</p></div></a>
        </div>
      </section>
      <section className="vx-paper"><div className="vx-wrap">
        <p className="vx-k">Cities</p>
        <div className="vx-head"><h2>Start with the city</h2><p className="vx-body">Every city page lists its restaurants, boats, cars, hotels and nights out.</p></div>
        <ul className="hx-cities">{CITIES.map(function(c, i){
          return <li key={c.slug}><a href={"/city/" + c.slug}><i aria-hidden="true">{"0" + (i + 1)}</i><h3>{c.name}</h3><span>{c.note}</span><img src={"/img/" + c.slug + "-m.webp"} alt="" loading="lazy"/></a></li>;
        })}</ul>
      </div></section>
      <EndCall title="Or just ask" text="Send a message with the city, the date and what you want. A concierge replies on WhatsApp." ask={ask}/>
    </main>
    <SiteFooter/>
    <MessageBar ask={ask}/>
  </div>;
}
