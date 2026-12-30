/* The move from one page to the next.
   A card with a photo: the photo grows until it is the top of the page it opens.
   Any other link: a black curtain with ALFRED rises, then lifts off the new page.
   Links stay normal links: new tabs, other sites, files and people who ask for less motion are left alone. */
import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { whenReady } from "../lib/loader";
import "./pageTurn.css";

var EASE = "cubic-bezier(.76,0,.2,1)";
var OUTSIDE = /^\/(admin|proposal|deck|paganimiami|summer|api|\.well-known)(\/|$)|\.[a-z0-9]{2,5}$/i;
function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function calm(){ return window.matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate; }
/* Ends with the animation, or a little later if the browser paused it. */
function play(el, frames, ms, more){
  var a = el.animate(frames, {duration:ms, easing:EASE, fill:"both", ...more});
  return Promise.race([a.finished.catch(function(){}), wait(ms + ((more && more.delay) || 0) + 250)]);
}
function layer(html){
  var el = document.createElement("div");
  el.className = "al-turn"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = html + '<div class="ln"><i></i></div>';
  document.body.appendChild(el);
  return el;
}

/* The page this link opens inside the site, or null. */
function inside(e){
  if(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  var a = e.target.closest && e.target.closest("a[href]");
  if(!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
  var inner = e.target.closest("button,input,select,label");
  if(inner && a.contains(inner)) return null;
  var u = new URL(a.href, window.location.href);
  if(u.origin !== window.location.origin || u.pathname === window.location.pathname) return null;
  if(OUTSIDE.test(u.pathname) || OUTSIDE.test(window.location.pathname)) return null;
  return {a:a, to:u.pathname + u.search + u.hash, path:u.pathname};
}

/* The photo of a card whose page starts with that same photo. */
function photoOf(link){
  if(!/^\/catalog\/[^/]+\/[^/]+/.test(link.path)) return null;
  var img = link.a.querySelector(".ph img");
  if(!img || !img.complete || !img.naturalWidth) return null;
  var r = img.closest(".ph").getBoundingClientRect();
  return r.width > 60 && r.bottom > 0 && r.top < window.innerHeight ? {img:img, box:r} : null;
}

function growPhoto(p){
  var W = document.documentElement.clientWidth, vh = window.innerHeight;
  /* The size of .dx-top in detail.css. */
  var H = window.matchMedia("(max-width:900px)").matches ? Math.max(560, vh * .84) : Math.max(560, Math.min(vh * .92, 1000));
  var el = layer('<div class="bg"></div><div class="ph"><img alt=""></div>');
  var ph = el.querySelector(".ph"), img = el.querySelector("img"), from = p.img.getBoundingClientRect(), css = getComputedStyle(p.img);
  ph.style.height = H + "px"; img.src = p.img.currentSrc || p.img.src; 
  var pos = css.objectPosition.split(" ").map(function(v){ return /%$/.test(v) ? parseFloat(v) / 100 : .5; }), iw = p.img.naturalWidth, ih = p.img.naturalHeight;
  var small = Math.max(from.width / iw, from.height / ih), large = Math.max(W / iw, H / ih), k = small / large;
  /* The whole photo, at the size it has once it fills the top of the page. */
  var left = (W - iw * large) * pos[0], top = (H - ih * large) * pos[1];
  img.style.cssText = "left:" + left + "px;top:" + top + "px;width:" + iw * large + "px;height:" + ih * large + "px";
  var x = from.left + (from.width - iw * small) * pos[0] - left, y = from.top + (from.height - ih * small) * pos[1] - top;
  var b = p.box, cut = "inset(" + b.top + "px " + (W - b.right) + "px " + (H - b.bottom) + "px " + b.left + "px round 6px)";
  requestAnimationFrame(function(){ el.style.setProperty("--shade", 1); });
  play(el.querySelector(".bg"), [{opacity:0}, {opacity:1}], 520, {easing:"ease"});
  play(ph, [{clipPath:cut}, {clipPath:"inset(0px 0px 0px 0px round 0px)"}], 780);
  return {el:el, photo:img.src, at:css.objectPosition, covered:play(img, [{transform:"translate(" + x + "px," + y + "px) scale(" + k + ")"}, {transform:"none"}], 780)};
}

function raiseCurtain(){
  var el = layer('<div class="up"><p>' + "ALFRED".split("").map(function(c){ return "<b>" + c + "</b>"; }).join("") + "</p></div>"), up = el.querySelector(".up");
  el.querySelectorAll("b").forEach(function(c, i){ play(c, [{transform:"translateY(115%)"}, {transform:"none"}], 560, {delay:170 + i * 32, easing:"cubic-bezier(.16,1,.3,1)"}); });
  return {el:el, covered:play(up, [{transform:"translateY(100%)"}, {transform:"none"}], 560).then(function(){ return wait(120); })};
}

async function open(turn){
  if(turn.photo){
    /* The same photo stays behind the sharp one while that one arrives, so nothing flashes. */
    var top = document.querySelector(".dx-top");
    if(top && top.querySelector(":scope>img")) top.style.background = "#141416 url(" + JSON.stringify(turn.photo) + ") " + turn.at + "/cover no-repeat";
    await play(turn.el, [{opacity:1}, {opacity:0}], 480, {easing:"ease"});
  } else {
    turn.el.querySelectorAll("b").forEach(function(c, i){ play(c, [{transform:"none"}, {transform:"translateY(-115%)"}], 420, {delay:i * 20}); });
    await play(turn.el.querySelector(".up"), [{transform:"none"}, {transform:"translateY(-101%)"}], 640, {delay:60});
  }
}

/* ahead(path): fetches the code of a page while the photo or the curtain is still moving. */
export default function PageTurn({ahead}){
  var navigate = useNavigate(), where = useLocation(), how = useNavigationType();
  var arrived = useRef(null), busy = useRef(false), go = useRef(navigate), spot = useRef(""), first = useRef(true), places = useRef({});
  go.current = navigate;

  /* Remember how far down each page was, so Back returns to the same card. */
  useEffect(function(){
    try{ window.history.scrollRestoration = "manual"; places.current = JSON.parse(sessionStorage.getItem("alfredPlaces") || "{}"); }catch(e){}
    var move = function(){ if(!busy.current && spot.current) places.current[spot.current] = Math.round(window.scrollY); };
    var save = function(){ try{ sessionStorage.setItem("alfredPlaces", JSON.stringify(places.current)); }catch(e){} };
    window.addEventListener("scroll", move, {passive:true});
    window.addEventListener("pagehide", save);
    return function(){ window.removeEventListener("scroll", move); window.removeEventListener("pagehide", save); };
  }, []);

  useEffect(function(){
    async function click(e){
      var link = inside(e);
      if(!link) return;
      e.preventDefault();
      if(busy.current) return;
      if(calm()){ go.current(link.to); return; }
      busy.current = true;
      if(ahead) ahead(link.path);
      document.documentElement.classList.add("al-turning");
      var photo = photoOf(link), turn = photo ? growPhoto(photo) : raiseCurtain();
      var slow = setTimeout(function(){ turn.el.classList.add("slow"); }, 1700);
      try{
        await turn.covered;
        var there = new Promise(function(r){ arrived.current = r; });
        go.current(link.to);
        await Promise.race([there.then(whenReady), wait(7000)]);
        clearTimeout(slow); turn.el.classList.remove("slow");
        busy.current = false;
        await open(turn);
      } finally {
        clearTimeout(slow); busy.current = false; arrived.current = null;
        document.documentElement.classList.remove("al-turning");
        turn.el.remove();
      }
    }
    document.addEventListener("click", click, true);
    return function(){ document.removeEventListener("click", click, true); };
  }, []);

  /* A new page is on screen. */
  useLayoutEffect(function(){
    var id = where.key + where.pathname, old = spot.current, begin = first.current;
    spot.current = id; first.current = false;
    if(arrived.current){ arrived.current(); return; }
    if(old === id) return;
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if(begin ? !nav || !/reload|back_forward/.test(nav.type) : how !== "POP") return;
    var y = places.current[id];
    if(begin){ try{ y = JSON.parse(sessionStorage.getItem("alfredPlaces") || "{}")[id]; }catch(e){} }
    /* Back or forward: a short fade while the page finds its place again. */
    var on = true, el = begin || calm() || OUTSIDE.test(where.pathname) ? null : layer('<div class="bg"></div>');
    busy.current = true;
    whenReady().then(async function(){
      for(var n = 0; on && n < 40; n++){
        window.scrollTo({top:y || 0, behavior:"instant"});
        if(!y || Math.abs(window.scrollY - y) < 3) break;
        await wait(60);
      }
      if(on) busy.current = false;
      if(el){ await play(el, [{opacity:1}, {opacity:0}], 380, {easing:"ease"}); el.remove(); }
    });
    return function(){ on = false; busy.current = false; if(el) el.remove(); };
  }, [where.key, where.pathname]);

  return null;
}
