const $=id=>document.getElementById(id);
const K=["make","model","body","fuel","cyl","cc","hp","nm","trans","drive","acc","top","cons","year"];
const FAM=["Land Cruiser","Model 3","Model Y","Atto 3","Ioniq 5","Corolla Cross","Eclipse Cross","Pajero Sport","Santa Fe","Grand Cherokee","Range Rover Sport","Tiggo 7"];
const cars=D.map((r,i)=>({id:i,...Object.fromEntries(K.map((k,j)=>[k,r[j]]))}));
cars.forEach(c=>{c.fam=FAM.find(f=>c.model.startsWith(f))||c.model.split(" ")[0];c.var=c.model.slice(c.fam.length).trim()||"Standard"});
const uniq=a=>[...new Set(a)],brands=uniq(cars.map(c=>c.make)).sort();
const nm=c=>`${c.make} ${c.model} (${c.year})`,nn=c=>`${c.make} ${c.model}`,ev=c=>c.fuel==="Electric";
const unit=c=>ev(c)?"kWh/100 km":"L/100 km";
const max=k=>Math.max(...cars.map(c=>c[k]));
const get=()=>{try{return JSON.parse(localStorage.getItem("cmp"))||[]}catch(e){return[]}};
const put=a=>{try{localStorage.setItem("cmp",JSON.stringify(a))}catch(e){}};
const level=c=>c.hp<100?"Modest power, fine for city use":c.hp<180?"Balanced for everyday driving":c.hp<300?"Strong performance":"Very high performance";
const eco=c=>ev(c)?(c.cons<16?"Efficient for an EV":"Average for an EV"):c.cons<5.5?"Excellent economy":c.cons<7?"Good economy":c.cons<9?"Average economy":"Thirsty";
const bar=(v,m,inv)=>`<div class="bar"><i style="width:${Math.round((inv?m/v:v/m)*100)}%;background:#e63946"></i></div>`;

// ---------- Car photos (one lookup per make + model + year, never per brand) ----------
const ph=c=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a33"/><stop offset="1" stop-color="#15151a"/></linearGradient></defs><rect width="400" height="220" fill="url(#g)"/><path d="M60 140l30-40q8-10 22-10h150q14 0 22 8l38 36q10 2 14 10v16H46v-14q2-8 14-6z" fill="#e63946" opacity=".85"/><circle cx="125" cy="158" r="20" fill="#0c0c0e"/><circle cx="285" cy="158" r="20" fill="#0c0c0e"/><text x="200" y="38" fill="#fff" font-family="Arial" font-size="20" text-anchor="middle" font-weight="bold">${esc(c.make+" "+c.fam)}</text><text x="200" y="200" fill="#aaa" font-family="Arial" font-size="13" text-anchor="middle">${c.year} · photo not found yet</text></svg>`);
function esc(t){return String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]))}
let IMG={};try{IMG=JSON.parse(localStorage.getItem("imgs3"))||{}}catch(e){}
const saveImg=()=>{try{localStorage.setItem("imgs3",JSON.stringify(IMG))}catch(e){}};
const wapi="https://en.wikipedia.org/",capi="https://commons.wikimedia.org/w/api.php";
const googleImages=c=>"https://www.google.com/search?tbm=isch&q="+encodeURIComponent(`${c.make} ${c.model} ${c.year}`);
const BAD=/logo|badge|emblem|interior|dashboard|engine|wheel|seat|steering|cockpit|detail|diagram|map|poster|brochure|advert|crash|accident|\.svg|\.gif|\.tif|\.pdf|\.webm|\.ogv/i;
// Search Wikimedia Commons for a photo of this exact car.
async function commonsPhoto(query,must){
  const url=capi+"?action=query&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch="+encodeURIComponent(query)+"&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json&origin=*";
  const j=await(await fetch(url)).json();
  const pages=Object.values((j.query&&j.query.pages)||{}).sort((a,b)=>a.index-b.index);
  const ok=pages.find(p=>{
    const t=p.title.toLowerCase(),ii=p.imageinfo&&p.imageinfo[0];
    return ii&&/^image\/(jpeg|png|webp)$/.test(ii.mime)&&!BAD.test(t)&&must.every(w=>t.includes(w));
  });
  return ok?(ok.imageinfo[0].thumburl||ok.imageinfo[0].url):"";
}
const WT={"Mercedes-Benz C200":"Mercedes-Benz C-Class","Mercedes-Benz A200":"Mercedes-Benz A-Class","Mercedes-Benz E200":"Mercedes-Benz E-Class","Mercedes-Benz GLC":"Mercedes-Benz GLC-Class","Mercedes-Benz S500":"Mercedes-Benz S-Class","BMW 320i":"BMW 3 Series","BMW 520i":"BMW 5 Series","Renault Duster":"Dacia Duster","Renault Logan":"Dacia Logan","Mini Cooper":"Mini Hatch","Mazda Mazda3":"Mazda3","Mazda Mazda6":"Mazda6","Fiat Tipo":"Fiat Tipo (2015)","Opel Corsa":"Opel Corsa","Chevrolet Cruze":"Chevrolet Cruze"};
async function wikiPhoto(c){
  const k=c.make+" "+c.fam,title=(WT[k]||k).replace(/ /g,"_");
  try{const r=await fetch(wapi+"api/rest_v1/page/summary/"+encodeURIComponent(title));
    if(r.ok){const j=await r.json();if(j.thumbnail)return j.thumbnail.source.replace(/\/\d+px-/,"/640px-")}}catch(e){}
  return "";
}
async function findPhoto(c){
  const key=`${c.make} ${c.model} ${c.year}`;
  if(IMG[key]!==undefined)return IMG[key];
  const makeW=c.make.toLowerCase().split(/[\s-]+/)[0],famW=c.fam.toLowerCase().split(" ")[0],must=[makeW,famW];
  let u="",net=true;
  try{
    u=await commonsPhoto(`${c.make} ${c.fam} ${c.year}`,must);          // this exact year
    if(!u)u=await commonsPhoto(`${c.make} ${c.fam}`,must);              // same model, any year
    if(!u)u=await wikiPhoto(c);                                         // Wikipedia article photo
  }catch(e){net=false}
  if(net){IMG[key]=u;saveImg()}
  return u;
}
function manualLink(c){
  if(typeof IMAGE_LINKS==="undefined")return "";
  return IMAGE_LINKS[`${c.make} ${c.model} ${c.year}`]||IMAGE_LINKS[`${c.make} ${c.model}`]||IMAGE_LINKS[`${c.make} ${c.fam}`]||"";
}
async function photo(c){return manualLink(c)||(await findPhoto(c))||ph(c)}
const io=new IntersectionObserver(en=>en.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);const el=x.target;photo(cars[+el.dataset.id]).then(u=>{el.src=u})}),{rootMargin:"200px"});
const lazy=root=>(root||document).querySelectorAll("img[data-id]").forEach(el=>io.observe(el));
// If an image link is broken, try the automatic lookup, then the placeholder.
document.addEventListener("error",async e=>{const el=e.target;if(el.tagName!=="IMG"||!el.dataset.id)return;const c=cars[+el.dataset.id],f=+el.dataset.f||0;
  if(f===0){el.dataset.f=1;const u=await findPhoto(c);el.src=u||ph(c)}else if(f===1){el.dataset.f=2;el.src=ph(c)}},true);

// ---------- Prices (links to Hatla2ee; shows a saved price too if price-data.js is filled) ----------
const mk=c=>marketLinks(c);
const links=c=>`<p style="margin-top:10px"><a class="btn sm" target="_blank" rel="noopener" href="${mk(c).hatla}">Live prices on Hatla2ee ↗</a> <a class="btn sm ghost" target="_blank" rel="noopener" href="${mk(c).search}">Search on Google ↗</a></p>`;
const priceBox=(p,c)=>(p?`<h3>${money(p.v,p.cur)}</h3>${p.min&&p.max?`<div class="range"><div><b>${money(p.min,p.cur)}</b><span>Lowest listing</span></div><div><b>${money(p.max,p.cur)}</b><span>Highest listing</span></div></div>`:""}<p class="price-note">Based on ${p.n} listings · ${p.src} · updated ${new Date(p.t).toLocaleDateString()}</p>`:`<h3>See live market prices</h3><p class="muted">Open Hatla2ee to see what this car sells for in Egypt right now.</p>`)+links(c);

// ---------- Search page ----------
if($("results")){
  let shown=24;
  const opt=(id,all,arr)=>{$(id).innerHTML=`<option value="">${all}</option>`+arr.map(x=>`<option>${x}</option>`).join("")};
  opt("brand","All brands",brands);opt("body","All body types",uniq(cars.map(c=>c.body)).sort());opt("fuel","All fuels",uniq(cars.map(c=>c.fuel)).sort());opt("year","All years",uniq(cars.map(c=>c.year)).sort((a,b)=>b-a));
  const list=(reset)=>{
    if(reset)shown=24;
    const q=$("q").value.toLowerCase().split(/\s+/).filter(Boolean),br=$("brand").value,b=$("body").value,f=$("fuel").value,y=$("year").value,s=get();
    const r=cars.filter(c=>q.every(w=>nm(c).toLowerCase().includes(w))&&(!br||c.make===br)&&(!b||c.body===b)&&(!f||c.fuel===f)&&(!y||c.year==y));
    $("results").innerHTML=r.length?r.slice(0,shown).map(c=>`<div class="card car"><div class="imgw"><img class="cimg" data-id="${c.id}" src="${ph(c)}" alt="${nn(c)}" loading="lazy"><span class="yr">${c.year}</span></div><h3>${nn(c)}</h3><p>${c.body} · ${c.fuel} · ${c.hp} hp</p><br><button class="btn sm" onclick="show(${c.id})">View details</button> <button class="btn sm ghost" onclick="tog(${c.id})">${s.includes(c.id)?"✓ In compare":"+ Compare"}</button></div>`).join(""):'<p class="muted">No car found. Try another name.</p>';
    $("count").textContent=`Showing ${Math.min(shown,r.length)} of ${r.length} cars`;
    $("more").style.display=r.length>shown?"inline-block":"none";
    $("cmpLink").textContent="Compare ("+s.length+") →";lazy($("results"));
  };
  window.tog=id=>{let s=get();s=s.includes(id)?s.filter(x=>x!==id):[...s,id].slice(-3);put(s);list()};
  window.show=id=>{
    const c=cars[id],e=ev(c);
    const rows=[["Model year",c.year,"Specs are for this generation. Check your exact version."],["Body type",c.body,""],["Fuel",c.fuel,""],["Cylinders",c.cyl,"Chambers that burn fuel to make power."],["Engine size",e?"— (electric motor)":c.cc+" cc ("+(c.cc/1000).toFixed(1)+"L)","Total engine volume. Bigger usually means more power and fuel use."],["Power",c.hp+" hp",level(c)],["Torque",c.nm+" Nm","The 'pull' when starting off or climbing."],["Transmission",c.trans,""],["Drivetrain",c.drive,"Which wheels receive power."],["0–100 km/h",c.acc+" s","Lower is quicker."],["Top speed",c.top+" km/h",""],["Consumption",c.cons+" "+unit(c),eco(c)]];
    $("detail").innerHTML=`<h2>${nn(c)} <span>${c.year}</span></h2><div class="dimg"><img data-id="${c.id}" src="${ph(c)}" alt="${nn(c)}"></div><p style="text-align:center;margin:-14px 0 24px"><a class="btn sm ghost" target="_blank" rel="noopener" href="${googleImages(c)}">More photos on Google Images ↗</a></p><div class="grid">${rows.map(r=>`<div class="card"><p class="muted">${r[0]}</p><h3>${r[1]}</h3><p>${r[2]}</p></div>`).join("")}<div class="card" id="pcard"><p class="muted">Average used price in Egypt (${c.year})</p><h3>Loading…</h3></div></div>
    <div class="card" style="margin-top:22px"><p>Power vs the strongest car in our list</p>${bar(c.hp,max("hp"))}<p>Top speed</p>${bar(c.top,max("top"))}<p>Acceleration (fuller bar = quicker)</p>${bar(c.acc,Math.min(...cars.map(x=>x.acc)),true)}</div>
    <p style="text-align:center"><button class="btn" onclick="tog(${c.id})">Add to compare</button></p>`;
    lazy($("detail"));getPrice(c).then(p=>{$("pcard").innerHTML=`<p class="muted">Average used price in Egypt (${c.year})</p>`+priceBox(p,c)});
    $("detail").scrollIntoView({behavior:"smooth"});
  };
  ["q","brand","body","fuel","year"].forEach(i=>$(i).addEventListener("input",()=>list(true)));
  $("more").onclick=()=>{shown+=24;list()};
  window.relist=list;list();
}

// ---------- Compare page ----------
if($("cmpTable")){
  let path=[];
  const addCar=id=>{const s=get();if(s.length>=3||s.includes(id))return;put([...s,id]);path=[];$("find").value="";draw()};
  const fams=b=>uniq(cars.filter(c=>c.make===b).map(c=>c.fam));
  const vlist=(b,f)=>uniq(cars.filter(c=>c.make===b&&c.fam===f).map(c=>c.var));
  const ylist=(b,f,v)=>cars.filter(c=>c.make===b&&c.fam===f&&c.var===v).sort((a,z)=>z.year-a.year);
  const sugg=()=>{
    const w=$("find").value.toLowerCase().split(/\s+/).filter(Boolean),s=get();
    const m=w.length?cars.filter(c=>!s.includes(c.id)&&w.every(x=>nm(c).toLowerCase().includes(x))).slice(0,8):[];
    $("sugg").innerHTML=w.length?(m.length?m.map(c=>`<button class="pill" data-id="${c.id}">${nm(c)} <small>${c.body} · ${c.hp} hp</small></button>`).join(""):'<span class="muted">No match</span>'):"";
  };
  const browse=()=>{
    const s=get(),[b,f,v]=path;
    let h='<div class="crumbs"><a data-l="0">All brands</a>'+path.map((p,i)=>i<path.length-1?` › <a data-l="${i+1}">${p}</a>`:` › <b>${p}</b>`).join("")+'</div><div class="pills">';
    const pill=(l,x)=>`<button class="pill" data-l="${l}" data-v="${x}">${x}</button>`;
    if(!b)h+=brands.map(x=>pill(0,x)).join("");
    else if(!f)h+=fams(b).map(x=>pill(1,x)).join("");
    else if(v===undefined)h+=vlist(b,f).map(x=>pill(2,x)).join("");
    else h+=ylist(b,f,v).map(c=>`<button class="pill" data-id="${c.id}" ${s.includes(c.id)?"disabled":""}>${c.year} <small>${c.hp} hp</small></button>`).join("");
    $("browse").innerHTML=h+"</div>";
  };
  const step=()=>{
    if(path.length===1&&fams(path[0]).length===1)path.push(fams(path[0])[0]);
    if(path.length===2&&vlist(path[0],path[1]).length===1)path.push(vlist(path[0],path[1])[0]);
    browse();
  };
  $("browse").addEventListener("click",e=>{
    const a=e.target.closest("[data-l],[data-id]");if(!a)return;
    if(a.dataset.id)return addCar(+a.dataset.id);
    if(a.tagName==="A")path=path.slice(0,+a.dataset.l);else path=[...path.slice(0,+a.dataset.l),a.dataset.v];
    step();
  });
  $("sugg").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)addCar(+b.dataset.id)});
  $("find").addEventListener("input",sugg);
  $("find").addEventListener("keydown",e=>{if(e.key==="Enter"){const b=$("sugg").querySelector("[data-id]");if(b)addCar(+b.dataset.id)}});
  const draw=()=>{
    const s=get(),sel=s.map(i=>cars[i]);
    $("chips").innerHTML=sel.length?sel.map(c=>`<div class="chip"><img data-id="${c.id}" src="${ph(c)}" alt=""><span>${nm(c)}</span><button title="Remove" aria-label="Remove ${nm(c)}" onclick="rm(${c.id})">✕</button></div>`).join("")+`<button class="btn ghost sm" onclick="put([]);draw()">Clear all</button>`:'<p class="muted">No cars selected yet. Add one below.</p>';
    lazy($("chips"));
    $("picker").style.display=s.length>=3?"none":"block";
    $("full").style.display=s.length>=3?"block":"none";
    sugg();browse();
    if(sel.length<2){$("cmpTable").innerHTML='<p class="muted" style="text-align:center">Add at least two cars to compare.</p>';$("summary").innerHTML="";return}
    const mix=sel.some(ev)&&sel.some(c=>!ev(c));
    const best=(k,dir)=>{const v=sel.map(c=>c[k]),t=dir>0?Math.max(...v):Math.min(...v);return v.filter(x=>x===t).length===sel.length?null:t};
    const R=[["Model year",c=>c.year],["Body",c=>c.body],["Fuel",c=>c.fuel],["Cylinders",c=>c.cyl],["Engine size",c=>ev(c)?"Electric":c.cc+" cc"],["Power",c=>c.hp+" hp","hp",1],["Torque",c=>c.nm+" Nm","nm",1],["Transmission",c=>c.trans],["Drivetrain",c=>c.drive],["0–100 km/h",c=>c.acc+" s","acc",-1],["Top speed",c=>c.top+" km/h","top",1],["Consumption",c=>c.cons+" "+unit(c),"cons",mix?0:-1],["Avg. market price",c=>`<span data-p="${c.id}">…</span>`]];
    $("cmpTable").innerHTML='<div class="tbl"><table><tr><th></th>'+sel.map(c=>`<th>${nm(c)}</th>`).join("")+'</tr>'+R.map(r=>{const b=r[2]&&r[3]?best(r[2],r[3]):null;return`<tr><td>${r[0]}</td>`+sel.map(c=>`<td class="${b!==null&&c[r[2]]===b?"good":""}">${r[1](c)}${b!==null&&c[r[2]]===b?" ✓":""}</td>`).join("")+"</tr>"}).join("")+"</table></div>";
    sel.forEach(c=>getPrice(c).then(p=>document.querySelectorAll(`[data-p="${c.id}"]`).forEach(el=>el.innerHTML=p?money(p.v,p.cur):`<a href="${mk(c).hatla}" target="_blank" rel="noopener" style="color:#e63946">Check prices ↗</a>`)));
    const top=(k,d)=>nm(sel.reduce((a,c)=>(d>0?c[k]>a[k]:c[k]<a[k])?c:a));
    $("summary").innerHTML=`<h3>🏁 Quick verdict</h3><ul><li>Most powerful: <b>${top("hp",1)}</b></li><li>Quickest 0–100: <b>${top("acc",-1)}</b></li><li>Highest top speed: <b>${top("top",1)}</b></li>${mix?"<li>Fuel and electric consumption use different units, so they aren't ranked.</li>":`<li>Most economical: <b>${top("cons",-1)}</b></li>`}</ul><p class="muted">✓ marks the best value in each row. Specs are approximate. Price links open the Hatla2ee marketplace.</p>`;
  };
  window.rm=id=>{put(get().filter(x=>x!==id));draw()};
  window.draw=draw;
  draw();
}
