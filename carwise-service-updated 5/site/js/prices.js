// ---------------------------------------------------------------
// PRICES: every car links to Hatla2ee (and a Google search) so visitors see the live market price.
// OPTIONAL: if price-data.js has been filled by tools/update-prices.js, the price also appears
// on our pages / in the Car Checker automatically. If it is empty, the links are used.
// ---------------------------------------------------------------
const PRICE_SOURCE={currency:"EGP"};
const MIN_LISTINGS=3;   // don't show a price built from fewer listings than this
const money=(v,cur)=>Math.round(v).toLocaleString("en")+" "+(cur||"EGP");
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const priceKey=c=>slug(c.make)+"/"+slug(c.fam||c.model.split(" ")[0]);
async function getPrice(c){
  try{
    const row=PRICE_DATA.rows[priceKey(c)],e=row&&row[c.year];if(!e)return null;
    const ss=Object.keys(e).filter(s=>e[s]&&e[s][0]>0),n=ss.reduce((a,s)=>a+e[s][3],0);
    if(!ss.length||n<MIN_LISTINGS)return null;
    return{v:ss.reduce((a,s)=>a+e[s][0],0)/ss.length,min:Math.min(...ss.map(s=>e[s][1])),max:Math.max(...ss.map(s=>e[s][2])),n,
      cur:PRICE_DATA.currency||"EGP",src:ss.map(s=>(PRICE_DATA.sources||{})[s]||s).join(" + "),t:Date.parse(PRICE_DATA.updated)||Date.now()};
  }catch(err){return null}
}

// Marketplace links (real Egyptian marketplace: Hatla2ee) + a normal Google search for the same car.
const BRAND_SLUG={"volkswagen":"volks-wagen","mercedes-benz":"mercedes"};
function marketLinks(c){
  const b=slug(c.make),fam=c.fam||c.model.split(" ")[0];
  return{
    hatla:`https://eg.hatla2ee.com/en/car/used-prices/${BRAND_SLUG[b]||b}/${slug(fam)}`,
    search:"https://www.google.com/search?q="+encodeURIComponent(`${c.make} ${c.fam||c.model} ${c.year} used price Egypt`)
  };
}
