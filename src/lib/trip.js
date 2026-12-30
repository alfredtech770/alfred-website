/* Dates and guests chosen on a catalog list, read by the page behind each photo. */
export function chosen(key, otherwise, allowed){
  var v = typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get(key);
  if(!v || (allowed && allowed.indexOf(v) === -1) || (!allowed && !/^\d{4}-\d{2}-\d{2}$/.test(v))) return otherwise;
  return v;
}
/* Venues without a page name are opened by their id. */
export function isId(v){ return /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(v || ""); }
