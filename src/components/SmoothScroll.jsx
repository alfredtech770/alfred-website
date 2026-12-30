import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/* Mouse wheels and trackpads glide to a stop instead of jumping (lerp .085, about one second).
   Phones, tablets and people who ask for less motion keep their normal scrolling. */
export default function SmoothScroll(){
  var lenis = useRef(null), first = useRef(true);
  var path = useLocation().pathname, how = useNavigationType();
  var tool = /^\/(admin|proposal)/.test(path);

  useEffect(function(){
    if(tool) return;
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    var mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    var turn = 0;
    function stop(){ turn++; if(lenis.current){ lenis.current.destroy(); lenis.current = null; } }
    function start(){
      stop();
      if(calm.matches || !mouse.matches) return;
      var mine = turn;
      import("lenis").then(function(m){
        if(mine !== turn) return;
        lenis.current = new m.default({
          autoRaf: true, lerp: .085, smoothWheel: true, syncTouch: false, anchors: true,
          allowNestedScroll: true,
          /* The page stays still behind the intro and the open menu. */
          virtualScroll: function(){ return document.body.style.overflow !== "hidden"; }
        });
      }).catch(function(){ /* normal scrolling */ });
    }
    start();
    calm.addEventListener("change", start);
    mouse.addEventListener("change", start);
    return function(){ stop(); calm.removeEventListener("change", start); mouse.removeEventListener("change", start); };
  }, [tool]);

  /* A page opened from a link starts at its top, even in the middle of a glide. */
  useEffect(function(){
    if(first.current){ first.current = false; return; }
    if(how === "POP" || window.location.hash) return;
    if(lenis.current) lenis.current.scrollTo(0, {immediate:true, force:true});
    else window.scrollTo(0, 0);
  }, [path]);
  return null;
}
