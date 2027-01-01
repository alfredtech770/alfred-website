import { atPeak } from "./carSeason.mjs";
/* Checked facts for the pages closest to Google's first page.
 * Every line was read in December 2026 on the source named in `src`. Add a fact only with a source; never guess one.
 * `fix` replaces what the database says, `title`/`description` are what a search result shows, `qa` answers what people type,
 * `fr` is the short French version. Shared by the React pages and scripts/seo-rich-pages.js. */
export var FACTS = {
  "cult-cafe": {
    src:"sortiraparis.com, parisbouge.com",
    fix:{name:"Cult Cafe", phone_number:null, hours_lunch:null, hours_dinner:null, hours_closed:null, opening_hours:null, avg_spend:null,
      description:"Brunch and specialty coffee bar at 13 Rue La Fayette, steps from Galeries Lafayette. Brunch is served all day: babka, Basque cheesecake, scrambled eggs and avocado toast, with coffee from L'Arbre à Café.",
      alfred_note:"Coffee beans from L'Arbre à Café, poured in a stripped room with the old Parisian mouldings left alone.",
      alfred_tip:"Go before 12:30, when the queue starts. Weekends are the longest wait."},
    title:"Cult Paris: Reservation, Hours, Brunch Menu Prices | Alfred",
    description:"Cult Cafe, 13 Rue La Fayette, Paris 9. Can you book, when the queue starts, what brunch costs and when to go. Ask Alfred for a table nearby.",
    qa:[["Can I make a reservation at Cult Paris?", "We found no official booking page for Cult, so plan to walk in. The queue usually starts around 12:30 and is longest at weekends. If you want a brunch table you can book, Alfred can suggest one nearby."],
      ["What are the opening hours of Cult Paris?", "City guides list 8 AM to 6 PM on weekdays and 9 AM to 6 PM at weekends. Check its Instagram the same day, because hours can change."],
      ["What does Cult Paris serve?", "Brunch all day: babka, Basque cheesecake, scrambled eggs, avocado toast, coffee and matcha. Sweet plates cost about €3 to €13 and savoury ones €13.50 to €17.50."]],
    fr:"Cult se trouve au 13 rue La Fayette, Paris 9e, près des Galeries Lafayette. Nous n'avons pas trouvé de réservation en ligne : venez avant 12h30 pour éviter la file. Le brunch est servi toute la journée."
  },
  "diep": {
    src:"lesrestos.com, gillespudlowski.com, parisbouge.com",
    fix:{phone_number:"+33 1 45 63 52 76", avg_spend:"€45 to €80"},
    title:"Diep Paris: Reservation, Menu, Prices and Hours | Alfred",
    description:"Book Diep, 55 Rue Pierre Charron, Paris 8. Chinese and Thai, famous for its Peking duck. Hours, prices per person and last minute tables on WhatsApp.",
    qa:[["What is on the menu at Diep Paris?", "Chinese and Thai cooking: Peking duck, dim sum and grilled lobster are the dishes people come for."],
      ["How much does Diep Paris cost?", "Plan about €45 to €80 per person."],
      ["Is Diep open on Sunday?", "Yes. Diep is listed as open every day for lunch and dinner."]],
    fr:"Diep, 55 rue Pierre Charron, Paris 8e : cuisine chinoise et thaïe, connue pour son canard laqué. Ouvert tous les jours, midi et soir. Comptez 45 à 80 € par personne. Pour une réservation, envoyez à Alfred la date, l'heure et le nombre de personnes."
  },
  "cafe-ysl": {
    src:"timeout.fr, fashionnetwork.com, sortiraparis.com",
    fix:{phone_number:null, website_url:null, avg_spend:null, booking_platform:"walk_in", reservation_required:false, address:"6 Rue du 29 Juillet, 75001 Paris", cuisine:"Café",
      description:"The coffee shop of the Saint Laurent Rive Droite store, on the corner of Rue Saint-Honoré, opened in 2019. Espresso, lattes, croissants and pastries, to drink there or take away.",
      alfred_note:"A quick coffee stop, not a long lunch. Sushi Park, in the same store, is a separate restaurant that needs a booking.",
      alfred_tip:"Pair it with the Rive Droite store next door and a walk in the Tuileries."},
    title:"YSL Cafe Paris (Saint Laurent): Address, Menu, Booking | Alfred",
    description:"The Saint Laurent cafe in Paris is at 6 Rue du 29 Juillet, by the Rive Droite store. What it serves, whether you can book, and Sushi Park next to it.",
    qa:[["Where is the YSL cafe in Paris?", "At 6 Rue du 29 Juillet, 75001 Paris, on the corner of Rue Saint-Honoré, next to the Saint Laurent Rive Droite store. Pyramides is the closest metro in the city guides."],
      ["Can I book the Saint Laurent cafe?", "It works like a coffee shop, so plan to walk in. Sushi Park, the Japanese restaurant in the same store, is separate and needs a booking. Alfred can ask for a table there."],
      ["What does the YSL cafe serve?", "Coffee, lattes, croissants and pastries, to drink there or take away."]],
    fr:"Le café Saint Laurent (YSL) est au 6 rue du 29 Juillet, Paris 1er, à l'angle de la rue Saint-Honoré. On y vient sans réservation pour un café ou une pâtisserie. Sushi Park, dans la même boutique, se réserve à part."
  },
  "le-relais-de-l-entrec-te": {
    src:"gillespudlowski.com, enprimeurclub.com, timeout.com",
    fix:{phone_number:null, website_url:null, avg_spend:"about €30 for salad, steak and fries, before drinks and dessert"},
    title:"Relais de l'Entrecôte Paris: Reservation, Price, Queue | Alfred",
    description:"Le Relais de l'Entrecôte takes no reservations. The price of the steak and fries menu, its Paris addresses, the hours and how to skip the longest queue.",
    qa:[["Can I book Le Relais de l'Entrecôte?", "No. It takes no reservations, so everyone queues. Arrive when it opens, at 12:00 or 6:30 PM, or expect 20 to 45 minutes at busy times."],
      ["How much is the menu at Le Relais de l'Entrecôte?", "About €30 for the walnut salad, the steak with its secret sauce and two servings of fries. Drinks and dessert are extra."],
      ["Which Relais de l'Entrecôte should I choose in Paris?", "15 Rue Marbeuf is by the Champs-Élysées, and 20 Rue Saint-Benoît is in Saint-Germain-des-Prés. The menu is the same."]],
    fr:"Le Relais de l'Entrecôte ne prend pas de réservation. Formule unique à environ 30 € : salade aux noix, entrecôte sauce secrète et frites, servies en deux fois. Adresses : 15 rue Marbeuf (8e) et 20 rue Saint-Benoît (6e)."
  },
  "sadelle-s-by-kith": {
    src:"kith.com",
    fix:{name:"Sadelle's at Kith Paris", phone_number:"+33 1 44 07 12 24", website_url:"https://kith.com/pages/sadelles-at-kith-paris", avg_spend:null, hours_dinner:null, hours_closed:null, hours_lunch:null, opening_hours:"Every day: 10:00 AM – 7:00 PM"},
    title:"Sadelle's at Kith Paris: Reservation, Menu and Hours | Alfred",
    description:"Sadelle's at Kith, 49 Rue Pierre Charron, Paris 8. Open every day from 10 AM to 7 PM for bagels, salmon and brunch. Ask Alfred for a table on WhatsApp.",
    qa:[["What are the hours of Sadelle's at Kith Paris?", "The restaurant is open every day from 10 AM to 7 PM and the bar until 7:30 PM. There is no late dinner service."],
      ["What should I order at Sadelle's Paris?", "The Sadelle's tower, with sliced salmon and bagels, to share."],
      ["Where is Sadelle's in Paris?", "On the first floor of the Kith store, 49 Rue Pierre Charron, 75008 Paris, near the Champs-Élysées."]],
    fr:"Sadelle's est au premier étage de la boutique Kith, 49 rue Pierre Charron, Paris 8e. Ouvert tous les jours de 10h à 19h, bar jusqu'à 19h30. Pour une réservation, écrivez à Alfred sur WhatsApp."
  },
  "niwa": {
    src:"timeout.fr",
    fix:{cuisine:"Japanese bakery", description:"Bakery and tea room of chef Sugio Yamaguchi at 56 Rue Vaneau, in the 7th. Breads and pastries made there, a fine choice of Japanese teas and lattes with house plant milks."},
    title:"Niwa Paris: Japanese Bakery, Hours and Reservation | Alfred",
    description:"Niwa, the bakery and tea room of chef Sugio Yamaguchi at 56 Rue Vaneau, Paris 7. Hours, what to try and whether you need a reservation.",
    qa:[["Who is behind Niwa Paris?", "Chef Sugio Yamaguchi, who also runs Wani, a coffee shop in the 6th arrondissement."],
      ["What should I try at Niwa?", "The breads and pastries made there, with a Japanese tea or a latte with house plant milk."]],
    fr:"Niwa, 56 rue Vaneau, Paris 7e (métro Vaneau), est la boulangerie et salon de thé du chef Sugio Yamaguchi. On y vient sans réservation."
  },
  "chez-margaux-new-york": {
    src:"hauteliving.com, danspapers.com, exploretock.com",
    fix:{booking_platform:"tock", description:"Restaurant and members club in the Meatpacking District, with chef Jean-Georges Vongerichten. The restaurant takes public bookings; the supper club is for members."},
    title:"Chez Margaux NYC: Reservations, Members Club, Hours | Alfred",
    description:"Chez Margaux, 403 W 13th St, New York. How to book the restaurant, what is only for members, and how to ask Alfred for a table.",
    qa:[["Do I need to be a member of Chez Margaux?", "Not for the restaurant, which takes public bookings. The supper club is for members."],
      ["Who is the chef at Chez Margaux?", "Jean-Georges Vongerichten."]]
  },
  "c-dric-grolet-op-ra": {
    src:"support.cedric-grolet.com",
    fix:{phone_number:null, booking_platform:"site", alfred_tip:"Arrive by 9 on a weekday for the shop, or book the tea room ahead."},
    title:"Cédric Grolet Opéra: Reservation, Hours, Tea Room | Alfred",
    description:"Cédric Grolet Opéra, 35 Avenue de l'Opéra, Paris 2. When the pastry shop is open, how to book the tea room and the best time to avoid the queue.",
    qa:[["Can I book a table at Cédric Grolet Opéra?", "Yes, for the tea room: tables are booked on the Cédric Grolet website and are limited. The pastry counter is walk in, with a queue."],
      ["Which days is Cédric Grolet Opéra open?", "Wednesday to Sunday. It is closed on Monday and Tuesday. The tea room is listed from 9 AM to 4 PM."]],
    fr:"Cédric Grolet Opéra, 35 avenue de l'Opéra, Paris 2e, ouvre du mercredi au dimanche. Le salon de thé se réserve en ligne ; pour la boutique, il faut faire la queue."
  },
  "carette": {
    src:"familinparis.fr, sortiraparis.com",
    title:"Carette Paris: Reservation, Hours, Trocadéro Terrace | Alfred",
    description:"Carette, 4 Place du Trocadéro, Paris 16. Open every day until 11:30 PM. Whether you can book, the best time for the terrace, and what to order.",
    qa:[["Can I make a reservation at Carette?", "Carette is mostly walk in. Arrive before 11 AM for the terrace."],
      ["Is there a second Carette in Paris?", "Yes, at 25 Place des Vosges in the Marais. The Trocadéro one is by the Eiffel Tower viewpoint."]],
    fr:"Carette, 4 place du Trocadéro, Paris 16e, est ouvert tous les jours jusqu'à 23h30. On y vient surtout sans réservation : arrivez avant 11h pour la terrasse."
  },
  "em-sherif": {
    src:"gillespudlowski.com, sortiraparis.com",
    fix:{name:"Em Sherif Café", phone_number:"+33 1 89 89 34 34", avg_spend:"€75 to €150"},
    title:"Em Sherif Paris: Reservation, Menu, Prices and Hours | Alfred",
    description:"Em Sherif Café, 134 Boulevard Haussmann, Paris 8. Lebanese mezze and grills, €75 to €150 per person. Ask Alfred for a table on WhatsApp.",
    qa:[["When did Em Sherif open in Paris?", "In spring 2025. The house comes from Beirut."]],
    fr:"Em Sherif Café, 134 boulevard Haussmann, Paris 8e : cuisine libanaise, mezzés et grillades. Comptez 75 à 150 € à la carte. Pour une réservation, écrivez à Alfred."
  },
  "mutra-miami": {
    src:"mutramiami.com, guide.michelin.com, timesofisrael.com",
    fix:{phone_number:"+1 786 833 8666", opening_hours:"Sunday: 6:00 – 10:30 PM\nMonday: 6:00 – 10:30 PM\nTuesday: 6:00 – 10:30 PM\nWednesday: 6:00 – 10:30 PM\nThursday: 6:00 – 11:00 PM\nFriday: Closed\nSaturday: Closed", hours_dinner:null, hours_lunch:null, hours_closed:null,
      description:"The first kosher restaurant in the world to win a Michelin star, in 2026. Chef Raz Shabtai cooks modern Israeli food for 60 guests in North Miami."},
    title:"Mutra Miami Reservations: Michelin Star Kosher | Alfred",
    description:"Mutra, North Miami: the first kosher restaurant with a Michelin star. Days and hours, how to book, and what to do when it is full. Ask Alfred.",
    qa:[["Does Mutra have a Michelin star?", "Yes. In 2026 Mutra became the first kosher restaurant in the world to win one."],
      ["What are Mutra's hours?", "Dinner Sunday to Wednesday from 6 to 10:30 PM and Thursday from 6 to 11 PM. It is closed on Friday and Saturday."],
      ["Can I bring children to Mutra?", "No. Mutra asks for adults only. It also takes cards, not cash."]]
  },
  "l-aventure": {
    src:"laventurehotel.com, 1 January 2027",
    fix:{cuisine:"French", phone_number:"+33 1 88 40 05 05", website_url:"https://www.laventurehotel.com/fr", hours_lunch:null, hours_dinner:null, hours_closed:null, avg_spend:null,
      opening_hours:"Monday to Friday: 7:30 AM – 2:00 AM | Saturday and Sunday: 8:00 AM – 2:00 AM",
      description:"An address from the 1980s on avenue Victor Hugo, reborn under Gilbert and Thierry Costes. A restaurant open from breakfast until 2 AM, with a private club and, since March 2026, a five star hotel.",
      alfred_note:"The restaurant is open to everyone. The club, with its mosaics and velvet by Martin Brudnizki, is for members.", alfred_tip:"Good after a show or a late flight. Ask for the time of the last order when you book."},
    title:"L'Aventure Paris: Reservation, Hours, Restaurant, Club | Alfred",
    description:"L'Aventure, 4 avenue Victor Hugo, Paris 16. The Costes restaurant is open every day until 2 AM. What is open to all, what is for members, and how to book.",
    qa:[["Is L'Aventure in Paris a private club?", "Partly. The club is for members. The restaurant takes reservations from everyone, and booking is advised."],
      ["How late is L'Aventure open?", "The restaurant is open until 2 AM every day, from 7:30 AM on weekdays and 8 AM at the weekend."]],
    fr:"L'Aventure, 4 avenue Victor Hugo, Paris 16e : le restaurant est ouvert tous les jours jusqu'à 2h, avec un service voiturier. Le club est réservé aux membres. Réservation conseillée."
  },
  "le-camondo": {
    src:"lecamondo.fr",
    fix:{cuisine:"Mediterranean", opening_hours:"Every day: 12:00 PM – 2:00 AM", description:"The restaurant of the Nissim de Camondo museum, by Parc Monceau. Mediterranean cooking in a retro room open to a green courtyard, food all day and late into the night. It reopened in October 2026."},
    title:"Le Camondo Paris: Reservation, Hours, Courtyard | Alfred",
    description:"Le Camondo, 61 bis Rue de Monceau, Paris 8. Mediterranean cooking and a green courtyard, open every day from noon to 2 AM. Ask Alfred for a table.",
    qa:[["Is Le Camondo open?", "Yes. It reopened in October 2026 and serves every day from 12 PM to 2 AM without a break."]],
    fr:"Le Camondo, 61 bis rue de Monceau, Paris 8e, est ouvert tous les jours de 12h à 2h, en service continu. Cuisine méditerranéenne et cour verte. Pour une réservation, écrivez à Alfred."
  },
  "billie": {
    src:"parisbouge.com, parisgourmand.com, pariscapitale.com",
    fix:{phone_number:"+33 1 83 81 67 67", website_url:"https://billie-paris.com", avg_spend:null, cuisine:"Mediterranean", hours_lunch:null, hours_dinner:null, hours_closed:null,
      opening_hours:null,
      description:"A hi-fi bistro by César Gourdou and Nicolas Saltiel, mixing music and Mediterranean cooking.", alfred_note:null, alfred_tip:null},
    title:"Billie Paris: Reservation, Hours, Hi-Fi Bistro | Alfred",
    description:"Billie, 36 Rue des Petits Champs, Paris 2. A hi-fi bistro mixing music and Mediterranean cooking, open Tuesday to Saturday. Ask Alfred for a table.",
    qa:[["Which days is Billie Paris open?", "City guides list it open Tuesday to Saturday, closed on Sunday and Monday. Alfred checks the hours with your request."]],
    fr:"Billie, 36 rue des Petits Champs, Paris 2e : bistrot méditerranéen et hi-fi, ouvert du mardi au samedi selon les guides. Pour une réservation, écrivez à Alfred."
  },
  "gallopin": {
    src:"gallopin.com",
    fix:{phone_number:"+33 1 42 36 45 38", avg_spend:null},
    title:"Gallopin Paris: Reservation, Hours, Belle Époque Brasserie",
    description:"Gallopin, 40 Rue Notre Dame des Victoires, Paris 2. Open every day for lunch and dinner until midnight. Ask Alfred for a table on WhatsApp.",
    qa:[["Is Gallopin open on Sunday?", "Yes. Gallopin opens every day from 12 to 3 PM and from 7 PM to midnight."], ["Does Gallopin have valet parking?", "Yes, in the evening only."]],
    fr:"Gallopin, 40 rue Notre-Dame des Victoires, Paris 2e : ouvert tous les jours, de 12h à 15h et de 19h à minuit. Voiturier le soir. Pour une réservation, écrivez à Alfred."
  },
  "aqua-kyoto": {
    src:"aquakyoto.fr",
    title:"Aqua Kyoto Paris: Reservation, Rooftop, Eiffel View | Alfred",
    description:"Aqua Kyoto, 26 Avenue des Champs-Élysées, Paris 8. Japanese cooking and a heated rooftop with an Eiffel Tower view. Ask Alfred for a table.",
    qa:[["Does Aqua Kyoto have a view of the Eiffel Tower?", "Yes. The rooftop terrace is covered and heated, so it is open all year. Ask for a terrace table when you book."],
      ["Does Aqua Kyoto have a lunch menu?", "Yes, Monday to Friday from 12 to 2:30 PM. The à la carte menu is served every day."]],
    fr:"Aqua Kyoto, 26 avenue des Champs-Élysées, Paris 8e : cuisine japonaise et terrasse couverte et chauffée avec vue sur la tour Eiffel. Menu déjeuner du lundi au vendredi. Pour une réservation, écrivez à Alfred."
  },
  "mobby-boite-paris": {
    src:"sortiraparis.com, clubbable.com",
    fix:{name:"Mobby", music:"Pop, retro and electro", age_policy:"18 and over", opening_hours:"Thursday: 12:00 AM – 6:00 AM\nFriday: 12:00 AM – 6:00 AM\nSaturday: 12:00 AM – 6:00 AM",
      description:"A nightclub laid out like an apartment, on Rue de Ponthieu by the Champs-Élysées. You move from room to room, from pop and old French hits to electro."},
    title:"Mobby Paris: Table, Guest List, Hours and Entry | Alfred",
    description:"Mobby Club, 49 to 51 Rue de Ponthieu, Paris 8. The apartment style club open Thursday to Saturday. Ask Alfred about a table or the guest list.",
    qa:[["Which nights is Mobby open?", "Thursday, Friday and Saturday, from around midnight to 6 AM."], ["How old do I need to be for Mobby?", "18. Bring an ID. The door has the final word."]],
    fr:"Mobby, 49-51 rue de Ponthieu, Paris 8e (métro Saint-Philippe-du-Roule) : le club-appartement, ouvert du jeudi au samedi, de minuit à 6h. Pour une table ou la guest list, écrivez à Alfred."
  },
  "little-room-boite-paris": {
    src:"clubbable.com",
    fix:{name:"Little Room", age_policy:"18 and over", opening_hours:"Thursday: 11:00 PM – 6:00 AM\nFriday: 11:00 PM – 6:00 AM\nSaturday: 11:00 PM – 6:00 AM"},
    title:"Little Room Paris: Table Price, Guest List, Hours | Alfred",
    description:"Little Room, 68 Rue Pierre Charron, Paris 8. Open Thursday to Saturday until 6 AM. Table prices, age and how to get on the guest list.",
    qa:[["How much is a table at Little Room Paris?", "One booking site lists tables from €1,200. The price changes with the night, so Alfred asks the club for yours."], ["Which nights is Little Room open?", "Thursday, Friday and Saturday, from around 11 PM to 6 AM."]],
    fr:"Little Room, 68 rue Pierre Charron, Paris 8e : club ouvert du jeudi au samedi, de 23h à 6h environ, dès 18 ans. Pour une table ou la guest list, écrivez à Alfred."
  },
  "h-tel-sax": {
    src:"hilton.com, gaultmillau.com",
    fix:{address:"55 Avenue de Saxe, 75007 Paris", phone_number:"+33 1 81 69 07 40",
      alfred_note:"The dining room sits in the former Ségur telephone exchange, built in 1899, on avenue de Saxe."},
    title:"Le SAX Paris: Restaurant Table at Hôtel SAX | Alfred",
    description:"Le SAX is the brasserie of SAX Paris, 55 Avenue de Saxe, Paris 7. Ask Alfred for a table, or for Kinugawa on the rooftop facing the Eiffel Tower.",
    qa:[["Where is Hôtel SAX in Paris?", "At 55 Avenue de Saxe, 75007 Paris. The closest metro stations are Sèvres-Lecourbe and Duroc."],
      ["Is there a rooftop at Hôtel SAX?", "Yes. Kinugawa, the Japanese restaurant of the hotel, has a rooftop facing the Eiffel Tower. It is separate from Le SAX, so tell Alfred which one you want."]],
    fr:"Le SAX est la brasserie de l'hôtel SAX Paris, 55 avenue de Saxe, Paris 7e, dans un ancien central téléphonique de 1899. Pour une table, envoyez à Alfred la date, l'heure et le nombre de personnes."
  }
};
/* Miami car guides: the price goes in the title and the description. */
export function carGuideMeta(cfg, rows){
  var priced = rows.map(function(r){ return Number(r.price_1_day); }).filter(Boolean).sort(function(a, b){ return a - b; });
  if(cfg.table !== "cars" || cfg.monthly || !cfg.make || !priced.length) return {title:cfg.title, description:cfg.description};
  var usd = function(n){ return "$" + Math.round(n).toLocaleString("en-US"); }, lo = priced[0], hi = priced[priced.length - 1];
  return {title:cfg.make + " Rental Miami: from " + usd(lo) + " a Day | Alfred",
    description:"Rent " + (/^[AEIOU]/.test(cfg.make) ? "an " : "a ") + (cfg.make === "Convertible" ? "convertible" : cfg.make) + " in Miami " + (hi > lo ? "from " + usd(lo) + " to " + usd(hi) : "for " + usd(lo)) + " a day. Compare each car, its weekly price and deposit, then ask Alfred on WhatsApp."};
}
/* Miami car guides by maker: the questions people search for, answered with the prices on the page. */
export function carGuideFaqs(cfg, rows){
  var base = cfg.faqs || [];
  if(cfg.table !== "cars" || cfg.monthly || cfg.plain || cfg.auto || !cfg.make) return base;
  var usd = function(n){ return "$" + Math.round(n).toLocaleString("en-US"); }, seen = {};
  var title = function(c){ var b = String(c.brand || "").trim(), n = String(c.name || "").trim(); return b && n.toLowerCase().indexOf(b.toLowerCase()) !== 0 ? b + " " + n : n; };
  var cars = rows.filter(function(c){ var k = title(c); if(seen[k] || !Number(c.price_1_day)) return false; seen[k] = true; return true; }).sort(function(a, b){ return a.price_1_day - b.price_1_day; });
  if(!cars.length) return base;
  var make = cfg.make === "Convertible" ? "convertible" : cfg.make, a = (/^[AEIOU]/.test(make) ? "an " : "a ") + make, out = [];
  function range(key, days){
    var l = cars.filter(function(c){ return Number(c[key]) > 0 && !atPeak(c); }).sort(function(x, y){ return x[key] - y[key]; }), lo = l[0], hi = l[l.length - 1];
    if(!lo) return "";
    return "From " + usd(lo[key] * days) + " for the " + title(lo) + ", which is " + usd(lo[key]) + " a day" + (hi !== lo && hi[key] > lo[key] ? ", to " + usd(hi[key] * days) + " for the " + title(hi) : "") + ". ";
  }
  var week = range("price_7_day", 7), month = range("price_30_day", 30);
  if(week) out.push({q:"How much is " + a + " for a week in Miami?", a:week + "The longer you keep the car, the lower the price per day."});
  if(month) out.push({q:"How much is " + a + " for a month in Miami?", a:month + "No down payment and no lease, only the refundable deposit. Alfred confirms the price for your dates."});
  if(cars.length > 1) out.push({q:"Which " + (make === "convertible" ? "convertibles" : make + (/s$|z$/i.test(make) ? "" : " cars")) + " can I rent in Miami?", a:cars.slice().reverse().slice(0, 9).map(function(c){ return title(c) + " (" + usd(c.price_1_day) + " a day" + (atPeak(c) ? " in peak season" : "") + ")"; }).join(", ") + ". Alfred checks that the car is free for your dates."});
  return base.slice(0, 1).concat(out, base.slice(1));
}
export function factsFor(r){ return (r && FACTS[r.slug]) || null; }
export function withFacts(r){ var f = factsFor(r); return f && f.fix ? Object.assign({}, r, f.fix) : r; }
export function factFaqs(r){ var f = factsFor(r); return f && f.qa ? f.qa.map(function(x){ return {q:x[0], a:x[1]}; }) : []; }
