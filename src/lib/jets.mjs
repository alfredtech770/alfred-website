/* Everything the jet pages say, shared by the React pages and scripts/seo-rich-pages.js.
 * Airports: OurAirports (public domain), read January 2027. Times: worked out from the distance, with a rule checked on 141 real flights.
 * Hourly prices: ranges a US charter broker published in December 2026 (paramountbusinessjets.com, reviewed December 3, 2026).
 * Never type a price for a route without a published source, and never add an example empty leg: only real ones from the table. */
export var AIRPORTS = {
  OPF:{name:"Miami-Opa Locka Executive", at:[25.907, -80.2784], runway:8002},
  TEB:{name:"Teterboro", at:[40.8501, -74.0608], runway:6997},
  VNY:{name:"Van Nuys", at:[34.2098, -118.49], runway:8001},
  ASE:{name:"Aspen-Pitkin County", at:[39.2232, -106.869], runway:8006},
  LAS:{name:"Harry Reid International", at:[36.0834, -115.1518], runway:14835},
  NAS:{name:"Lynden Pindling International", at:[25.039, -77.4662], runway:11107},
  SXM:{name:"Princess Juliana International", at:[18.041, -63.1089], runway:7546},
  LBG:{name:"Paris-Le Bourget", at:[48.9623, 2.4365], runway:9843},
  NCE:{name:"Nice Côte d'Azur", at:[43.6584, 7.2159], runway:9721},
  LTT:{name:"La Môle Saint-Tropez", at:[43.2054, 6.482], runway:3514},
  IBZ:{name:"Ibiza", at:[38.8729, 1.3731], runway:9186},
  JMK:{name:"Mykonos", at:[37.4351, 25.3481], runway:6240},
  FAB:{name:"Farnborough", at:[51.2758, -0.7763], runway:8005},
  DWC:{name:"Al Maktoum International", at:[24.8962, 55.1624], runway:14764}
};
/* wide and tall: how wide the title is, in letters heights, on one line and on two. */
/* seats and range are typical for the size. nm: the longest trip we would suggest for it. */
export var SIZES = [
  {id:"light", name:"Light jet", seats:7, nm:1300, hour:[3750, 4200], eg:"Phenom 300, Citation CJ3", good:"Short trips with cabin bags"},
  {id:"mid", name:"Midsize jet", seats:8, nm:1700, hour:[4700, 5500], eg:"Citation XLS+, Hawker 800XP", good:"Two to four hours, with real luggage"},
  {id:"super", name:"Super midsize jet", seats:10, nm:2700, hour:[6200, 7500], eg:"Challenger 350, Challenger 300", good:"Coast to coast, standing cabin"},
  {id:"large", name:"Large jet", seats:14, nm:3700, hour:[8500, 10000], eg:"Challenger 605, Gulfstream G450", good:"Families, groups and lots of bags"},
  {id:"ultra", name:"Ultra long range jet", seats:16, nm:7000, hour:[12000, 17000], eg:"Gulfstream G650, Global 7500", good:"Overnight flights, with beds"}
];
export var PRICE_NOTE = "Typical hourly prices published by a US charter broker in December 2026. Repositioning, taxes and airport fees come on top. Alfred sends the full price for your flight.";
export var LEGAL = "Alfred arranges charter flights and is not an airline. Every flight is operated by a licensed air carrier, which Alfred names before you pay.";

export function miles(a, b){
  var R = Math.PI / 180, p = AIRPORTS[a].at, q = AIRPORTS[b].at, s = Math.pow(Math.sin((q[0] - p[0]) * R / 2), 2) + Math.cos(p[0] * R) * Math.cos(q[0] * R) * Math.pow(Math.sin((q[1] - p[1]) * R / 2), 2);
  return 2 * 3440.065 * Math.asin(Math.sqrt(s));
}
export function flightTime(nm){ var m = Math.round((nm / 465 + .45) * 12) * 5, h = Math.floor(m / 60); return (h ? h + " h" : "") + (h && m % 60 ? " " : "") + (m % 60 ? m % 60 + " min" : ""); }
export function smallest(nm){ return SIZES.filter(function(s){ return s.nm >= nm; })[0] || SIZES[SIZES.length - 1]; }
export function usd(n, c){ return (c === "EUR" ? "€" : c === "GBP" ? "£" : "$") + Math.round(Number(n)).toLocaleString("en-US"); }

export var ROUTES = [
  {slug:"miami-to-new-york", from:"Miami", to:"New York", wide:12.89, tall:6.87, a:"OPF", b:"TEB", city:"Miami",
    land:"Most private flights for Manhattan use Teterboro, in New Jersey, across the Hudson River. Westchester and Republic are the usual second choices, for Connecticut and Long Island.",
    price:"A US broker published these starting prices for New York to Miami in December 2026: about $17,000 on a light jet, $20,000 on a super light jet and $23,000 on a midsize jet, one way for the whole aircraft.",
    qa:[["How much is a private jet from Miami to New York?", "In December 2026 a US broker published starting prices of about $17,000 on a light jet and $23,000 on a midsize jet between New York and Miami, one way for the whole aircraft. Holidays cost more. Alfred sends the full price for your date."],
      ["Which airport do private jets use in New York?", "Teterboro is the usual one for Manhattan. Westchester suits Connecticut, and Republic suits Long Island."]]},
  {slug:"miami-to-los-angeles", from:"Miami", to:"Los Angeles", wide:14.94, tall:8.93, a:"OPF", b:"VNY", city:"Miami",
    land:"Van Nuys is the main private airport of Los Angeles, north of Beverly Hills. Its runway is 8,001 ft, long enough for every size of business jet.",
    qa:[["Can a light jet fly from Miami to Los Angeles?", "Usually with a fuel stop. To fly the whole way without stopping, ask for a super midsize jet or larger."],
      ["Which airport do private jets use in Los Angeles?", "Van Nuys for most trips. Burbank or LAX can suit some addresses, so send Alfred where you are staying."]]},
  {slug:"miami-to-aspen", from:"Miami", to:"Aspen", wide:10.49, tall:5.87, a:"OPF", b:"ASE", city:"Miami",
    land:"Aspen sits in the mountains, so weather can send a flight to Rifle or Eagle, with a drive to finish. Not every aircraft or crew is approved to land there, which the operator checks first.",
    qa:[["Can you land in Aspen with any private jet?", "No. The airport is high and surrounded by mountains, so the operator has to confirm that the aircraft and the crew can land there."],
      ["What happens if Aspen is closed by snow?", "The flight usually goes to Rifle or Eagle and a car takes you the rest of the way. Alfred can have the car ready for both."]]},
  {slug:"miami-to-las-vegas", from:"Miami", to:"Las Vegas", wide:13.23, tall:7.22, a:"OPF", b:"LAS", city:"Miami",
    land:"Harry Reid International is next to the Strip. Henderson Executive, to the south, is the quieter choice on event weekends.",
    qa:[["How long is a private flight from Miami to Las Vegas?", "Between four and a half and five hours without a stop. The way back is often shorter because of the wind."],
      ["Do I need to book early for a big fight or the Grand Prix?", "Yes. Parking and landing slots in Las Vegas run out on those weekends, so send your dates as soon as you have them."]]},
  {slug:"miami-to-nassau", from:"Miami", to:"Nassau", wide:11.42, tall:5.87, a:"OPF", b:"NAS", city:"Miami",
    land:"It is an international flight, so everyone needs a passport. On the way back you clear US customs before you go home, and the operator arranges where.",
    qa:[["Do I need a passport to fly privately from Miami to the Bahamas?", "Yes. A private flight follows the same border rules as any other. Alfred needs the passport details before the flight."],
      ["Is a jet the best way to fly from Miami to Nassau?", "For a small group a turboprop or a light jet is usually enough, because the flight is under an hour. Alfred can ask for both prices."]]},
  {slug:"miami-to-st-barts", from:"Miami", to:"St Barts", wide:12.32, tall:6.30, a:"OPF", b:"SXM", city:"Miami", via:"St Maarten",
    land:"Jets cannot land on St Barts: the runway is only 2,119 ft. You fly to St Maarten, then take a small plane for a few minutes or a boat.",
    qa:[["Can a private jet land in St Barts?", "No. The runway is 2,119 ft, too short for jets. Jets land in St Maarten and you finish by small plane or boat."],
      ["Can Alfred arrange the last part to St Barts?", "Yes, ask for it in the same message. Small planes only land on St Barts in daylight, so the jet has to arrive early enough."]]},
  {slug:"paris-to-nice", from:"Paris", to:"Nice", wide:9.22, tall:5.89, a:"LBG", b:"NCE", city:"Paris",
    land:"Nice is the big airport of the Riviera, for Monaco, Cannes and Cap Ferrat. Cannes-Mandelieu is closer to the Croisette and takes smaller jets.",
    qa:[["How long is a private flight from Paris to Nice?", "About an hour and a quarter from take off to landing. Plan to be at Le Bourget shortly before you leave."],
      ["Nice or Cannes: which airport is better?", "Nice takes every size of jet and is the closest to Monaco. Cannes has a shorter runway, so it suits light and midsize jets."]]},
  {slug:"paris-to-saint-tropez", sizes:"Jets from Paris to the Riviera", from:"Paris", to:"Saint-Tropez", wide:15.46, tall:9.43, a:"LBG", b:"LTT", city:"Saint-Tropez",
    land:"La Môle is the airport of Saint-Tropez. Its runway is 3,514 ft, so only some smaller aircraft can use it. Larger jets land in Nice or Toulon, then a helicopter or a car takes you in.",
    qa:[["Can a private jet land in Saint-Tropez?", "Some smaller aircraft can use La Môle, whose runway is 3,514 ft. Larger jets land in Nice or Toulon and you continue by helicopter or car."],
      ["Can Alfred book the car and the table too?", "Yes. Send everything in one message: the flight, the transfer, the beach club and dinner."]]},
  {slug:"paris-to-ibiza", from:"Paris", to:"Ibiza", wide:9.36, tall:5.89, a:"LBG", b:"IBZ", city:"Ibiza",
    land:"Ibiza has one airport, minutes from Ibiza Town and Playa d'en Bossa. Parking for private jets is limited in July and August, so the aircraft may drop you and leave.",
    qa:[["How long is a private flight from Paris to Ibiza?", "Just under two hours on a light or midsize jet."],
      ["When should I book a jet to Ibiza in summer?", "As early as you can for July and August. Landing slots and parking are limited on weekends."]]},
  {slug:"paris-to-mykonos", from:"Paris", to:"Mykonos", wide:12.64, tall:6.61, a:"LBG", b:"JMK", city:"Mykonos",
    land:"Mykonos has a 6,240 ft runway and very little parking. In summer many jets drop their passengers and wait in Athens, which the price should show.",
    qa:[["Can private jets land in Mykonos?", "Yes. The runway is 6,240 ft. In summer parking is limited, so the jet often leaves after you land and comes back for you."],
      ["Does a flight from Paris to Mykonos need a fuel stop?", "Usually not. Most midsize jets fly it without stopping, and many light jets can with few passengers."]]},
  {slug:"paris-to-london", from:"Paris", to:"London", wide:11.61, tall:5.89, a:"LBG", b:"FAB", city:"London",
    land:"London has several private airports. Farnborough is the quiet one to the south west, Biggin Hill is to the south east and Luton is to the north. Tell Alfred your address and he asks for the closest.",
    price:"A US broker published these starting prices for Paris to London in December 2026: about €9,000 on a very light jet, €10,500 on a light jet and €13,000 on a super light jet, one way for the whole aircraft.",
    qa:[["How much is a private jet from Paris to London?", "In December 2026 a broker published starting prices of about €9,000 on a very light jet and €10,500 on a light jet, one way for the whole aircraft. Alfred sends the full price for your date."],
      ["Do I still go through passport control?", "Yes, on both sides, at the private terminal. Check if you need a UK travel permit before you fly."]]},
  {slug:"paris-to-dubai", from:"Paris", to:"Dubai", wide:10.08, tall:5.89, a:"LBG", b:"DWC", city:"Dubai",
    land:"Al Maktoum, also called Dubai World Central, is the main airport for private jets. Dubai International is closer to Downtown but gives fewer slots to private flights.",
    qa:[["Which jet flies from Paris to Dubai without a stop?", "A large jet or an ultra long range jet. Smaller ones stop once for fuel."],
      ["Can we sleep on the flight?", "Yes, on large and ultra long range jets, where the seats turn into beds. Tell Alfred how many people want to sleep."]]}
];
ROUTES.forEach(function(r){ r.nm = miles(r.a, r.b); r.time = flightTime(r.nm); r.size = smallest(r.nm); r.path = "/jets/" + r.slug; r.name = r.from + " to " + r.to; });
export function routeOf(slug){ return ROUTES.filter(function(r){ return r.slug === slug; })[0]; }
export function routesFor(city){ return ROUTES.filter(function(r){ return !city || r.from === city || r.to === city; }); }
export function sayMiles(nm){ return (Math.round(nm / 10) * 10).toLocaleString("en-US") + " nautical miles"; }
export function routeAsk(r){ return "Hi Alfred, I'd like a private jet from " + r.from + " to " + r.to + ". Date: , passengers: "; }

export function routeMeta(r){
  return {h1:"Private jet " + r.from + " to " + r.to, title:"Private Jet " + r.from + " to " + r.to + ": Time and Price | Alfred",
    description:"Fly privately from " + r.from + " to " + r.to + " in about " + r.time + ". Airports, the right jet and what the price covers. Ask Alfred on WhatsApp for your date."};
}
export function routeFacts(r){
  return [["Flight time", "About " + r.time], ["Distance", sayMiles(r.nm)], ["Smallest jet without a stop", r.size.name], ["Leave from", AIRPORTS[r.a].name + " (" + r.a + ")"], ["Land at", AIRPORTS[r.b].name + " (" + r.b + ")"]];
}
export function routeLead(r){ return "About " + r.time + " in the air" + (r.via ? " to " + r.via : "") + ". Send your date, Alfred finds the aircraft."; }
export function sizesFor(r){ return SIZES.filter(function(s){ return s.nm >= r.nm; }); }
export function routeFaqs(r){ return r.qa.map(function(x){ return {q:x[0], a:x[1]}; }).concat([COMMON[0], COMMON[1], COMMON[3]]); }

var COMMON = [
  {q:"What does the price include?", a:"The price is for the whole aircraft, not per seat. Before you pay, Alfred shows you in writing what is included: the crew, fuel, airport fees, taxes, catering and the cancellation terms."},
  {q:"Who operates the flight?", a:"A licensed air carrier. Alfred arranges the charter and is not an airline. You get the name of the operator and the aircraft before you pay."},
  {q:"How much does a private jet cost per hour?", a:"In December 2026 a US charter broker published about " + usd(SIZES[0].hour[0]) + " to " + usd(SIZES[0].hour[1]) + " an hour for a light jet, " + usd(SIZES[1].hour[0]) + " to " + usd(SIZES[1].hour[1]) + " for a midsize jet and " + usd(SIZES[3].hour[0]) + " to " + usd(SIZES[3].hour[1]) + " for a large jet. Repositioning, taxes and airport fees come on top."},
  {q:"Can I bring my dog?", a:"Often yes, in the cabin with you. Tell Alfred the breed and the weight, and have the papers ready for international flights."},
  {q:"How early should I book?", a:"A few days is comfortable, and same day flights are sometimes possible. For holidays, big events and summer weekends, ask as soon as you know your dates."},
  {q:"What is an empty leg?", a:"A flight a jet has to make without passengers, often to go home or to pick up its next client. Operators sell it for less, but the route, the day and the time are fixed, and it can be cancelled if the main trip changes."},
  {q:"Can Alfred arrange a helicopter or a car at the airport?", a:"Yes. Ask for everything in the same message and you get one plan, from your door to the hotel."}
];
export var JET_FAQS = [COMMON[2], COMMON[0], COMMON[1], COMMON[4], COMMON[5], COMMON[3], COMMON[6]];
export var JET_STEPS = [["Send the route", "Where, when and how many people."], ["Compare", "Alfred sends the aircraft, the operator and the full price."], ["Fly", "Arrive shortly before you leave. Alfred can have a car waiting when you land."]];
export var JETS_META = {h1:"Private jets", title:"Private Jet Charter: Routes, Times and Prices | Alfred",
  description:"Charter a private jet from Miami, Paris or anywhere else. See routes, flight times, hourly prices by size and empty legs, then ask Alfred on WhatsApp."};
export var JETS_LEAD = "Tell Alfred where and when. He finds the aircraft and the full price.";

/* ── empty legs ── */
export var LEGS_META = {h1:"Empty legs", title:"Empty Leg Flights: Private Jets for Less | Alfred",
  description:"Empty leg private jet flights with the date, aircraft and price for the whole plane. Ask Alfred on WhatsApp for your route, from Miami, Paris and more."};
export var LEGS_LEAD = "A jet that has to fly without passengers, sold for less. The route and the day are fixed.";
export var LEG_COLUMNS = "id,source,from_code,from_name,to_code,to_name,depart_date,depart_time,aircraft,seats,duration,price,currency,from_iata,to_iata";
export var LEG_FAQS = [COMMON[5],
  {q:"How much cheaper is an empty leg?", a:"It depends on the flight. The operator sets the price, and it usually drops when the date gets close. Compare it with the price of a normal charter on the same route, which Alfred can ask for too."},
  {q:"Is the price per person?", a:"No. The price is for the whole aircraft, so it is the same for two people or for a full cabin."},
  {q:"Can I change the time or the airport?", a:"Sometimes, for an extra cost, because the jet has somewhere to be. Send Alfred what you need and he asks the operator."},
  {q:"Can an empty leg be cancelled?", a:"Yes. It depends on another client's trip. If that trip changes, the empty leg can move or disappear. Ask what happens to your money in that case before you pay."},
  {q:"Is there an empty leg for my route?", a:"Send Alfred your route and your dates, with a day or two of margin. He checks the flights that are open and compares them with a normal charter."},
  COMMON[1]];
export var LEG_STEPS = [["Find a flight", "Choose a flight, or send your route and dates."], ["Alfred checks", "He asks the operator if it is still open and sends the full price."], ["Fly", "The whole aircraft is yours."]];
var NEAR = {
  Miami:"KOPF KMIA KTMB KFLL KFXE KBCT KPBI KDJT KHWO KPMP", Paris:"LFPB LFPG LFPO LFPT LFPN", "Saint-Tropez":"LFTZ LFMN LFMD LFTH LFMQ", Ibiza:"LEIB", Mykonos:"LGMK", Dubai:"OMDB OMDW OMSJ", London:"EGGW EGLF EGKB EGLC EGSS EGLL EGKK EGTK EGWU"
};
export function legNear(l, city){ var n = (NEAR[city] || "").split(" "); return l.from_name === city || l.to_name === city || n.indexOf(l.from_code) !== -1 || n.indexOf(l.to_code) !== -1; }
/* The three letters people know, LBG rather than LFPB. */
export function legCode(c, iata){ return iata || (/^K[A-Z]{3}$/.test(c || "") ? c.slice(1) : c || ""); }
export function legDay(d, long){ return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {timeZone:"UTC", weekday:long ? "long" : "short", month:long ? "long" : "short", day:"numeric", year:long ? "numeric" : undefined}); }
export function legAsk(l){ return "Hi Alfred, is this empty leg still open? " + l.from_name + " to " + l.to_name + " on " + legDay(l.depart_date, true) + (l.aircraft ? ", " + l.aircraft : "") + (l.price ? ", listed at " + usd(l.price, l.currency) : "") + ". Passengers: "; }
/* Flights around our cities first, then by day. */
export function sortLegs(list){ function home(l){ return Object.keys(NEAR).some(function(c){ return legNear(l, c); }) ? 0 : 1; } return list.slice().sort(function(a, b){ return home(a) - home(b) || (a.depart_date < b.depart_date ? -1 : a.depart_date > b.depart_date ? 1 : 0) || (a.price || 1e9) - (b.price || 1e9); }); }
export function legCities(list){ return Object.keys(NEAR).filter(function(c){ return list.some(function(l){ return legNear(l, c); }); }); }
