import { useParams } from "react-router-dom";
import SEOHead from "../components/SEOHead";
import { DetailState } from "../components/Detail";
import { CatalogBrandNav } from "../components/brand";
import { CatalogHero } from "../components/CatalogFrame";
import { MessageBar, SiteFooter } from "../components/Site";
import { CarAfter } from "../components/CarMonth";
import { JetSearch, RouteRoll, SizeRoll, LegRoll, LegBanner } from "../components/Jets";
import { ROUTES, routeOf, routeMeta, routeLead, routeFacts, routeFaqs, routeAsk, sizesFor, JET_STEPS, LEGAL } from "../lib/jets.mjs";

var PHOTO = {Ibiza:"ibiza", Mykonos:"mykonos", Dubai:"dubai", London:"london", "Saint-Tropez":"saint-tropez"};
var SERVICES = {Miami:"miami", Paris:"paris", Ibiza:"ibiza", Mykonos:"mykonos", Dubai:"dubai", London:"london", "Saint-Tropez":"saint-tropez"};

export default function JetRoutePage(){
  var r = routeOf(useParams().route);
  if(!r) return <DetailState title="Route not found" text="Send Alfred your route instead. Any city works." back={{href:"/catalog/jets", label:"Private jets"}} seo={{title:"Route Not Found | Alfred Concierge", path:"/jets/not-found", noindex:true}}/>;
  var m = routeMeta(r), ask = routeAsk(r), place = SERVICES[r.to] ? r.to : r.from, slug = SERVICES[place];
  var more = [["Cars in " + place, "/city/" + slug + "/exotic-cars"], ["Yachts in " + place, "/city/" + slug + "/yachts"], ["Hotels in " + place, "/city/" + slug + "/hotels"], ["Restaurants in " + place, "/city/" + slug + "/restaurants"], ["All private jets", "/catalog/jets"]].map(function(x){ return {label:x[0], href:x[1]}; });
  var others = ROUTES.filter(function(x){ return x !== r; }).sort(function(a, b){ return (b.from === r.from) - (a.from === r.from); });
  return <div className="al-root lx" style={{minHeight:"100vh"}}>
    <SEOHead title={m.title} description={m.description} path={r.path} keepStatic/>
    <CatalogBrandNav ask={ask}/>
    <main className="jp">
      <CatalogHero word={r.name} ratio={r.wide} ratio2={r.tall} photo={PHOTO[r.to] || "cat-jets"} pos="50% 50%" lead={routeLead(r)}/>
      <JetSearch from={r.from} to={r.to}/>
      <section className="vc"><dl className="jf">{routeFacts(r).map(function(f){ return <div key={f[0]}><dt>{f[0]}</dt><dd>{f[1]}</dd></div>; })}</dl></section>
      <section className="vc"><div className="jt"><h2>Where you land</h2><p>{r.land}</p></div></section>
      <LegRoll city={r.from} title={"Empty legs around " + r.from}/>
      <SizeRoll title={r.sizes || "Jets that fly it without a stop"} sizes={sizesFor(r)}/>
      {r.price && <section className="vc"><div className="jt"><h2>What it costs</h2><p>{r.price}</p></div></section>}
      <LegBanner/>
      <CarAfter faqs={routeFaqs(r)} steps={JET_STEPS} ask={ask} related={more} more={"Once you are in " + place}/>
      <RouteRoll title="Other routes" routes={others}/>
      <p className="jlaw">{LEGAL}</p>
    </main>
    <SiteFooter/>
    <MessageBar ask={ask}/>
  </div>;
}
