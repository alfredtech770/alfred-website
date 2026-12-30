import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import SEOHead, { SEO } from "./components/SEOHead";
import SiteAnalytics, { trackLead } from "./components/SiteAnalytics";
import CookieConsent from "./components/CookieConsent";
import { supabase } from "./lib/supabase";
import { readStoredConsent } from "./lib/consent";
import { appStoreUrl } from "./lib/appStore";

/* Apple App Store deep-link for Alfred Concierge. Universal URL (no
 * country code) so users land on their regional storefront and
 * Smart App Banners can deep-link if they already have the app. */
const APP_STORE_URL = appStoreUrl();

/* Route pages are loaded on demand so the homepage does not ship every
 * catalog, admin and proposal implementation in its initial bundle. */
const HomePage=lazy(function(){return import("./pages/HomePage")});
const CatalogPage=lazy(function(){return import("./pages/CatalogPage")});
const DiningPage=lazy(function(){return import("./pages/DiningPage")});
const DiningDetailPage=lazy(function(){return import("./pages/DiningDetailPage")});
const NightlifePage=lazy(function(){return import("./pages/NightlifePage")});
const NightlifeDetailPage=lazy(function(){return import("./pages/NightlifeDetailPage")});
const WellnessPage=lazy(function(){return import("./pages/WellnessPage")});
const WellnessDetailPage=lazy(function(){return import("./pages/WellnessDetailPage")});
const JetsPage=lazy(function(){return import("./pages/JetsPage")});
const JetDetailPage=lazy(function(){return import("./pages/JetDetailPage")});
const ExoticCarsPage=lazy(function(){return import("./pages/ExoticCarsPage")});
const CarDetailPage=lazy(function(){return import("./pages/CarDetailPage")});
const YachtsPage=lazy(function(){return import("./pages/YachtsPage")});
const YachtDetailPage=lazy(function(){return import("./pages/YachtDetailPage")});
const EventRequestPage=lazy(function(){return import("./pages/EventRequestPage")});
const JournalReviewPage=lazy(function(){return import("./pages/JournalReviewPage")});
const CityPage=lazy(function(){return import("./pages/CityPage")});
const CityServicePage=lazy(function(){return import("./pages/CityServicePage")});
const HotelsPage=lazy(function(){return import("./pages/HotelsPage")});
const HotelDetailPage=lazy(function(){return import("./pages/HotelDetailPage")});
const CarPartnersPage=lazy(function(){return import("./pages/CarPartnersPage")});
const AdminPage=lazy(function(){return import("./pages/AdminPage")});
const ProposalBuilderPage=lazy(function(){return import("./pages/ProposalBuilderPage")});
const TermsPage=lazy(function(){return import("./pages/TermsPage")});
const PrivacyPage=lazy(function(){return import("./pages/PrivacyPage")});
const AboutPage=lazy(function(){return import("./pages/AboutPage")});
const HowItWorksPage=lazy(function(){return import("./pages/HowItWorksPage")});
const PricingPage=lazy(function(){return import("./pages/PricingPage")});
const ContactPage=lazy(function(){return import("./pages/ContactPage")});
const SupportPage=lazy(function(){return import("./pages/SupportPage")});
const LongTailPage=lazy(function(){return import("./pages/LongTailPage")});

var sf = function(size, weight){
  return {fontFamily:"-apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif", fontSize:size<13?13:size, fontWeight:weight||400, WebkitFontSmoothing:"antialiased"};
};

var C = {bg:"#0A0A0B",el:"#18181B",bd:"#2C2C31",s1:"#F4F4F5",s2:"#E4E4E7",s3:"#D4D4D8",s4:"#A1A1AA",s5:"#A1A1A8",s6:"#8E8E96",s7:"#3F3F46",gn:"#34C759",gd:"#FFD60A"};

/* ═══ 404 PAGE ═══ */
function NotFoundPage(){
  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:40,fontFamily:"-apple-system,'SF Pro Display','Helvetica Neue',sans-serif"}}>
      <SEOHead title="Page Not Found | Alfred Concierge" description="The page you're looking for doesn't exist. Explore Alfred's luxury concierge services." path={window.location.pathname} noindex/>
      <div style={{...sf(120,900),color:C.s6,letterSpacing:-4,marginBottom:8}}>404</div>
      <h1 style={{...sf(28,600),color:C.s1,marginBottom:12}}>Page not found</h1>
      <p style={{...sf(16,400),color:C.s5,marginBottom:40,textAlign:"center",maxWidth:460,lineHeight:1.6}}>The page you're looking for doesn't exist. But there's plenty to explore.</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:12,justifyContent:"center"}}>
        {[
          {label:"Browse Catalog",href:"/catalog"},
          {label:"Restaurants",href:"/catalog/dining"},
          {label:"Hotels",href:"/catalog/hotels"},
          {label:"Go Home",href:"/"}
        ].map(function(l){return <a key={l.href} href={l.href} style={{...sf(14,600),color:C.bg,background:C.s1,padding:"12px 24px",borderRadius:12,textDecoration:"none",transition:"opacity 0.2s"}} onMouseEnter={function(e){e.target.style.opacity="0.85"}} onMouseLeave={function(e){e.target.style.opacity="1"}}>{l.label}</a>})}
      </div>
      <div style={{marginTop:60,textAlign:"center"}}>
        <div style={{...sf(10,600),color:C.s6,letterSpacing:2,textTransform:"uppercase",marginBottom:16}}>Popular</div>
        {[
          {label:"Best Restaurants in Miami",href:"/best/best-restaurants-miami"},
          {label:"Italian Restaurants in Miami",href:"/best/italian-restaurants-miami"},
          {label:"Exotic Car Rental Miami",href:"/catalog/exotic-cars"},
          {label:"VIP Nightlife Miami",href:"/catalog/nightlife"},
          {label:"Yacht Charter Miami",href:"/city/miami/yachts"}
        ].map(function(l){return <a key={l.href} href={l.href} style={{...sf(14,400),color:C.s5,display:"block",marginBottom:10,textDecoration:"none",transition:"color 0.2s"}} onMouseEnter={function(e){e.target.style.color=C.s1}} onMouseLeave={function(e){e.target.style.color=C.s5}}>{l.label}</a>})}
      </div>
    </div>
  );
}

/* ═══ ROUTER ═══ */
function ConsentTelemetry(){
  var [allowed,setAllowed]=useState(function(){return readStoredConsent()?.analytics===true});
  useEffect(function(){
    function onConsent(event){setAllowed(event.detail?.analytics===true)}
    window.addEventListener("alfred:consent",onConsent);
    return function(){window.removeEventListener("alfred:consent",onConsent)};
  },[]);
  return allowed?<><Analytics/><SpeedInsights/></>:null;
}

export default function App(){
  return (
    <BrowserRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
      <Suspense fallback={<div style={{minHeight:"100vh",background:"#0A0A0B"}}/>}>
      <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path="/business" element={<AlfredPartners/>}/>
        <Route path="/partners/car-rentals" element={<CarPartnersPage/>}/>
        <Route path="/catalog" element={<CatalogPage/>}/>
        <Route path="/catalog/exotic-cars" element={<ExoticCarsPage/>}/>
        <Route path="/catalog/exotic-cars/:slug" element={<CarDetailPage/>}/>
        <Route path="/catalog/dining" element={<DiningPage/>}/>
        <Route path="/catalog/dining/:slug" element={<DiningDetailPage/>}/>
        <Route path="/catalog/nightlife" element={<NightlifePage/>}/>
        <Route path="/catalog/nightlife/:slug" element={<NightlifeDetailPage/>}/>
        <Route path="/catalog/wellness" element={<WellnessPage/>}/>
        <Route path="/catalog/wellness/:slug" element={<WellnessDetailPage/>}/>
        <Route path="/catalog/jets" element={<JetsPage/>}/>
        <Route path="/catalog/jets/:slug" element={<JetDetailPage/>}/>
        <Route path="/catalog/yachts" element={<YachtsPage/>}/>
        <Route path="/catalog/yachts/:id" element={<YachtDetailPage/>}/>
        <Route path="/events" element={<EventRequestPage/>}/>
        <Route path="/events/:slug" element={<EventRequestPage/>}/>
        <Route path="/blog" element={<JournalReviewPage/>}/>
        <Route path="/blog/:slug" element={<JournalReviewPage/>}/>
        <Route path="/city/:city/:service" element={<CityServicePage/>}/>
        <Route path="/city/:slug" element={<CityPage/>}/>
        <Route path="/catalog/hotels" element={<HotelsPage/>}/>
        <Route path="/catalog/hotels/:slug" element={<HotelDetailPage/>}/>
        <Route path="/terms" element={<TermsPage/>}/>
        <Route path="/privacy" element={<PrivacyPage/>}/>
        <Route path="/about" element={<AboutPage/>}/>
        <Route path="/how-it-works" element={<HowItWorksPage/>}/>
        <Route path="/pricing" element={<PricingPage/>}/>
        <Route path="/contact" element={<ContactPage/>}/>
        <Route path="/support" element={<SupportPage/>}/>
        <Route path="/admin" element={<AdminPage/>}/>
        <Route path="/proposal" element={<ProposalBuilderPage/>}/>
        <Route path="/best/:slug" element={<LongTailPage/>}/>
        <Route path="*" element={<NotFoundPage/>}/>
      </Routes>
      </Suspense>
      <CookieConsent/>
      <ConsentTelemetry/>
      <SiteAnalytics/>
    </BrowserRouter>
  );
}

/* ═══════════════════════════════════════
   PARTNERS PAGE
   ═══════════════════════════════════════ */
var pDiv={position:"absolute",top:0,left:"10%",right:"10%",height:1,background:"linear-gradient(90deg,transparent,"+C.bd+",transparent)"};

function PMark(p){return(<svg width={p.size} height={p.size} viewBox="0 0 100 100" fill="none" style={{display:"block"}}><text x="50" y="80" textAnchor="middle" fontFamily="'Times New Roman','Didot','Bodoni 72',Georgia,serif" fontSize="92" fontStyle="italic" fontWeight="500" fill={p.color||C.s1}>A</text></svg>)}

function useVis(ref){var[v,setV]=useState(false);useEffect(function(){if(!ref.current)return;var o=new IntersectionObserver(function(e){if(e[0].isIntersecting)setV(true)},{threshold:0.08});o.observe(ref.current);return function(){o.disconnect()}},[]);return v}

function PAnimCounter(p){
  var [val,setVal]=useState(0);
  var started=useRef(false);
  useEffect(function(){
    if(!p.active||started.current)return;
    started.current=true;
    var start=null;var dur=p.duration||1600;
    function step(ts){
      if(!start)start=ts;
      var prog=Math.min((ts-start)/dur,1);
      var ease=1-Math.pow(1-prog,3);
      setVal(Math.floor(ease*p.end));
      if(prog<1)requestAnimationFrame(step);else setVal(p.end);
    }
    requestAnimationFrame(step);
  },[p.active]);
  return <span>{p.prefix||""}{val.toLocaleString()}{p.suffix||""}</span>;
}

var CATS=[
  {icon:"🏨",title:"Hotels & Resorts",desc:"Receive stay requests with dates, guest count and room preferences.",examples:"Boutique hotels, 5-star resorts, palace hotels, villas"},
  {icon:"🍽",title:"Restaurants",desc:"Receive relevant table and private-dining requests through a human concierge.",examples:"Fine dining, Michelin-starred, chef's tables, private rooms"},
  {icon:"🌙",title:"Nightlife",desc:"Receive table and guest-list requests with the customer's requirements included.",examples:"Clubs, lounges, rooftop bars, members-only venues"},
  {icon:"💆",title:"Wellness & Spas",desc:"Connect with clients seeking premium treatments and retreats.",examples:"Luxury spas, private trainers, clinics, wellness retreats"},
  {icon:"🏎",title:"Exotic Cars",desc:"Receive rental requests with dates, location and vehicle preferences.",examples:"Supercar rentals, classic cars, chauffeur services"},
  {icon:"✈️",title:"Private Aviation",desc:"Receive charter requests with route, date and passenger requirements.",examples:"Jet charters, helicopter transfers, fractional operators"},
  {icon:"🛥",title:"Yachts & Marine",desc:"Receive day-charter and extended-trip requests for confirmed service areas.",examples:"Superyachts, day boats, sailing experiences"},
  {icon:"✦",title:"Experiences",desc:"Present request-based events, tours and tailored experiences.",examples:"VIP events, private tours, personal shopping, concierge"},
];

function AlfredPartners(){
  var [mobileMenu,setMobileMenu]=useState(false);
  var [loaded,setLoaded]=useState(false);
  var [scrollY,setScrollY]=useState(0);
  var [formData,setFormData]=useState(function(){
    var category=new URLSearchParams(window.location.search).get("category")||"";
    return {business:"",contact:"",email:"",phone:"",category:category,city:"",website:"",message:""};
  });
  var [submitted,setSubmitted]=useState(false);
  var [submitting,setSubmitting]=useState(false);
  var [submitError,setSubmitError]=useState(null);
  var [openFaq,setOpenFaq]=useState(null);

  var whyRef=useRef(null); var whyVis=useVis(whyRef);
  var revenueRef=useRef(null); var revenueVis=useVis(revenueRef);
  var catRef=useRef(null); var catVis=useVis(catRef);
  var compareRef=useRef(null); var compareVis=useVis(compareRef);
  var statsRef=useRef(null); var statsVis=useVis(statsRef);
  var howRef=useRef(null); var howVis=useVis(howRef);
  var testRef=useRef(null); var testVis=useVis(testRef);
  var formRef=useRef(null); var formVis=useVis(formRef);
  var faqRef=useRef(null); var faqVis=useVis(faqRef);

  useEffect(function(){setTimeout(function(){setLoaded(true)},200)},[]);
  useEffect(function(){var h=function(){setScrollY(window.scrollY)};window.addEventListener("scroll",h,{passive:true});return function(){window.removeEventListener("scroll",h)}},[]);

  var navOp=Math.min(scrollY/300,1);
  var heroOp=Math.max(1-scrollY/600,0);
  var handleInput=function(field){return function(e){var obj={};obj[field]=e.target.value;setFormData(Object.assign({},formData,obj))}};
  var handleSubmit=async function(){
    if(!formData.business||!formData.email||submitting)return;
    setSubmitting(true);setSubmitError(null);
    try{
      var result=await supabase.from("partner_applications").insert({
        business_name:formData.business,
        contact_name:formData.contact,
        email:formData.email,
        phone:formData.phone||null,
        category:formData.category||null,
        city:formData.city||null,
        website:formData.website||null,
        message:formData.message||null,
        status:"new"
      });
      if(result.error)throw result.error;
      trackLead({method:"partner_form",label:"Partner application"});
      setSubmitted(true);
    }catch(e){
      console.error(e);
      setSubmitError("Connection error. Please WhatsApp us instead.");
    }finally{setSubmitting(false)}
  };
  var inputStyle={width:"100%",padding:"14px 18px",borderRadius:14,background:C.el,border:"1px solid "+C.bd,color:C.s1,...sf(14),outline:"none",transition:"border-color 0.3s"};

  var FAQS=[
    {q:"Is there a fee to join?",a:"Any listing fees, commission or other commercial terms are explained during review and agreed in writing before activation."},
    {q:"What kind of clients will I reach?",a:"Alfred introduces relevant concierge requests based on the services and locations a partner confirms. Request volume and customer spend are not guaranteed."},
    {q:"How does the booking process work?",a:"A concierge coordinates the request with your nominated contact. Availability, price, deposits and cancellation terms are confirmed before a booking is final."},
    {q:"What cities do you operate in?",a:"Current service coverage is shown on Alfred's city and catalog pages. Ask the partnerships team about a specific market before applying."},
    {q:"How quickly can I get listed?",a:"Timing depends on verification, content, commercial terms and operational setup. The team confirms a realistic timeline after reviewing the application."},
    {q:"Can I control my availability?",a:"Partners confirm their own availability, blackout dates, pricing and conditions. Alfred does not represent an option as confirmed without partner approval."},
  ];

  return(
    <div style={{width:"100%",minHeight:"100vh",background:C.bg,...sf(15),color:C.s1,overflowX:"hidden"}}>
      <SEOHead {...SEO.business}/>
      <style>{`
*{margin:0;padding:0;box-sizing:border-box}::selection{background:${C.s7};color:${C.s1}}a{color:inherit;text-decoration:none}body::-webkit-scrollbar{width:0}
@keyframes grain{0%,100%{transform:translate(0,0)}25%{transform:translate(-2%,-3%)}50%{transform:translate(3%,2%)}75%{transform:translate(-1%,3%)}}
input:focus,textarea:focus,select:focus{border-color:${C.s5}!important;outline:none}
select{appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2371717A' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 16px center}
textarea{resize:vertical;min-height:100px}
.vw{max-width:880px;margin-left:auto;margin-right:auto;padding-left:40px;padding-right:40px}
.cat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;border-radius:20px;overflow:hidden;background:${C.bd}}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.why-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px}
.compare-table{display:grid;grid-template-columns:2fr 1fr 1fr;gap:0}
.test-scroll{display:flex;gap:16px;overflow-x:auto;scrollbar-width:none;-ms-overflow-style:none}
.test-scroll::-webkit-scrollbar{display:none}
@media(max-width:768px){
  .vw{padding-left:24px!important;padding-right:24px!important}
  .cat-grid{grid-template-columns:1fr 1fr!important}
  .stats-row{grid-template-columns:1fr 1fr!important}
  .form-grid{grid-template-columns:1fr!important}
  .why-grid{grid-template-columns:1fr!important;gap:14px!important}
  .biz-nav-links{display:none!important}
  .biz-menu-btn{display:flex!important}
  .hero-t{font-size:36px!important;letter-spacing:-1px!important}
  .hero-sub{font-size:14px!important;max-width:340px!important}
  .step-row{flex-direction:column!important;gap:32px!important}
  .rev-row{flex-direction:column!important;gap:16px!important}
  .compare-table{grid-template-columns:1.5fr 1fr 1fr!important}
  .contact-row{flex-direction:column!important;gap:12px!important}
}
@media(max-width:390px){
  .cat-grid{grid-template-columns:1fr!important}
  .hero-t{font-size:28px!important}
}
      `}</style>

      {/* Grain */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:9999,opacity:0.1,mixBlendMode:"overlay",backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")",backgroundSize:"180px",animation:"grain 4s steps(5) infinite"}}/>

      {/* ═══ NAV ═══ */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:100,padding:"20px 40px",display:"flex",justifyContent:"space-between",alignItems:"center",background:navOp>0.05?"rgba(10,10,11,"+Math.min(navOp*0.95,0.95)+")":"transparent",backdropFilter:navOp>0.05?"blur(24px) saturate(1.3)":"none",borderBottom:"1px solid rgba(44,44,49,"+navOp*0.8+")"}}>
        <a href="/" style={{display:"flex",alignItems:"center",gap:10}}><PMark size={20} color={C.s1}/><span style={{...sf(11,400),color:C.s4,letterSpacing:6,textTransform:"uppercase"}}>Alfred</span></a>
        <div className="biz-nav-links" style={{display:"flex",alignItems:"center",gap:20}}>
          <a href="/" style={{...sf(11),color:C.s5,transition:"color 0.3s"}} onMouseEnter={function(e){e.target.style.color=C.s1}} onMouseLeave={function(e){e.target.style.color=C.s5}}>Home</a>
          <a href="#apply" style={{padding:"10px 20px",borderRadius:12,...sf(11,600),color:C.bg,background:C.s1,transition:"transform 0.3s"}} onMouseEnter={function(e){e.currentTarget.style.transform="translateY(-1px)"}} onMouseLeave={function(e){e.currentTarget.style.transform="translateY(0)"}}>Apply Now</a>
        </div>
        <div className="biz-menu-btn" onClick={function(){setMobileMenu(true)}} style={{display:"none",alignItems:"center",justifyContent:"center",width:44,height:44,borderRadius:12,background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",cursor:"pointer"}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s1} strokeWidth="1.5" strokeLinecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
        </div>
      </nav>

      {/* ═══ MOBILE MENU (Business) ═══ */}
      {mobileMenu&&<div style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(5,5,6,0.98)",backdropFilter:"blur(60px) saturate(1.5)",display:"flex",flexDirection:"column",animation:"menuSlideIn 0.4s cubic-bezier(0.16,1,0.3,1)"}}>
        <style>{`
@keyframes menuSlideIn{from{opacity:0;transform:translateX(100%)}to{opacity:1;transform:translateX(0)}}
@keyframes menuItemIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}
@keyframes menuFadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        `}</style>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"28px 24px"}}>
          <PMark size={22} color={C.s1}/>
          <div onClick={function(){setMobileMenu(false)}} style={{width:44,height:44,borderRadius:14,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.s1} strokeWidth="1.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </div>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",padding:"0 36px"}}>
          {[{label:"Home",href:"/"},{label:"Restaurants",href:"/catalog/dining"},{label:"Hotels",href:"/catalog/hotels"},{label:"Catalog",href:"/catalog"},{label:"Business",href:"/business"},{label:"Contact",href:"https://wa.me/33743713649",ext:true}].map(function(item,i){
            return <a key={item.label} href={item.href} target={item.ext?"_blank":undefined} rel={item.ext?"noopener":undefined} onClick={function(){setMobileMenu(false)}} style={{...sf(36,300),color:C.s2,letterSpacing:-0.5,textDecoration:"none",padding:"18px 0",borderBottom:"1px solid rgba(255,255,255,0.04)",display:"flex",alignItems:"center",justifyContent:"space-between",opacity:0,animation:"menuItemIn 0.5s cubic-bezier(0.16,1,0.3,1) "+(0.15+i*0.07)+"s forwards"}}>
              <span>{item.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.s6} strokeWidth="1.5" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
          })}
        </div>
        <div style={{padding:"0 36px 48px",opacity:0,animation:"menuFadeUp 0.5s ease 0.6s forwards"}}>
          <a href="#apply" onClick={function(){setMobileMenu(false)}} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:"18px 0",borderRadius:16,background:C.s1,...sf(15,600),color:C.bg,textDecoration:"none",width:"100%"}}>Apply Now</a>
          <p style={{...sf(11,400),color:C.s6,textAlign:"center",marginTop:16,letterSpacing:0.5}}>Miami · Paris · Ibiza · Saint-Tropez · Mykonos · Dubai · London</p>
        </div>
      </div>}

      {/* ═══ HERO ═══ */}
      <section style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden",padding:"0 40px"}}>
        {[700,480,300].map(function(sz,i){return <div key={i} style={{position:"absolute",top:"45%",left:"50%",width:sz,height:sz,borderRadius:"50%",border:"1px solid rgba(244,244,245,"+(0.012+i*0.008)+")",transform:"translate(-50%,-50%)",pointerEvents:"none"}}/>})}
        <div style={{textAlign:"center",maxWidth:640,position:"relative",zIndex:2,opacity:heroOp}}>
          <div style={{opacity:loaded?1:0,transform:loaded?"translateY(0)":"translateY(16px)",transition:"all 1s cubic-bezier(0.16,1,0.3,1) 0.2s"}}>
            {/* Urgency badge */}
            <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"8px 16px",borderRadius:10,background:C.gn+"0F",border:"0.5px solid "+C.gn+"25",marginBottom:28}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:C.gn,boxShadow:"0 0 8px "+C.gn+"66"}}/>
              <span style={{...sf(11,500),color:C.gn}}>Partnership applications are open</span>
            </div>

            <h1 className="hero-t" style={{...sf(52,700),letterSpacing:-2,lineHeight:1.06,marginBottom:20}}>Grow your business<br/>with Alfred.</h1>
            <p className="hero-sub" style={{...sf(17,400),color:C.s5,lineHeight:1.7,maxWidth:460,margin:"0 auto 36px"}}>Apply to have your hotel, restaurant, venue or service reviewed for Alfred's concierge catalog. Commercial terms and onboarding requirements are confirmed before launch.</p>

            {/* Dual CTA */}
            <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
              <a href="#apply" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"16px 32px",borderRadius:14,background:C.s1,...sf(14,600),color:C.bg,transition:"transform 0.3s,box-shadow 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 12px 40px rgba(244,244,245,0.1)"}} onMouseLeave={function(e){e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                Apply to Partner
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12H19M12 5L19 12L12 19"/></svg>
              </a>
              <a href="https://wa.me/33743713649" target="_blank" rel="noopener" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"16px 28px",borderRadius:14,background:"transparent",border:"1px solid "+C.bd,...sf(14,500),color:C.s4,transition:"all 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.borderColor=C.s5;e.currentTarget.style.color=C.s1}} onMouseLeave={function(e){e.currentTarget.style.borderColor=C.bd;e.currentTarget.style.color=C.s4}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.75.75 0 00.917.918l4.458-1.495A11.934 11.934 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.278 0-4.403-.733-6.13-1.976l-.44-.324-2.644.887.887-2.644-.324-.44A9.717 9.717 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/></svg>
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ PARTNERSHIP VALUE ═══ */}
      <section ref={revenueRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:revenueVis?1:0,transition:"all 0.8s ease"}}>The Opportunity</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:48,opacity:revenueVis?1:0,transform:revenueVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>A clearer path from<br/>request to confirmation.</h2>

          <div className="rev-row" style={{display:"flex",gap:16,opacity:revenueVis?1:0,transform:revenueVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
            {[
              {label:"Relevant requests",sub:"Your profile describes what you offer so the concierge can route appropriate enquiries."},
              {label:"Terms confirmed",sub:"Availability, pricing, deposits and cancellation conditions are checked for each request."},
              {label:"Human coordination",sub:"A concierge keeps the customer and your nominated contact aligned through confirmation."},
            ].map(function(r,i){
              return(
                <div key={i} style={{flex:1,padding:"32px 28px",borderRadius:24,background:C.el,border:"1px solid "+C.bd,transition:"border-color 0.3s"}} onMouseEnter={function(e){e.currentTarget.style.borderColor=C.s7}} onMouseLeave={function(e){e.currentTarget.style.borderColor=C.bd}}>
                  <div style={{...sf(18,600),color:C.s3,marginBottom:10}}>{r.label}</div>
                  <div style={{...sf(12,400),color:C.s6,lineHeight:1.5}}>{r.sub}</div>
                </div>
              );
            })}
          </div>
          <p style={{...sf(12,400),color:C.s6,marginTop:16,opacity:revenueVis?1:0,transition:"opacity 0.8s ease 0.5s"}}>Request volume, revenue and acceptance are not guaranteed.</p>
        </div>
      </section>

      {/* ═══ WHY ALFRED ═══ */}
      <section ref={whyRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:whyVis?1:0,transition:"all 0.8s ease"}}>Why Alfred</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:48,maxWidth:500,opacity:whyVis?1:0,transform:whyVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>More than a listing.<br/>Human request coordination.</h2>

          <div className="why-grid" style={{opacity:whyVis?1:0,transform:whyVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
            {[
              {title:"Relevant enquiries",desc:"Profiles help the concierge match customer requests to the right partner options.",icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>},
              {title:"Clear commercial terms",desc:"Fees, commissions and payment terms are agreed before the partnership goes live.",icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>},
              {title:"Human concierge",desc:"A person coordinates requests, alternatives and final confirmation with your team.",icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>},
            ].map(function(item,i){
              return(
                <div key={i} style={{padding:"32px 28px",borderRadius:24,background:C.el,border:"1px solid "+C.bd,transition:"border-color 0.3s"}} onMouseEnter={function(e){e.currentTarget.style.borderColor=C.s7}} onMouseLeave={function(e){e.currentTarget.style.borderColor=C.bd}}>
                  <div style={{width:44,height:44,borderRadius:14,background:C.srf,border:"0.5px solid "+C.bd,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20}}>{item.icon}</div>
                  <h3 style={{...sf(20,600),color:C.s1,marginBottom:8}}>{item.title}</h3>
                  <p style={{...sf(13,400),color:C.s5,lineHeight:1.6}}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ INLINE CTA 1 ═══ */}
      <div className="vw" style={{marginBottom:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"24px 32px",borderRadius:20,background:"rgba(244,244,245,0.03)",border:"1px solid "+C.bd,flexWrap:"wrap",gap:16}}>
          <div><span style={{...sf(15,600),color:C.s1}}>Ready to get started?</span><span style={{...sf(14,400),color:C.s5,marginLeft:8}}>We confirm requirements and timing after reviewing your application.</span></div>
          <a href="#apply" style={{padding:"12px 24px",borderRadius:12,background:C.s1,...sf(13,600),color:C.bg,transition:"transform 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.transform="translateY(-1px)"}} onMouseLeave={function(e){e.currentTarget.style.transform="translateY(0)"}}>Apply Now</a>
        </div>
      </div>

      {/* ═══ PLATFORM COMPARISON ═══ */}
      <section ref={compareRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:compareVis?1:0,transition:"all 0.8s ease"}}>How We Compare</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:48,opacity:compareVis?1:0,transform:compareVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>A transparent workflow.</h2>

          <div style={{borderRadius:20,background:C.el,border:"1px solid "+C.bd,overflow:"hidden",opacity:compareVis?1:0,transform:compareVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
            {/* Header */}
            <div className="compare-table" style={{padding:"16px 24px",borderBottom:"1px solid "+C.bd}}>
              <div style={{...sf(11,500),color:C.s6}}></div>
              <div style={{...sf(11,600),color:C.s1,textAlign:"center",letterSpacing:1}}>ALFRED</div>
              <div style={{...sf(11,500),color:C.s6,textAlign:"center"}}>CONFIRMED WITH YOU</div>
            </div>
            {[
              {feature:"Request handling",alfred:"Human concierge",other:"Dates and requirements"},
              {feature:"Availability",alfred:"Checked per request",other:"Blackouts and limits"},
              {feature:"Pricing",alfred:"Never assumed",other:"Rates and inclusions"},
              {feature:"Booking terms",alfred:"Shown before confirmation",other:"Deposits and cancellation"},
              {feature:"Profile content",alfred:"Reviewed for accuracy",other:"Approved descriptions"},
              {feature:"Commercial model",alfred:"Documented in advance",other:"Fees and payment terms"},
              {feature:"Onboarding",alfred:"Guided setup",other:"Contacts and workflow"},
              {feature:"Support",alfred:"Concierge coordination",other:"Escalation process"},
            ].map(function(row,i){
              return(
                <div key={i} className="compare-table" style={{padding:"14px 24px",borderBottom:i<7?"1px solid rgba(44,44,49,0.5)":"none",background:i%2===0?"rgba(244,244,245,0.015)":"transparent"}}>
                  <div style={{...sf(13,400),color:C.s4}}>{row.feature}</div>
                  <div style={{...sf(13,600),color:C.gn,textAlign:"center"}}>{row.alfred}</div>
                  <div style={{...sf(13,400),color:C.s6,textAlign:"center"}}>{row.other}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ CATEGORIES ═══ */}
      <section ref={catRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:catVis?1:0,transition:"all 0.8s ease"}}>Who We Work With</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:48,opacity:catVis?1:0,transform:catVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>Every category of<br/>luxury, covered.</h2>
          <div className="cat-grid" style={{opacity:catVis?1:0,transform:catVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
            {[
              {title:"Accommodations",desc:"5-star hotels, villas & resorts.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M3 7v14M21 7v14M6 11h4v4H6zM14 11h4v4h-4zM9 3h6l3 4H6l3-4z"/></svg>},
              {title:"Restaurants",desc:"Fine dining, Michelin-starred, private rooms.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3"/></svg>},
              {title:"Nightlife",desc:"Clubs, lounges, VIP tables.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707"/><circle cx="12" cy="12" r="4"/></svg>},
              {title:"Wellness & Spas",desc:"Luxury spas, trainers, retreats.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c-4.97 0-9-2.686-9-6v-.002C3 12.686 7.03 10 12 10s9 2.686 9 5.998V16c0 3.314-4.03 6-9 6z"/><path d="M12 10V2"/><path d="M8 6c0-2.21 1.79-4 4-4s4 1.79 4 4"/></svg>},
              {title:"Exotic Cars",desc:"Supercars, classics, chauffeur services.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17h14M5 17a2 2 0 01-2-2V9a2 2 0 012-2h1l2-3h8l2 3h1a2 2 0 012 2v6a2 2 0 01-2 2"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>},
              {title:"Hotels & Resorts",desc:"5-star stays, villas & resorts.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>},
              {title:"Yachts & Marine",desc:"Day charters, superyachts, sailing.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/><path d="M4 18l1.7-10.2a1 1 0 01.9-.8h10.8a1 1 0 01.9.8L20 18"/><path d="M12 4v4"/></svg>},
              {title:"Experiences",desc:"VIP events, tours, personal shopping.",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.s4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>},
            ].map(function(cat,i){
              return(
                <div key={i} style={{padding:"24px 22px",borderRadius:20,background:C.el,border:"1px solid "+C.bd,transition:"all 0.4s"}} onMouseEnter={function(e){e.currentTarget.style.borderColor=C.s7;e.currentTarget.style.transform="translateY(-4px)"}} onMouseLeave={function(e){e.currentTarget.style.borderColor=C.bd;e.currentTarget.style.transform="translateY(0)"}}>
                  <div style={{width:40,height:40,borderRadius:12,background:C.srf,border:"0.5px solid "+C.bd,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>{cat.icon}</div>
                  <h3 style={{...sf(16,600),color:C.s1,marginBottom:6}}>{cat.title}</h3>
                  <p style={{...sf(12,400),color:C.s5,lineHeight:1.5}}>{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section ref={statsRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <div className="stats-row" style={{opacity:statsVis?1:0,transform:statsVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.15s"}}>
            {[{n:"1:1",label:"Coordination",sub:"Human concierge",color:"#818CF8"},{n:"Live",label:"Availability",sub:"Checked per request",color:"#34D399"},{n:"Clear",label:"Terms",sub:"Confirmed before booking",color:"#F472B6"},{n:"Yours",label:"Control",sub:"You approve final terms",color:"#FBBF24"}].map(function(s,i){
              return(<div key={i} style={{background:C.bg,padding:"40px 24px",textAlign:"center"}}><div style={{...sf(36,700),color:s.color,marginBottom:8,lineHeight:1}}>{s.n}</div><div style={{...sf(14,600),color:C.s2,marginBottom:4}}>{s.label}</div><div style={{...sf(12,400),color:C.s6}}>{s.sub}</div></div>);
            })}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section ref={howRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:howVis?1:0,transition:"all 0.8s ease"}}>How It Works</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:56,opacity:howVis?1:0,transform:howVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>A practical path<br/>to going live.</h2>
          <div className="step-row" style={{display:"flex",gap:48,opacity:howVis?1:0,transform:howVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
            {[
              {n:"1",title:"Apply",desc:"Share your business, service area and the best contact for partnership review."},
              {n:"2",title:"Confirm",desc:"Agree the profile content, request workflow, commercial terms and operational requirements."},
              {n:"3",title:"Go live",desc:"Once approved, the listing can receive requests that your team accepts or declines based on current availability."},
            ].map(function(step,i){
              return(<div key={i} style={{flex:1}}><div style={{width:48,height:48,borderRadius:"50%",border:"1px solid "+C.bd,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20}}><span style={{...sf(18,600),color:C.s1}}>{step.n}</span></div><h3 style={{...sf(20,600),color:C.s1,marginBottom:10}}>{step.title}</h3><p style={{...sf(14,400),color:C.s5,lineHeight:1.7}}>{step.desc}</p></div>);
            })}
          </div>
        </div>
      </section>

      {/* ═══ PARTNERSHIP PRINCIPLES ═══ */}
      <section ref={testRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:testVis?1:0,transition:"all 0.8s ease"}}>Partnership Principles</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:40,opacity:testVis?1:0,transform:testVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>What partners<br/>can expect.</h2>
        </div>
        <div className="test-scroll" style={{paddingLeft:40,paddingRight:40,maxWidth:880,margin:"0 auto",opacity:testVis?1:0,transform:testVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
          {[
            {title:"Accuracy first",body:"Profiles and request details should reflect what the partner can currently provide."},
            {title:"No assumed availability",body:"The concierge checks dates, pricing and conditions before presenting an option as confirmed."},
            {title:"Clear communication",body:"Both the customer and partner receive the relevant terms and next steps for each request."},
          ].map(function(t,i){
            return(
              <div key={i} style={{width:340,flexShrink:0,borderRadius:24,background:C.el,border:"1px solid "+C.bd,padding:"32px 28px",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:1,background:"linear-gradient(90deg,transparent,rgba(244,244,245,0.06) 30%,rgba(244,244,245,0.1) 50%,rgba(244,244,245,0.06) 70%,transparent)"}}/>
                <div style={{...sf(16,600),color:C.s2,marginBottom:10}}>{t.title}</div>
                <p style={{...sf(14,400),color:C.s5,lineHeight:1.7,margin:0}}>{t.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══ INLINE CTA 2 ═══ */}
      <div className="vw" style={{marginBottom:0}}>
        <div className="contact-row" style={{display:"flex",alignItems:"center",gap:16,padding:"28px 32px",borderRadius:20,background:C.el,border:"1px solid "+C.bd}}>
          <div style={{flex:1}}>
            <div style={{...sf(16,600),color:C.s1,marginBottom:4}}>Prefer to talk first?</div>
            <div style={{...sf(13,400),color:C.s5}}>Reach our partnerships team directly — no forms, no wait.</div>
          </div>
          <a href="https://wa.me/33743713649" target="_blank" rel="noopener" style={{display:"flex",alignItems:"center",gap:8,padding:"12px 22px",borderRadius:12,background:C.gn+"14",border:"1px solid "+C.gn+"30",...sf(13,600),color:C.gn,flexShrink:0,transition:"all 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.background=C.gn+"22"}} onMouseLeave={function(e){e.currentTarget.style.background=C.gn+"14"}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
            WhatsApp
          </a>
          <a href="mailto:partners@alfred.app" style={{display:"flex",alignItems:"center",gap:8,padding:"12px 22px",borderRadius:12,background:C.srf,border:"1px solid "+C.bd,...sf(13,500),color:C.s4,flexShrink:0,transition:"all 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.borderColor=C.s5;e.currentTarget.style.color=C.s1}} onMouseLeave={function(e){e.currentTarget.style.borderColor=C.bd;e.currentTarget.style.color=C.s4}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            partners@alfred.app
          </a>
        </div>
      </div>

      {/* ═══ APPLICATION FORM ═══ */}
      <section id="apply" ref={formRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:formVis?1:0,transition:"all 0.8s ease"}}>Apply</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:16,opacity:formVis?1:0,transform:formVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>Join the network.</h2>
          <p style={{...sf(16,400),color:C.s5,lineHeight:1.7,marginBottom:48,maxWidth:480,opacity:formVis?1:0,transition:"opacity 0.8s ease 0.25s"}}>Tell us about your business. Applications are reviewed individually, and any commercial terms are confirmed before onboarding.</p>

          {submitted ? (
            <div style={{borderRadius:24,background:C.el,border:"1px solid "+C.bd,padding:"60px 40px",textAlign:"center"}}>
              <div style={{width:56,height:56,borderRadius:"50%",background:C.gn+"14",border:"1px solid "+C.gn+"30",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 24px"}}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={C.gn} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div>
              <h3 style={{...sf(24,600),marginBottom:10}}>Application received.</h3>
              <p style={{...sf(15,400),color:C.s5,lineHeight:1.7,maxWidth:400,margin:"0 auto 24px"}}>Our partnerships team will review the information and contact you about the next step.</p>
              <p style={{...sf(13,400),color:C.s6}}>Want to skip the wait? <a href="https://wa.me/33743713649" target="_blank" rel="noopener" style={{color:C.gn,textDecoration:"underline"}}>WhatsApp us now</a></p>
            </div>
          ) : (
            <div style={{borderRadius:24,background:C.el,border:"1px solid "+C.bd,padding:"36px 36px 40px",opacity:formVis?1:0,transform:formVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
              <div className="form-grid">
                <div><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Business Name *</label><input type="text" value={formData.business} onChange={handleInput("business")} placeholder="e.g. Le Cinq" style={inputStyle}/></div>
                <div><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Contact Name *</label><input type="text" value={formData.contact} onChange={handleInput("contact")} placeholder="Full name" style={inputStyle}/></div>
                <div><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Email *</label><input type="email" value={formData.email} onChange={handleInput("email")} placeholder="you@business.com" style={inputStyle}/></div>
                <div><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Phone / WhatsApp</label><input type="tel" value={formData.phone} onChange={handleInput("phone")} placeholder="+33 6 12 34 56 78" style={inputStyle}/></div>
                <div><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Category</label>
                  <select value={formData.category} onChange={handleInput("category")} style={{...inputStyle,color:formData.category?C.s1:C.s6}}>
                    <option value="">Select category</option>
                    <option value="hotel">Hotels & Resorts</option>
                    <option value="restaurant">Restaurants</option>
                    <option value="nightlife">Nightlife</option>
                    <option value="wellness">Wellness & Spas</option>
                    <option value="cars">Exotic Cars</option>
                    <option value="aviation">Private Aviation</option>
                    <option value="yachts">Yachts & Marine</option>
                    <option value="experiences">Experiences</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>City</label><input type="text" value={formData.city} onChange={handleInput("city")} placeholder="e.g. Miami, Paris" style={inputStyle}/></div>
              </div>
              <div style={{marginTop:14}}><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Website (optional)</label><input type="url" value={formData.website} onChange={handleInput("website")} placeholder="https://" style={inputStyle}/></div>
              <div style={{marginTop:14}}><label style={{display:"block",...sf(11,500),color:C.s5,letterSpacing:0.5,marginBottom:8}}>Tell us about your business</label><textarea value={formData.message} onChange={handleInput("message")} placeholder="What makes your business special? What type of clients are you looking to attract?" style={{...inputStyle,minHeight:110}}/></div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:24,flexWrap:"wrap",gap:12}}>
                <div>
                  <span style={{...sf(12,400),color:C.s6}}>* Required · Applications are reviewed individually</span>
                  {submitError&&<div style={{...sf(12,500),color:C.red,marginTop:6}}>{submitError}</div>}
                </div>
                <div onClick={handleSubmit} style={{display:"inline-flex",alignItems:"center",gap:8,padding:"14px 32px",borderRadius:14,background:formData.business&&formData.email&&!submitting?C.s1:"rgba(244,244,245,0.08)",cursor:formData.business&&formData.email&&!submitting?"pointer":"default",opacity:submitting?0.6:1,...sf(14,600),color:formData.business&&formData.email&&!submitting?C.bg:C.s6,transition:"all 0.3s"}} onMouseEnter={function(e){if(formData.business&&formData.email&&!submitting){e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 12px 36px rgba(244,244,245,0.1)"}}} onMouseLeave={function(e){e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
                  {submitting?"Submitting...":"Submit Application"}
                  {!submitting&&<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12H19M12 5L19 12L12 19"/></svg>}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section ref={faqRef} style={{padding:"100px 0 80px",position:"relative"}}><div style={pDiv}/>
        <div className="vw">
          <p style={{...sf(10,500),color:C.s6,letterSpacing:5,textTransform:"uppercase",marginBottom:20,opacity:faqVis?1:0,transition:"all 0.8s ease"}}>FAQ</p>
          <h2 style={{...sf(40,600),letterSpacing:-1.5,lineHeight:1.1,marginBottom:40,opacity:faqVis?1:0,transform:faqVis?"translateY(0)":"translateY(24px)",transition:"all 0.9s ease 0.15s"}}>Common questions.</h2>
          <div style={{opacity:faqVis?1:0,transform:faqVis?"translateY(0)":"translateY(20px)",transition:"all 0.9s ease 0.3s"}}>
            {FAQS.map(function(faq,i){
              var isOpen=openFaq===i;
              return(<div key={i} style={{borderBottom:i<FAQS.length-1?"1px solid "+C.bd:"none"}}><div onClick={function(){setOpenFaq(isOpen?null:i)}} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"22px 0",cursor:"pointer"}}><h3 style={{...sf(16,500),color:isOpen?C.s1:C.s3,transition:"color 0.3s"}}>{faq.q}</h3><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.s5} strokeWidth="2" strokeLinecap="round" style={{transform:isOpen?"rotate(180deg)":"rotate(0deg)",transition:"transform 0.3s",flexShrink:0,marginLeft:16}}><path d="M6 9l6 6 6-6"/></svg></div><div style={{maxHeight:isOpen?300:0,overflow:"hidden",transition:"max-height 0.4s ease"}}><p style={{...sf(14,400),color:C.s5,lineHeight:1.7,paddingBottom:22}}>{faq.a}</p></div></div>);
            })}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section style={{padding:"140px 0 120px",position:"relative"}}><div style={pDiv}/>
        <div style={{textAlign:"center",maxWidth:500,margin:"0 auto",padding:"0 40px"}}>
          <PMark size={32} color={C.s5}/>
          <h2 style={{...sf(44,600),letterSpacing:-1.5,lineHeight:1.1,marginTop:24,marginBottom:16}}>Let's build<br/>something together.</h2>
          <p style={{...sf(15,400),color:C.s5,lineHeight:1.7,marginBottom:36}}>Tell us what your business offers and how your team handles requests. We will confirm fit, terms and onboarding requirements with you.</p>
          <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
            <a href="#apply" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"16px 32px",borderRadius:14,background:C.s1,...sf(14,600),color:C.bg,transition:"transform 0.3s,box-shadow 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 12px 40px rgba(244,244,245,0.1)"}} onMouseLeave={function(e){e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>Apply Now</a>
            <a href="https://wa.me/33743713649" target="_blank" rel="noopener" style={{display:"inline-flex",alignItems:"center",gap:8,padding:"16px 28px",borderRadius:14,border:"1px solid "+C.bd,...sf(14,500),color:C.s4,transition:"all 0.3s",cursor:"pointer"}} onMouseEnter={function(e){e.currentTarget.style.borderColor=C.s5;e.currentTarget.style.color=C.s1}} onMouseLeave={function(e){e.currentTarget.style.borderColor=C.bd;e.currentTarget.style.color=C.s4}}>WhatsApp Us</a>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{borderTop:"1px solid "+C.bd,padding:"36px 40px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}><PMark size={14} color={C.s7}/><span style={{...sf(10),color:C.s6,letterSpacing:4,textTransform:"uppercase"}}>Alfred {"©"+new Date().getFullYear()}</span></div>
        <div style={{display:"flex",gap:20}}>
          <a href="/" style={{...sf(11),color:C.s6,transition:"color 0.3s"}} onMouseEnter={function(e){e.target.style.color=C.s1}} onMouseLeave={function(e){e.target.style.color=C.s6}}>Home</a>
          <a href="/catalog" style={{...sf(11),color:C.s6,transition:"color 0.3s"}} onMouseEnter={function(e){e.target.style.color=C.s1}} onMouseLeave={function(e){e.target.style.color=C.s6}}>Catalog</a>
          <a href="mailto:partners@alfred.app" style={{...sf(11),color:C.s6,transition:"color 0.3s"}} onMouseEnter={function(e){e.target.style.color=C.s1}} onMouseLeave={function(e){e.target.style.color=C.s6}}>partners@alfred.app</a>
        </div>
      </footer>
    </div>
  );
}
