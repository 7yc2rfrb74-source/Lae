// Public walking paths from OpenStreetMap: no roads, crossings, tunnels, indoor or private ways.
let spots=[],at=null,last=0,busy=false;
export const current=()=>spots;
export async function update(pos,dist,done){if(busy||Date.now()-last<30000||(at&&dist(at,pos)<150))return;busy=true;last=Date.now();
 const f='[access!~"^(private|no)$"][foot!~"^(private|no)$"][!tunnel][!indoor][!bridge]',a=`(around:400,${pos[0].toFixed(4)},${pos[1].toFixed(4)})`;
 const q=`[out:json][timeout:15];(way${a}[highway~"^(footway|pedestrian|path)$"][footway!=crossing]${f};);out geom 300;`;
 try{const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})});if(!r.ok)throw 0;
  spots=(await r.json()).elements.flatMap(w=>(w.geometry||[]).map(p=>[p.lat,p.lon]));at=pos;done(spots.length)}
 catch{done(-1)}finally{busy=false}}
