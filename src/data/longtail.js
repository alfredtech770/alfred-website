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

/* ── Price index: computed from the live catalog (src/lib/guideExtra.mjs) ── */
LONGTAIL["miami-yacht-car-price-index"] = {
  plain: true, auto: "index", table: "cars", city: "Miami", onePerBrand: true, listTitle: "Cars behind the prices",
  h1: "Miami Yacht and Exotic Car Prices",
  title: "Miami Yacht and Exotic Car Rental Prices, by Size and Brand | Alfred",
  description: "What yachts and exotic cars really cost to rent in Miami: starting and typical prices by yacht size and car brand, for a day, a week or a month.",
  keywords: "miami yacht rental prices, exotic car rental miami prices, lamborghini rental miami price, how much to rent a yacht in miami, luxury car rental miami cost",
  ask: "Hi Alfred, I'd like a price in Miami. Yacht or car: , date: , guests: ",
  intro: ["What it really costs to rent a yacht or an exotic car in Miami, from the prices in Alfred's own catalog."],
  filter: function(r){ return !!r && r.is_active!==false && r.city==="Miami"; },
  sections: [
    { h: "How we count", p: "Every number comes from the yachts and cars listed in Alfred's Miami catalog. The typical price is the median. Yachts priced on request are not counted, and the car table shows brands with a typical price of $250 a day or more. These are catalog prices, not a quote: Alfred confirms the price, taxes and deposit for your date." },
    { h: "Using these numbers", p: "You can quote this page in an article. Please name Alfred Concierge and link to this page." }
  ],
  faqs: [
    { q: "Why do prices change during the year?", a: "Owners set their prices, and they can ask for more on busy dates such as New Year, Art Basel or the Miami Grand Prix. Alfred confirms the price for your date before you pay." }
  ],
  related: [
    { label: "Yacht Prices by Size and Hours", href: "/best/yacht-rental-miami-prices" },
    { label: "Exotic Car Rental in Miami", href: "/best/exotic-car-rental-miami" },
    { label: "Monthly Car Rental in Miami", href: "/best/monthly-car-rental-miami" }
  ]
};
LONGTAIL["yacht-rental-miami-prices"].related.push({ label: "Miami Price Index", href: "/best/miami-yacht-car-price-index" });
LONGTAIL["exotic-car-rental-miami"].related.push({ label: "Miami Price Index", href: "/best/miami-yacht-car-price-index" });

/* ── French pages, for people searching in French ── */
var ETAPES_TABLE = [
  ["Envoyez votre soirée", "Le restaurant, la date, le nombre de personnes et tous les horaires possibles."],
  ["Alfred demande au restaurant", "Un concierge vérifie les tables, les annulations et les autres horaires, puis propose des adresses proches si c'est complet."],
  ["Vous dites oui", "Vous recevez l'heure et l'éventuel acompte par écrit. La table est à vous quand le restaurant l'a confirmée."]
];
var EN_FRANCAIS = [
  { label: "Restaurant complet à Paris", href: "/best/restaurant-complet-paris" },
  { label: "Saint-Valentin à Paris", href: "/best/saint-valentin-paris" },
  { label: "Location de voiture de luxe à Paris", href: "/best/location-voiture-luxe-paris" },
  { label: "Conciergerie de luxe à Paris", href: "/best/conciergerie-luxe-paris" }
];
function autres(slug){ return EN_FRANCAIS.filter(function(x){ return x.href !== "/best/" + slug; }); }

LONGTAIL["restaurant-complet-paris"] = {
  plain: true, lang: "fr", city: "Paris", photo: "paris",
  h1: "Restaurant complet à Paris",
  title: "Restaurant complet à Paris : trouver une table ce soir | Alfred",
  description: "Loulou, Costes ou L'Avenue affichent complet ? Envoyez votre date sur WhatsApp. Un concierge demande les annulations, les autres horaires et des tables proches.",
  keywords: "restaurant complet paris, table dernière minute paris, réservation restaurant paris ce soir, réserver loulou paris, réserver costes paris",
  ask: "Bonjour Alfred, je cherche une table à Paris. Restaurant : , date : , horaires possibles : , nombre de personnes : ",
  intro: [
    "Loulou, Costes ou L'Avenue affichent complet ? Envoyez votre date et tous les horaires possibles.",
    "Un appel trouve souvent ce que la page de réservation ne montre pas : une annulation, une table plus tard, une place en salle quand la terrasse est pleine. Aucune table n'est garantie tant que le restaurant ne l'a pas confirmée."
  ],
  listTitle: "Les tables les plus demandées",
  order: LONGTAIL["last-minute-restaurant-reservations-paris"].order,
  filter: LONGTAIL["last-minute-restaurant-reservations-paris"].filter,
  steps: ETAPES_TABLE,
  faqs: [
    { q: "Comment trouver une table à la dernière minute à Paris ?", a: "Envoyez à Alfred le restaurant, la date, le nombre de personnes et tous les horaires possibles sur WhatsApp. Un concierge demande au restaurant s'il y a des annulations ou d'autres horaires, puis propose des adresses proches si c'est complet." },
    { q: "Quand réserver chez Loulou à Paris ?", a: "Loulou ouvre ses réservations deux semaines à l'avance. Si votre date est complète, demandez un déjeuner, une table tardive ou une place en salle. Vérifié en décembre 2026." },
    { q: "Quel horaire donne le plus de chances ?", a: "La plupart des dîners commencent entre 19h30 et 21h. Demander 19h, ou après 22h quand la cuisine reste ouverte, donne plus de chances un soir complet." },
    { q: "Quel est le restaurant le plus demandé à Paris ?", a: "Parmi les demandes reçues par Alfred sur WhatsApp entre août et décembre 2026, Diep, rue Pierre Charron, est le restaurant parisien le plus demandé, devant Sadelle's at Kith." },
    { q: "Alfred peut-il garantir une table ?", a: "Non. Seul le restaurant peut confirmer une table. Alfred demande, vous donne la réponse et propose d'autres adresses si votre premier choix reste complet." }
  ],
  related: autres("restaurant-complet-paris")
};

LONGTAIL["location-voiture-luxe-paris"] = {
  plain: true, lang: "fr", auto: "brandsFr", table: "cars", city: "Paris", photo: "ride-bentley",
  h1: "Location de voiture de luxe à Paris",
  title: "Location voiture de luxe Paris : prix par jour et marque | Alfred",
  description: "Ferrari, Lamborghini, Rolls-Royce, Bentley, Mercedes : les prix par jour et par marque à Paris, la caution et comment demander votre voiture sur WhatsApp.",
  keywords: "location voiture de luxe paris, location ferrari paris, location lamborghini paris, location rolls royce paris, location voiture prestige paris prix",
  ask: "Bonjour Alfred, je voudrais louer une voiture à Paris. Voiture : , dates : , lieu de livraison : ",
  intro: ["Ferrari, Lamborghini, Rolls-Royce, Bentley, Mercedes : comparez les prix, puis envoyez vos dates sur WhatsApp."],
  listTitle: "Les voitures",
  filter: function(r){ return !!r && r.is_active!==false && r.city==="Paris"; },
  sections: [
    { h: "Ce que comprend le prix", p: "Le prix affiché est celui de la voiture. Avant le paiement, Alfred vous confirme par écrit les kilomètres inclus, l'assurance, la caution et le coût de la livraison." }
  ],
  steps: [
    ["Choisissez la voiture", "Envoyez le modèle, vos dates et l'adresse de livraison."],
    ["Alfred vérifie", "Un concierge confirme la voiture, le prix final et la caution."],
    ["Vous confirmez", "Rien n'est réservé avant votre accord."]
  ],
  faqs: [
    { q: "Que faut-il pour louer une voiture de luxe à Paris ?", a: "Un permis valide, l'âge minimum et une caution. Les conditions changent selon la voiture et le loueur. Alfred confirme la liste exacte avant la réservation." },
    { q: "La voiture peut-elle être livrée à mon hôtel ?", a: "Oui, indiquez l'adresse et l'heure dans votre demande. Le loueur confirme la livraison et son prix." },
    { q: "Est-ce moins cher pour une semaine ?", a: "Oui, le prix par jour baisse à partir de sept jours. Le tableau montre les deux prix." }
  ],
  related: autres("location-voiture-luxe-paris")
};

LONGTAIL["conciergerie-luxe-paris"] = {
  plain: true, page: true, lang: "fr", city: "Paris", photo: "paris",
  h1: "Conciergerie de luxe à Paris",
  title: "Conciergerie de luxe à Paris, sur WhatsApp | Alfred Concierge",
  description: "Restaurants, hôtels, voitures, soirées et bien-être à Paris : envoyez votre demande sur WhatsApp, un concierge vérifie et confirme avant toute réservation.",
  keywords: "conciergerie de luxe paris, conciergerie privée paris, concierge privé paris, conciergerie whatsapp paris, conciergerie restaurant paris",
  ask: "Bonjour Alfred, j'ai besoin d'aide à Paris. Ma demande : , date : , nombre de personnes : ",
  intro: [
    "Une table, un hôtel, une voiture ou une soirée à Paris : envoyez votre demande sur WhatsApp et un concierge s'en occupe.",
    "Vous n'avez pas besoin d'abonnement pour écrire à Alfred. Le prix et les conditions vous sont donnés avant toute réservation."
  ],
  filter: function(){ return false; },
  sections: [
    { h: "Ce que vous pouvez demander", p: "Un service, ou toute une journée organisée d'un seul message.", table: [["Demande", "Ce qu'il faut envoyer"], ["Restaurant", "Le nom ou le style, la date, les horaires possibles, le nombre de personnes"], ["Hôtel", "Les dates, le quartier, le nombre de chambres, le budget"], ["Voiture", "Le modèle, les dates, l'adresse de livraison"], ["Soirée", "Le club, la date, le nombre de personnes"], ["Spa et bien-être", "Le soin, la date, l'heure"]] },
    { h: "Conciergerie privée ou conciergerie d'hôtel", p: "La conciergerie d'un hôtel aide ses clients pendant leur séjour. Alfred répond aussi si vous habitez Paris, si vous louez un appartement ou si vous préparez un voyage dans plusieurs villes. Alfred couvre Paris, Miami, Ibiza, Saint-Tropez, Mykonos, Dubaï et Londres." }
  ],
  steps: [
    ["Écrivez sur WhatsApp", "En français ou en anglais, avec votre date et votre idée."],
    ["Un concierge vérifie", "Il contacte l'adresse et vous donne les disponibilités et le prix."],
    ["Vous confirmez", "Rien n'est réservé avant votre accord."]
  ],
  faqs: [
    { q: "Qu'est-ce qu'une conciergerie de luxe ?", a: "C'est un service qui réserve et organise pour vous : restaurants, hôtels, voitures, soirées et bien-être. Vous envoyez une demande et une personne s'en occupe." },
    { q: "Comment contacter Alfred à Paris ?", a: "Par message WhatsApp, en français ou en anglais. Le bouton de cette page ouvre la conversation." },
    { q: "Faut-il un abonnement ?", a: "Non, vous pouvez envoyer une demande sans abonnement. Des formules payantes existent dans l'application pour iPhone." },
    { q: "Alfred garantit-il une table dans un restaurant complet ?", a: "Non. Seul le restaurant peut confirmer une table. Alfred demande et propose d'autres adresses si votre premier choix reste complet." }
  ],
  related: autres("conciergerie-luxe-paris").concat([{ label: "Restaurants à Paris", href: "/city/paris/restaurants" }, { label: "Hôtels à Paris", href: "/city/paris/hotels" }])
};

LONGTAIL["saint-valentin-paris"] = {
  plain: true, lang: "fr", city: "Paris", photo: "valentine",
  h1: "Saint-Valentin à Paris",
  title: "Saint-Valentin Paris 2027 : dîner, roses et hôtel | Alfred",
  description: "Trois formules pour la Saint-Valentin 2027 à Paris dès 350 € : une table, des roses, du champagne et un cadeau, jusqu'à une nuit dans un hôtel 5 étoiles.",
  keywords: "saint valentin paris, saint valentin paris 2027, restaurant saint valentin paris, diner romantique paris, hotel saint valentin paris, idée saint valentin paris",
  ask: "Bonjour Alfred, je voudrais organiser la Saint-Valentin à Paris. Formule : , nombre de personnes : , idées : ",
  intro: [
    "On s'occupe de tout : la table, les fleurs, le champagne, le cadeau, et l'hôtel si vous restez la nuit.",
    "La Saint-Valentin 2027 tombe un dimanche, le 14 février. Choisissez une des trois formules ou dites à Alfred ce que vous imaginez."
  ],
  packages: [
    { h: "Formule 1", name: "Une table et des roses", p: "Une belle table, des roses et du champagne. Simple, et déjà organisé.", img: "val-paris-1", price: "350 à 450 €", ask: "Bonjour Alfred, je voudrais la formule 1 de la Saint-Valentin à Paris (350 à 450 €). Nos idées : ", items: [{ label: "Table au restaurant, repas non compris" }, { label: "Bouquet de roses" }, { label: "Champagne" }, { label: "Petit cadeau personnalisé" }] },
    { h: "Formule 2", name: "La grande soirée", p: "Votre chauffeur vous emmène dîner, avec un plus grand bouquet et un cadeau.", img: "val-paris-2", price: "600 à 750 €", ask: "Bonjour Alfred, je voudrais la formule 2 de la Saint-Valentin à Paris (600 à 750 €). Nos idées : ", items: [{ label: "Table au restaurant, repas non compris" }, { label: "Chauffeur privé" }, { label: "Bouquet de fleurs XL" }, { label: "Champagne" }, { label: "Cadeau personnalisé" }] },
    { h: "Formule 3", name: "La nuit à l'hôtel", p: "Une table pour la soirée, puis une chambre décorée et le petit déjeuner.", img: "val-paris-3", price: "1 500 à 2 500 €", ask: "Bonjour Alfred, je voudrais la formule 3 de la Saint-Valentin à Paris (1 500 à 2 500 €). Nos idées : ", items: [{ label: "Nuit dans un hôtel 5 étoiles" }, { label: "Table au restaurant, repas non compris" }, { label: "Décoration de la chambre" }, { label: "Champagne" }, { label: "Bouquet XL" }, { label: "Petit déjeuner en chambre" }, { label: "Départ tardif, si disponible" }] }
  ],
  listTitle: "Les restaurants à demander",
  order: LONGTAIL["valentines-day-paris"].order,
  filter: LONGTAIL["valentines-day-paris"].filter,
  steps: [
    ["Choisissez une formule", "Chaque formule affiche sa fourchette de prix."],
    ["Recevez votre prix exact", "Alfred l'envoie sur WhatsApp avec tous les détails."],
    ["Vous confirmez", "Rien n'est réservé avant votre accord."]
  ],
  faqs: [
    { q: "Combien coûte une formule Saint-Valentin à Paris avec Alfred ?", a: "La formule 1 coûte de 350 à 450 €, la formule 2 de 600 à 750 €, et la formule 3, avec une nuit dans un hôtel 5 étoiles, de 1 500 à 2 500 €. Le repas au restaurant n'est pas compris." },
    { q: "Le repas est-il compris ?", a: "Non. Les formules comprennent la table, pas le repas. Alfred confirme le menu, les prix et l'éventuel acompte du restaurant avant la réservation." },
    { q: "Peut-on choisir le restaurant ?", a: "Oui. Donnez le restaurant ou le style que vous aimez. La table est confirmée quand le restaurant l'a acceptée, et Alfred propose d'autres adresses si c'est complet." },
    { q: "Peut-on ajouter un spa ou un dîner sur un bateau ?", a: "Oui, sur demande : un spa pour deux, ou un séjour à l'Hôtel SAX avec un dîner sur un bateau. Alfred vous envoie le prix." }
  ],
  related: autres("saint-valentin-paris")
};
["valentines-day-paris:saint-valentin-paris:Saint-Valentin, en français","last-minute-restaurant-reservations-paris:restaurant-complet-paris:Restaurant complet, en français"].forEach(function(x){
  var p = x.split(":"); LONGTAIL[p[0]].related.push({ label: p[2], href: "/best/" + p[1] });
});
/* French puts a space before ? ! : ; and the euro sign: keep it from breaking onto its own line. */
function espaces(x){
  if(typeof x === "string") return x.replace(/ ([?!:;€])/g, "\u00a0$1").replace(/(\d) (\d{3})/g, "$1\u00a0$2");
  if(Array.isArray(x)) return x.map(espaces);
  if(x && typeof x === "object") Object.keys(x).forEach(function(k){ if(["ask","href","order","img","keywords"].indexOf(k) === -1) x[k] = espaces(x[k]); });
  return x;
}
Object.keys(LONGTAIL).forEach(function(k){ if(LONGTAIL[k].lang === "fr") espaces(LONGTAIL[k]); });
/* ── Comparison. Every fact was read on 31 December 2026 at the address listed under Sources. Add nothing without one. ── */
LONGTAIL["luxury-concierge-services-compared"] = {
  plain: true, page: true, photo: "hero-home",
  h1: "Luxury Concierge Services Compared",
  title: "Luxury Concierge Services Compared: Prices and Access | Alfred",
  description: "Quintessentially, Velocity Black, John Paul, Ten, Knightsbridge Circle, Amex Platinum, Visa Infinite and Alfred: who can join, what it costs and how you ask.",
  keywords: "best luxury concierge service, quintessentially alternative, velocity black alternative, luxury concierge price, concierge app, private concierge membership cost",
  ask: "Hi Alfred, I'd like help from a concierge. City: , date: , request: ",
  intro: ["Who can join, what it costs and how you ask, for eight concierge services. Alfred is one of them, and this page is written by Alfred."],
  filter: function(){ return false; },
  sections: [
    { h: "The services side by side", p: "Checked on December 31, 2026. Reported means the price comes from the press, not from the company.", table: [
      ["Service", "Who can use it", "Price", "How you ask"],
      ["Alfred", "Anyone", "Free to ask on WhatsApp, no membership needed. Any fee is shown before you confirm.", "WhatsApp, iPhone app"],
      ["Quintessentially", "By application", "Reported, and figures differ: from about £5,000 to $25,000 a year", "App, live chat"],
      ["Velocity Black", "Waiting list, according to its App Store page", "Reported in 2025: $3,100 a year plus $900 to join", "App chat"],
      ["John Paul", "Individuals by subscription, and company programs", "Not published", "App and other channels"],
      ["Ten", "Mostly through a bank, card or employer", "On request", "Phone, email, chat, WhatsApp"],
      ["Knightsbridge Circle", "By invitation", "From $55,000 a year plus $25,000 to join", "Message, email, phone"],
      ["Amex Platinum (US)", "Cardholders", "Included with the card, $895 a year", "Phone"],
      ["Visa Infinite", "Cardholders", "Included with the card", "Phone, more ways in some countries"]
    ] },
    { h: "When Alfred is the right choice", p: "You want one thing arranged, such as a table, a yacht, a car or a hotel, and you do not want to pay a yearly fee first. Alfred works in Miami, Paris, Ibiza, Saint-Tropez, Mykonos, Dubai and London." },
    { h: "When another service fits better", p: "If you want a personal manager who follows you all year around the world, a membership such as Quintessentially or Knightsbridge Circle is built for that. If you already hold a Platinum or Visa Infinite card, try its concierge first: you already pay for it." },
    { h: "What to ask any concierge", p: "Ask who confirms the booking, what the service costs on top of the bill, how cancellations work, and whether a table is confirmed or only requested. No honest concierge can guarantee a table that the restaurant has not confirmed." },
    { h: "Sources", p: "Read on December 31, 2026.", links: [
      { label: "Quintessentially, App Store", href: "https://apps.apple.com/us/app/id6477575284" },
      { label: "Quintessentially price, Yahoo", href: "https://www.yahoo.com/lifestyle/articles/inside-25-000-concierge-solving-170000043.html" },
      { label: "Memberships compared, The Discerned Few", href: "https://thediscernedfew.com/journal/luxury-concierge-memberships-compared.php" },
      { label: "Velocity Black, App Store", href: "https://apps.apple.com/us/app/velocity-black/id1460676182" },
      { label: "Velocity Black price, Yahoo", href: "https://www.yahoo.com/lifestyle/velocity-black-transforming-consumers-luxury-203100844.html" },
      { label: "John Paul", href: "https://johnpaul.com/en/expertises/elite-solution-individuals" },
      { label: "Ten Lifestyle Group", href: "https://tenlifestylegroup.com/faqs/" },
      { label: "Knightsbridge Circle", href: "https://www.knightsbridgecircle.com/blog/knightsbridge-circle-pricing/" },
      { label: "Amex Platinum concierge, Upgraded Points", href: "https://upgradedpoints.com/credit-cards/reviews/american-express-platinum-card/concierge-service/" },
      { label: "Amex Platinum fee", href: "https://www.americanexpress.com/en-us/credit-cards/credit-intel/platinum-fee/index.shtml" },
      { label: "Visa Infinite concierge", href: "https://www.visa.com/en-us/supportinginfo/visa-infinite-concierge" }
    ] }
  ],
  faqs: [
    { q: "What is the best luxury concierge service?", a: "It depends on how you use it. For one request without a yearly fee, you can write to Alfred on WhatsApp. For a personal manager all year, look at Quintessentially or Knightsbridge Circle. If you hold an Amex Platinum or Visa Infinite card, its concierge is already included." },
    { q: "How much does a luxury concierge cost?", a: "From nothing to more than $55,000 a year. Card concierges come with the card, Alfred is free to ask, and Knightsbridge Circle publishes prices from $55,000 a year plus $25,000 to join." },
    { q: "Is there an alternative to Quintessentially without a membership?", a: "Yes. With Alfred you send a request on WhatsApp without a membership. Alfred is smaller and works in seven destinations." },
    { q: "Is Alfred Concierge the same company as Hello Alfred?", a: "No. Alfred Concierge, at alfredconcierge.app, arranges restaurants, yachts, cars, hotels and nightlife. It is not connected to Hello Alfred, or to the companies named Alfred Concierge in Turkey and Alfred Conciergerie in France." }
  ],
  related: [
    { label: "How Alfred works", href: "/how-it-works" },
    { label: "Restaurants in Miami", href: "/best/last-minute-restaurant-reservations-miami" },
    { label: "Restaurants in Paris", href: "/best/last-minute-restaurant-reservations-paris" },
    { label: "Miami price index", href: "/best/miami-yacht-car-price-index" }
  ]
};

/* ── How to book one place. Every fact was read on the restaurant's own site on the day in `seen`. Add nothing without a source. ──
 * When a place joins the catalog, move its text to pageFacts and redirect the guide to its page. */
var PLACES = [
  { slug: "pink-mamma-paris-reservation", city: "Paris", name: "Pink Mamma Paris", short: "Pink Mamma", seen: "1 January 2027", photo: "paris",
    lead: "Pink Mamma opens its tables 30 days ahead at 9:00 AM, Paris time, only on its own website. If your evening is full, there are still two ways in.",
    how: "Book on the Big Mamma website, which is the only way to reserve. Tables open 30 days ahead at 9:00 AM. For dinner on 14 February, that is 15 January at 9:00.",
    full: "Some tables are kept for guests without a booking, for up to 10 people. Arrive when service starts. If the room is full, the team adds you to a waiting list and tells you how long it takes. Also look at the booking page again: guests cancel and change their plans.",
    facts: [["Address", "20 bis rue de Douai, Paris 9, near Pigalle"], ["Cooking", "Italian, with grilled meat and fresh pasta"], ["Bookings open", "30 days ahead, 9:00 AM"], ["Without a booking", "Yes, when there is room"], ["Groups", "11 to 25 guests, on a set menu"]],
    desc: "Pink Mamma, Paris 9: tables open 30 days ahead at 9 AM on its own site. What to do when it is fully booked, how walk ins work, and where else to eat.",
    faqs: [
      { q: "Can I go to Pink Mamma without a reservation?", a: "Yes, when there is room. The restaurant keeps some tables for guests without a booking and runs a waiting list at the door. Arrive at the start of service." },
      { q: "How far ahead does Pink Mamma open its bookings?", a: "30 days ahead, at 9:00 AM Paris time, on the restaurant's own website." },
      { q: "Is there a fee if I do not show up?", a: "The restaurant says no show fees may apply. Cancel with the link in your confirmation email." }
    ],
    fr: "Pink Mamma, 20 bis rue de Douai, Paris 9e, ouvre ses réservations 30 jours à l'avance à 9h, uniquement sur son site. Si c'est complet, venez au début du service : des tables sont gardées pour les clients sans réservation.",
    src: ["Pink Mamma, official site", "https://www.bigmammagroup.com/en/trattorias/pink-mamma"] },
  { slug: "septime-paris-reservation", city: "Paris", name: "Septime Paris", short: "Septime", seen: "1 January 2027", photo: "paris",
    lead: "Septime opens its bookings every day at 10:00 AM, Paris time, for the next three weeks.",
    how: "Book online from the restaurant's own site. Each morning at 10:00 a new day becomes available, three weeks ahead. Be ready before 10:00, with a second date in mind.",
    full: "Try lunch before dinner, and a Monday or a Tuesday before a Friday. Clamato, next door on rue de Charonne, belongs to the same house.",
    facts: [["Address", "80 rue de Charonne, Paris 11"], ["Open", "Monday to Friday, lunch from 12:15 and dinner from 7:30 PM"], ["Dinner", "Tasting menu in 7 steps, €135"], ["Wine pairing", "€75 with dinner"], ["Bookings open", "Three weeks ahead, 10:00 AM"]],
    desc: "Septime, Paris 11: bookings open every day at 10 AM for the next three weeks. Menu price, opening days and what to try when every date is full.",
    faqs: [
      { q: "What time do Septime reservations open?", a: "Every day at 10:00 AM Paris time, for the next three weeks, on the restaurant's own site." },
      { q: "How much is dinner at Septime?", a: "The dinner tasting menu is €135, and the wine pairing is €75, as listed on the restaurant's site on 1 January 2027." },
      { q: "Is Septime open at the weekend?", a: "No. Its site lists Monday to Friday, lunch and dinner." }
    ],
    fr: "Septime, 80 rue de Charonne, Paris 11e, ouvre ses réservations chaque jour à 10h pour les trois semaines suivantes. Ouvert du lundi au vendredi, midi et soir. Menu du soir en 7 temps à 135 €.",
    src: ["Septime, official site", "https://www.septime-charonne.fr/en/"] },
  { slug: "la-petite-maison-paris-reservation", city: "Paris", name: "La Petite Maison Paris", short: "La Petite Maison", seen: "1 January 2027", photo: "paris",
    lead: "The Nice restaurant opened in Paris on 19 November 2026, on rue du Boccador, a short walk from avenue Montaigne.",
    how: "Book online from the restaurant's site, or call +33 1 87 75 25 51. The site does not say how far ahead its tables open.",
    full: "Dinner runs from 7 PM to 2 AM, so a late table is a real option. Lunch, from noon to 3 PM, is the other one. It is closed on Sunday.",
    facts: [["Address", "7 rue du Boccador, Paris 8"], ["Cooking", "Mediterranean, from Nice, with dishes to share"], ["Open", "Monday to Saturday, 12 PM to 3 PM and 7 PM to 2 AM"], ["Closed", "Sunday"], ["Phone", "+33 1 87 75 25 51"]],
    desc: "La Petite Maison Paris, 7 rue du Boccador, Paris 8. Opened in November 2026. Hours, how to book, and what to try when your evening is full.",
    faqs: [
      { q: "When did La Petite Maison open in Paris?", a: "On 19 November 2026, according to the Access guide. The first restaurant is in Nice." },
      { q: "Is La Petite Maison Paris open on Sunday?", a: "No. It opens Monday to Saturday for lunch and dinner." },
      { q: "What should I order at La Petite Maison?", a: "The restaurant lists its truffle scrambled eggs among its classics. Most dishes are made for sharing." }
    ],
    fr: "La Petite Maison, institution niçoise, a ouvert à Paris au 7 rue du Boccador, Paris 8e. Ouvert du lundi au samedi, de 12h à 15h et de 19h à 2h. Réservation en ligne sur son site ou au +33 1 87 75 25 51.",
    src: ["La Petite Maison Paris, official site", "https://www.lapetitemaison-restaurant.com/paris/"], src2: ["Opening date, Access", "https://www.access.sb/fr/le-mag/nouvelles-tables-paris-decembre-2026/"] },
  { slug: "doobies-paris-reservation", city: "Paris", name: "Doobie's Paris", short: "Doobie's", seen: "1 January 2027", photo: "paris",
    lead: "Doobie's came back in 2026: a restaurant until 11:30 PM, then a night bar until 4 AM, just off rue Marbeuf.",
    how: "Book online from the restaurant's site, or call +33 1 86 04 43 94. Dinner is Monday to Saturday from 7:30 PM. Lunch is Monday to Friday.",
    full: "Ask for the night bar. It opens at 8 PM, so you can have a drink there when the dining room is full.",
    facts: [["Address", "2 rue Robert Estienne, Paris 8"], ["Dinner", "Monday to Saturday, 7:30 PM to 11:30 PM"], ["Lunch", "Monday to Friday, 12 PM to 2:30 PM"], ["Night bar", "8 PM to 4 AM"], ["Closed", "Sunday"]],
    desc: "Doobie's, 2 rue Robert Estienne, Paris 8: dinner until 11:30 PM and a night bar until 4 AM. How to book, opening days and what to do when it is full.",
    faqs: [
      { q: "Is Doobie's Paris open again?", a: "Yes. It reopened in 2026 after several years closed, with a restaurant and a night bar." },
      { q: "How late is Doobie's open?", a: "The kitchen runs until 11:30 PM and the night bar until 4 AM. It is closed on Sunday." },
      { q: "What music does the Doobie's bar play?", a: "Its site describes 1990s R&B and Chicago house." }
    ],
    fr: "Doobie's, 2 rue Robert Estienne, Paris 8e, a rouvert en 2026. Dîner du lundi au samedi de 19h30 à 23h30, bar de nuit de 20h à 4h, fermé le dimanche. Réservation en ligne ou au +33 1 86 04 43 94.",
    src: ["Doobie's, official site", "https://doobiesparis.com/"] },
  { slug: "ikasso-paris-reservation", city: "Paris", name: "Ikasso Paris", short: "Ikasso", seen: "1 January 2027", photo: "paris",
    lead: "Ikasso is the West African brasserie of chef Mory Sacko, open since 26 November 2026 near Montparnasse. It opens only four days a week, so dates go quickly.",
    how: "Use the booking section on the restaurant's site, or call +33 9 87 49 72 00. Your table is yours for 1 hour 45 minutes, because there is a second service.",
    full: "The second service is worth asking for: tables from the first one come free after 1 hour 45. Thursday and Sunday are usually easier days to ask for than Friday and Saturday.",
    facts: [["Address", "8 rue Raymond Losserand, Paris 14"], ["Cooking", "West African brasserie"], ["Open", "Thursday to Sunday, 12 PM to 3 PM and 7 PM to 11:30 PM"], ["Closed", "Monday to Wednesday"], ["Time at the table", "1 hour 45 minutes"]],
    desc: "Ikasso by Mory Sacko, 8 rue Raymond Losserand, Paris 14. Open Thursday to Sunday. How to book, how long you keep the table and what to do when it is full.",
    faqs: [
      { q: "Who is the chef of Ikasso?", a: "Mory Sacko. Ikasso is his West African brasserie in Paris 14." },
      { q: "What does Ikasso mean?", a: "It comes from Bambara and means your home, according to the restaurant." },
      { q: "Which days is Ikasso open?", a: "Thursday to Sunday, for lunch and dinner. It is closed from Monday to Wednesday." }
    ],
    fr: "Ikasso, la brasserie ouest africaine de Mory Sacko, se trouve au 8 rue Raymond Losserand, Paris 14e. Ouvert du jeudi au dimanche, de 12h à 15h et de 19h à 23h30. La table est réservée pour 1h45. Téléphone : +33 9 87 49 72 00.",
    src: ["Ikasso, official site", "https://ikasso-restaurant.com/"], src2: ["Opening date, Access", "https://www.access.sb/fr/le-mag/ikasso-mory-sacko-brasserie-ouest-africaine-paris-14e/"] },
  { slug: "anne-sophie-pic-paris-reservation", city: "Paris", name: "Anne-Sophie Pic Paris", seen: "1 January 2027", photo: "paris",
    lead: "Anne-Sophie Pic's new Paris restaurant is inside the Fondation Cartier, on rue de Rivoli, across from the Louvre.",
    how: "Book from the restaurant's page on the Fondation Cartier site. Lunch starts between 12 PM and 1:30 PM, dinner between 7 PM and 9 PM.",
    full: "Ask for lunch first. The dinner window is short, so an early or a last start is more likely than the middle of it.",
    facts: [["Address", "164 rue de Rivoli, Paris 1"], ["Cooking", "French fine dining, tasting menus"], ["Lunch", "12 PM to 1:30 PM"], ["Dinner", "7 PM to 9 PM"], ["Inside", "Fondation Cartier pour l'art contemporain"]],
    desc: "Anne-Sophie Pic Paris, inside the Fondation Cartier at 164 rue de Rivoli. Lunch and dinner times, how to book and what to do when your date is full.",
    faqs: [
      { q: "Where is the Anne-Sophie Pic restaurant in Paris?", a: "Inside the Fondation Cartier, 164 rue de Rivoli, Paris 1." },
      { q: "What time is dinner at Anne-Sophie Pic Paris?", a: "The Fondation Cartier lists dinner from 7 PM to 9 PM, and lunch from 12 PM to 1:30 PM." }
    ],
    fr: "Anne-Sophie Pic Paris se trouve dans la Fondation Cartier, 164 rue de Rivoli, Paris 1er. Déjeuner de 12h à 13h30, dîner de 19h à 21h. Réservation depuis la page du restaurant sur le site de la Fondation.",
    src: ["Fondation Cartier, the restaurant", "https://www.fondationcartier.com/en/practical-information/spaces/the-restaurant"] },
  { slug: "baboum-des-pres-reservation", city: "Paris", name: "Baboum des Prés", seen: "1 January 2027", photo: "paris",
    lead: "Baboum des Prés opens on 7 January inside the Musée Maillol, in Saint-Germain. You may have read about it under its first name, Padam des Prés.",
    how: "Book online from the restaurant's site, or call +33 1 40 62 72 11. It is announced from Tuesday to Saturday, 7 PM to 2 AM.",
    full: "In opening weeks, ask for a Tuesday or a Wednesday, or a table late in the evening: the house is open until 2 AM.",
    facts: [["Address", "Musée Maillol, 59 to 61 rue de Grenelle, Paris 7"], ["Opens", "7 January 2027"], ["Hours", "Tuesday to Saturday, 7 PM to 2 AM"], ["Phone", "+33 1 40 62 72 11"]],
    desc: "Baboum des Prés, first announced as Padam des Prés, opens on 7 January at the Musée Maillol in Paris 7. Address, hours and how to book a table.",
    faqs: [
      { q: "Is Baboum des Prés the same place as Padam des Prés?", a: "Yes. The press announced it as Padam des Prés, and that web address now leads to Baboum des Prés." },
      { q: "When does Baboum des Prés open?", a: "On 7 January, according to its own site, from Tuesday to Saturday, 7 PM to 2 AM." }
    ],
    fr: "Baboum des Prés, d'abord annoncé sous le nom de Padam des Prés, ouvre le 7 janvier au Musée Maillol, 59 à 61 rue de Grenelle, Paris 7e. Du mardi au samedi, de 19h à 2h. Réservation en ligne ou au +33 1 40 62 72 11.",
    src: ["Baboum des Prés, official site", "https://www.baboumdespres.com/"], src2: ["First announcement, Access", "https://www.access.sb/fr/le-mag/nouvelles-tables-paris-decembre-2026/"] },
  { slug: "ristorante-caruso-reservation", city: "Miami", where: "Hollywood, Florida", name: "Ristorante Caruso", seen: "1 January 2027", photo: "restaurants",
    lead: "Ristorante Caruso is the new Italian restaurant of Major Food Group, the team behind Carbone. It is inside the Guitar Hotel in Hollywood, Florida, north of Miami.",
    how: "Book from the restaurant's page on the Hard Rock site. It is open from Wednesday to Sunday, for dinner only.",
    full: "Ask for the bar and lounge on a Friday or a Saturday. It stays open until 1 AM, later than the dining room. Wednesday and Thursday are the other dates to try.",
    facts: [["Address", "The Guitar Hotel, 1 Seminole Way, Hollywood, FL 33314"], ["Cooking", "Italian"], ["Dinner", "Wednesday, Thursday and Sunday, 5 PM to 10 PM. Friday and Saturday, 5 PM to 11:30 PM"], ["Bar and lounge", "Until 1 AM on Friday and Saturday"], ["Closed", "Monday and Tuesday"], ["Dress code", "No shorts, open toed shoes or tank tops"]],
    desc: "Ristorante Caruso, by the Carbone team, at the Guitar Hotel in Hollywood, Florida. Opening days, dress code, how to book and what to do when it is full.",
    faqs: [
      { q: "Where is Ristorante Caruso?", a: "In the Oculus at the Guitar Hotel, Seminole Hard Rock, 1 Seminole Way, Hollywood, Florida. It is not in Miami city, so plan the drive." },
      { q: "What is the dress code at Ristorante Caruso?", a: "Guests are asked to dress for the occasion. Shorts, open toed shoes and tank tops are not allowed." }
    ],
    src: ["Ristorante Caruso, official page", "https://casino.hardrock.com/hollywood/dining/fine-dining/ristorante-caruso"] },
  { slug: "gaia-miami-reservation", city: "Miami", name: "GAIA Miami", seen: "1 January 2027", photo: "restaurants",
    lead: "GAIA came to South of Fifth in April 2026, after Dubai, Monte Carlo, London and Marbella. It serves Greek and Mediterranean dinners every night.",
    how: "Book from the restaurant's site, or call +1 786 319 9415. Dinner starts at 5:30 PM.",
    full: "Friday and Saturday run until midnight, the other nights until 11:30 PM. A table at 5:30 PM or after 9:30 PM is easier to find than one at 8 PM.",
    facts: [["Address", "801 South Pointe Drive, Miami Beach, FL 33139"], ["Cooking", "Greek and Mediterranean"], ["Sunday to Thursday", "5:30 PM to 11:30 PM"], ["Friday and Saturday", "5:30 PM to midnight"], ["Dress code", "Smart elegant. No shorts or open toed shoes"]],
    desc: "GAIA Miami, 801 South Pointe Drive, Miami Beach. Opening hours, dress code, how to book a table in South of Fifth and what to do when your night is full.",
    faqs: [
      { q: "Is GAIA Miami open for lunch?", a: "Its site lists dinner only, from 5:30 PM every day." },
      { q: "What is the dress code at GAIA Miami?", a: "Smart elegant. Shorts and open toed shoes are not permitted." }
    ],
    src: ["GAIA Miami, official site", "https://gaia-restaurants.com/miami/gaia-miami"] },
  { slug: "bazaar-meat-miami-reservation", city: "Miami", name: "Bazaar Meat Miami", short: "Bazaar Meat", seen: "1 January 2027", photo: "restaurants",
    lead: "Bazaar Meat by José Andrés is now open at the Andaz Miami Beach hotel. It is a steakhouse with a Spanish accent, so tapas come before the meat.",
    how: "Book online from The Bazaar's own site, which links to the booking page for Miami Beach.",
    full: "Ask for two dates and for the start or the end of the evening. Hotel guests can also ask the front desk of the Andaz.",
    facts: [["Where", "Andaz Miami Beach Resort and Spa"], ["Chef", "José Andrés"], ["Cooking", "Steakhouse, Spanish tapas"], ["Status", "Open, according to its own site"]],
    desc: "Bazaar Meat by José Andrés is open at the Andaz Miami Beach. Where it is, what it serves, how to book a table and what to do when your night is full.",
    faqs: [
      { q: "Is Bazaar Meat open in Miami?", a: "Yes. The Bazaar's own site says that Bazaar Meat is now open at the Andaz Miami Beach." },
      { q: "Is Bazaar Meat only for steak?", a: "No. It is a steakhouse, and it also serves Spanish tapas." }
    ],
    src: ["The Bazaar by José Andrés, official site", "https://www.thebazaar.com/news-item/bazaar-meat-miami/"] },
  { slug: "lucky-cat-steak-miami-reservation", city: "Miami", name: "Lucky Cat Steak Miami", short: "Lucky Cat Steak", seen: "1 January 2027", photo: "restaurants",
    lead: "Gordon Ramsay turned his Miami Beach restaurant into a steakhouse at the end of 2026. Same address on Washington Avenue, new name: Lucky Cat Steak.",
    how: "Book online from the restaurant's site, or call +1 857 289 0771. It opens for dinner from Tuesday to Saturday.",
    full: "Try Tuesday or Wednesday first. On a weekend, ask for 6 PM, when the doors open, or for a table after 9:30 PM.",
    facts: [["Address", "119 Washington Ave, Miami Beach, FL 33139"], ["Cooking", "Steakhouse around a robata grill"], ["Open", "Tuesday to Saturday, 6 PM to 11 PM"], ["Closed", "Sunday and Monday"], ["Private events", "Yes, on request"]],
    desc: "Lucky Cat Steak by Gordon Ramsay, 119 Washington Ave, Miami Beach. Opening days, how to book and what to do when the night you want is full.",
    faqs: [
      { q: "Is Lucky Cat Steak the same as Lucky Cat Miami?", a: "It is the same address with a new idea. The restaurant reopened as a steakhouse at the end of 2026." },
      { q: "Which days is Lucky Cat Steak open?", a: "Tuesday to Saturday, from 6 PM to 11 PM. It is closed on Sunday and Monday." }
    ],
    src: ["Lucky Cat Steak, official site", "https://luckycatsteak.com/"], src2: ["Reopening, Nation's Restaurant News", "https://www.nrn.com/independent-restaurants/gordon-ramsay-is-reopening-lucky-cat-in-miami-beach-this-time-as-a-steakhouse"] },
  { slug: "la-sponda-miami-reservation", city: "Miami", name: "La Sponda Miami", short: "La Sponda", seen: "1 January 2027", from: "Read in Resy's guide on", photo: "restaurants",
    lead: "La Sponda sits on Grove Isle, a private island in Coconut Grove. You cannot walk in: the gate only opens for guests with a reservation.",
    how: "Tables open on Resy 30 days ahead, early in the morning. Seats at the bar can be reserved too, and the full dinner menu is served there.",
    full: "Ask for the bar. Most people only look for a table, and the menu is the same. Do not drive there without a booking, because the island is gated.",
    facts: [["Where", "Grove Isle, Coconut Grove, Miami"], ["Cooking", "Italian, with pasta and a grill"], ["Bookings open", "30 days ahead, early in the morning"], ["Without a booking", "Not possible"], ["At the bar", "Full dinner menu, with a reservation"]],
    desc: "La Sponda on Grove Isle, Coconut Grove: tables open 30 days ahead and nobody can walk in. How to book, why to ask for the bar and what to do when it is full.",
    faqs: [
      { q: "Can I walk in at La Sponda?", a: "No. It is on a gated private island, so the restaurant cannot take guests without a reservation." },
      { q: "How far ahead does La Sponda open its bookings?", a: "30 days ahead, early in the morning, according to Resy." }
    ],
    src: ["La Sponda, Resy guide", "https://blog.resy.com/2026/09/la-sponda-miami/"] },
  { slug: "strakers-nyc-reservation", city: "New York", name: "Straker's NYC", short: "Straker's", seen: "1 January 2027", from: "Read in Resy's interview with the restaurant on", photo: "restaurants",
    lead: "Straker's is the New York restaurant of London chef Thomas Straker. Its manager told Resy that 30,000 to 35,000 people are on the waiting list. There is a quieter way in: lunch.",
    how: "Tables open on Resy two weeks ahead, at midnight New York time. The manager says they go within seconds, so be logged in before midnight.",
    full: "Go for lunch, served Wednesday to Saturday from noon to 3 PM, announced from 4 December 2026. For dinner without a booking, be in line before 5 PM: the team seats the bar first, for about an hour.",
    facts: [["Address", "59 Grand St, SoHo, New York"], ["Cooking", "Mediterranean, wood fire"], ["Bookings open", "Two weeks ahead, at midnight"], ["Lunch", "Wednesday to Saturday, 12 PM to 3 PM"], ["Without a booking", "Line up before 5 PM"]],
    desc: "Straker's in SoHo opens its tables two weeks ahead at midnight, and they go in seconds. How the line works, why lunch is easier and how to ask for help.",
    faqs: [
      { q: "What time do Straker's NYC reservations open?", a: "At midnight New York time, two weeks ahead, according to the restaurant's manager in an interview with Resy." },
      { q: "Can I walk in at Straker's?", a: "Yes, with patience. Be there by 5 PM. The team seats the bar for about an hour before the evening's reservations arrive." },
      { q: "Does Straker's serve lunch?", a: "Yes, from Wednesday to Saturday, noon to 3 PM. Resy announced it from 4 December 2026." }
    ],
    src: ["Straker's, Resy interview", "https://blog.resy.com/2026/10/strakers-nyc/"], src2: ["Toughest reservations in New York, The Infatuation", "https://www.theinfatuation.com/new-york/guides/toughest-restaurant-reservations-nyc"] },
  { slug: "cafe-charmant-nyc-reservation", city: "New York", name: "Cafe Charmant NYC", short: "Cafe Charmant", seen: "1 January 2027", from: "Read in The Infatuation's review on", photo: "restaurants",
    lead: "Cafe Charmant is the French sister of The Corner Store, on Bleecker Street in the West Village. Its tables open only seven days ahead, which helps if you plan late.",
    how: "Tables open seven days ahead at 9 AM. You can also call +1 212 308 3408.",
    full: "Go in person. Reviewers found that walking in was the most realistic way to get a table, with a 30 minute wait at 6 PM. They advise giving your name by 5 PM.",
    facts: [["Address", "340 Bleecker St, West Village, New York"], ["Cooking", "French"], ["Bookings open", "7 days ahead, 9 AM"], ["Without a booking", "Yes, when there is room"], ["Phone", "+1 212 308 3408"]],
    desc: "Cafe Charmant, 340 Bleecker Street: tables open seven days ahead at 9 AM. When to arrive without a booking and what to do when your night is full.",
    faqs: [
      { q: "What time do Cafe Charmant reservations open?", a: "At 9 AM, seven days ahead, according to The Infatuation." },
      { q: "Is Cafe Charmant related to The Corner Store?", a: "Yes. It comes from the same team." }
    ],
    src: ["Cafe Charmant, The Infatuation", "https://www.theinfatuation.com/new-york/reviews/cafe-charmant"] },
  { slug: "oresh-nyc-reservation", city: "New York", name: "Or'esh NYC", short: "Or'esh", seen: "1 January 2027", from: "Read in The Infatuation's review on", photo: "restaurants",
    lead: "Or'esh, in SoHo, was named the best new restaurant in the world by users of the Beli app in December 2026. It takes some timing to get in.",
    how: "Tables open seven days ahead on DoorDash, the same system as its sister The Corner Store. The phone number is +1 212 292 8999.",
    full: "A few places are kept for guests without a booking. Be in line outside by 4 PM at the latest.",
    facts: [["Address", "450 W Broadway, SoHo, New York"], ["Cooking", "Mediterranean, with a charcoal grill"], ["Bookings open", "7 days ahead"], ["Without a booking", "Limited, in line by 4 PM"], ["Phone", "+1 212 292 8999"]],
    desc: "Or'esh, 450 W Broadway in SoHo: bookings open seven days ahead. When to line up without a reservation and what to do when your night is full.",
    faqs: [
      { q: "How do I book Or'esh?", a: "On DoorDash, seven days ahead, according to The Infatuation." },
      { q: "Can I walk in at Or'esh?", a: "Some places are kept for that. The Infatuation advises being in line by 4 PM at the latest." }
    ],
    src: ["Or'esh, The Infatuation", "https://www.theinfatuation.com/new-york/reviews/oresh"], src2: ["Beli list, Time Out New York", "https://www.timeout.com/newyork/news/the-worlds-best-new-restaurant-is-right-here-in-nyc-according-to-beli-121126"] },
  { slug: "romy-nyc-reservation", city: "New York", name: "Romy NYC", short: "Romy", seen: "1 January 2027", from: "Read in The Infatuation's review on", photo: "restaurants",
    lead: "Romy is a small steakhouse on Prince Street, and The Infatuation put it on its list of the toughest tables in New York in December 2026.",
    how: "Tables open two weeks ahead at 9 AM, New York time.",
    full: "Look at the booking page again around 5 PM on the day. That is how the reviewers got a same day table. There is no bar, so walking in rarely works.",
    facts: [["Address", "199 Prince St, SoHo, New York"], ["Cooking", "Steakhouse"], ["Bookings open", "Two weeks ahead, 9 AM"], ["Same day", "Check online around 5 PM"], ["Bar", "None"]],
    desc: "Romy, 199 Prince Street in SoHo: tables open two weeks ahead at 9 AM. The hour when same day tables come back and what to do when your night is full.",
    faqs: [
      { q: "What time do Romy reservations open?", a: "At 9 AM, two weeks ahead, according to The Infatuation." },
      { q: "Can I walk in at Romy?", a: "It is possible but unlikely. The restaurant has no bar. Checking online around 5 PM works better." }
    ],
    src: ["Romy, The Infatuation", "https://www.theinfatuation.com/new-york/reviews/romy"] }
];
PLACES.forEach(function(p, i){
  var n = p.short || p.name, same = PLACES.filter(function(x){ return x !== p && x.city === p.city; }), at = same.length ? i % same.length : 0;
  LONGTAIL[p.slug] = {
    plain: true, page: true, place: true, city: p.city === "New York" ? undefined : p.city, photo: p.photo,
    h1: p.name + " Reservation",
    title: p.title || p.name + " Reservation: How to Get a Table | Alfred",
    description: p.desc,
    keywords: [p.name, p.name + " reservation", p.name + " réservation", p.name + " fully booked", p.name + " " + p.city.toLowerCase()].join(", ").toLowerCase(),
    ask: "Hi Alfred, I'd like a table at " + p.name + " in " + (p.where || p.city) + ". Date: , times that work: , number of people: ",
    intro: [p.lead],
    filter: function(){ return false; },
    sections: [
      { h: "How to book " + n, p: p.how },
      { h: "When " + n + " is fully booked", p: p.full },
      { h: "Good to know", p: (p.from || "Read on the restaurant's own site on") + " " + p.seen + ".", table: [["", n]].concat(p.facts) }
    ].concat(p.fr ? [{ h: "En français", p: p.fr, lang: "fr" }] : [], [{ h: "Sources", p: "Alfred is an independent concierge, not the restaurant.", links: [p.src, p.src2].filter(Boolean).map(function(l){ return { label: l[0], href: l[1] }; }) }]),
    steps: [
      ["Send your night", "The date, your number of guests and every time that works for you."],
      ["Alfred asks", "A concierge checks tables, cancellations and other times with " + n + "."],
      ["You say yes", "The table is yours once the restaurant confirms it. If it stays full, you get similar places."]
    ],
    faqs: p.faqs.concat([{ q: "Can Alfred get me a table at " + n + " when it is full?", a: "Sometimes. Alfred asks about cancellations and other times, and suggests similar places in " + p.city + ". Only the restaurant can confirm a table, so it is never guaranteed." }]),
    related: [0, 1, 2].map(function(k){ return same[(at + k) % (same.length || 1)]; }).filter(function(x, k, a){ return x && a.indexOf(x) === k; }).map(function(x){ return { label: x.name + " reservation", href: "/best/" + x.slug }; }).concat(
      p.city === "New York" ? [{ label: "All restaurants", href: "/catalog/dining" }] : [{ label: "Last minute tables in " + p.city, href: "/best/last-minute-restaurant-reservations-" + p.city.toLowerCase() }, { label: "Hard to book restaurants in " + p.city, href: "/best/hard-to-book-restaurants-" + p.city.toLowerCase() }])
  };
});

/* ── Miami weeks when yachts go first. Dates read on the organisers' sites on 1 January 2027. ── */
LONGTAIL["miami-boat-show-yacht-rental"] = {
  table: "yachts", chip: "Boat Show",
  city: "Miami",
  h1: "Yacht Rental for the Miami Boat Show",
  title: "Miami Boat Show 2027 Yacht Rental: Dates and Prices | Alfred",
  description: "The Miami International Boat Show runs February 10 to 14, 2027. Yachts to rent that week with prices by size, and how to plan a day around the show.",
  keywords: "miami boat show 2027 yacht rental, yacht charter miami boat show, rent a yacht miami february 2027, boat show weekend yacht miami",
  ask: "Hi Alfred, I'd like a yacht during the Miami Boat Show. Date: , hours: , guests: ",
  yacht: { lead: "A private yacht during the Miami Boat Show with Alfred", priceQ: "How much does a yacht cost during the Miami Boat Show?" },
  intro: ["The show runs from Wednesday, February 10 to Sunday, February 14, 2027. The last day is also Valentine's Day, so that weekend is the one to ask for first."],
  sections: [
    { h: "Where the show is", p: "The organiser lists the Miami Beach Convention Center among its locations, with more in Downtown Miami in past years. Traffic between the two is slow during the show. A boarding point on your side of the bay saves you time, so tell Alfred where you stay." },
    { h: "Morning at the show, afternoon on the water", p: "Visit the show when it opens, then board in the early afternoon. Four hours is enough for a swim stop, Star Island and the sunset. In mid February the sun sets a little after 6 PM in Miami." },
    { h: "Sunday, February 14", p: "Couples ask for the same sunset hours on the same day as the show ends. Send two possible times, or choose Thursday or Friday, when the same yacht is usually easier to get." },
    { h: "If you are thinking of buying", p: "A charter is a simple way to feel the difference between 50, 70 and 90 ft before you talk to a seller. Tell Alfred the length you have in mind and we look for a yacht close to it." }
  ],
  filter: function(r){ return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && Number(r.size_ft)>=45; },
  faqs: [
    { q: "When is the Miami Boat Show in 2027?", a: "February 10 to 14, 2027, from Wednesday to Sunday, according to the organiser." },
    { q: "Is Alfred part of the Miami Boat Show?", a: "No. Alfred is an independent concierge and arranges private charters during that week. Tickets for the show are sold by the organiser." }
  ],
  related: [
    { label: "Valentine's Day in Miami", href: "/best/valentines-day-miami" },
    { label: "Sunset Cruise in Miami", href: "/best/sunset-cruise-miami" },
    { label: "Mega Yacht Charter in Miami", href: "/best/mega-yacht-charter-miami" },
    { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" }
  ]
};
LONGTAIL["miami-music-week-yacht-rental"] = {
  table: "yachts", chip: "Music Week",
  city: "Miami",
  h1: "Yacht Rental for Miami Music Week",
  title: "Miami Music Week 2027 Yacht Rental: Prices by Size | Alfred",
  description: "Ultra is on March 26, 27 and 28, 2027 in Miami. Private yachts for that week with prices by size, music rules on board and a simple day plan for a group.",
  keywords: "miami music week yacht rental, ultra miami yacht 2027, private yacht party miami march 2027, boat party miami music week",
  ask: "Hi Alfred, I'd like a yacht during Miami Music Week. Date: , hours: , guests: ",
  yacht: { lead: "A private yacht during Miami Music Week with Alfred", priceQ: "How much does a yacht cost during Miami Music Week?" },
  intro: ["Ultra Music Festival is on March 26, 27 and 28, 2027 at Bayfront Park. A private yacht is the quiet half of that week: your own group, your own music and a swim before the night."],
  sections: [
    { h: "A day that leaves you the night", p: "Board around noon, swim at the sandbar, and come back by 5 PM. You have time to change before the festival or a club. Avoid a late charter on a festival day: streets around Bayfront Park are slow when the gates are open." },
    { h: "Music on board", p: "You play your own music on the yacht's speakers. If you want a DJ on board, say so in the first message, because the operator has to agree and some yachts have no space for equipment." },
    { h: "Your group", p: "The yachts in this list are shown for up to 13 guests, whatever their size. For a bigger group, give Alfred the number first. Two yachts that leave together is often the answer." },
    { h: "When to ask", p: "Ask as soon as your flights are booked and give two dates. Weekdays before the festival are usually easier than Friday, Saturday and Sunday." }
  ],
  filter: function(r){ return !!r && r.is_active!==false && r.city==="Miami" && !!r.slug && Number(r.size_ft)>=45; },
  faqs: [
    { q: "When is Ultra Miami in 2027?", a: "March 26, 27 and 28, 2027, at Bayfront Park in Downtown Miami, according to the festival." },
    { q: "Does a yacht charter include festival tickets?", a: "No. Alfred arranges the yacht. Tickets are sold by the festival." }
  ],
  related: [
    { label: "Birthday Yacht Party in Miami", href: "/best/birthday-yacht-party-miami" },
    { label: "Yacht to Haulover Sandbar", href: "/best/haulover-sandbar-yacht-miami" },
    { label: "Nightlife in Miami", href: "/city/miami/nightlife" },
    { label: "Yacht Rental Prices in Miami", href: "/best/yacht-rental-miami-prices" }
  ]
};

/* ── Late tables for Fashion Week. Dates: fhcm.paris. Hours: each restaurant's own site, 1 January 2027. ── */
LONGTAIL["paris-fashion-week-restaurants"] = {
  plain: true, page: true, city: "Paris", photo: "paris", updated: "2027-01-01",
  h1: "Where to Eat Late During Paris Fashion Week",
  title: "Paris Fashion Week 2027 Restaurants: Late Tables | Alfred",
  description: "Shows run late and kitchens close. Paris restaurants that serve after 11 PM, with checked hours and addresses, for the January 2027 menswear week.",
  keywords: "paris fashion week restaurants, where to eat paris fashion week, late dinner paris, restaurant ouvert tard paris 8, dinner after show paris",
  ask: "Hi Alfred, I need a late table during Paris Fashion Week. Date: , after what time: , number of people: , area: ",
  intro: ["Menswear runs from Tuesday, January 19 to Sunday, January 24, 2027, and Haute Couture from January 25 to 28. Shows start late and dinner starts later, so the closing hour matters more than the menu."],
  filter: function(){ return false; },
  sections: [
    { h: "Open after 11 PM", p: "Hours read on each restaurant's own site on January 1, 2027. The last order can be earlier than the closing time, so ask when you book.", table: [
      ["Restaurant", "Where", "Evening hours", "Closed"],
      ["Le Camondo", "61 bis rue de Monceau, Paris 8", "Noon to 2 AM without a break", "Open every day"],
      ["L'Aventure", "4 avenue Victor Hugo, Paris 16", "Until 2 AM", "Open every day"],
      ["La Petite Maison", "7 rue du Boccador, Paris 8", "7 PM to 2 AM", "Sunday"],
      ["Baboum des Prés", "59 to 61 rue de Grenelle, Paris 7", "7 PM to 2 AM, from January 7", "Sunday and Monday"],
      ["Doobie's", "2 rue Robert Estienne, Paris 8", "Kitchen to 11:30 PM, night bar to 4 AM", "Sunday"],
      ["Ikasso", "8 rue Raymond Losserand, Paris 14", "7 PM to 11:30 PM", "Monday to Wednesday"]
    ], links: [
      { label: "Le Camondo", href: "https://fitz-group.fr/camondo" },
      { label: "L'Aventure", href: "https://www.laventurehotel.com/fr" },
      { label: "La Petite Maison Paris", href: "https://www.lapetitemaison-restaurant.com/paris/" },
      { label: "Baboum des Prés", href: "https://www.baboumdespres.com/" },
      { label: "Doobie's", href: "https://doobiesparis.com/" },
      { label: "Ikasso", href: "https://ikasso-restaurant.com/" },
      { label: "Fashion week dates, FHCM", href: "https://www.fhcm.paris/en/paris-fashion-week" }
    ] },
    { h: "Book around the schedule, not on it", p: "Shows rarely start on time. Ask for a table at least 90 minutes after the start, and tell the restaurant that you come from a show. A house that closes at 2 AM forgives a delay. A house that closes at 11:30 PM does not." },
    { h: "The Sunday problem", p: "Three of the six addresses above close on Sunday, the last day of the menswear week. Le Camondo, L'Aventure and Ikasso are open." },
    { h: "Large tables", p: "Groups are the hardest to place that week. If you are eight, say from the start that two tables of four side by side also work. It gives the restaurant a second way to say yes." }
  ],
  steps: [
    ["Send your evening", "The date, the time your last show ends, your number of guests and the area."],
    ["Alfred asks", "A concierge checks the late tables and comes back with what is possible."],
    ["You say yes", "The table is yours once the restaurant confirms it."]
  ],
  faqs: [
    { q: "When is Paris Fashion Week in January 2027?", a: "Menswear is from Tuesday, January 19 to Sunday, January 24, 2027, according to the Fédération de la Haute Couture et de la Mode." },
    { q: "Which Paris restaurants are open after midnight?", a: "Le Camondo, L'Aventure and La Petite Maison list 2 AM as their closing time. Baboum des Prés, opening on January 7, also lists 2 AM. The night bar at Doobie's runs until 4 AM." },
    { q: "Can I get a table the same night?", a: "Sometimes. Plans change all week and tables come back. Send Alfred a wide range of times. Only the restaurant can confirm a table, so it is never guaranteed." }
  ],
  related: [
    { label: "La Petite Maison Paris reservation", href: "/best/la-petite-maison-paris-reservation" },
    { label: "Doobie's Paris reservation", href: "/best/doobies-paris-reservation" },
    { label: "Le Camondo", href: "/catalog/dining/le-camondo" },
    { label: "L'Aventure", href: "/catalog/dining/l-aventure" },
    { label: "Last minute tables in Paris", href: "/best/last-minute-restaurant-reservations-paris" }
  ]
};

/* ── When Paris tables open. Only places that publish a rule themselves. Checked 1 January 2027. ── */
LONGTAIL["when-paris-restaurants-open-bookings"] = {
  plain: true, page: true, city: "Paris", photo: "paris", updated: "2027-01-01",
  h1: "The Minute Paris Tables Open",
  title: "When Do Paris Restaurants Open Bookings? Exact Times | Alfred",
  description: "Pink Mamma at 9 AM, Septime at 10 AM, Loulou two weeks ahead. The Paris restaurants that say when tables open, and the dates to note for Valentine's Day.",
  keywords: "when do paris restaurants open reservations, paris restaurant reservation tips, how far in advance book restaurant paris, septime reservation time, pink mamma reservation time",
  ask: "Hi Alfred, I'd like a table in Paris. Restaurant: , date: , times that work: , number of people: ",
  intro: [
    "A full restaurant is often just a restaurant you asked at the wrong minute. Three of the tables people chase in Paris tell you exactly when to be ready.",
    "Most of the others never say. We looked for it at Sadelle's at Kith, Cédric Grolet Opéra, L'Aventure and Em Sherif, and found no published opening day for bookings."
  ],
  filter: function(){ return false; },
  sections: [
    { h: "The times to note", p: "All times are Paris time. Count the days from your dinner, then set an alarm five minutes early.", table: [
      ["Restaurant", "Bookings open", "For Friday, February 12"],
      ["Pink Mamma", "30 days ahead, 9:00 AM", "Wednesday, January 13"],
      ["Septime", "Three weeks ahead, 10:00 AM", "Friday, January 22"],
      ["Loulou", "Two weeks ahead", "Friday, January 29"]
    ], links: [
      { label: "Pink Mamma, official site", href: "https://www.bigmammagroup.com/en/trattorias/pink-mamma" },
      { label: "Septime, official site", href: "https://www.septime-charonne.fr/en/" },
      { label: "Loulou, official site", href: "https://loulou-paris.com" }
    ] },
    { h: "Valentine's Day is a Sunday", p: "February 14, 2027 falls on a Sunday, and Septime opens only Monday to Friday. Friday the 12th and Saturday the 13th will be busy too. For Pink Mamma on the Sunday itself, the morning to note is January 15." },
    { h: "When there is no published time", p: "Call outside service, in the middle of the afternoon, and ask one question: when do cancelled tables come back? It is more useful than asking if there is a table." },
    { h: "Four habits that work", p: "Give a range of two hours, not one time. Ask for lunch as well. Say yes to the counter. Cancel the tables you will not use, because that is where everybody else's last minute table comes from." }
  ],
  steps: [
    ["Send your night", "The restaurant, the date, your number of guests and every time that works."],
    ["Alfred asks", "A concierge checks tables, cancellations and other times."],
    ["You say yes", "The table is yours once the restaurant confirms it."]
  ],
  faqs: [
    { q: "How far in advance should I book a restaurant in Paris?", a: "For the places that publish it, between two weeks and 30 days: Loulou opens two weeks ahead, Septime three weeks ahead and Pink Mamma 30 days ahead. For the others, ask as soon as you know your date." },
    { q: "What time do Paris restaurants open their bookings?", a: "Pink Mamma opens at 9:00 AM and Septime at 10:00 AM, Paris time. Most restaurants do not publish a time." },
    { q: "Do I need a credit card to book in Paris?", a: "Sometimes. Some restaurants hold an amount per person on your card and charge it if you do not come. Read the amount and the cancellation time before you confirm." }
  ],
  related: [
    { label: "Pink Mamma Paris reservation", href: "/best/pink-mamma-paris-reservation" },
    { label: "Septime Paris reservation", href: "/best/septime-paris-reservation" },
    { label: "Late tables for Fashion Week", href: "/best/paris-fashion-week-restaurants" },
    { label: "Last minute tables in Paris", href: "/best/last-minute-restaurant-reservations-paris" }
  ]
};

/* Links from the guides people already find. */
[["last-minute-restaurant-reservations-paris","when-paris-restaurants-open-bookings"],["last-minute-restaurant-reservations-paris","paris-fashion-week-restaurants"],["hard-to-book-restaurants-paris","when-paris-restaurants-open-bookings"],["hard-to-book-restaurants-paris","pink-mamma-paris-reservation"],["hard-to-book-restaurants-paris","septime-paris-reservation"],["best-restaurants-paris","la-petite-maison-paris-reservation"],["best-restaurants-paris","anne-sophie-pic-paris-reservation"],["hard-to-book-restaurants-miami","la-sponda-miami-reservation"],["hard-to-book-restaurants-miami","gaia-miami-reservation"],["best-restaurants-miami","bazaar-meat-miami-reservation"],["steakhouses-miami","lucky-cat-steak-miami-reservation"],["italian-restaurants-miami","ristorante-caruso-reservation"],["yacht-rental-miami-prices","miami-boat-show-yacht-rental"],["yacht-rental-miami-prices","miami-music-week-yacht-rental"]].forEach(function(x){
  LONGTAIL[x[0]].related.push({ label: LONGTAIL[x[1]].h1, href: "/best/" + x[1] });
});

export default LONGTAIL;
