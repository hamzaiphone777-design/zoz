// Tabs for pages that hold more than one section (e.g. cars.html#compare)
(()=>{
  const panels=[...document.querySelectorAll(".panel")];
  const show=first=>{
    const el=document.getElementById(location.hash.slice(1));
    const p=(el&&el.closest(".panel"))||(first||!location.hash?panels[0]:null);
    if(!p)return;
    panels.forEach(x=>x.hidden=x!==p);
    document.querySelectorAll(".tabs a").forEach(a=>a.classList.toggle("on",a.hash==="#"+p.id));
    if(p.id==="compare"&&window.draw)window.draw();
    if(p.id==="cars"&&window.relist)window.relist();
    dispatchEvent(new CustomEvent("tab",{detail:p.id}));
    if(el===p)scrollTo(0,0);else if(el&&first)el.scrollIntoView();
  };
  addEventListener("hashchange",()=>show(false));
  show(true);
})();
