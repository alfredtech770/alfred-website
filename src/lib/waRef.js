/* Marks every WhatsApp request with the page it came from.
 *
 * The client's message gets one short last line, for example
 *   Ref: /city/miami/yachts, Google
 * so the team sees in the chat which page (and which site before it) brought
 * the request. Only the path is used: no query string, no personal data.
 */
var NUMBER = "33743713649";

var SOURCES = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)(chatgpt|openai)\.com$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)(instagram|facebook)\.com$/, "Instagram or Facebook"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(x\.com|twitter\.com|t\.co)$/, "X"],
];

var UTM = {
  google: "Google", bing: "Bing", chatgpt: "ChatGPT", "chatgpt.com": "ChatGPT",
  openai: "ChatGPT", perplexity: "Perplexity", instagram: "Instagram or Facebook",
  ig: "Instagram or Facebook", facebook: "Instagram or Facebook", fb: "Instagram or Facebook",
  meta: "Instagram or Facebook", tiktok: "TikTok", youtube: "YouTube", x: "X",
};

/* Where the visit started: the utm_source of the first page, else the site
 * before ours. "" when unknown or when it is our own site. */
export function visitSource(search, referrer, ownHost) {
  try {
    var utm = (new URLSearchParams(search || "").get("utm_source") || "").trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(UTM, utm)) return UTM[utm];
  } catch (e) { /* fall through to the referrer */ }
  try {
    var host = new URL(referrer).hostname.toLowerCase();
    if (host === ownHost) return "";
    for (var i = 0; i < SOURCES.length; i++) if (SOURCES[i][0].test(host)) return SOURCES[i][1];
    return host.replace(/^www\./, "").slice(0, 40);
  } catch (e) { return ""; }
}

/* Adds the line to a wa.me link of ours that already carries a message. Any
 * other link comes back untouched, and a link is never marked twice. */
export function withPageRef(url, pathname, source) {
  try {
    var u = new URL(String(url));
    if (u.hostname !== "wa.me" || u.pathname.replace(/\D/g, "") !== NUMBER) return url;
    var text = u.searchParams.get("text");
    if (!text || !text.trim() || /\nRef: /.test(text)) return url;
    var path = (pathname || "/").replace(/\/+$/, "") || "/";
    if (!/^\/[\w\-./%]*$/.test(path)) return url;
    var line = "Ref: " + (path === "/" ? "home page" : path.slice(0, 90)) + (source ? ", " + source : "");
    return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(text.trimEnd() + "\n\n" + line);
  } catch (e) { return url; }
}
