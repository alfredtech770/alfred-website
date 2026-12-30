/* The ALFRED loader lives in index.html, so it is there before this code arrives.
   It stays while at least one part of the page says it is waiting. */
import { useLayoutEffect } from "react";

var waiting = 0, timer;
function check(){
  clearTimeout(timer);
  timer = setTimeout(function(){ if(!waiting && window.alfredLoad) window.alfredLoad.hide(); }, 0);
}
/* In a component that shows nothing yet: keeps the loader on until that component is replaced. */
export function useLoader(on){
  useLayoutEffect(function(){
    if(!on){ check(); return; }
    waiting++;
    clearTimeout(timer);
    /* Already there on a first visit. On a click inside the site it waits a moment, so a quick page does not flash. */
    var soon = setTimeout(function(){ if(window.alfredLoad && !document.documentElement.classList.contains("al-turning")) window.alfredLoad.show(); }, document.getElementById("al-load") ? 0 : 200);
    return function(){ clearTimeout(soon); waiting--; check(); };
  }, [on]);
}
/* Resolves once nothing on the page says it is waiting. */
export function whenReady(){
  return new Promise(function(done){
    var calm = 0, tries = 0;
    (function look(){
      calm = waiting ? 0 : calm + 1;
      if(calm > 2 || ++tries > 200) done(); else setTimeout(look, 35);
    })();
  });
}
