/**
 * Long-tail landing-page configs.
 *
 * Each entry produces a high-intent, SEO-optimized page at `/best/<slug>`.
 * The page is rendered by src/pages/LongTailPage.jsx and is config-only —
 * to add a new long-tail page, append a new entry below and run the
 * prerender step. No new component code needed.
 *
 * SEO playbook this hits:
 *   • Exact-match URL slug         (e.g. /best/italian-restaurants-miami)
 *   • Exact-match H1 + title       (the keyword as a natural sentence)
 *   • Substantive intro copy       (~120-200 words, keyword + variants)
 *   • Live indexable list of items pulled from Supabase
 *   • Restaurant + ItemList + FAQPage + BreadcrumbList JSON-LD
 *   • Internal links to related pages and to each restaurant detail
 *   • Quote-ready FAQ phrased as people search / prompt AI
 *
 * `filter(row)` runs against a row from the `restaurants` Supabase table.
 * Return true to include the venue in the page's list.
 */

var LONGTAIL = {
  "italian-restaurants-miami": {
    city: "Miami", cards: true,
    h1: "The Best Italian Restaurants in Miami",
    title: "Best Italian Restaurants in Miami: Request a Table | Alfred",
    description: "Explore 15 Italian restaurants in Miami, compare styles and locations, and ask Alfred Concierge to check current table availability for your date and party size.",
    keywords: "best italian restaurants miami, italian restaurants miami beach, italian restaurants south beach, carbone miami reservation, casa tua miami, cipriani miami, where to eat italian in miami, miami italian restaurants 2026",
    maxItems: 15,
    intro: [
      "Miami's Italian scene runs from old-school red-sauce institutions to modern pasta counters and occasion-driven dining rooms. This guide helps you compare the Italian venues currently listed in Alfred's catalog.",
      "Choose a restaurant or describe the style you want, then send Alfred your date, time range and party size. The concierge checks current availability and confirms any deposit, menu or cancellation terms before booking.",
      "Below: the current list, ranked by our concierge team. Each card links to the venue's full Alfred page where you can request the reservation directly via WhatsApp."
    ],
    // Filter the Supabase `restaurants` table down to what belongs here.
    filter: function(r){
      if(!r || (r.is_active===false)) return false;
      var city = (r.city||"").toLowerCase();
      if(city.indexOf("miami") === -1) return false;
      var cuisine = (r.cuisine||"").toLowerCase();
      var name = (r.name||"").toLowerCase();
      return cuisine.indexOf("italian") !== -1
          || cuisine.indexOf("pasta") !== -1
          || /carbone|casa tua|cipriani|fiola|macchialina|forte|sereno|scarpetta|il mulino|osteria|trattoria|sardinia/.test(name);
    },
    faqs: [
      {
        q: "What is the best Italian restaurant in Miami?",
        a: "The best choice depends on the occasion, neighborhood, budget and atmosphere you want. Use the current list to compare options, then ask Alfred to check tables for your date."
      },
      {
        q: "How do I get a reservation at Carbone Miami?",
        a: "Send Alfred your preferred dates, time range, party size and seating preference. The concierge checks the venue's current reservation options and suggests alternatives if your first choice is unavailable."
      },
      {
        q: "Which Italian restaurants in Miami have a Michelin star?",
        a: "Michelin distinctions can change each guide year. Check the current Michelin Guide for the official list, then use Alfred to request a table at a restaurant in the catalog."
      },
      {
        q: "Where can I find Italian restaurants on the water in Miami?",
        a: "Filter the catalog by Miami and review each venue's location and description. Waterfront views and specific table placement remain requests until the restaurant confirms them."
      },
      {
        q: "Can Alfred book a private dining room at an Italian restaurant in Miami?",
        a: "Send the date, guest count, budget and event requirements. Alfred checks which venues currently offer a suitable private space and returns the venue's menu, deposit and contract terms."
      },
      {
        q: "What is the dress code at Miami's best Italian restaurants?",
        a: "Dress codes vary by restaurant, service and time of day. Alfred shares the current venue policy with the booking confirmation; when in doubt, smart evening attire is the safer choice."
      }
    ],
    related: [
      { label: "Last Minute Tables in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" },
      { label: "Best Steakhouses in Miami", href: "/best/steakhouses-miami" },
      { label: "Best Sushi in Miami", href: "/best/sushi-restaurants-miami" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" }
    ]
  },

  "best-restaurants-miami": {
    city: "Miami", cards: true,
    h1: "The Best Restaurants in Miami",
    title: "Best Restaurants in Miami: Request a Table | Alfred Concierge",
    description: "Explore restaurants in Miami by cuisine, neighborhood and occasion, then ask Alfred Concierge to check current availability for your date and party size.",
    keywords: "best restaurants miami, best restaurants miami 2026, where to eat in miami, miami fine dining, best restaurants south beach, best restaurants miami beach, top restaurants miami, michelin restaurants miami",
    intro: [
      "Miami's dining scene has quietly become one of the best in America, a mix of Michelin-starred rooms, celebrity-chef imports, and see-and-be-seen scenes where the reservation is as coveted as the food. Carbone, Zuma, Cote, Stubborn Seed, Los Felix, Ariete, Boia De and Cipriani all live here.",
      "This list is generated from Alfred's active Miami restaurant catalog. Send the concierge your date, time range, party size, dietary needs and preferred atmosphere to check current options.",
      "Below is the current ranking. Tap any restaurant to see its full Alfred page and request the table directly."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if(/coffee|caf[eé]|bakery|pastry|patisserie|matcha|ice cream|caterer/i.test(r.cuisine||"")) return false;
      if((r.price_level||0)<3) return false;
      return (r.city||"").toLowerCase().indexOf("miami") !== -1;
    },
    faqs: [
      { q: "What is the best restaurant in Miami right now?", a: "The right choice depends on cuisine, neighborhood, budget and atmosphere. Compare the active catalog, then ask Alfred to check current tables for your date." },
      { q: "How far in advance should I book a restaurant in Miami?", a: "Popular weekend times often require more notice, while flexible or weekday requests may have more options. Send your request early and include an acceptable time range." },
      { q: "Which Miami restaurants have a Michelin star?", a: "Michelin distinctions can change each guide year. Use the current Michelin Guide for the official list and Alfred's catalog to request a restaurant." },
      { q: "Can Alfred help with a same-night reservation in Miami?", a: "Yes, you can send a same-day request. Confirmation depends on current venue availability, party size and flexibility on time or neighborhood." }
    ],
    related: [
      { label: "Hard to Book Restaurants in Miami", href: "/best/hard-to-book-restaurants-miami" },
      { label: "Last Minute Tables in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Best Steakhouses in Miami", href: "/best/steakhouses-miami" },
      { label: "Best Sushi in Miami", href: "/best/sushi-restaurants-miami" },
      { label: "Best Italian Restaurants in Miami", href: "/best/italian-restaurants-miami" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" }
    ]
  },

  "steakhouses-miami": {
    city: "Miami", cards: true,
    h1: "The Best Steakhouses in Miami",
    title: "Best Steak in Miami: 10 Steakhouses, Prices and Tables | Alfred",
    description: "Cote, Sunny's, Daniel's, Papi Steak and six more Miami steakhouses: the style, the price per person and how to get a table. Ask Alfred on WhatsApp.",
    keywords: "best steak in miami, best steakhouse miami, best steakhouses miami, papi steak reservation, cote miami, sunnys miami, daniels miami, steak miami beach, kosher steakhouse miami",
    intro: [
      "For the food, start with Cote, Sunny's or Daniel's. For the show, Papi Steak or Gekko. For a table by the water, Smith and Wollensky or Klaw.",
      "Daniel's in Coral Gables and Sunny's in Little River are both on the World's 101 Best Steak Restaurants lists for 2026. Cote, in the Design District, holds a Michelin star."
    ],
    order: ["cote-miami", "sunnys-steakhouse", "daniels-miami-coral-gables", "papi-steak", "smith-and-wollensky-miami-beach", "gekko-miami", "klaw-miami", "la-grande-boucherie", "harbour-grill", "fuego-by-mana-north-miami-beach"],
    filter: function(r){ return !!r && r.is_active !== false && LONGTAIL["steakhouses-miami"].order.indexOf(r.slug) !== -1; },
    faqs: [
      { q: "Where is the best steak in Miami?", a: "Daniel's in Coral Gables is number 40 on the World's 101 Best Steak Restaurants 2026, the highest of the ten here. Cote is the pick for Korean barbecue, with a Michelin star, and Sunny's for dry-aged steak in Little River." },
      { q: "Which Miami steakhouse has a Michelin star?", a: "Cote Miami, the Korean steakhouse in the Design District. Daniel's is recommended in the Michelin Guide." },
      { q: "How do I get a table at Papi Steak?", a: "Send Alfred your date, every time that works and your number of guests. A concierge asks about tables and cancellations, then confirms any deposit before you say yes." },
      { q: "Which steakhouses in Miami are kosher?", a: "Harbour Grill in Surfside and Fuego by Mana in North Miami Beach." },
      { q: "How far ahead should I book a steakhouse in Miami?", a: "Cote and Sunny's open their bookings 30 days ahead. Weekend dinners go first, so send Alfred your date early." }
    ],
    related: [
      { label: "Last Minute Tables in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" },
      { label: "Best Italian Restaurants in Miami", href: "/best/italian-restaurants-miami" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" }
    ]
  },

  "sushi-restaurants-miami": {
    city: "Miami", cards: true,
    h1: "The Best Sushi & Japanese Restaurants in Miami",
    title: "Best Sushi in Miami: Japanese Restaurants | Alfred Concierge",
    description: "Explore sushi and Japanese restaurants in Miami, from larger dining rooms to omakase counters, and ask Alfred to check current reservation options.",
    keywords: "best sushi miami, best japanese restaurant miami, nobu miami, zuma miami, makoto miami, omakase miami, sushi miami beach, best sushi in miami 2026",
    intro: [
      "Miami's Japanese scene spans the icons — Nobu, Zuma, Makoto, Katsuya — and a new wave of intimate omakase counters where ten seats and a single chef are the whole experience. It's some of the hardest-to-book dining in the city.",
      "This guide is drawn from Alfred's active Miami catalog. Send the date, time range, party size and whether you prefer a dining room or omakase counter so the concierge can check current options.",
      "The current ranking is below. Tap any venue to request the reservation through Alfred."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if((r.city||"").toLowerCase().indexOf("miami") === -1) return false;
      var c = (r.cuisine||"").toLowerCase(), n = (r.name||"").toLowerCase();
      return c.indexOf("japanese") !== -1 || c.indexOf("sushi") !== -1
          || /nobu|zuma|sushi|makoto|katsuya|omakase|hiro|uchi|osaka|gekko|azabu|itamae|maido|kojin/.test(n);
    },
    faqs: [
      { q: "Where is the best sushi in Miami?", a: "The best fit depends on neighborhood, budget and whether you want a lively dining room or a chef-led omakase. Compare the current catalog and ask Alfred to check your date." },
      { q: "How do I request an omakase reservation in Miami?", a: "Send the preferred date, time range, party size and dietary restrictions. Alfred checks current counter availability and the venue's menu and cancellation terms." },
      { q: "Can I request Nobu or Zuma Miami through Alfred?", a: "You can send Alfred a request for any venue listed in the catalog. The concierge confirms current availability and, if needed, proposes comparable alternatives." }
    ],
    related: [
      { label: "Last Minute Tables in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" },
      { label: "Best Steakhouses in Miami", href: "/best/steakhouses-miami" },
      { label: "Best Italian Restaurants in Miami", href: "/best/italian-restaurants-miami" }
    ]
  },

  "last-minute-restaurant-reservations-miami": {
    city: "Miami", cards: true,
    h1: "Last Minute Restaurant Reservations in Miami",
    title: "Last Minute Restaurant Reservations Miami: Tonight | Alfred",
    description: "MILA, Casa Neos or COTE fully booked? Send your date and times on WhatsApp. Alfred has contacts at Miami's best restaurants and asks for you.",
    keywords: "last minute restaurant reservations miami, miami restaurant reservations tonight, mila miami fully booked, casa neos reservation, carbone miami last minute, restaurant concierge miami",
    intro: [
      "MILA, Casa Neos or COTE fully booked? Alfred has contacts inside Miami's best restaurants. Send your date and every time that works, and we ask the team directly.",
      "Fully booked online does not always mean full. Guests cancel, often on the day itself, and some of the best rooms in Miami keep their bar or terrace for people without a booking. No table is guaranteed until the restaurant confirms it."
    ],
    ask: "Hi Alfred, I need a last minute table in Miami. Restaurant: , date: , times that work: , guests: ",
    listTitle: "The tables people ask for",
    order: ["mila", "casa-neos", "carbone", "sexy-fish", "kiki-on-the-river", "sea-spice", "papi-steak", "sunnys-steakhouse", "cote-miami", "gekko-miami", "queen-miami", "chateau-zzs-miami", "mandolin-aegean-bistro", "delilah-miami", "casa-tua", "mother-wolf-miami-miami", "zuma-miami-2", "nobu-miami", "marion", "klaw-miami", "aviv"],
    filter: function(r){ return ["mila", "casa-neos", "carbone", "sexy-fish", "kiki-on-the-river", "sea-spice", "papi-steak", "sunnys-steakhouse", "cote-miami", "gekko-miami", "queen-miami", "chateau-zzs-miami", "mandolin-aegean-bistro", "delilah-miami", "casa-tua", "mother-wolf-miami-miami", "zuma-miami-2", "nobu-miami", "marion", "klaw-miami", "aviv"].indexOf(r && r.slug) !== -1; },
    rules: "What to do when it is full",
    faqs: [
      { q: "How do I get a last minute restaurant reservation in Miami?", a: "Send Alfred the restaurant, your date, your number of guests and every time that works on WhatsApp. A concierge asks the restaurant about cancellations and other times, then suggests similar places if it stays full." },
      { q: "MILA is fully booked. How can I still get in?", a: "The bar at MILA takes guests without a booking, first come, first served. For a table, ask about cancellations on the day. Alfred has contacts at MILA, asks the team for you and suggests similar places." },
      { q: "Casa Neos is fully booked. What can I do?", a: "Try a weekday, or a later time: dinner on the river runs late. Alfred has contacts at Casa Neos and asks the team about cancellations. Two other tables on the Miami River where Alfred knows the team: Kiki on the River and SeaSpice." },
      { q: "Which hard to book restaurants in Miami take guests without a booking?", a: "MILA, Nobu Miami, Marion, Queen Miami and Aviv take guests at the bar. Sunny's takes them at the indoor bar and on the terrace, and Mandolin welcomes them, usually inside. Rules checked in December 2026." },
      { q: "What time should I ask for a same day table?", a: "Early or late. The first seating and tables after 9:30 PM open up more often than 8 PM. A group of two is easier to place than a group of six." },
      { q: "Which Miami restaurants does Alfred have contacts at?", a: "More than 25, including MILA, Casa Neos, COTE, Sexy Fish, Kiki on the River, SeaSpice, Queen, Baoli, Marion, Delilah, Cipriani, Mother Wolf and Mandolin. A contact means a quicker answer and a real person to ask, not a guaranteed table." },
      { q: "Can Alfred guarantee a table?", a: "No. Only the restaurant can confirm a table. Alfred asks, tells you the answer, and offers other places if the first choice stays full." }
    ],
    related: [
      { label: "Dinner Party Restaurants in Miami", href: "/best/dinner-party-restaurants-miami" },
      { label: "Hard to Book Restaurants in Miami", href: "/best/hard-to-book-restaurants-miami" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" },
      { label: "Best Steakhouses in Miami", href: "/best/steakhouses-miami" },
      { label: "Restaurants in Miami", href: "/city/miami/restaurants" },
      { label: "Nightlife in Miami", href: "/city/miami/nightlife" }
    ]
  },
  "hard-to-book-restaurants-miami": {
    city: "Miami", cards: true,
    h1: "Hard to Book Restaurants in Miami",
    title: "Hard to Book Restaurants in Miami: When Tables Open | Alfred",
    description: "When Carbone, MILA, COTE, Sunny's and Mandolin open their bookings, which ones take guests without a booking, and how to ask for a table on WhatsApp.",
    keywords: "hard to book restaurants miami, hardest reservations miami, carbone miami reservation, mila miami reservation, cote miami reservation, sunny's steakhouse reservation, papi steak reservation",
    intro: [
      "When Miami's most wanted tables open for booking, and what to do when they are gone.",
      "Carbone, COTE and Aviv open 30 days ahead at 10 AM. Mandolin opens 60 days ahead, MILA 3 months ahead and Daniel's about 4 months ahead. Good times go quickly, so tell Alfred your date as soon as you know it."
    ],
    ask: "Hi Alfred, I'd like a table in Miami. Restaurant: , date: , times that work: , guests: ",
    listTitle: "The most wanted tables",
    order: ["carbone", "mila", "sunnys-steakhouse", "cote-miami", "casa-neos", "papi-steak", "daniels-miami-coral-gables", "mandolin-aegean-bistro", "gekko-miami", "chateau-zzs-miami", "queen-miami", "aviv"],
    filter: function(r){ return ["carbone", "mila", "sunnys-steakhouse", "cote-miami", "casa-neos", "papi-steak", "daniels-miami-coral-gables", "mandolin-aegean-bistro", "gekko-miami", "chateau-zzs-miami", "queen-miami", "aviv"].indexOf(r && r.slug) !== -1; },
    rules: "When bookings open",
    faqs: [
      { q: "What is the hardest restaurant to book in Miami?", a: "Carbone, Sunny's, COTE and MILA are among the tables that go fastest. Weekend evenings between 7 PM and 9:30 PM are the hardest. Weekdays, lunch and late tables are easier." },
      { q: "How far in advance does Carbone Miami take reservations?", a: "30 days ahead, at 10 AM. Weekdays are easier than weekends, and very early or late tables open up more often. Checked in December 2026." },
      { q: "How far in advance can I book MILA Miami?", a: "3 months ahead. The bar takes guests without a booking, first come, first served. Checked in December 2026." },
      { q: "How do I get into COTE Miami without a reservation?", a: "Tables without a booking come only from cancellations. Lunch is easier than dinner. Alfred can ask about cancellations for your date." },
      { q: "Can a concierge get me a table when it is sold out?", a: "Sometimes. Alfred has contacts at restaurants such as MILA, Casa Neos, COTE and Sexy Fish, and asks the team about cancellations and other times. Only the restaurant can confirm. Alfred never presents a table as booked before that." }
    ],
    related: [
      { label: "Last Minute Tables in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" },
      { label: "Best Italian Restaurants in Miami", href: "/best/italian-restaurants-miami" },
      { label: "Best Sushi in Miami", href: "/best/sushi-restaurants-miami" },
      { label: "Restaurants in Miami", href: "/city/miami/restaurants" }
    ]
  },
  "dinner-party-restaurants-miami": {
    city: "Miami", cards: true, nights: true,
    h1: "Dinner Party Restaurants in Miami",
    title: "Dinner Party Restaurants in Miami: Best Nights | Alfred",
    description: "Where dinner turns into a party in Miami, night by night: Baoli, Marion, Queen, Sexy Fish, Bagatelle, Habibi, Kiki on the River. Ask Alfred for a table.",
    keywords: "dinner party restaurants miami, dinner and a show miami, party restaurants miami, clubstaurants miami, baoli miami wednesday, marion miami, kiki on the river sunday, seaspice sunday",
    intro: [
      "Dinner first, then the music takes over. Pick your night and Alfred asks the team for your table."
    ],
    ask: "Hi Alfred, I'd like a dinner party table in Miami. Restaurant or night: , date: , guests: ",
    listTitle: "The place and its night",
    order: ["queen-miami","marion","baoli","sexy-fish","bagatelle","gekko-miami","kiki-on-the-river","sea-spice","joia-beach","habibi"],
    filter: function(r){ return ["queen-miami","marion","baoli","sexy-fish","bagatelle","gekko-miami","kiki-on-the-river","sea-spice","joia-beach","habibi"].indexOf(r && r.slug) !== -1; },
    faqs: [
      { q: "Which Miami restaurants turn into a party after dinner?", a: "Baoli, Marion, Queen, Sexy Fish, Bagatelle, Gekko, Habibi, Kiki on the River, SeaSpice and Joia Beach. Each one has its big nights, so choose the night first." },
      { q: "Where should I go for a dinner party in Miami on each night?", a: "Tuesday: Bagatelle or Gekko. Wednesday: Baoli or Queen. Thursday: Marion. Friday: Marion, Sexy Fish or Habibi. Saturday: Queen, Marion, Sexy Fish, Bagatelle or Gekko, with sunset at Joia Beach first. Sunday: Kiki on the River, SeaSpice or sunset at Joia Beach." },
      { q: "Where is the Sunday party in Miami?", a: "On the river: Kiki on the River and SeaSpice, both on North River Drive. For sunset, Joia Beach on Watson Island. Ask for a table outside, by the water." },
      { q: "Is there a minimum spend?", a: "It depends on the night and the table. Alfred gives you the minimum and any deposit in writing before you say yes." },
      { q: "How do I book a dinner party table?", a: "Send Alfred the night, your number of guests and the mood on WhatsApp. Alfred has contacts at these restaurants and asks the team. Only the restaurant can confirm a table." }
    ],
    related: [
      { label: "Last Minute Tables in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
      { label: "Hard to Book Restaurants in Miami", href: "/best/hard-to-book-restaurants-miami" },
      { label: "Nightlife in Miami", href: "/city/miami/nightlife" },
      { label: "Restaurants in Miami", href: "/city/miami/restaurants" }
    ]
  },
  "last-minute-restaurant-reservations-paris": {
    city: "Paris", cards: true,
    h1: "Last Minute Restaurant Reservations in Paris",
    title: "Last Minute Restaurant Reservations Paris: Tonight | Alfred",
    description: "Loulou, Costes or L'Avenue fully booked tonight? Send your date and times on WhatsApp. A concierge asks about cancellations, other times and similar tables in Paris.",
    keywords: "last minute restaurant reservations paris, paris restaurant tonight, loulou paris reservation, hotel costes reservation, l'avenue paris reservation, restaurant concierge paris",
    intro: [
      "Loulou, Costes or L'Avenue fully booked? Send your date and every time that works. A concierge asks the restaurant about cancellations and other times.",
      "In Paris a call often finds what the booking page does not show: a late table, a cancellation, a seat inside when the terrace is full. No table is guaranteed until the restaurant confirms it."
    ],
    ask: "Hi Alfred, I need a last minute table in Paris. Restaurant: , date: , times that work: , guests: ",
    listTitle: "The tables people ask for",
    order: ["loulou", "costes", "l-avenue", "gigi-rigolatto", "cafe-girafe", "caviar-kaspia", "laperouse", "langosteria", "siena", "kinugawa", "diep", "sadelle-s-by-kith", "la-soci-t", "kong", "le-stresa", "l-ami-louis", "anahi", "noto"],
    filter: function(r){ return ["loulou", "costes", "l-avenue", "gigi-rigolatto", "cafe-girafe", "caviar-kaspia", "laperouse", "langosteria", "siena", "kinugawa", "diep", "sadelle-s-by-kith", "la-soci-t", "kong", "le-stresa", "l-ami-louis", "anahi", "noto"].indexOf(r && r.slug) !== -1; },
    faqs: [
      { q: "How do I get a last minute restaurant reservation in Paris?", a: "Send Alfred the restaurant, your date, your number of guests and every time that works on WhatsApp. A concierge asks the restaurant about cancellations and other times, then suggests similar places if it stays full." },
      { q: "How far in advance does Loulou Paris take reservations?", a: "Loulou opens its bookings two weeks ahead. If your date is full, ask about lunch, a late table or a seat inside. Checked in December 2026." },
      { q: "What time do people eat dinner in Paris?", a: "Most dinners start between 7:30 PM and 9 PM. Asking for 7 PM, or after 10 PM where the kitchen stays open, gives you a better chance on a full night." },
      { q: "Is it harder to book in Paris during fashion week?", a: "Yes. The rooms around Avenue Montaigne, Rue Saint-Honoré and the Tuileries fill first. Send your dates early and give a second choice." },
      { q: "Can Alfred guarantee a table?", a: "No. Only the restaurant can confirm a table. Alfred asks, tells you the answer, and offers other places if the first choice stays full." }
    ],
    related: [
      { label: "Hard to Book Restaurants in Paris", href: "/best/hard-to-book-restaurants-paris" },
      { label: "Best Restaurants in Paris", href: "/best/best-restaurants-paris" },
      { label: "Best Italian Restaurants in Paris", href: "/best/italian-restaurants-paris" },
      { label: "Best Japanese Restaurants in Paris", href: "/best/japanese-restaurants-paris" },
      { label: "Restaurants in Paris", href: "/city/paris/restaurants" }
    ]
  },
  "italian-restaurants-paris": {
    city: "Paris", cards: true,
    h1: "The Best Italian Restaurants in Paris",
    title: "Best Italian Restaurants in Paris: Request a Table | Alfred",
    description: "Italian restaurants in Paris, from Langosteria and Il Carpaccio to Siena and Conti, with prices and addresses. Ask Alfred for a table on WhatsApp.",
    keywords: "best italian restaurants paris, italian restaurant paris, langosteria paris, il carpaccio paris, siena paris, le stresa paris",
    intro: ["From Langosteria above the Seine to Siena near Place Vendôme. Pick a place, send your date, and Alfred asks for the table."],
    listTitle: "Italian tables in Paris",
    order: ["langosteria","il-carpaccio","siena","le-stresa","conti","giulia-paris","rosario","giulio-rebellato","iossa","zefferino","l-atillio","gloria-osteria-paris"],
    filter: function(r){ return ["langosteria","il-carpaccio","siena","le-stresa","conti","giulia-paris","rosario","giulio-rebellato","iossa","zefferino","l-atillio","gloria-osteria-paris"].indexOf(r && r.slug) !== -1; },
    faqs: [
      { q: "What is the best Italian restaurant in Paris?", a: "It depends on the evening. Langosteria is for seafood with a view of the Seine, Conti and Le Stresa are for classic dining rooms, and Siena is for a livelier night. Tell Alfred the mood and the budget." },
      { q: "How do I book an Italian restaurant in Paris?", a: "Send Alfred the restaurant, your date, a range of times and your number of guests on WhatsApp. A concierge checks with the restaurant and confirms with you." },
      { q: "What if the restaurant is full?", a: "Alfred asks about cancellations and other times, then suggests another Italian table in Paris. Only the restaurant can confirm a table." }
    ],
    related: [
      { label: "Last Minute Tables in Paris", href: "/best/last-minute-restaurant-reservations-paris" },
      { label: "Best Restaurants in Paris", href: "/best/best-restaurants-paris" },
      { label: "Best Japanese Restaurants in Paris", href: "/best/japanese-restaurants-paris" },
      { label: "Restaurants in Paris", href: "/city/paris/restaurants" }
    ]
  },
  "japanese-restaurants-paris": {
    city: "Paris", cards: true,
    h1: "The Best Japanese Restaurants in Paris",
    title: "Best Japanese and Sushi Restaurants in Paris | Alfred",
    description: "Sushi and Japanese restaurants in Paris, from Matsuhisa and Kinugawa to Sushi Shunei and Noto, with prices and addresses. Ask Alfred for a table on WhatsApp.",
    keywords: "best sushi paris, best japanese restaurant paris, matsuhisa paris, kinugawa paris, sushi shunei, noto paris, akira back paris",
    intro: ["Matsuhisa, Kinugawa, Sushi Shunei, Noto. Small rooms fill first, so send your date early and a second choice."],
    listTitle: "Japanese tables in Paris",
    order: ["matsuhisa","kinugawa","noto","sushi-shunei","akira-back","kong","saint-laurent-sushi-park-paris","uni-paris","maku-paris","ojji-sushi","dragon","saku-vendome"],
    filter: function(r){ return ["matsuhisa","kinugawa","noto","sushi-shunei","akira-back","kong","saint-laurent-sushi-park-paris","uni-paris","maku-paris","ojji-sushi","dragon","saku-vendome"].indexOf(r && r.slug) !== -1; },
    faqs: [
      { q: "What is the best sushi restaurant in Paris?", a: "For a counter and a set menu, look at Sushi Shunei and Noto. For a larger room and a group, look at Matsuhisa or Kinugawa. Tell Alfred your budget and your number of guests." },
      { q: "How do I book a sushi counter in Paris?", a: "Counters have few seats, so give several dates. Send Alfred your dates and number of guests on WhatsApp and a concierge checks with the restaurant." },
      { q: "What if the restaurant is full?", a: "Alfred asks about cancellations and other times, then suggests another Japanese table in Paris. Only the restaurant can confirm a table." }
    ],
    related: [
      { label: "Last Minute Tables in Paris", href: "/best/last-minute-restaurant-reservations-paris" },
      { label: "Best Restaurants in Paris", href: "/best/best-restaurants-paris" },
      { label: "Best Italian Restaurants in Paris", href: "/best/italian-restaurants-paris" },
      { label: "Restaurants in Paris", href: "/city/paris/restaurants" }
    ]
  },
  "hard-to-book-restaurants-paris": {
    city: "Paris", cards: true,
    h1: "Hard-to-Book Restaurants in Paris: What People Ask For Most",
    title: "Hard-to-Book Restaurants in Paris: Most Requested | Alfred",
    description: "The Paris tables people ask Alfred's concierge for most, ranked by real requests: Diep, Sadelle's at Kith, Cult Café and more. See which ones take reservations.",
    keywords: "hard to book restaurants paris, hardest reservations paris, diep paris reservation, sadelles paris reservation, trendy restaurants paris, restaurant concierge paris",
    intro: [
      "This list comes from requests, not reviews. It ranks the Paris addresses people asked Alfred's concierge for on WhatsApp between August and December 2026, most requested first.",
      "Diep, the Chinese and Thai restaurant on Rue Pierre Charron, is far ahead of everything else. Sadelle's at Kith, a few doors away, comes second.",
      "Not every popular address works by reservation. Cult Café is listed as walk-in, so the timing matters more than the booking. For the others, send your date, time and party size and a concierge checks what is open."
    ],
    order: ["diep","sadelle-s-by-kith","cult-cafe","la-renomm-e","sainto","em-sherif","cafe-ysl","la-petite-chaise","le-petit-lutetia"],
    filter: function(r){
      return ["diep","sadelle-s-by-kith","cult-cafe","la-renomm-e","sainto","em-sherif","cafe-ysl","la-petite-chaise","le-petit-lutetia"].indexOf(r && r.slug) !== -1;
    },
    faqs: [
      { q: "What is the most requested restaurant in Paris?", a: "Among the requests Alfred's concierge received on WhatsApp between August and December 2026, Diep on Rue Pierre Charron was the most requested Paris restaurant, well ahead of Sadelle's at Kith." },
      { q: "How do I get a table at Diep in Paris?", a: "Send your date, a time range and your party size. Alfred checks availability with the restaurant and replies on WhatsApp. A wider time range gives you a better chance. No table is guaranteed until it is confirmed." },
      { q: "Can I book a table at Cult Café in Paris?", a: "Cult Café on Rue La Fayette is listed as walk-in, and the queue is longest on weekends. A weekday visit is the easiest way in." },
      { q: "Can Alfred guarantee a table?", a: "No. Alfred requests the table and confirms it only once the restaurant has. If your first choice is full, the concierge can suggest other times or similar restaurants." }
    ],
    related: [
      { label: "Last Minute Tables in Paris", href: "/best/last-minute-restaurant-reservations-paris" },
      { label: "Diep Paris: reservations and hours", href: "/catalog/dining/diep" },
      { label: "Best Restaurants in Paris", href: "/best/best-restaurants-paris" },
      { label: "Restaurants in Paris", href: "/city/paris/restaurants" }
    ]
  },

  "best-restaurants-paris": {
    city: "Paris", cards: true,
    h1: "The Best Restaurants in Paris",
    title: "Best Restaurants in Paris: Request a Table | Alfred Concierge",
    description: "Explore restaurants in Paris, from fine dining to neo-bistros, then ask Alfred Concierge to check current reservation options for your date and party size.",
    keywords: "best restaurants paris, best restaurants paris 2026, where to eat in paris, paris fine dining, michelin restaurants paris, le cinq paris, septime paris, best restaurant paris",
    intro: [
      "Paris still sets the standard: three-Michelin-star temples like Le Cinq, L'Ambroisie and Guy Savoy on one end, and the natural-wine neo-bistros like Septime and Clamato that reshaped modern dining on the other. The best tables are booked weeks out.",
      "This guide is drawn from Alfred's active Paris catalog. Send your date, time range, party size, budget and preferred style so the concierge can check current options.",
      "The current ranking is below. Tap any restaurant to request the table through Alfred."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if(/coffee|caf[eé]|bakery|pastry|patisserie|matcha|ice cream|caterer/i.test(r.cuisine||"")) return false;
      if((r.price_level||0)<3) return false;
      return (r.city||"").toLowerCase().indexOf("paris") !== -1;
    },
    faqs: [
      { q: "What is the best restaurant in Paris?", a: "The answer depends on cuisine, formality, budget and neighborhood. Compare the current catalog and ask Alfred to check a shortlist for your dates." },
      { q: "How do I request a reservation at Septime?", a: "Send Alfred your dates, party size and acceptable time range. The concierge checks the venue's current options and suggests alternatives if needed." },
      { q: "Can I request a Michelin-starred restaurant in Paris?", a: "Yes. Use the current Michelin Guide for official distinctions, then send Alfred the restaurant, date, time range and party size. Confirmation depends on the venue's availability and policies." }
    ],
    related: [
      { label: "Last Minute Tables in Paris", href: "/best/last-minute-restaurant-reservations-paris" },
      { label: "Hard-to-Book Restaurants in Paris", href: "/best/hard-to-book-restaurants-paris" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" },
      { label: "Best Italian Restaurants in Paris", href: "/best/italian-restaurants-paris" },
      { label: "Best Japanese Restaurants in Paris", href: "/best/japanese-restaurants-paris" }
    ]
  },

  "yacht-rental-miami-prices": {
    table: "yachts",
    city: "Miami",
    h1: "How Much Does It Cost to Rent a Yacht in Miami?",
    title: "Yacht Rental Miami Prices by Size and Hours | Alfred",
    description: "What a yacht really costs in Miami: prices for 4 and 8 hours by boat size, what is included, what is extra, and every yacht you can request with Alfred.",
    keywords: "yacht rental miami price, how much to rent a yacht in miami, miami yacht charter cost, boat rental miami with captain, yacht for a day miami",
    intro: [],
    sections: [
      { h: "What changes the price", p: "Size matters most, then hours, then the model. Newer designs and power catamarans cost more than older flybridge yachts of the same length. Longer charters cost less per hour: 8 hours is cheaper than booking 4 hours twice." },
      { h: "What to budget on top", p: "Food and alcoholic drinks are not included. Many Miami operators suggest a crew tip of 15 to 20 percent. Ask Alfred to confirm on your quote whether tax is included and whether a refundable deposit applies." },
      { h: "Which size to choose", p: "Under 40 ft suits a small group that wants to swim and move fast. From 50 to 60 ft you get a cabin, shade and an upper deck on flybridge models. Above 60 ft there is more space to eat and relax. Guest limits are often the same on a 50 ft and a 100 ft yacht, so the extra money buys space and toys, not more people." },
      { h: "Where you can go", p: "Popular stops are the Star Island homes, the Miami skyline and the sandbars at Haulover and off Key Biscayne. Sandbar water is shallow, so larger yachts anchor in deeper water nearby. The captain decides the route on the day, based on weather and tide." }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug;
    },
    faqs: [
      { q: "Do I need a boating licence to rent a yacht in Miami?", a: "Not for the yachts in this list: every one comes with a captain and crew." },
      { q: "Is it cheaper to book more hours?", a: "Per hour, yes. The 8 hour price in the table is lower than two separate 4 hour charters on the same yacht." }
    ],
    related: [
      { label: "All yachts in Miami", href: "/city/miami/yachts" },
      { label: "Birthday Yacht Party", href: "/best/birthday-yacht-party-miami" },
      { label: "Bachelorette Yacht Party", href: "/best/bachelorette-yacht-party-miami" },
      { label: "Sunset Cruises", href: "/best/sunset-cruise-miami" },
      { label: "Haulover Sandbar", href: "/best/haulover-sandbar-yacht-miami" },
      { label: "Yachts Over 100 ft", href: "/best/mega-yacht-charter-miami" },
      { label: "Valentine's Day", href: "/best/valentines-day-miami" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" }
    ]
  },

  "valentines-day-paris": {
    city: "Paris",
    h1: "Valentine's Day in Paris",
    title: "Valentine's Day Paris 2027: Dinner, Roses, Hotel | Alfred",
    description: "Three Valentine's Day 2027 packages in Paris from €350: a restaurant table, roses, champagne and a gift, up to a night in a 5 star hotel. Alfred organizes it all.",
    keywords: "valentines day paris, saint valentin paris, valentines dinner paris, romantic restaurant paris, valentines hotel paris, valentines day paris 2027",
    ask: "Hi Alfred, I'd like to plan Valentine's Day in Paris. Package: , number of people: , ideas: ",
    cities: true,
    intro: [
      "We organize everything: the table, the flowers, the champagne, the gift, and the hotel if you want to stay the night.",
      "Valentine's Day 2027 is on Sunday, February 14. Pick one of the three packages, or tell Alfred what you have in mind."
    ],
    packages: [
      { h: "Package 1", name: "A table and roses", p: "A good table, roses and champagne. Simple, and already taken care of.", img: "val-paris-1", price: "€350 to €450", ask: "Hi Alfred, I'd like Valentine's Day package 1 in Paris (€350 to €450). Our ideas: ", items: [
        { label: "Restaurant table, meal not included" }, { label: "Bouquet of roses" }, { label: "Champagne" }, { label: "Small personalized gift" }
      ] },
      { h: "Package 2", name: "The night out", p: "Your driver takes you to dinner, with a bigger bouquet and a gift.", img: "val-paris-2", price: "€600 to €750", ask: "Hi Alfred, I'd like Valentine's Day package 2 in Paris (€600 to €750). Our ideas: ", items: [
        { label: "Restaurant table, meal not included" }, { label: "Private driver" }, { label: "XL flower bouquet" }, { label: "Champagne" }, { label: "Personalized gift" }
      ] },
      { h: "Package 3", name: "The hotel night", p: "A table for the evening, then a decorated room and breakfast in the morning.", img: "val-paris-3", price: "€1,500 to €2,500", ask: "Hi Alfred, I'd like Valentine's Day package 3 in Paris (€1,500 to €2,500). Our ideas: ", items: [
        { label: "Night in a 5 star hotel" }, { label: "Restaurant table, meal not included" }, { label: "Room decoration" }, { label: "Champagne" }, { label: "XL bouquet" }, { label: "Breakfast in the room" }, { label: "Late check out, if available" }
      ] }
    ],
    sections: [
      { h: "How the price works", p: "Each package has a price range. Alfred sends you the exact price with every detail, and you confirm before anything is booked.", steps: [["Choose a package", "Each one shows its price range."], ["Get your exact price", "Alfred sends it on WhatsApp with every detail."], ["You confirm", "Nothing is booked before you say yes."]] }
    ],
    picks: [
      { h: "A little extra", p: "Add a spa for two to any package.", car: { half: true, photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/venue-photos/wellness/molitor-spa-by-clarins-paris/p-1.jpg", alt: "Spa room with two treatment beds in Paris", p: "Add a spa for two to any package.", cta: "Ask for the price", ask: "Hi Alfred, I'd like to add a spa for two to my Valentine's Day package in Paris." }, items: [] },
      { h: "Hôtel SAX", p: "Add a stay at Hôtel SAX, with dinner on a boat.", car: { half: true, photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/venue-photos/google/restaurant-h-tel-sax/g-1.jpg", alt: "Courtyard of Hôtel SAX in Paris at night", p: "Add a stay at Hôtel SAX, with dinner on a boat.", cta: "Ask for the price", ask: "Hi Alfred, I'd like to add Hôtel SAX with a boat dinner to my Valentine's Day package in Paris." }, items: [] }
    ],
    order: ["laperouse","costes","maxime-s","le-cinq-at-four-seasons-george-v","loulou","h-tel-sax","ralph-s"],
    filter: function(r){
      return !!r && r.is_active!==false && ["laperouse","costes","maxime-s","le-cinq-at-four-seasons-george-v","loulou","h-tel-sax","ralph-s"].indexOf(r.slug) !== -1;
    },
    listTitle: "Restaurants to ask for",
    faqs: [
      { q: "How much does a Valentine's Day package in Paris cost with Alfred?", a: "Package 1 is €350 to €450, package 2 is €600 to €750, and package 3, with a night in a 5 star hotel, is €1,500 to €2,500. The meal at the restaurant is not included." },
      { q: "Is the meal included?", a: "No. The packages include the restaurant table, not the meal. Alfred confirms the menu, the prices and any deposit asked by the restaurant before you book." },
      { q: "Can we choose the restaurant?", a: "Yes. Tell Alfred the restaurant or the style you like. The table is confirmed once the restaurant has accepted it, and Alfred can suggest others if it is full." },
      { q: "How do we book?", a: "Send a message on WhatsApp with the package and your ideas. Alfred replies with the exact price, and nothing is booked before you confirm." }
    ],
    related: [
      { label: "Best Restaurants in Paris", href: "/best/best-restaurants-paris" },
      { label: "Hard-to-Book Restaurants in Paris", href: "/best/hard-to-book-restaurants-paris" },
      { label: "Hotels in Paris", href: "/city/paris/hotels" },
      { label: "Valentine's Day in Miami", href: "/best/valentines-day-miami" }
    ]
  },

  "valentines-day-miami": {
    table: "yachts", chip: "Valentine's Day",
    city: "Miami",
    h1: "Valentine's Day in Miami",
    title: "Valentine's Day Miami 2027: Dinner, Yacht, Hotel | Alfred",
    description: "Four Valentine's Day 2027 packages in Miami from $350: a table with roses, a VIP table and nightclub, a private sunset yacht, or a 5 star hotel suite.",
    keywords: "valentines day miami, valentines day yacht miami, romantic yacht miami, valentines dinner miami, valentines weekend miami 2027",
    ask: "Hi Alfred, I'd like to plan Valentine's Day in Miami. Package: , number of people: , ideas: ",
    yacht: { lead: "A private Valentine's yacht in Miami with Alfred", priceQ: "How much does a Valentine's Day yacht cost in Miami?" },
    cities: true,
    intro: [
      "We organize everything: the table, the flowers, the champagne, the driver, and even a private yacht or a hotel suite.",
      "Valentine's Day 2027 falls on Sunday, February 14, and Monday is Presidents' Day, so it is a long weekend. The Miami International Boat Show also runs February 10 to 14, which makes it a busy week for yachts, hotels and restaurants. Ask early."
    ],
    packages: [
      { h: "Package 1", name: "A table and roses", p: "Your driver takes you there and back, and the roses and champagne are taken care of.", img: "val-miami-1", price: "$350 to $500", ask: "Hi Alfred, I'd like Valentine's Day package 1 in Miami ($350 to $500). Our ideas: ", items: [
        { label: "Restaurant table, meal not included" }, { label: "Premium bouquet of roses" }, { label: "Champagne" }, { label: "Private driver, round trip" }, { label: "Personalized gift" }
      ] },
      { h: "Package 2", name: "The VIP night", p: "A VIP table first, then straight into a nightclub.", img: "val-miami-2", price: "$600 to $1,500", ask: "Hi Alfred, I'd like Valentine's Day package 2 in Miami ($600 to $1,500). Our ideas: ", items: [
        { label: "VIP table at MILA or similar, meal not included", href: "/catalog/dining/mila" }, { label: "Private driver" }, { label: "XXL bouquet" }, { label: "Champagne" }, { label: "Nightclub access" }, { label: "Personalized surprise" }
      ] },
      { h: "Package 3", name: "The sunset yacht", p: "A private boat for the evening. Watch the sun go down, then have dinner on the water.", img: "val-miami-3", price: "$3,000 to $4,000", ask: "Hi Alfred, I'd like Valentine's Day package 3 in Miami ($3,000 to $4,000). Our ideas: ", items: [
        { label: "Private yacht at sunset" }, { label: "Dinner on board" }, { label: "Flower bouquet" }, { label: "Champagne" }
      ] },
      { h: "Package 4", name: "The hotel suite", p: "A table at a premium restaurant, a suite for the night and breakfast in the room.", img: "val-miami-4", price: "$3,500 to $6,000", ask: "Hi Alfred, I'd like Valentine's Day package 4 in Miami ($3,500 to $6,000). Our ideas: ", items: [
        { label: "Suite in a 5 star hotel" }, { label: "Premium restaurant table, meal not included" }, { label: "Flower bouquet" }, { label: "Champagne" }, { label: "Breakfast in the room" }, { label: "Private driver" }, { label: "Late check out, if available" }
      ] }
    ],
    picks: [
      { h: "Where to have dinner", p: "Romantic rooms and tables by the water. Many Miami restaurants run a set menu on February 14: Alfred confirms the menu, price and deposit before you book.", items: [
        { label: "Casa Tua", href: "/catalog/dining/casa-tua", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/restaurant-photos/CASA_TUA/new_photo_7.jpg", note: "Italian in a 1920s villa in Miami Beach, with candlelit garden tables" },
        { label: "Mandolin Aegean Bistro", href: "/catalog/dining/mandolin-aegean-bistro", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/venue-photos/restaurant-mandolin/photo-4.png", note: "Greek and Turkish cooking in the courtyard of a converted house" },
        { label: "Gianni's at The Villa", href: "/catalog/dining/giannis-at-the-villa", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/restaurant-photos/uploads/1787741353720-v3w3cv.png", note: "Italian in the former Versace mansion on Ocean Drive" },
        { label: "Kiki on the River", href: "/catalog/dining/kiki-on-the-river", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/venue-photos/google/restaurant-kiki-on-the-river/g-2.jpg", note: "Greek on the Miami River, livelier than quiet" },
        { label: "SeaSpice", href: "/catalog/dining/sea-spice", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/restaurant-photos/uploads/1780216643963-7ytr8i.png", note: "Seafood with dockside tables on the Miami River" },
        { label: "Klaw", href: "/catalog/dining/klaw-miami", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/restaurant-photos/uploads/1777277418589-n0yhxw.webp", note: "Steak and king crab overlooking Biscayne Bay" }
      ] },
      { h: "Hotels and spas for the weekend", items: [
        { label: "Faena Hotel Miami Beach", href: "/catalog/hotels/faena-hotel-miami-beach-miami", photo: "https://d13bre0qp8legl.cloudfront.net/hotels/805/2LBWsPeVmmpnnyiUeZggJQPvJc5CShTuIaAFPZ8E.jpg", note: "Mid-Beach" },
        { label: "The Setai Miami Beach", href: "/catalog/hotels/the-setai-miami-beach", photo: "https://d13bre0qp8legl.cloudfront.net/hotels/7556/p1OEJDruIf0UhjjpwEpumD9kFNRcGiJvWCOy826Q.jpg", note: "South Beach" },
        { label: "Four Seasons at The Surf Club", href: "/catalog/hotels/four-seasons-at-the-surf-club", photo: "https://d13bre0qp8legl.cloudfront.net/hotels/7326/aQSa4oFJdBAxLcw7gMRYgHNAP8LxzLRpRo4yxhvI.jpg", note: "Surfside" },
        { label: "Carillon Miami Wellness Resort", href: "/catalog/wellness/carillon-miami-wellness-resort-miami", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/wellness-images/uploads/1780073752136-gbr4q2.png", note: "Large spa with a full thermal circuit, North Beach" },
        { label: "The Standard Spa Miami Beach", href: "/catalog/wellness/the-standard-spa-miami-beach-miami", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/wellness-images/uploads/1780075203143-wg81ka.png", note: "Hammam, plunge pool and mud lounge" }
      ] },
      { h: "A little extra", p: "Add a spa for two to any package.", car: { half: true, photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/wellness-images/uploads/1780073104831-gfb5ye.png", alt: "Two people in robes at a spa in Miami", p: "Add a spa for two to any package.", cta: "Ask for the price", ask: "Hi Alfred, I'd like to add a spa for two to my Valentine's Day package in Miami." }, items: [] },
      { h: "A car for the day", early: true, car: { photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/car-photos/miami/ferrari-296-gts/1.jpeg", alt: "Red Ferrari 296 GTS in Miami", p: "Drive to dinner in a convertible. Every car has its price per day.", cta: "See the cars" }, items: [
        { label: "Exotic and convertible cars in Miami", href: "/best/exotic-car-rental-miami", note: "Prices per day for every car" }
      ] }
    ],
    sections: [
      { h: "Which yacht for two?", p: "Under 40 ft is private and has the lowest price. From 50 ft you get a cabin, shade and room for a table on deck. From 60 ft you get the most space. The price is for the whole boat, not per person. Food and alcoholic drinks are extra when you book a yacht on its own. Package 3 includes the yacht, dinner, flowers and champagne.", sizes: [
        { min: 60, h: "60 ft and over", p: "The most space, inside and on deck", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/yacht-images/uploads/1782673330544-p7uvbr.jpg", alt: "66 ft Azimut yacht at sea" },
        { min: 50, max: 59, h: "50 to 59 ft", p: "A cabin and a table on deck", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/yacht-images/uploads/1782672521205-334zhm.jpg", alt: "55 ft Azimut yacht in Miami" },
        { max: 39, h: "Under 40 ft", p: "Private, and the lowest price", photo: "https://fbdgbnnkgyljehtccgaq.supabase.co/storage/v1/object/public/yacht-photos/pardo-38/photo-8.jpg", alt: "38 ft Pardo boat in Miami, seen from above" }
      ], notes: ["The price is for the whole boat, not per person.", "Food and alcoholic drinks are extra when you book a yacht on its own.", "Package 3 includes the yacht, dinner, flowers and champagne."] },
      { h: "How the price works", p: "Each package has a price range. Alfred sends you the exact price with every detail, and you confirm before anything is booked.", steps: [["Choose a package", "Each one shows its price range."], ["Get your exact price", "Alfred sends it on WhatsApp with every detail."], ["You confirm", "Nothing is booked before you say yes."]] }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && !!r.price_4hr && (Number(r.size_ft)<60 || ["60-rodman-flybridge-miami","62-sunseeker-flybridge-miami","64-pershing-miami","66-azimut-flybridge-miami","66-azimut-flybridge-miami-3","68-galeon-miami","74-sunseeker-manhattan-flybridge-miami"].indexOf(r.slug)!==-1);
    },
    faqs: [
      { q: "How much does a Valentine's Day package in Miami cost with Alfred?", a: "Package 1, a restaurant table with roses, champagne and a driver, is $350 to $500. Package 2, with a VIP table and nightclub access, is $600 to $1,500. Package 3, a private sunset yacht with dinner on board, is $3,000 to $4,000. Package 4, with a suite in a 5 star hotel, is $3,500 to $6,000. In packages 1, 2 and 4 the meal at the restaurant is not included." },
      { q: "Is the meal included?", a: "In packages 1, 2 and 4, the price includes the table, not the meal. Package 3 includes dinner on board the yacht." },
      { q: "What time is sunset in Miami on Valentine's Day?", a: "At about 6:15 PM. A 4 hour charter that leaves at about 3 PM gives you time on the water before the sun goes down." },
      { q: "Can Alfred help with a proposal on a yacht?", a: "Yes. Tell Alfred the date, your budget and what you have in mind, such as flowers, music or a photographer. A concierge checks what the yacht allows and sends you the quote." },
      { q: "When should we book?", a: "As early as you can. In 2027 Valentine's Day, the Presidents' Day weekend and the Miami International Boat Show fall in the same week." }
    ],
    related: [
      { label: "Valentine's Day in Paris", href: "/best/valentines-day-paris" },
      { label: "Sunset Cruises in Miami", href: "/best/sunset-cruise-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" }
    ]
  },

  "birthday-yacht-party-miami": {
    table: "yachts", chip: "Birthdays",
    city: "Miami",
    h1: "Birthday Yacht Party in Miami",
    title: "Birthday Yacht Party Miami: Prices and Yachts | Alfred",
    description: "Celebrate a birthday on a private yacht in Miami: prices by size, how many guests, what to bring, decoration rules, and every yacht you can request.",
    keywords: "birthday yacht party miami, yacht birthday miami, boat party miami birthday, rent a yacht for birthday miami",
    ask: "Hi Alfred, I'd like a yacht for a birthday in Miami. Date: , hours: , guests: ",
    yacht: { lead: "A birthday yacht party in Miami with Alfred", priceQ: "How much does a birthday yacht party cost in Miami?" },
    intro: ["The price is for the whole yacht, with captain, crew and fuel, so it is easy to split between friends. This list starts at 45 ft, where there is enough deck space for a table, music and people dancing."],
    sections: [
      { h: "How many people you can bring", p: "The yachts in this list are shown for up to 13 guests, whatever their size. A bigger yacht gives you more space, not more people. If your group is larger, tell Alfred the number first: you may need two yachts or a different venue." },
      { h: "Decorations and cake", p: "Banners, flowers and a cake are usually fine if you ask first. Loose confetti and glitter are usually refused because they blow into the water. Keep balloons tied down: releasing balloons on purpose is illegal in Florida. Many yachts also ask guests to take off shoes and avoid red wine on light furniture." },
      { h: "Food and drinks", p: "Food and alcoholic drinks are not included. Some yachts let you bring your own and some prefer their caterer. Alfred confirms this for the yacht you choose, along with any cleaning or corkage fee." },
      { h: "How long to book", p: "4 hours is enough for a cruise past Star Island and the skyline, with a swim stop. Choose 6 or 8 hours if you also want the sandbar or a long lunch on board." }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && Number(r.size_ft)>=45;
    },
    faqs: [
      { q: "Can we play our own music?", a: "Usually yes, through the yacht's speakers. The captain can ask you to turn it down near homes and marinas. If you want a DJ on board, ask Alfred to check with the operator." },
      { q: "What happens if the weather is bad?", a: "The captain decides if it is safe to go. Alfred sends you the operator's policy on moving the date or refunding before you pay." }
    ],
    related: [
      { label: "Bachelorette Yacht Party in Miami", href: "/best/bachelorette-yacht-party-miami" },
      { label: "Yacht to Haulover Sandbar", href: "/best/haulover-sandbar-yacht-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Nightlife in Miami", href: "/city/miami/nightlife" }
    ]
  },

  "bachelorette-yacht-party-miami": {
    table: "yachts", chip: "Bachelorettes",
    city: "Miami",
    h1: "Bachelorette Yacht Party in Miami",
    title: "Bachelorette Yacht Party Miami: Prices, Tips | Alfred",
    description: "Plan a bachelorette on a private yacht in Miami: yachts with a listed price, cost per person, a simple day plan, and what to ask before you book.",
    keywords: "bachelorette yacht miami, bachelorette boat party miami, miami bachelorette yacht rental, hen party yacht miami",
    ask: "Hi Alfred, I'd like a yacht for a bachelorette in Miami. Date: , hours: , guests: ",
    yacht: { lead: "A bachelorette yacht party in Miami with Alfred", priceQ: "How much does a bachelorette yacht party cost in Miami?" },
    intro: ["Every yacht below has a listed price, so your group can agree on a budget before you message us. To get the cost per person, divide the price by your group: a yacht at $2,000 for 10 people is $200 each, before food, drinks, tax and crew tip."],
    sections: [
      { h: "A day that works", p: "Board at about noon, swim at the sandbar while the sun is high, then cruise past Star Island and the skyline for photos. Be back by late afternoon to get ready for dinner. A 6 hour charter fits this without rushing." },
      { h: "Pick the right yacht", p: "Look for a flybridge if you want an upper deck for photos and sun. Power catamarans are wide and stable, and two in our Miami list have a jacuzzi. Sport boats under 40 ft are faster and cheaper, with less shade and less space to change." },
      { h: "Ask before you book", p: "Check who brings the food and drinks, whether decorations are allowed, where the yacht leaves from, how tax and tip work, and what happens if the weather is bad. Alfred gets these answers for you and puts them in the quote." },
      { h: "The evening after", p: "Alfred can request a restaurant table and a nightclub table for the same night, so the whole day is in one conversation." }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && !!r.price_4hr;
    },
    faqs: [
      { q: "Can a group of more than 13 go on one yacht?", a: "Not on the yachts in this list, which are shown for up to 13 guests. For a larger group, ask Alfred about booking two yachts that leave together." },
      { q: "Can we bring our own drinks?", a: "On many yachts, yes, for guests aged 21 and over, in cans or plastic. Some operators charge a fee or supply the bar themselves. Alfred confirms the rule for your yacht." }
    ],
    related: [
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Yacht to Haulover Sandbar", href: "/best/haulover-sandbar-yacht-miami" },
      { label: "Birthday Yacht Party in Miami", href: "/best/birthday-yacht-party-miami" },
      { label: "Nightlife in Miami", href: "/city/miami/nightlife" }
    ]
  },

  "sunset-cruise-miami": {
    table: "yachts", chip: "Sunset cruises",
    city: "Miami",
    h1: "Private Sunset Cruise in Miami",
    title: "Private Sunset Cruise Miami: Times and Prices | Alfred",
    description: "Book a private sunset cruise in Miami: sunset times for every month, when to leave, the best route on Biscayne Bay, and yachts with prices.",
    keywords: "sunset cruise miami, private sunset cruise miami, sunset yacht miami, miami sunset boat tour private",
    ask: "Hi Alfred, I'd like a private sunset cruise in Miami. Date: , guests: ",
    yacht: { lead: "A private sunset cruise in Miami with Alfred", priceQ: "How much does a private sunset cruise cost in Miami?" },
    intro: ["This is a private yacht, not a shared boat with tickets. The shortest charter with a listed price is 4 hours, which is enough to swim in daylight, watch the sunset and come back with the city lights on."],
    sections: [
      { h: "What time to leave", p: "Leave about three hours before sunset on a 4 hour charter. These are approximate times for the middle of each month.", table: [
        ["Month","Sunset","Leave at about"],
        ["January","5:50 PM","2:45 PM"],["February","6:15 PM","3:15 PM"],["March","7:30 PM","4:30 PM"],["April","7:45 PM","4:45 PM"],
        ["May","8:00 PM","5:00 PM"],["June","8:15 PM","5:15 PM"],["July","8:15 PM","5:15 PM"],["August","7:55 PM","5:00 PM"],
        ["September","7:25 PM","4:30 PM"],["October","6:55 PM","4:00 PM"],["November","5:30 PM","2:30 PM"],["December","5:30 PM","2:30 PM"]
      ] },
      { h: "Where to watch it", p: "The sun sets over the mainland, so the view from Biscayne Bay is the skyline with the sun behind it. A common route passes Star Island and the Venetian Islands, stops for a swim, then turns toward downtown for the last light. The captain adapts it to the wind and traffic." },
      { h: "Summer or winter", p: "From June to September, afternoons are hot and short storms are common, so keep your plan flexible. Winter is drier and cooler once the sun is down: bring a layer." }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && !!r.price_4hr && Number(r.size_ft)<=62;
    },
    faqs: [
      { q: "Can I book only two hours for sunset?", a: "The prices in this list start at 4 hours. Some operators accept shorter trips on quiet days, so ask Alfred to check for your date." },
      { q: "Is a sunset cruise good for a proposal?", a: "Yes. Tell Alfred in advance so the captain knows when to stop and the crew can help with flowers or music." }
    ],
    related: [
      { label: "Valentine's Day in Miami", href: "/best/valentines-day-miami" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "All yachts in Miami", href: "/city/miami/yachts" }
    ]
  },

  "haulover-sandbar-yacht-miami": {
    table: "yachts", chip: "Haulover sandbar",
    city: "Miami",
    h1: "Haulover Sandbar by Private Yacht",
    title: "Haulover Sandbar Boat Rental with Captain | Alfred",
    description: "Visit the Haulover sandbar in Miami on a private yacht with a captain: how it works, when to go, what to bring, and boats with prices.",
    keywords: "haulover sandbar boat rental, haulover sandbar yacht, miami sandbar boat rental with captain, sandbar party miami",
    ask: "Hi Alfred, I'd like a yacht to the Haulover sandbar. Date: , hours: , guests: ",
    yacht: { lead: "A private boat to the Haulover sandbar with Alfred", priceQ: "How much does it cost to rent a boat to the Haulover sandbar?" },
    intro: ["The Haulover sandbar is a shallow stretch of the bay near Haulover Inlet, in the north of Miami Beach. You can only reach it by water. Boats stop close by and people swim, stand and relax in the shallow water."],
    sections: [
      { h: "Which boat to choose", p: "Smaller boats can get closer. Larger yachts need deeper water, so they stay further out and you swim or take the tender. That is why this list stops at 66 ft. Yachts that leave from Haulover, Sunny Isles, North Bay Village or Collins Avenue have a shorter ride than those on the Miami River." },
      { h: "When to go", p: "Weekends and holidays are the busiest and the loudest. Go on a weekday morning if you want space. The depth changes with the tide, so let the captain choose the time." },
      { h: "What to bring", p: "Water shoes, sunscreen, towels and drinks in cans or plastic, not glass. Currents near the inlet can be strong: stay close to the boat and watch children all the time." },
      { h: "The other sandbar", p: "Nixon Sandbar, off Key Biscayne, is closer to Coconut Grove, Brickell and downtown. If your yacht leaves from there, ask Alfred which one makes more sense for your hours." }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && !!r.price_4hr && Number(r.size_ft)<=66;
    },
    faqs: [
      { q: "Can you get to the Haulover sandbar without a boat?", a: "No. There is no walkway or public dock on it. You need a boat, a charter or a jet ski." },
      { q: "Are 4 hours enough?", a: "Yes if the yacht leaves from the north of Miami Beach. From the Miami River, allow 6 hours so you do not spend most of the trip getting there and back." },
      { q: "Will the yacht stop right at the sandbar?", a: "The captain decides where to stop, based on the tide, the depth and the local anchoring rules on the day." }
    ],
    related: [
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Birthday Yacht Party in Miami", href: "/best/birthday-yacht-party-miami" },
      { label: "All yachts in Miami", href: "/city/miami/yachts" }
    ]
  },

  "mega-yacht-charter-miami": {
    table: "yachts", chip: "100 ft and over", extras: true,
    city: "Miami",
    h1: "Yachts Over 100 ft in Miami",
    title: "Mega Yacht Charter Miami: 100 to 166 ft | Alfred",
    description: "Charter a yacht of 100 ft or more in Miami: every yacht with its length, guests, jacuzzi, jet skis and departure point. Request a quote from Alfred.",
    keywords: "mega yacht charter miami, superyacht rental miami, 100 ft yacht rental miami, luxury yacht charter miami",
    ask: "Hi Alfred, I'd like a yacht over 100 ft in Miami. Date: , hours: , guests: ",
    yacht: { priceQ: "How much does it cost to charter a yacht over 100 ft in Miami?" },
    intro: ["These are the largest yachts Alfred can request in Miami, from 100 to 166 ft. All come with captain, crew and fuel, and many carry jet skis, Seabobs or a jacuzzi. Prices depend on the date, so each one is quoted on request."],
    sections: [
      { h: "What you pay for", p: "Space, crew and toys, not a longer guest list. These yachts are shown for up to 13 guests, the same as a 50 ft yacht. You get several decks, large indoor lounges and more crew looking after a small group." },
      { h: "Check the toys on your quote", p: "The table shows what each yacht lists on board. Some items have conditions, such as a slide that is only set up on longer charters, or an age limit for driving a jet ski. Tell Alfred which ones matter to you so they are confirmed in writing." },
      { h: "Book earlier than for a smaller yacht", p: "There are only a few yachts of this size, and they fill first around New Year, the boat show in February, the Formula 1 race in May and Art Basel in December." }
    ],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && Number(r.size_ft)>=100;
    },
    faqs: [
      { q: "How much does it cost to charter a yacht over 100 ft in Miami?", a: "Prices are on request because they change with the date and the number of hours. For comparison, 60 to 79 ft yachts in Alfred's Miami list start at $2,500 for 4 hours. Send your date and Alfred comes back with a quote." },
      { q: "What is the largest yacht on this list?", a: "The 166' Trinity Flybridge, at 166 ft, leaving from Downtown Miami." }
    ],
    related: [
      { label: "All yachts in Miami", href: "/city/miami/yachts" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Yachts in Saint-Tropez", href: "/city/saint-tropez/yachts" }
    ]
  },

  "monthly-car-rental-miami": {
    table: "cars",
    city: "Miami",
    monthly: true,
    h1: "Monthly Car Rental in Miami",
    title: "Monthly Car Rental Miami: No SSN, No Down Payment | Alfred",
    description: "Rent a luxury car in Miami by the month with no down payment and no SSN. See the price of every SUV, convertible, Ferrari and Lamborghini for your dates.",
    keywords: "monthly car rental miami, monthly car rental miami no ssn, car rental miami no down payment, monthly luxury car rental miami, exotic car rental miami monthly, long term car rental miami, lamborghini monthly rental miami, range rover monthly rental miami",
    ask: "Hi Alfred, I'd like to rent a car in Miami for a month. Car: , start date: , delivery address: ",
    intro: ["From an everyday SUV to a Ferrari, with a price for the whole month."],
    terms: ["No down payment", "No SSN", "Delivery available"],
    show: ["bmw-x7", "land-rover-range-rover", "cadillac-escalade", "porsche-992-carrera-cab", "chevrolet-corvette-stingray-c8", "bentley-bentayga", "mercedes-amg-g63", "bentley-continental-gt", "ferrari-roma", "lamborghini-urus", "rolls-royce-cullinan", "ferrari-purosangue"],
    filter: function(r){
      return !!r && r.is_active!==false && r.city==="Miami";
    },
    faqs: [
      { q: "Can I rent a car in Miami for a month without an SSN?", a: "Yes. You do not need a Social Security number to rent a car by the month with Alfred. You need a valid licence, a payment card for the deposit and insurance that covers the car." },
      { q: "Is there a down payment on a monthly car rental?", a: "No. There is no down payment, because it is a rental and not a lease. Most cars ask for a refundable deposit, and Alfred confirms the amount before you pay." },
      { q: "What does the monthly price include?", a: "The price is for the car. Before you pay, Alfred confirms in writing the miles included, the insurance, taxes and fees, the deposit and the cost of delivery." },
      { q: "Does my insurance cover a car rented for a month?", a: "Ask your insurer before you book. Many credit cards do not cover exotic cars or rentals longer than a few weeks. Alfred can ask the rental company what cover it offers for your car." },
      { q: "Can I swap cars during the month?", a: "Ask before you book. Some rental companies agree to it and some do not, and the price can change with the second car." },
      { q: "Can the car be delivered to my home or hotel?", a: "Yes, include the address in your request. The rental company confirms the delivery and any fee." },
      { q: "What do I need to rent a car for a month in Miami?", a: "A valid licence, a payment card for the deposit and insurance that covers the car. The minimum age depends on the car and the rental company. Alfred confirms the exact list before you book." }
    ],
    related: [
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
      { label: "All cars in Miami", href: "/city/miami/exotic-cars" },
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" }
    ]
  },

  "exotic-car-rental-miami": {
    table: "cars",
    city: "Miami",
    h1: "Exotic & Luxury Car Rental in Miami",
    title: "Exotic Car Rental Miami: Ferrari, Lamborghini & More | Alfred",
    description: "Compare exotic and luxury cars in Miami, view indicative pricing and ask Alfred to confirm the exact vehicle, dates, delivery options and supplier terms.",
    keywords: "exotic car rental miami, luxury car rental miami, supercar rental miami, rent a ferrari miami, rent a lamborghini miami, rolls royce rental miami, sports car rental miami, exotic car rental miami beach",
    intro: [
      "Browse Ferrari, Lamborghini, Rolls-Royce, McLaren, Bentley, Porsche and other vehicles currently listed in Alfred's Miami catalog. Catalog status is not live availability for a specific date.",
      "Send the dates, preferred model, delivery location, driver age and licence country. Alfred confirms the exact vehicle or an agreed alternative, plus price, deposit, mileage, insurance and delivery terms.",
      "Here's the current Miami collection, ranked. Tap any car to see specs, pricing and request it through Alfred."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      return (r.city||"").toLowerCase().indexOf("miami") !== -1;
    },
    faqs: [
      { q: "How much does it cost to rent an exotic car in Miami?", a: "The price depends on the exact vehicle, dates, mileage, driver eligibility, delivery and supplier terms. Catalog figures are indicative; Alfred confirms the full quote and deposit before booking." },
      { q: "Can Alfred request delivery to my Miami hotel?", a: "Yes, include the address and timing in your request. Whether delivery is available and any fee are confirmed by the supplier." },
      { q: "What do I need to rent a supercar in Miami?", a: "Age, licence, insurance, deposit and payment requirements vary by supplier and vehicle. Alfred confirms the exact eligibility and documents before booking." },
      { q: "Can I request a Lamborghini or Ferrari in Miami for a day?", a: "Yes. Send the date, preferred model and delivery location. Alfred checks current one-day options and returns the supplier's full terms." }
    ],
    related: [
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Rent a Lamborghini in Miami", href: "/best/lamborghini-rental-miami" },
      { label: "Rent a Ferrari in Miami", href: "/best/ferrari-rental-miami" },
      { label: "Rent a Rolls-Royce in Miami", href: "/best/rolls-royce-rental-miami" },
      { label: "Best Restaurants in Miami", href: "/best/best-restaurants-miami" }
    ]
  },

  "lamborghini-rental-miami": {
    table: "cars",
    city: "Miami",
    h1: "Lamborghini Rental in Miami",
    title: "Lamborghini Rental Miami: Huracán, Urus & More | Alfred",
    description: "Compare Lamborghini models listed in Miami and ask Alfred to confirm the exact car, dates, pricing, delivery options and supplier terms.",
    keywords: "lamborghini rental miami, rent a lamborghini miami, lamborghini huracan rental miami, lamborghini urus rental miami, lambo rental miami, lamborghini rental miami beach, exotic car rental miami",
    intro: [
      "Browse Huracán, Urus, Revuelto and other Lamborghini models currently listed in Alfred's Miami catalog. A listing does not guarantee live availability for your dates.",
      "Send the dates, preferred model, delivery location, driver age and licence country. Alfred confirms the exact car or an agreed alternative and supplies the price, deposit, mileage and insurance terms.",
      "Here's the current Lamborghini collection in Miami. Tap any car for specs, pricing and to request it through Alfred."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if((r.city||"").toLowerCase().indexOf("miami") === -1) return false;
      return /lamborghini|lambo|huracan|urus|aventador|revuelto|gallardo/.test(((r.brand||"")+" "+(r.name||"")).toLowerCase());
    },
    faqs: [
      { q: "How much is it to rent a Lamborghini in Miami?", a: "The quote depends on the model, dates, mileage, driver eligibility, delivery and supplier conditions. Catalog prices are indicative; Alfred confirms the total and deposit." },
      { q: "Can I request a Lamborghini Urus or Huracán in Miami for a day?", a: "Yes. Share the date, preferred model and delivery location. Alfred checks current one-day options and confirms the supplier's terms." },
      { q: "Do I need a deposit to rent a Lamborghini in Miami?", a: "Deposit and eligibility requirements vary by vehicle and supplier. Alfred confirms the amount, payment method, insurance and licence requirements before booking." }
    ],
    related: [
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
      { label: "Rent a Ferrari in Miami", href: "/best/ferrari-rental-miami" },
      { label: "Rent a Rolls-Royce in Miami", href: "/best/rolls-royce-rental-miami" }
    ]
  },

  "ferrari-rental-miami": {
    table: "cars",
    city: "Miami",
    h1: "Ferrari Rental in Miami",
    title: "Ferrari Rental Miami: SF90, Roma, 296 & More | Alfred",
    description: "Compare Ferrari models listed in Miami and ask Alfred to confirm the exact car, dates, pricing, delivery options and supplier terms.",
    keywords: "ferrari rental miami, rent a ferrari miami, ferrari sf90 rental miami, ferrari roma rental miami, ferrari 296 rental, ferrari rental miami beach, exotic car rental miami",
    intro: [
      "Browse SF90, Roma, 296 GTB, Portofino and other Ferrari models currently listed in Alfred's Miami catalog. A listing does not guarantee live availability for your dates.",
      "Send the dates, preferred model, delivery location, driver age and licence country. Alfred confirms the exact car or an agreed alternative and supplies the price, deposit, mileage and insurance terms.",
      "Here's the current Ferrari collection in Miami. Tap any car for specs, pricing and to request it through Alfred."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if((r.city||"").toLowerCase().indexOf("miami") === -1) return false;
      return /ferrari|sf90|296|roma|portofino|f8|812|purosangue/.test(((r.brand||"")+" "+(r.name||"")).toLowerCase());
    },
    faqs: [
      { q: "How much does it cost to rent a Ferrari in Miami?", a: "The quote depends on the model, dates, mileage, driver eligibility, delivery and supplier conditions. Catalog prices are indicative; Alfred confirms the total and deposit." },
      { q: "Can Alfred request Ferrari delivery to my Miami hotel?", a: "Yes, include the address and timing. The supplier confirms whether delivery is available and any associated fee." },
      { q: "What are the requirements to rent a Ferrari in Miami?", a: "Age, licence, insurance, deposit and payment requirements vary by vehicle and supplier. Alfred confirms the exact terms before booking." }
    ],
    related: [
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
      { label: "Rent a Lamborghini in Miami", href: "/best/lamborghini-rental-miami" },
      { label: "Rent a Rolls-Royce in Miami", href: "/best/rolls-royce-rental-miami" }
    ]
  },

  "rolls-royce-rental-miami": {
    table: "cars",
    city: "Miami",
    h1: "Rolls-Royce Rental in Miami",
    title: "Rolls-Royce Rental Miami: Cullinan, Ghost, Spectre | Alfred",
    description: "Compare Rolls-Royce models listed in Miami and ask Alfred to confirm the exact car, dates, pricing, chauffeur or delivery options, and supplier terms.",
    keywords: "rolls royce rental miami, rent a rolls royce miami, rolls royce cullinan rental miami, rolls royce ghost rental, chauffeur rolls royce miami, luxury car rental miami, rolls royce rental miami beach",
    intro: [
      "Browse Cullinan, Ghost, Spectre, Dawn and other Rolls-Royce models currently listed in Alfred's Miami catalog. A listing does not guarantee live availability for your dates.",
      "Send the dates, preferred model, delivery location and whether you want self-drive or chauffeur service. Alfred confirms available options and the supplier's full terms.",
      "Here's the current Rolls-Royce collection in Miami. Tap any car for specs, pricing and to request it through Alfred."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if((r.city||"").toLowerCase().indexOf("miami") === -1) return false;
      return /rolls|royce|cullinan|ghost|spectre|phantom|dawn|wraith/.test(((r.brand||"")+" "+(r.name||"")).toLowerCase());
    },
    faqs: [
      { q: "How much is it to rent a Rolls-Royce in Miami?", a: "The quote depends on the model, dates, mileage, driver eligibility and whether chauffeur or delivery service is requested. Alfred confirms the total and deposit." },
      { q: "Can I request a Rolls-Royce with a chauffeur in Miami?", a: "Yes. Include the date, route, passenger count and timing. Alfred checks current chauffeur-driven options and confirms the operator's terms." },
      { q: "Can I request a Rolls-Royce for a Miami wedding?", a: "Yes. Send the date, venues, schedule, vehicle count, color preference and chauffeur requirements. Alfred returns available options and the supplier's terms." }
    ],
    related: [
      { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" },
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
      { label: "Rent a Lamborghini in Miami", href: "/best/lamborghini-rental-miami" },
      { label: "Rent a Ferrari in Miami", href: "/best/ferrari-rental-miami" }
    ]
  }

  /* To add another long-tail page, append a new entry (or, for a Miami car
   * brand page, a milesCar() line below):
   *
   * "private-dining-miami": {
   *   city: "Miami",
   *   h1: "Private Dining Rooms in Miami",
   *   title: "...",
   *   description: "...",
   *   keywords: "...",
   *   intro: [...],
   *   filter: function(r){ return r.has_private_room === true && r.city === "Miami"; },
   *   faqs: [...],
   *   related: [...]
   * }
   */
};

/* Miami car pages built from one template. Each targets the search people
 * actually type ("g wagon rental miami") and lists every matching car. */
var MIAMI_CAR_PAGES = [
  ["g-wagon-rental-miami", "G-Wagon Rental in Miami", "G-Wagon Rental Miami — G63 AMG & G550 | Alfred", /g63|g550|g ?wagon|g-class/, "Mercedes G63 AMG and G550", "g wagon rental miami, g63 rental miami, mercedes g wagon rental miami, rent a g wagon miami, g550 rental miami"],
  ["porsche-rental-miami", "Porsche Rental in Miami", "Porsche Rental Miami — 911, Cayenne, Macan | Alfred", /porsche/, "Porsche 911 Carrera, Cayenne, Macan, Panamera and Boxster", "porsche rental miami, rent a porsche miami, porsche 911 rental miami, porsche cayenne rental miami"],
  ["mercedes-rental-miami", "Mercedes-Benz Rental in Miami", "Mercedes Rental Miami — AMG, S-Class, G-Wagon | Alfred", /mercedes|maybach|amg/, "Mercedes-AMG, S-Class, G-Wagon, GLS and Maybach", "mercedes rental miami, mercedes benz rental miami, amg rental miami, s class rental miami, maybach rental miami"],
  ["bentley-rental-miami", "Bentley Rental in Miami", "Bentley Rental Miami — Continental GT, Bentayga | Alfred", /bentley/, "Bentley Continental GT, GTC and Bentayga", "bentley rental miami, rent a bentley miami, bentley bentayga rental miami, bentley continental gt rental miami"],
  ["bmw-rental-miami", "BMW Rental in Miami", "BMW Rental Miami — M4, X7, XM & More | Alfred", /\bbmw\b/, "BMW M2, M3, M4, X5, X7 and XM", "bmw rental miami, rent a bmw miami, bmw m4 rental miami, bmw x7 rental miami"],
  ["range-rover-rental-miami", "Range Rover Rental in Miami", "Range Rover Rental Miami — Sport, LWB & Velar | Alfred", /range rover|land rover|defender/, "Range Rover, Range Rover Sport and Velar", "range rover rental miami, rent a range rover miami, range rover sport rental miami"],
  ["corvette-rental-miami", "Corvette Rental in Miami", "Corvette Rental Miami — C8 Stingray & Z06 | Alfred", /corvette/, "Chevrolet Corvette C8 Stingray and Z06", "corvette rental miami, c8 corvette rental miami, corvette z06 rental miami"],
  ["escalade-rental-miami", "Cadillac Escalade Rental in Miami", "Escalade Rental Miami — Escalade & Escalade V | Alfred", /escalade/, "Cadillac Escalade and Escalade V", "escalade rental miami, cadillac escalade rental miami, suv rental miami"],
  ["convertible-rental-miami", "Convertible Car Rental in Miami", "Convertible Rental Miami — Ferrari, Porsche, Rolls | Alfred", null, "convertibles and spyders from Ferrari, Lamborghini, Rolls-Royce, Porsche and Mercedes", "convertible rental miami, convertible car rental miami beach, luxury convertible rental miami"]
];
MIAMI_CAR_PAGES.forEach(function(p){
  var slug = p[0], h1 = p[1], title = p[2], re = p[3], models = p[4], keywords = p[5];
  var noun = h1.replace(/ Rental in Miami$/, "").replace(/ Car$/, "");
  LONGTAIL[slug] = {
    table: "cars",
    city: "Miami",
    make: noun === "Mercedes-Benz" ? "Mercedes" : noun,
    h1: h1,
    title: title,
    description: "Compare " + models + " for rent in Miami with daily prices and deposits, then ask Alfred to confirm the exact car, dates and delivery.",
    keywords: keywords,
    intro: [
      "Rent a " + noun + " in Miami by the day or the week. The list below has " + models + ", each with its daily price, weekly price and deposit.",
      "Send Alfred your dates, the car, where you want it and the driver's age. You get the exact car, the full price, the deposit and the insurance terms in writing before you pay."
    ],
    filter: function(r){
      if(!r || r.is_active===false) return false;
      if((r.city||"").toLowerCase().indexOf("miami") === -1) return false;
      if(!re) return r.is_convertible === true || /convertible|cabrio|spyder|spider|roadster|dawn|\bcab\b|gtc|volante|boxster/.test(((r.brand||"")+" "+(r.name||"")).toLowerCase());
      return re.test(((r.brand||"")+" "+(r.name||"")).toLowerCase());
    },
    faqs: [
      { q: "How much does a " + noun + " rental cost in Miami?", a: "Each car below shows its indicative daily price and deposit. The final quote depends on dates, mileage, driver eligibility and delivery, and Alfred confirms it before you pay." },
      { q: "Can the " + noun + " be delivered to my hotel in Miami?", a: "Yes, include the address and timing in your request. The supplier confirms delivery availability and any fee." },
      { q: "What do I need to rent a " + noun + " in Miami?", a: "A valid licence, minimum age and a refundable deposit, which vary by car and supplier. Alfred confirms the exact requirements before booking." }
    ],
    related: [
      { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
      { label: "Rent a Lamborghini in Miami", href: "/best/lamborghini-rental-miami" },
      { label: "Rent a Ferrari in Miami", href: "/best/ferrari-rental-miami" },
      { label: "Rent a Rolls-Royce in Miami", href: "/best/rolls-royce-rental-miami" }
    ]
  };
});
// Every Miami car page links to every other one.
var MIAMI_CAR_HUB = ["exotic-car-rental-miami", "monthly-car-rental-miami", "lamborghini-rental-miami", "ferrari-rental-miami", "rolls-royce-rental-miami"].concat(MIAMI_CAR_PAGES.map(function(p){return p[0];}));
MIAMI_CAR_HUB.forEach(function(slug){
  var have = {};
  LONGTAIL[slug].related.forEach(function(l){ have[l.href] = true; });
  MIAMI_CAR_HUB.forEach(function(other){
    var href = "/best/" + other;
    if(other !== slug && !have[href]) LONGTAIL[slug].related.push({ label: LONGTAIL[other].h1, href: href });
  });
});

export default LONGTAIL;
