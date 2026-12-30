import SEOHead from "../components/SEOHead";
import CatalogSeoBody from "../components/CatalogSeoBody";
import { CatalogBrandNav } from "../components/brand";
import { CatalogHero, LastCall } from "../components/CatalogFrame";
import { AskButton, MessageBar, SiteFooter } from "../components/Site";

var ASK = "Hi Alfred, I'd like help with a private jet request. Please confirm current aircraft options, pricing and terms.";
var SEND = [
  ["Your route", "Where you leave from and where you land. Alfred can suggest a smaller airport closer to you."],
  ["Dates and times", "Say how flexible you are. A few hours can change the aircraft and the price."],
  ["Passengers and bags", "How many people, how much luggage, and any pets."],
  ["The car on the ground", "Alfred can ask for a transfer at both ends of the flight."]
];

export default function JetsPage(){
  return <div className="al-root lx" style={{minHeight:"100vh"}}>
    <SEOHead
      title="Private Jet Charter Requests | Alfred Concierge"
      description="Send Alfred your private aviation route, dates, passenger count and requirements. A licensed charter provider confirms aircraft availability, the complete quote and terms."
      path="/catalog/jets"
    />
    <CatalogBrandNav ask={ASK}/>
    <main>
      <CatalogHero word="Private jets" ratio={8.55} ratio2={5.13} photo="cat-jets" pos="50% 45%" lead="Send the route and the date. A licensed charter company confirms the aircraft, the full price and the terms."/>
      <section className="lx-wrap cx-send">
        <div><h2>What to send</h2><AskButton ask={ASK}>Send a jet request</AskButton></div>
        <dl>{SEND.map(function(s){ return <div key={s[0]}><dt>{s[0]}</dt><dd>{s[1]}</dd></div>; })}</dl>
      </section>
      <CatalogSeoBody category="jets"/>
      <LastCall title="Tell Alfred where to land" ask={ASK}>Alfred coordinates the request. The licensed provider confirms the flight, the complete quote and the operating terms.</LastCall>
    </main>
    <SiteFooter/>
    <MessageBar ask={ASK}/>
  </div>;
}
