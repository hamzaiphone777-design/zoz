const WHATSAPP="201205555529";
const g=id=>document.getElementById(id);
const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());g("date").min=d.toISOString().slice(0,10);
document.querySelectorAll(".pick").forEach(b=>b.onclick=()=>{g("service").value=b.dataset.s;g("book").scrollIntoView({behavior:"smooth"})});
g("bform").onsubmit=e=>{e.preventDefault();
const rows=[["Customer","name"],["Phone","phone"],["Car","car"],["Service","service"],["Location","address"],["Date","date"],["Time","time"],["Details","details"]];
const msg=["NEW CARWISE BOOKING",...rows.map(([l,i])=>l+": "+(g(i).value||"-"))].join("\n");
location.href="https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(msg)};
