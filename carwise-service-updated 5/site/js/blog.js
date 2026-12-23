const $=id=>document.getElementById(id);
const cats=[...new Set(POSTS.map(p=>p.cat))];let cat="";
$("cats").innerHTML=['<button class="pill on" data-c="">All</button>'].concat(cats.map(c=>`<button class="pill" data-c="${c}">${c}</button>`)).join("");
function draw(){
  const q=$("bq").value.toLowerCase();
  const r=POSTS.filter(p=>(!cat||p.cat===cat)&&(p.title+p.ex).toLowerCase().includes(q));
  $("posts").innerHTML=r.length?r.map(p=>`<article class="card post" id="${p.id}"><img src="${p.img}" alt="" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${p.fb}'"><p class="tagp">${p.cat} · ${p.date}</p><h3>${p.title}</h3><p>${p.ex}</p><div class="full">${p.body.split("\n\n").map(x=>`<p>${x}</p>`).join("")}</div><br><a href="#${p.id}" class="more">Read more →</a></article>`).join(""):'<p class="muted">No articles found.</p>';
  open_();
}
function open_(){const el=document.getElementById(location.hash.slice(1));if(el&&el.classList.contains("post")){el.classList.add("open");el.querySelector(".more").textContent="Show less ↑";el.scrollIntoView({behavior:"smooth",block:"center"})}}
$("posts").addEventListener("click",e=>{const a=e.target.closest(".more");if(!a)return;e.preventDefault();const c=a.closest(".post"),o=c.classList.toggle("open");a.textContent=o?"Show less ↑":"Read more →"});
$("cats").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;document.querySelectorAll("#cats .pill").forEach(x=>x.classList.toggle("on",x===b));draw()});
$("bq").addEventListener("input",draw);window.addEventListener("hashchange",open_);draw();
