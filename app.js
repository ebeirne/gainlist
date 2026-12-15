(function () {
  const C = window.GAINLIST;
  const A = {}; // answers
  // Fat loss is behind a switch (config.js loseLive). While it is off the goal step is removed and everyone is a bulk.
  const LOSE = !!C.loseLive || (/^(localhost|127.0.0.1)$/.test(location.hostname) && new URLSearchParams(location.search).has("lose"));
  if (!LOSE) { const gs = document.querySelector('.step[data-step="goal"]'); if (gs) gs.remove(); }
  const steps = [...document.querySelectorAll(".step")];
  let i = 0;

  // Free, anonymous event counters (no cookies, no personal data sent).
  const LOCAL = /^(localhost|127.0.0.1)$/.test(location.hostname);
  function hit(key) {
    if (LOCAL) return;
    try { fetch(`https://abacus.jasoncameron.dev/hit/${C.counterNamespace}/${key}`, { mode: "cors", keepalive: true }).catch(() => {}); } catch (e) {}
  }
  // Which post sent them: ?p=<post id> on the bio link (optional).
  const clean = v => (v || "").replace(/[^a-z0-9]/gi, "").slice(0, 12);
  // Kept for the browser session, so a visit to the Creators or Policies page does not lose it.
  let src = clean(new URLSearchParams(location.search).get("p"));
  try { if (src) sessionStorage.setItem("gl_p", src); else src = clean(sessionStorage.getItem("gl_p")); } catch (e) {}
  hit("view"); if (src) hit("view-" + src);

  function show(n) {
    steps[i].classList.remove("active");
    i = n; steps[i].classList.add("active");
    window.scrollTo(0, 0);
    const quiz = i > 0 && i < steps.length - 1;
    prog.hidden = !quiz;
    fill.style.width = (i / (steps.length - 1)) * 100 + "%";
    if (steps[i].dataset.step === (LOSE ? "goal" : "sex") && !started) { started = true; hit("start"); }
  }
  const prog = document.getElementById("prog"), fill = document.getElementById("fill");
  let started = false;
  document.getElementById("back").addEventListener("click", () => show(Math.max(0, i - 1)));
  const next = () => show(i + 1);

  // Single-choice steps advance on tap.
  document.querySelectorAll(".choices:not(.multi)").forEach(box => {
    box.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      box.querySelectorAll("button").forEach(x => x.classList.remove("on"));
      b.classList.add("on"); A[box.dataset.field] = b.dataset.v;
      const at = i; // a second tap on the same step must not skip the next one
      setTimeout(() => { if (i === at) next(); }, 160);
    });
  });
  // Multi-choice (diet). "Eat everything" clears the rest.
  document.querySelectorAll(".choices.multi").forEach(box => {
    box.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("only")) box.querySelectorAll("button").forEach(x => x.classList.remove("on"));
      else box.querySelector(".only").classList.remove("on");
      b.classList.toggle("on");
    });
  });

  document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => {
    const g = btn.dataset.go;
    if (g === "next") return next();
    if (g === "body") {
      const age = +ageEl.value, ft = +ftEl.value, inch = +inEl.value || 0, lb = Math.round(+lbEl.value);
      const err = document.getElementById("bodyErr");
      const whole = n => Number.isInteger(n);
      if (!ageEl.value.trim() || !ftEl.value.trim() || !lbEl.value.trim()) return (err.textContent = "Fill in your age, height and weight.");
      if (!whole(age) || !whole(ft) || !whole(inch) || !(lb > 0)) return (err.textContent = "Use whole numbers: age in years, height in feet and inches, weight in pounds.");
      if (age < 18) return (err.textContent = "This plan is for adults 18 and over.");
      if (age > 80 || ft < 4 || ft > 7 || inch < 0 || inch > 11 || lb < 80 || lb > 400) return (err.textContent = "Check your numbers. Height is in feet and inches, weight is in pounds.");
      if (lose() && (lb * 703) / ((ft * 12 + inch) * (ft * 12 + inch)) < 20) return (err.textContent = "At your height and weight, losing weight is not the right goal. Gainlist will not build a fat-loss plan for you. Go back and pick Build muscle, or check your numbers.");
      err.textContent = ""; Object.assign(A, { age, hin: ft * 12 + inch, lb }); return next();
    }
    if (g === "diet") {
      const on = [...steps[i].querySelectorAll("button.on")].map(b => b.dataset.v);
      A.diet = on.length ? on : ["none"];
      // Never show a result built on a missing answer: go back to the step that is empty.
      if (!A.age || !A.hin || !A.lb) return show(steps.findIndex(x => x.contains(ageEl)));
      const gap = steps.findIndex(x => { const b = x.querySelector(".choices:not(.multi)"); return b && !A[b.dataset.field]; });
      if (gap > -1) return show(gap);
      try { sessionStorage.setItem("gl_a", JSON.stringify(A)); } catch (e) {}
      result(); return next();
    }
  }));
  const ageEl = document.getElementById("age"), ftEl = document.getElementById("ft"), inEl = document.getElementById("in"),
        lbEl = document.getElementById("lb");

  const lose = () => LOSE && A.goal === "lose";
  // Targets: Mifflin-St Jeor BMR, activity by training days, lean-bulk surplus, protein about 0.8 g per lb.
  function targets() {
    const kg = A.lb * 0.4536, cm = A.hin * 2.54;
    const bmr = 10 * kg + 6.25 * cm - 5 * A.age + (A.sex === "f" ? -161 : 5);
    const d = +A.days || 0;
    const act = d >= 6 ? 1.7 : d >= 4 ? 1.6 : d >= 2 ? 1.45 : 1.3;
    const r = x => Math.max(0.5, Math.round(x * 2) / 2);
    if (lose()) {
      // Same maths as the app (engine.ts): maintenance minus 20%, at most 500 off, never under the floor;
      // protein 0.8 g per lb, at most 180 g and 35% of calories; pace from the calorie gap itself.
      const maint = bmr * act, floor = A.sex === "f" ? 1500 : 1800;
      const cal = Math.max(floor, Math.round((maint - Math.min(maint * 0.2, 500)) / 50) * 50);
      const pro = Math.min(Math.round(A.lb * 0.8 / 5) * 5, 180, Math.floor(cal * 0.35 / 4 / 5) * 5);
      const expected = Math.max(0, maint - cal) * 7 / 3500, quick = A.lb * 0.01;
      const slow = Math.min(A.lb * 0.005, Math.max(0.25, expected * 0.5));
      const hi = Math.min(quick, Math.max(slow + 0.25, expected * 1.25));
      const lo = r(slow * 4.3);
      return { cal, pro, gain: `${lo}-${Math.max(lo, r(hi * 4.3))}` };
    }
    const surplus = A.sex === "f" ? 250 : 350;
    const cal = Math.round((bmr * act + surplus) / 50) * 50;
    const pro = Math.round(A.lb * 0.8 / 5) * 5;
    // Lean pace: about 0.25 to 0.5 percent of body weight a week (common lean-bulk guidance), as lb a month.
    const gainLo = r(A.lb * 0.0025 * 4.3), gainHi = r(A.lb * 0.005 * 4.3);
    return { cal, pro, gain: `${gainLo}-${gainHi}` };
  }

  function result() {
    const t = targets();
    document.getElementById("rCal").textContent = t.cal.toLocaleString();
    document.getElementById("rPro").textContent = t.pro;
    document.getElementById("rGain").textContent = t.gain;
    const budget = A.budget === "100" ? "$100+" : "$" + A.budget;
    document.getElementById("oBudget").textContent = budget;
    document.getElementById("rLine").textContent =
      "Those are your numbers. The hard part is hitting them every day.";
    document.getElementById("rHead").textContent = lose() ? "Your fat loss numbers, free" : "Your bulk, free";
    document.getElementById("rPace").textContent = lose() ? "lb a month, fat loss pace" : "lb a month, the lean pace";
    document.getElementById("rNote").hidden = !lose();
    document.getElementById("oPrice").textContent = C.price;
    preview(budget);
    hit("result"); if (src) hit("result-" + src);
  }

  // Their own week 1, from the same engine the app uses (preview.js). First lines shown, the rest is in the plan.
  const money = x => "$" + x.toFixed(2);
  function preview(budget) {
    const box = document.getElementById("pv"), day = document.getElementById("pvDay"), note = document.getElementById("pvNote");
    let p = null;
    try { p = window.GainlistPreview && window.GainlistPreview(Object.assign({}, A, lose() ? { goal: "lose" } : {})); } catch (e) {}
    box.hidden = day.hidden = note.hidden = !p;
    if (!p) return;
    const SHOW = 5, rows = document.getElementById("pvRows");
    rows.textContent = "";
    const row = (label, right, cls) => {
      const d = document.createElement("div"); d.className = "li" + (cls ? " " + cls : "");
      const s = document.createElement("span"); s.textContent = label;
      const b = document.createElement("b"); b.textContent = right;
      d.append(s, b); rows.append(d);
    };
    p.list.slice(0, SHOW).forEach(l => row((l.n > 1 ? l.n + " x " : "") + l.label, money(l.n * l.price)));
    const more = p.list.length - SHOW;
    if (more > 0) row("+ " + more + " more items", "in your plan", "lock");
    document.getElementById("pvHead").textContent = "Your week 1 list, priced at " + p.store;
    document.getElementById("pvTotal").textContent = money(p.week1);
    const avgRow = document.getElementById("pvAvgRow");
    avgRow.hidden = p.over || !(p.week1 > p.budget + 0.005);
    document.getElementById("pvAvg").textContent = money(p.avg) + " a week";
    const b = p.meals[0];
    day.textContent = "Day 1 breakfast: " + b.items.join(", ") + ". Lunch, snack and dinner for all 28 days are in the plan.";
    const avg = "The 4 weeks average " + money(p.avg) + " a week.";
    note.textContent =
      (p.over ? "This runs over your " + budget + " a week. It is the cheapest list we have that hits your numbers. " + avg
        : p.week1 > p.budget + 0.005 ? "Week 1 costs more because it stocks the staples. " + avg
        : avg) + " " + (p.priced
        ? "Prices: " + p.priced.replace(/\. collected/, ". Collected") + ", before tax. Your store can differ." + (p.est ? " " + p.est + " of " + p.list.length + " items use Walmart's price because we could not read " + p.store + "'s." : "")
        : p.note.replace(" Tap any price to correct it.", ""));
  }

  // Answers ride along to Stripe in client_reference_id (letters, digits, _ and - only, 200 max).
  function ref() {
    const t = targets();
    return [A.sex, A.age, A.hin, A.lb, A.train, A.days, A.pullups, A.budget, A.store, A.kitchen,
            A.diet.join("-"), "c" + t.cal, "p" + t.pro, src || "x", lose() ? "l" : "g"].join("_").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 200);
  }

  const peek = document.getElementById("peek");
  if (peek) peek.addEventListener("toggle", () => { if (peek.open && !peek.dataset.hit) { peek.dataset.hit = "1"; hit("peek"); } });

  const buy = document.getElementById("buy");
  // Creator code: filled from ?p=, or typed by someone who came without the link.
  const code = document.getElementById("code");
  if (src) code.value = src;
  buy.addEventListener("click", () => {
    src = clean(code.value) || src;
    hit("checkout"); if (src) hit("checkout-" + src);
    if (!C.stripeLink) { buy.textContent = "Opening soon"; buy.disabled = true; return; }
    // Hand the answers to the app (gainlist.app/app, same browser) so the buyer does not redo the quiz.
    try {
      const old = JSON.parse(localStorage.getItem("gainlist.v1") || "{}");
      const a = { sex: A.sex, age: A.age, hin: A.hin, lb: A.lb, train: A.train, days: A.days, pullups: A.pullups, budget: A.budget, store: A.store, kitchen: A.kitchen, diet: A.diet };
      if (lose()) a.goal = "lose";
      localStorage.setItem("gainlist.v1", JSON.stringify(Object.assign(old, { a })));
    } catch (e) {}
    const u = new URL(C.stripeLink);
    u.searchParams.set("client_reference_id", ref());
    if (A.email) u.searchParams.set("prefilled_email", A.email);
    location.href = u.toString();
  });

  document.getElementById("fBiz").textContent = C.businessName;
  const fm = document.getElementById("fMail"); fm.textContent = C.supportEmail; fm.href = "mailto:" + C.supportEmail;

  // A refresh, or coming back from Stripe or another page, lands on the result again instead of an empty quiz.
  try {
    const saved = JSON.parse(sessionStorage.getItem("gl_a") || "null");
    if (saved && saved.age && saved.hin && saved.lb && saved.store && saved.budget && saved.diet) { Object.assign(A, saved); started = true; result(); show(steps.length - 1); }
  } catch (e) {}

  // Local-only demo for making slideshow screenshots: localhost/?demo jumps to a sample result.
  if (LOCAL && new URLSearchParams(location.search).has("demo")) {
    Object.assign(A, { sex: "m", age: 20, hin: 70, lb: 140, train: "cal", days: "4", pullups: "8",
                       budget: "50", store: "walmart", kitchen: "full", diet: ["none"], email: "demo@example.com" });
    result(); show(steps.length - 1);
  }
})();
