import SEOHead, { SEO } from "../components/SEOHead";
import { SiteHeader, SiteFooter, MessageBar } from "../components/Site";
import { CITIES } from "../lib/siteMedia";
import { SERVICES } from "./HomePage";

export default function CatalogPage(){
  return <div className="al-root" style={{background:"#0A0A0B", color:"#FAFAFA", minHeight:"100vh"}}>
    <SEOHead {...SEO.catalog}/>
    <SiteHeader/>
    <main>
      <section className="al-wrap" style={{paddingTop:"clamp(36px,5vw,64px)"}}>
        <h1 className="al-h2" style={{fontSize:"clamp(36px,5vw,64px)"}}>The Alfred catalog</h1>
        <p className="al-sub">Choose a category or a city. You can also just send Alfred what you need.</p>
        <div className="al-services">{SERVICES.map(function(s){
          return <a key={s[0]} className="al-tile" href={s[1]}><img src={"/img/" + s[2] + ".webp"} alt=""/><div><b>{s[0]}</b></div></a>;
        })}</div>
        <a className="al-more" style={{display:"inline-block", marginTop:26}} href="/catalog/jets">Flying in? See private jets</a>
      </section>
      <section className="al-wrap" style={{paddingTop:"clamp(28px,5vw,64px)"}}>
        <h2 className="al-h2" style={{marginBottom:28}}>By city</h2>
        <div className="al-cities">{CITIES.map(function(c, i){
          return <a key={c.slug} className="al-tile" href={"/city/" + c.slug}><img src={"/img/" + c.slug + (i === 0 ? "" : "-m") + ".webp"} alt="" loading="lazy"/><div><b>{c.name}</b><span>{c.note}</span></div></a>;
        })}</div>
      </section>
    </main>
    <SiteFooter/>
    <MessageBar/>
  </div>;
}
