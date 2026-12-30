#!/usr/bin/env node
/* Tell Bing and the other IndexNow search engines which pages are new or changed.
 * Run by hand AFTER a release is live, never from a preview:
 *   node scripts/indexnow.mjs /best/some-page /city/miami
 * The key is public on purpose: it proves we own the site. */
const KEY = "213890d52d23a6df8748872ba3587521", HOST = "alfredconcierge.app";
const paths = process.argv.slice(2);
if (!paths.length || paths.some((p) => !p.startsWith("/"))) { console.error("usage: node scripts/indexnow.mjs /path [/path ...]"); process.exit(1); }
const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: paths.map((p) => `https://${HOST}${p}`) }) });
console.log("IndexNow", res.status, paths.length, "pages");
process.exit(res.ok ? 0 : 1);
