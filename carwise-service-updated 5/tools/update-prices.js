#!/usr/bin/env node
// Refreshes site/price-data.js with used-car prices from YallaMotor Egypt and Dubizzle Egypt.
// For every model it reads the public listing pages, keeps each listing's year + asking price, throws away
// odd outliers and stores median / lowest / highest / listing count per model, year and source.
//
//   node tools/update-prices.js                      download pages (1 request every 3 s, 3 pages per model/source)
//   node tools/update-prices.js --pages 5            read more listing pages per model
//   node tools/update-prices.js --only yalla         only one source (yalla | dubizzle)
//   node tools/update-prices.js --from-dir pages/    read pages you saved by hand, named  yalla__toyota__corolla.html
//                                                    (several pages: yalla__toyota__corolla__2.html, ...__3.html)
// Needs Node 18+. No packages. Run it on your own computer or server, e.g. once a week.
// It does NOT try to get around blocking: on 403/429 it stops that source and tells you.
const fs=require("fs"),path=require("path");
const SITE=path.join(__dirname,"..","site"),OUT=path.join(SITE,"js","price-data.js");

// ---- Where the listings are. Page 1 = url, page N = url + "?page=N". Change here if a site changes its URLs.
// {b} = brand slug, {m} = model slug. Spelling fixes per site go in the "fix" tables (key "brand" or "brand model").
const SOURCES={
  yalla:   {name:"YallaMotor Egypt",url:"https://egypt.yallamotor.com/used-cars/{b}/{m}",fix:{}},
  dubizzle:{name:"Dubizzle Egypt",  url:"https://www.dubizzle.com.eg/en/vehicles/cars-for-sale/{b}/{m}/",fix:{}}   // URL pattern NOT verified: check it in your browser
};
const MIN_PRICE=30000;

// ---- Parsers: turn page text into [{year,price}] --------------------------------------------------
const clean=html=>html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/\s+/g," ");
const num=s=>+s.replace(/,/g,"");
// YallaMotor: "Used Toyota Corolla 1.6L 2018  4  Used Toyota Corolla 1.6L 2018  950,000EGP"  (the "New ..." listings are zero-km cars: skipped)
function parseYalla(html,make,fam){
  const t=clean(html),out=[],re=/\b(Used|New)\s+([A-Za-z0-9][A-Za-z0-9 .\-+\/()]{2,80}?)\s+((?:19|20)\d{2})\b/;let m,pos=0;
  while((m=re.exec(t.slice(pos)))){
    const after=pos+m.index+m[0].length,p=/([\d,]{5,9})\s*EGP/.exec(t.slice(after,after+400));
    if(!p){pos=after;continue}
    pos=after+p.index+p[0].length;
    if(m[1]!=="Used")continue;
    if(!new RegExp(escapeRe(make.split(/[\s-]/)[0])+".*"+escapeRe(fam.split(" ")[0]),"i").test(m[2]))continue;   // other models shown on the page
    const price=num(p[1]);if(price>=MIN_PRICE)out.push({year:+m[3],price});
  }
  return out;
}
// Dubizzle: "EGP 990,000  Nissan • Sentra  Year 2026  Kilometers 3,000"
function parseDubizzle(html,make,fam){
  const t=clean(html),out=[],re=/EGP\s*([\d,]{5,9})/g;let m;const hits=[];
  while((m=re.exec(t)))hits.push({i:m.index,price:num(m[1])});
  hits.forEach((h,k)=>{
    const seg=t.slice(h.i,k+1<hits.length?hits[k+1].i:h.i+600);
    const y=/Year\s*:?\s*((?:19|20)\d{2})/.exec(seg);
    if(!y||h.price<MIN_PRICE)return;
    if(!new RegExp(escapeRe(fam.split(" ")[0]),"i").test(seg))return;
    out.push({year:+y[1],price:h.price});
  });
  return out;
}
function escapeRe(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
const PARSERS={yalla:parseYalla,dubizzle:parseDubizzle};

// ---- Stats ------------------------------------------------------------------------------------------
const median=a=>{const s=[...a].sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};
function stats(prices){
  let p=prices;
  if(p.length>=4){const md=median(p);p=p.filter(v=>v>=md*0.5&&v<=md*2)}          // drop odd listings (typos, installment prices...)
  if(!p.length)return null;
  return [Math.round(median(p)),Math.min(...p),Math.max(...p),p.length];            // [median, lowest, highest, listings]
}

// ---- Targets from the site's car list ---------------------------------------------------------------
global.localStorage={getItem(){return null},setItem(){}};
function loadCars(){const src=fs.readFileSync(path.join(SITE,"js","cars-data.js"),"utf8")+";module.exports={B};",m={exports:{}};new Function("module","exports",src)(m,m.exports);return m.exports.B}
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const FAM=["Land Cruiser","Model 3","Model Y","Atto 3","Ioniq 5","Corolla Cross","Eclipse Cross","Pajero Sport","Santa Fe","Grand Cherokee","Range Rover Sport","Tiggo 7"];
const famOf=model=>FAM.find(f=>model.startsWith(f))||model.split(" ")[0];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function main(){
  const arg=n=>process.argv.includes(n)?process.argv[process.argv.indexOf(n)+1]:null;
  const fromDir=arg("--from-dir"),pages=+(arg("--pages")||3),only=arg("--only");
  const names=Object.keys(SOURCES).filter(s=>!only||s===only);
  const targets=new Map();loadCars().forEach(r=>{const f=famOf(r[1]);targets.set(slug(r[0])+"/"+slug(f),{make:r[0],fam:f,b:slug(r[0]),m:slug(f)})});
  let old={rows:{}};try{old=JSON.parse(/PRICE_DATA=(\{.*\});?/s.exec(fs.readFileSync(OUT,"utf8"))[1])}catch(e){}
  const rows=old.rows||{},blocked=new Set(),report=[];
  for(const [key,t] of targets){
    for(const s of names){
      if(blocked.has(s))continue;
      const S=SOURCES[s],b=S.fix[t.b]||t.b,m=S.fix[t.b+" "+t.m]||t.m,listings=[];
      for(let pg=1;pg<=(fromDir?9:pages);pg++){
        let html="";
        try{
          if(fromDir){const f=path.join(fromDir,[s,t.b,t.m].join("__")+(pg>1?"__"+pg:"")+".html");if(!fs.existsSync(f))break;html=fs.readFileSync(f,"utf8")}
          else{
            const u=S.url.replace("{b}",b).replace("{m}",m)+(pg>1?"?page="+pg:"");
            const r=await fetch(u,{headers:{"User-Agent":"CarwisePriceUpdater/1.0 (contact: you@example.com)","Accept-Language":"en"}});
            if(r.status===403||r.status===429){console.error(`\n${S.name} answered ${r.status} (blocked). Skipping this source. Use --from-dir with saved pages, or ask ${S.name} for a data feed.`);blocked.add(s);break}
            if(!r.ok){if(pg===1)report.push(`${S.name}: ${key} (HTTP ${r.status})`);break}
            html=await r.text();await sleep(3000);
          }
        }catch(e){report.push(`${S.name}: ${key} (${e.message})`);break}
        const got=PARSERS[s](html,t.make,t.fam);if(!got.length)break;listings.push(...got);
      }
      const byYear={};listings.forEach(l=>(byYear[l.year]=byYear[l.year]||[]).push(l.price));
      let any=false;
      for(const y in byYear){const st=stats(byYear[y]);if(st){(rows[key]=rows[key]||{});(rows[key][y]=rows[key][y]||{})[s]=st;any=true}}
      if(any)process.stdout.write(s[0]);else if(!blocked.has(s))report.push(`${S.name}: ${key} (no listings found)`);
    }
  }
  const data={updated:new Date().toISOString().slice(0,10),currency:"EGP",sources:Object.fromEntries(names.map(s=>[s,SOURCES[s].name])),rows};
  fs.writeFileSync(OUT,"// Used-car prices from YallaMotor Egypt (y) and Dubizzle Egypt (d). Written by tools/update-prices.js.\n// rows[\"brand/model\"][year] = { yalla:[median,lowest,highest,listings], dubizzle:[...] }  (EGP)\nconst PRICE_DATA="+JSON.stringify(data)+";\n");
  console.log(`\nDone. ${Object.keys(rows).length} models have prices.${report.length?"\nProblems:\n - "+report.join("\n - "):""}`);
}
if(require.main===module)main();
module.exports={parseYalla,parseDubizzle,stats};
