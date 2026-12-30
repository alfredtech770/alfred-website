/* A photo that fades in once it has arrived. Until then its frame shows a soft moving light (site.css). */
import { useState } from "react";

/* full: the original file, used when the resized one fails. */
export default function Photo({src, full, alt, style, onSize}){
  var [state, setState] = useState("");
  return <img src={src} alt={alt} loading="lazy" decoding="async" style={style} className={"al-fade" + (state ? " " + state : "")}
    ref={function(e){ if(e && !state && e.complete && e.naturalWidth){ setState("in"); if(onSize) onSize(e.naturalWidth / e.naturalHeight); } }}
    onLoad={function(e){ setState("in"); if(onSize) onSize(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight); }}
    onError={function(e){ if(full && e.currentTarget.src !== full) e.currentTarget.src = full; else setState("bad"); }}/>;
}
