const $=id=>document.getElementById(id);
// ---- News carousel: endless loop, always moves right ----
const track=$("track"),dots=$("dots"),news=POSTS.slice(0,5),n=news.length;
const slide=p=>`<div class="slide" style="background-image:linear-gradient(90deg,rgba(0,0,0,.85),rgba(0,0,0,.2)),url(${p.img}),url(${p.fb})"><div><span class="tagp">${p.cat} · ${p.date}</span><h3>${p.title}</h3><p>${p.ex}</p><a class="btn sm" href="blog.html#${p.id}">Read article</a></div></div>`;
track.innerHTML=[news[n-1],...news,news[0]].map(slide).join("");   // clones at both ends
dots.innerHTML=news.map((_,i)=>`<button aria-label="Slide ${i+1}" data-i="${i}"></button>`).join("");
let idx=1,lock=false,timer;
function pos(i,anim){track.style.transition=anim?"transform .6s ease":"none";track.style.transform=`translateX(-${i*100}%)`;if(!anim)void track.offsetWidth}
function move(i){if(lock)return;lock=true;idx=i;pos(idx,true);[...dots.children].forEach((d,j)=>d.classList.toggle("on",j===(idx-1+n)%n));setTimeout(()=>{lock=false},900)}
track.addEventListener("transitionend",()=>{if(idx===n+1){idx=1;pos(1,false)}else if(idx===0){idx=n;pos(n,false)}lock=false});
function auto(){clearInterval(timer);timer=setInterval(()=>move(idx+1),5000)}
$("prev").onclick=()=>{move(idx-1);auto()};$("next").onclick=()=>{move(idx+1);auto()};
dots.onclick=e=>{const b=e.target.closest("[data-i]");if(b){move(+b.dataset.i+1);auto()}};
$("carousel").onmouseenter=()=>clearInterval(timer);$("carousel").onmouseleave=auto;
pos(1,false);dots.children[0].classList.add("on");auto();

// ---- Events + countdown to the featured event ----
$("events").innerHTML=EVENTS.slice(0,3).map(evCard).join("");bindRem($("events"));
const F=EVENTS.find(e=>e.feature)||EVENTS[0];
function tick(){const ms=Math.max(0,new Date(F.start)-Date.now()),f=(v,u)=>`<div><b>${String(Math.floor(v)).padStart(2,"0")}</b><span>${u}</span></div>`;
$("count").innerHTML=f(ms/864e5,"days")+f(ms/36e5%24,"hrs")+f(ms/6e4%60,"min")+f(ms/1e3%60,"sec")}
$("nextName").textContent=F.t;tick();setInterval(tick,1000);

// ---- Car of the day ----
const day=Math.floor(Date.now()/864e5),c=D[day%D.length];
$("cotd").innerHTML=`<p class="tagp">CAR OF THE DAY</p><h3>${c[0]} ${c[1]} (${c[13]})</h3><p class="muted">${c[2]} · ${c[3]}</p><div class="mini"><div><b>${c[6]}</b><span>hp</span></div><div><b>${c[10]}s</b><span>0–100</span></div><div><b>${c[11]}</b><span>km/h</span></div></div><a class="btn sm" href="cars.html">Explore cars</a>`;

// ---- Animated stats ----
const stats=[[D.length,"Car listings (by model year)"],[new Set(D.map(r=>r[0])).size,"Brands"],[POSTS.length,"Guides & articles"],[14,"Terms explained"]];
$("stats").innerHTML=stats.map(s=>`<div><b data-n="${s[0]}">0</b><span>${s[1]}</span></div>`).join("");
new IntersectionObserver((en,ob)=>en.forEach(x=>{if(!x.isIntersecting)return;ob.disconnect();document.querySelectorAll("[data-n]").forEach(el=>{const t=+el.dataset.n;let v=0;const iv=setInterval(()=>{v+=Math.ceil(t/30);if(v>=t){v=t;clearInterval(iv)}el.textContent=v},35)})})).observe($("stats"));

// ---- Reviews ----
$("reviews").innerHTML=REVIEWS.map(r=>`<figure class="rev"><span class="stars" aria-label="${r.stars} out of 5">${"★".repeat(r.stars)}${"☆".repeat(5-r.stars)}</span><blockquote>${r.text}</blockquote><figcaption>${r.name}</figcaption></figure>`).join("")+(REVIEWS.some(r=>r.sample)?'<p class="revnote">Sample reviews</p>':"");
