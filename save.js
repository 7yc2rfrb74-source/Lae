const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('animego',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('save');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function run(mode,fn){const db=await open();return new Promise((ok,no)=>{
 const t=db.transaction('save',mode),q=fn(t.objectStore('save'));
 t.oncomplete=()=>{db.close();ok(q.result)};t.onerror=t.onabort=()=>no(t.error)})}
export const load=()=>run('readonly',s=>s.get('main'));
export const store=d=>run('readwrite',s=>s.put(d,'main'));
