// About page: animated counters (numbers come from the real car database)
const nums={CARS:(typeof D!=="undefined"?D.length:0),BRANDS:(typeof B!=="undefined"?new Set(B.map(r=>r[0])).size:0)};
document.querySelectorAll(".stat b").forEach(el=>{
  const t=+(nums[el.dataset.n]??el.dataset.n)||0,suf=el.dataset.s||"",start=performance.now();
  const run=now=>{const k=Math.min(1,(now-start)/1200);el.textContent=Math.round(t*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(run)};
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();requestAnimationFrame(run)}}).observe(el);
});
