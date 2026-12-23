// ---------- Glossary (learn.html) ----------
const terms = [
 ["Horsepower (hp)","A measure of engine power: how fast the car can do work. More hp usually means higher top speed and stronger acceleration.","A 100 hp car suits the city; 300+ hp is sporty."],
 ["Torque (Nm)","The twisting force the engine produces. It's the 'pull' you feel when starting off or climbing. Hp is how fast, torque is how hard.","Diesel and electric cars have strong torque."],
 ["cc (engine size)","Cubic centimeters: the total volume of the engine's cylinders. Bigger cc generally means more power but more fuel use. 1000 cc = 1.0 liter.","1600 cc = 1.6L engine."],
 ["Cylinders","Chambers where fuel burns to make power. Typical engines have 3, 4, 6 or 8. More cylinders are usually smoother and stronger.","4-cylinder is the most common."],
 ["Turbo","A turbine that forces extra air into the engine, so a small engine can produce more power.","1.5L turbo can match a 2.0L engine."],
 ["Naturally aspirated","An engine without a turbo. Simpler and often more reliable, but less power for its size.",""],
 ["0–100 km/h","The time a car takes to accelerate from standstill to 100 km/h. Lower is quicker.","Family car ≈ 10 s, sports car ≈ 4 s."],
 ["Manual vs Automatic","Manual: you change gears with a clutch. Automatic: the car shifts for you. Cars may also use CVT or dual-clutch (DCT) automatics.",""],
 ["Fuel consumption","How much fuel a car uses, shown as L/100 km. Lower is more economical.","6 L/100 km is good for a petrol car."],
 ["Odometer (km)","Shows total distance driven. A key sign of wear, but service history matters just as much.",""],
 ["kWh (electric)","Battery capacity in electric cars. Bigger kWh = more range.","60 kWh ≈ 350–400 km."],
 ["Hybrid vs PHEV","Hybrid: petrol engine plus a small battery charged by driving. PHEV: a bigger battery you can plug in to charge.",""],
 ["ABS / ESP","ABS stops wheels locking under hard braking. ESP helps keep the car stable in skids. Both are key safety features.",""],
 ["Service history","Records of past maintenance. A full history shows the car was cared for and makes resale easier.",""]
];
const gl = document.getElementById("glossary");
if (gl) {
  const draw = q => {
    const list = terms.filter(t => (t[0] + t[1]).toLowerCase().includes(q.toLowerCase()));
    gl.innerHTML = list.length ? list.map(t => `<div class="card term"><b>DEFINITION</b><h3>${t[0]}</h3><p>${t[1]}</p>${t[2] ? `<p class="ex">e.g. ${t[2]}</p>` : ""}</div>`).join("") : '<p class="muted">No terms found.</p>';
  };
  draw("");
  document.getElementById("search").addEventListener("input", e => draw(e.target.value));
}

// ---------- Car checker (checker.html) ----------
const form = document.getElementById("carForm");
if (form) {
  const $ = id => document.getElementById(id);
  const cond = $("cond"), used = $("used");
  cond.addEventListener("change", () => {
    const isNew = cond.value === "new";
    used.style.display = isNew ? "none" : "block";
    if (isNew) { $("km").value = 0; $("year").value = new Date().getFullYear(); $("owners").value = 0; }
  });

  $("cur").textContent = PRICE_SOURCE.currency; $("cur2").textContent = PRICE_SOURCE.currency;
  const dl = $("carlist"), nmOf = r => `${r[0]} ${r[1]} (${r[13]})`;
  dl.innerHTML = D.map(r => `<option value="${nmOf(r)}">`).join("");
  const picked = () => { const r = D.find(r => nmOf(r) === $("name").value.trim()); return r && { make: r[0], model: r[1], year: r[13], fuel: r[3] }; };
  // Links to the market price for the chosen car (Hatla2ee + Google). If we also have a saved price, show it.
  const updLinks = async () => {
    const c = picked(); if (!c) return;
    const yr = +$("year").value || c.year, cc = { ...c, year: yr, fam: (cars0(c) || {}).fam };
    $("plink").href = marketLinks(cc).hatla; $("glink").href = marketLinks(cc).search;
    const p = await getPrice(cc);
    $("found").textContent = p ? `Market price we found: ${money(p.v, p.cur)} (${p.src}). Leave the box empty to use it, or type your own.` : "";
  };
  const cars0 = c => { const r = D.find(r => r[0] === c.make && r[1] === c.model); const F = ["Land Cruiser","Model 3","Model Y","Atto 3","Ioniq 5","Corolla Cross","Eclipse Cross","Pajero Sport","Santa Fe","Grand Cherokee","Range Rover Sport","Tiggo 7"]; return r && { fam: F.find(f => r[1].startsWith(f)) || r[1].split(" ")[0] }; };
  $("year").addEventListener("change", updLinks);
  $("name").addEventListener("input", () => { const c = picked(); if (c) { $("fuel").value = c.fuel; $("year").value = c.year; updLinks(); } });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const isNew = cond.value === "new", km = +$("km").value, year = +$("year").value || new Date().getFullYear(), age = Math.max(0, new Date().getFullYear() - year), owners = +$("owners").value, fuel = $("fuel").value;
    let score = 100; const issues = [], todo = [], ask = [];
    const hit = (pts, msg) => { score -= pts; issues.push(msg); };

    if (!isNew) {
      const perYear = age > 0 ? km / age : km;
      if (km > 250000) hit(35, "Very high mileage (250,000+ km): major parts may be near end of life.");
      else if (km > 150000) hit(22, "High mileage (150,000+ km): expect higher repair costs.");
      else if (km > 100000) hit(12, "Mileage above 100,000 km: key wear items are likely due.");
      if (age > 12) hit(15, "Car is over 12 years old: rubber parts and electronics age even if mileage is low.");
      else if (age > 8) hit(8, "Car is over 8 years old.");
      if (perYear > 25000) hit(8, "Averages over 25,000 km/year: heavy use.");
      if (owners >= 4) hit(10, "Many previous owners (4+).");
      else if (owners >= 3) hit(5, "3 previous owners.");
      if (!$("history").checked) hit(15, "No full service history: maintenance can't be verified.");
      if ($("accident").checked) hit(20, "Past accident or repainted panels: check chassis alignment and structure.");
      if ($("lights").checked) hit(18, "Warning lights on: have the car scanned before buying.");
      if ($("leak").checked) hit(14, "Fluid leaks: could mean worn seals or gaskets.");
      if ($("noise").checked) hit(22, "Strange noises or smoke: possible serious engine or gearbox problem.");
      if ($("rust").checked) hit(15, "Rust found: can be costly and affect safety.");
      if ($("tires").checked) hit(6, "Worn or mismatched tires: budget for a new set and check alignment.");
      if ($("odo").checked) hit(20, "Suspiciously low mileage: possible odometer tampering. Verify with service records.");
      ask.push("Ask for the service book and all repair invoices.", "Check the VIN matches the registration papers.", "Do a test drive on city roads and highway, and have a mechanic inspect it.");
    } else {
      ask.push("Check the VIN, warranty terms and what the warranty covers.", "Inspect paint and panels for delivery damage before signing.", "Confirm the first service interval and the running-in advice (avoid hard driving for the first ~1,000 km).", "Make sure all keys, manuals and accessories are included.");
    }

    // Maintenance plan based on km and age (general guidance)
    const need = (cond, msg) => cond && todo.push(msg);
    if (isNew) todo.push("First service as per the manual (usually around 5,000–10,000 km or 6–12 months).");
    else {
      need(true, fuel === "Electric" ? "Check battery health (state of health report) and coolant." : "Engine oil and filter change (every 5,000–10,000 km).");
      need(true, "Brake pads, discs and brake fluid (fluid every 2 years).");
      need(km > 40000, "Tires and wheel alignment (typically 40,000–60,000 km).");
      need(km > 60000 && fuel !== "Electric", "Gearbox / transmission fluid and spark plugs or glow plugs.");
      need(km > 90000 && fuel !== "Electric", "Timing belt or chain inspection (often replaced at 90,000–120,000 km).");
      need(age > 4, "Battery test (12 V batteries last about 4–5 years).");
      need(age > 6, "Suspension (shocks, bushings) and AC service.");
      if (fuel === "Hybrid") todo.push("Hybrid battery health check.");
    }

    score = Math.max(0, Math.min(100, score));
    let cls, verdict;
    if (isNew) { score = 100; cls = "good"; verdict = "New car: strong choice. Just verify delivery details."; }
    else if (score >= 80) { cls = "good"; verdict = "Looks like a good buy. Still get an inspection."; }
    else if (score >= 55) { cls = "mid"; verdict = "Proceed with caution: negotiate the price and inspect carefully."; }
    else { cls = "bad"; verdict = "High risk: we suggest walking away or getting a full mechanical inspection first."; }

    let priceBlock = "";
    const asked = +$("asked").value;
    if (asked > 0) {
      const car = picked(), cur = PRICE_SOURCE.currency;
      let ref = +$("ref").value || 0, p = null;
      if (ref) p = { v: ref, cur, src: "the market price you entered" };
      else if (car) p = await getPrice({ ...car, year, fam: (cars0(car) || {}).fam });
      if (!p) priceBlock = `<h4>💰 Price check</h4><ul><li>We need the market price to judge the offer. Open the Hatla2ee (or Google) link in the Price check box, find what similar cars sell for, type it in "Market price", and press the button again.</li></ul>`;
      else {
        ref = p.v; let fair = ref; const notes = [];
        if (!isNew) {
          const adjKm = Math.max(-0.15, Math.min(0.10, -(km - Math.max(age, 1) * 15000) / 10000 * 0.01));
          const adjCond = score >= 80 ? 0 : score >= 55 ? -0.08 : -0.18;
          fair = ref * (1 + adjKm + adjCond);
          notes.push("We adjust the market price for the mileage you entered (compared with about 15,000 km a year) and for the condition score.");
        }
        const d = (asked - fair) / fair * 100, ad = Math.abs(d).toFixed(0);
        let pc, label, pm, tip;
        if (d < -25) { pc = "mid"; label = "Suspiciously cheap"; pm = `The offer is about ${ad}% below a fair price. That is a lot cheaper than similar cars.`; tip = "Cars far below market usually have a hidden problem (accident, odometer, papers). Ask why, and get a full inspection before paying anything."; }
        else if (d < -10) { pc = "good"; label = "Good price"; pm = `The offer is about ${ad}% below a fair price for this car.`; tip = score < 55 ? "But with the warnings above, find out why it is cheap." : "Still get it inspected before you pay."; }
        else if (d <= 10) { pc = "mid"; label = "Fair price"; pm = "The offer is close to what this car is worth."; tip = "You can still try to negotiate a little, especially if the inspection finds small issues."; }
        else if (d <= 25) { pc = "bad"; label = "A bit expensive"; pm = `The offer is about ${ad}% above a fair price.`; tip = `Negotiate: a fair price is about ${money(fair, cur)}. Use the warnings and the market price to justify it.`; }
        else { pc = "bad"; label = "Overpriced"; pm = `The offer is about ${ad}% above a fair price.`; tip = `That is well above the market. Offer around ${money(fair, cur)} or look at other cars.`; }
        const pos = Math.max(2, Math.min(98, 50 + d * 2));
        const lo = p.min ? `<div class="range"><div><b>${money(p.min, cur)}</b><span>Lowest listing</span></div><div><b>${money(ref, cur)}</b><span>Market price</span></div><div><b>${money(p.max, cur)}</b><span>Highest listing</span></div></div>` : "";
        const srcLine = p.n ? `Based on ${p.n} listings · ${p.src} · updated ${new Date(p.t).toLocaleDateString()}.` : `Market price: ${money(ref, cur)} (${p.src}).`;
        priceBlock = `<h4>💰 Price check</h4><p><strong class="${pc}">${label}.</strong> ${pm}</p>${lo}
          <div class="pmeter" title="Cheap ← → Expensive"><i style="left:${pos}%"></i></div><p class="muted" style="font-size:12px;display:flex;justify-content:space-between"><span>Cheaper</span><span>Fair</span><span>Expensive</span></p>
          <p class="muted">You were offered ${money(asked, cur)} · Market price: ${money(ref, cur)} · Fair value for this car's condition: ${money(fair, cur)}</p><p>${tip}</p>
          <ul>${notes.map(x => `<li>${x}</li>`).join("")}</ul><p class="price-note">${srcLine} A guide only: trim level and options change the real price.</p>`;
      }
    }
    const li = a => a.map(x => `<li>${x}</li>`).join("");
    const color = { good: "#2ecc71", mid: "#f4a261", bad: "#e63946" }[cls];
    const name = $("name").value.trim();
    $("result").innerHTML = `<p class="muted">${name || "Your car"} · ${isNew ? "New" : "Used"} · ${fuel}</p>
      <div class="score ${cls}">${isNew ? "New" : score + "/100"}</div>
      <div class="bar"><i style="width:${isNew ? 100 : score}%;background:${color}"></i></div>
      <p><strong class="${cls}">${verdict}</strong></p>
      ${issues.length ? `<h4>Warnings</h4><ul>${li(issues)}</ul>` : '<h4>Warnings</h4><ul><li>No issues reported.</li></ul>'}
      <h4>Maintenance to check / budget for</h4><ul>${li(todo)}</ul>
      <h4>Before you buy</h4><ul>${li(ask)}</ul>${priceBlock}`;
  });
}

// ---------- Contact form (contact.html) ----------
const cf=document.getElementById("cform");
if(cf){cf.addEventListener("submit",e=>{
  e.preventDefault();const v=id=>document.getElementById(id).value.trim();let ok=true;
  const err=(id,m)=>{document.getElementById(id+"E").textContent=m;if(m)ok=false};
  err("cn",v("cn").length<2?"Please enter your name.":"");
  err("ce",/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("ce"))?"":"Please enter a valid email.");
  err("cm",v("cm").length<10?"Message should be at least 10 characters.":"");
  if(!ok)return;
  document.getElementById("cok").textContent="✓ Thanks "+v("cn")+"! Your message was received. We'll reply within 2 working days.";cf.reset();
})}
