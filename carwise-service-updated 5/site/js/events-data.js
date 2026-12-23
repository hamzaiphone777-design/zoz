// Events. "url" is where visitors register or buy tickets (the organizer's own page).
// Real event details come from the organizers' websites and news reports (checked 3 Dec 2026). Dates can change: always confirm on the organizer's page.
// "tag" is the small label on the card; "sample:true" marks CARWISE placeholders.
const EVENTS=[
{feature:true,img:"https://automorrowegypt.com/juvugep/uploads/2026/09/Automorrow-2026-_-GH1_3514.webp",fb:"images/art/motorshow.svg",t:"Automorrow: Egypt International Motor Show 2027",start:"2027-04-01T16:00:00+02:00",end:"2027-04-04T22:00:00+02:00",
 place:"Cairo International Convention Center, Nasr City, Cairo",
 x:"Egypt's international motor show returns for its second edition with five halls, 20,000 m², 50+ exhibitors and 150+ vehicles, covering petrol, hybrid and electric cars, SUVs, sports and luxury cars and concept cars.",
 facts:["5 halls","20,000 m²","50+ exhibitors","150+ vehicles"],
 note:"Day 1 (Thu 1 April): opening day for VIP ticket holders, 16:00–22:00. Days 2–4 (2–4 April): standard visitor tickets, 11:00–22:00 daily. Organized by Art Line ACG-ITF.",
 
 url:"https://automorrowegypt.com/visit/",cta:"Register interest / get tickets",
 cal:"https://calendar.google.com/calendar/render?action=TEMPLATE&text=Automorrow%202027%20-%20Egypt%20International%20Motor%20Show&dates=20270401/20270405&location=Cairo%20International%20Convention%20Center%20(CICC)%2C%20Nasr%20City%2C%20Cairo%2C%20Egypt&details=https%3A%2F%2Fautomorrowegypt.com"},
{tag:"Formula 1 · closest race to Egypt",img:"https://commons.wikimedia.org/wiki/Special:FilePath/Racing_Bahrain_GP2016_01.jpg?width=960",fb:"images/art/f1.svg",t:"Formula 1 Bahrain Grand Prix 2027 (season opener)",start:"2027-03-14T12:00:00+03:00",
 place:"Bahrain International Circuit, Sakhir, Bahrain",
 x:"The 2027 F1 season starts in Bahrain on 14 March. There is no Formula 1 race in Egypt: Egypt is only studying a bid and has no circuit that meets F1 standards (see the watch list below).",
 facts:["Race day: 14 March 2027","24 races in 2027"],
 note:"The 2026 Bahrain race was cancelled because of the conflict in the Middle East, so check the official calendar before you plan travel.",
 url:"https://www.formula1.com",cta:"Official F1 calendar",
 cal:"https://calendar.google.com/calendar/render?action=TEMPLATE&text=Formula%201%20Bahrain%20Grand%20Prix%202027&dates=20270314/20270315&location=Bahrain%20International%20Circuit%2C%20Sakhir&details=https%3A%2F%2Fwww.formula1.com"},
{tag:"Trade show · aftermarket & parts",img:"https://commons.wikimedia.org/wiki/Special:FilePath/Car_workshop_tools.jpg?width=960",fb:"images/art/parts.svg",t:"Autotech Egypt 2027",start:"2027-10-08T10:00:00+03:00",end:"2027-10-10T18:00:00+03:00",
 place:"Egypt International Exhibition Center (EIEC), New Cairo",
 x:"Africa's auto-aftermarket exhibition by Informa Markets: parts, tools, tyres, accessories and workshop equipment. Good for anyone interested in maintenance and car care.",
 note:"Listings give slightly different dates (8–10 October vs 10 October), so confirm on the organizer's site.",
 url:"https://www.autotechegypt.com/",cta:"Organizer's website"},
{sample:true,d:9,img:"https://commons.wikimedia.org/wiki/Special:FilePath/2015-03-03_Geneva_Motor_Show_4134.JPG?width=960",fb:"images/art/qa.svg",t:"Online Q&A: Buying your first car",place:"Live online",x:"Ask our team anything about budget, insurance and what to check."},
{sample:true,d:21,img:"https://commons.wikimedia.org/wiki/Special:FilePath/Wheel_alignment_on_a_Ford_Focus_3.jpg?width=960",fb:"images/art/workshop.svg",t:"Used-car inspection workshop",place:"Community garage",x:"Learn the 7-step inspection with a real car on the lift."},
{sample:true,d:34,img:"https://commons.wikimedia.org/wiki/Special:FilePath/Tesla_Model_3_charging_at_Caiguna_Roadhouse%2C_Western_Australia.jpg?width=960",fb:"images/art/ev.svg",t:"EV charging basics webinar",place:"Live online",x:"Home chargers, public charging and how to protect your battery."}
].map(e=>e.d?{...e,start:new Date(Date.now()+e.d*864e5).toISOString()}:e);
EVENTS.sort((a,b)=>!!b.feature-!!a.feature||new Date(a.start)-new Date(b.start));
// Things people ask about that are NOT scheduled yet. They have no date, so they are shown separately on the Events page.
const WATCH=[
{t:"Formula 1 Grand Prix in Egypt",status:"Under study, not confirmed",x:"Egypt's Ministry of Youth and Sports and the Automobile and Touring Club of Egypt have discussed hosting a Grand Prix. No race is approved or on the 2027 F1 calendar, and Egypt has no permanent circuit able to host one, so a bid would need major investment first.",src:"Source: Cairo Whispers report; F1 2027 calendar"},
{t:"Mille Miglia in Egypt (2027)",status:"Planned, date not announced",x:"The Automobile and Touring Club of Egypt says it wants to bring the classic-car Mille Miglia to Egypt for the first time in 2027, with historic cars from Europe and Arab countries. No dates or route have been published yet.",src:"Source: Egyptian press (Al Mal News, ContactCars)"}
];
function watchCard(w){return `<div class="card"><p class="tagp">${w.status}</p><h3>${w.t}</h3><p>${w.x}</p><p class="muted" style="font-size:13px;margin-top:8px">${w.src}</p></div>`}
let rem={};try{rem=JSON.parse(localStorage.getItem("rem"))||{}}catch(e){}
const saveLabel=t=>rem[t]?"★ Saved":"☆ Save event";
const LOC=(()=>{try{return{ar:"ar-EG",fr:"fr-FR"}[localStorage.getItem("lang")]||"en"}catch(e){return"en"}})();
function evCard(e){
  const d=new Date(e.start),en=e.end?new Date(e.end):null,f=x=>x.toLocaleDateString(LOC,{day:"numeric",month:"short",year:"numeric"});
  const when=en&&en.toDateString()!==d.toDateString()?`${f(d)} – ${f(en)}`:f(d);
  const more=(e.facts?`<p>${e.facts.join(", ")}</p>`:"")+(e.note?`<p>${e.note}</p>`:"");
  return `<article class="ev${e.feature?" feat":""}"><div class="evpic"><img src="${e.img}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${e.fb}'"><div class="date"><b>${d.getDate()}</b><span>${d.toLocaleString(LOC,{month:"short"})}</span></div></div>
  <div class="evb"><p class="evtag">${e.sample?"Sample event":e.tag||"Featured event"}</p><h3>${e.t}</h3><p class="evmeta">${when}<br>${e.place}</p><p>${e.x}</p>${more?`<details><summary>More details</summary>${more}</details>`:""}
  <div class="evbtn">${e.url?`<a class="btn sm" target="_blank" rel="noopener" href="${e.url}">${e.cta||"Book ticket"}</a>`:""}<button type="button" class="evsave" data-r="${e.t}">${saveLabel(e.t)}</button></div></div></article>`;
}
function bindRem(el){el.addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(!b)return;const k=b.dataset.r;rem[k]?delete rem[k]:rem[k]=1;try{localStorage.setItem("rem",JSON.stringify(rem))}catch(x){}b.textContent=saveLabel(k);el.dispatchEvent(new Event("saved"))})}
