import SEOHead from "../components/SEOHead";
import { CatalogBrandNav } from "../components/brand";
import { CatalogHero, LastCall } from "../components/CatalogFrame";
import { MessageBar, SiteFooter } from "../components/Site";
import { CarAfter } from "../components/CarMonth";
import { JetSearch, RouteRoll, SizeRoll, LegRoll, LegBanner } from "../components/Jets";
import { ROUTES, JETS_META, JETS_LEAD, JET_FAQS, JET_STEPS, LEGAL } from "../lib/jets.mjs";

var ASK = "Hi Alfred, I'd like a private jet. From: , to: , date: , passengers: ";
var MORE = [["Empty legs", "/catalog/empty-legs"], ["Jets from Miami", "/city/miami/jets"], ["Jets from Paris", "/city/paris/jets"], ["Yachts", "/catalog/yachts"], ["Cars", "/catalog/exotic-cars"]].map(function(x){ return {label:x[0], href:x[1]}; });

export default function JetsPage(){
  return <div className="al-root lx" style={{minHeight:"100vh"}}>
    <SEOHead title={JETS_META.title} description={JETS_META.description} path="/catalog/jets" keepStatic/>
    <CatalogBrandNav ask={ASK}/>
    <main className="jp">
      <CatalogHero word="Private jets" ratio={8.72} ratio2={5.13} photo="cat-jets" pos="50% 45%" lead={JETS_LEAD}/>
      <JetSearch/>
      <LegRoll title="Empty legs now"/>
      <RouteRoll title="Popular routes" routes={ROUTES}/>
      <SizeRoll title="Which size of jet?"/>
      <LegBanner/>
      <CarAfter faqs={JET_FAQS} steps={JET_STEPS} ask={ASK} related={MORE} more="More from Alfred"/>
      <LastCall title="Tell Alfred where to land" ask={ASK}>{LEGAL}</LastCall>
    </main>
    <SiteFooter/>
    <MessageBar ask={ASK}/>
  </div>;
}
