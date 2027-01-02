// Your buying plan (Artu, 2 Jan 2027): what to buy each month, how much, on which day, and the ticker to search on
// Trading 212. The targets ride in the encrypted moves (tg target share, sn share now); the monthly amount and the
// buying day are typed here and stay on this phone (localStorage), they are never sent anywhere.
// Loaded before moves.js. Advice only: the app never trades; you place every order.
const PLAN = { key: "inv-plan", eur: 100, day: 1 };
const planIn = (() => { try { return JSON.parse(localStorage.getItem(PLAN.key)) || {}; } catch (_) { return {}; } })();

function planSet(k, v) {
  const n = Math.round(Number(v));
  if (k === "eur" && n >= 1 && n <= 1000000) planIn.eur = n;
  else if (k === "day" && n >= 1 && n <= 28) planIn.day = n;
  else if (v === "") delete planIn[k];
  try { localStorage.setItem(PLAN.key, JSON.stringify(planIn)); } catch (_) {}
}

// One deposit split over the core: new money first fills what is furthest under its target. Whole euros that add up.
function planSplit(parts, pot, eur) {
  const need = parts.map((p) => Math.max(0, p.tg * (pot + eur) - (p.sn || 0) * pot));
  const sum = need.reduce((a, b) => a + b, 0);
  if (!sum) return parts.map(() => 0);
  const exact = need.map((x) => x / sum * eur), out = exact.map((x) => Math.floor(x + 1e-9));
  let left = eur - out.reduce((a, b) => a + b, 0);
  exact.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

// Days the euro exchanges are shut: weekends and the shared holidays (Easter by the usual calendar formula).
function planShut(d) {
  const y = d.getUTCFullYear(), md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  if ([0, 6].includes(d.getUTCDay()) || [101, 501, 1224, 1225, 1226, 1231].includes(md)) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  const easter = Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1);
  const off = Math.round((Date.UTC(y, d.getUTCMonth(), d.getUTCDate()) - easter) / 864e5);
  return off === -2 || off === 1;
}

// The next `n` buying days from today: the chosen day of each month, or the next trading day after it.
function planDates(today, day, n) {
  const out = [], t0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  for (let i = -1; out.length < n; i++) {
    const d = new Date(Date.UTC(today.getFullYear(), today.getMonth() + i, day));
    while (planShut(d)) d.setUTCDate(d.getUTCDate() + 1);
    if (d.getTime() >= t0) out.push(d);
  }
  return out;
}
const planDate = (d, y) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", ...(y ? { year: "numeric" } : {}), timeZone: "UTC" });
const planPaper = (d, pu) => !!pu && d.toISOString().slice(0, 10) < pu;

// {eur, set, dates, rows: [[move, euros]]} for the newest moves, or null when they carry no targets yet.
function planOf(d, now) {
  const parts = ((d && d.m) || []).filter((m) => m.k === "core" && m.tg != null).sort((a, b) => b.tg - a.tg);
  if (!parts.length) return null;
  const eur = planIn.eur || PLAN.eur, split = planSplit(parts, (d.pf && d.pf.g) || 0, eur);
  return { eur, set: !!planIn.eur, dates: planDates(now || new Date(), planIn.day || PLAN.day, 3), rows: parts.map((m, i) => [m, split[i]]) };
}
// One core part's line for its row and card: its euros each month and the next buying day.
function planFor(d, id) {
  const p = planOf(d), r = p && p.rows.find(([m]) => m.i === id);
  return r ? { eur: r[1], of: p.eur, set: p.set, next: p.dates[0], paper: planPaper(p.dates[0], d.pu) } : null;
}

// The buying-day checklist (Artu, 2 Jan 2027): a tick per fund once you placed the order yourself. Kept on this phone
// only, one record a month: {"2027-01": {b: {fund: euros that month}, d: {fund: 1}, p: 1 when on paper}}.
const PLAN_DONE = "inv-plan-done";
const planDone = (() => { try { return JSON.parse(localStorage.getItem(PLAN_DONE)) || {}; } catch (_) { return {}; } })();
const planSave = () => { try { localStorage.setItem(PLAN_DONE, JSON.stringify(planDone)); } catch (_) {} };
const planKey = (y, m) => new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
const planMonth = (key, style) => new Date(key + "-01T12:00:00Z").toLocaleDateString("en-GB", { month: style || "long", timeZone: "UTC" });
const planAdd = (key, n) => planKey(+key.slice(0, 4), +key.slice(5) - 1 + n);
function planDayOf(key, day) {                                  // that month's buying day
  const d = new Date(Date.UTC(+key.slice(0, 4), +key.slice(5) - 1, day));
  while (planShut(d)) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}
const planCount = (r) => { const ids = Object.keys(r.b).filter((i) => r.b[i] > 0); return [ids.filter((i) => r.d[i]).length, ids.length]; };

// This month's checklist and the line above the big figure. A late buying day (28th) stays open 5 days into the next month.
function planNow(d, now) {
  const p = planOf(d, now);
  if (!p) return null;
  const t = now || new Date(), today = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()), day = planIn.day || PLAN.day;
  const left = (x) => Math.round((x.getTime() - today) / 864e5);
  let key = planKey(t.getFullYear(), t.getMonth());
  if (left(planDayOf(planAdd(key, -1), day)) >= -5) key = planAdd(key, -1);
  const rec = planDone[key], date = planDayOf(key, day);
  const rows = p.rows.map(([m, e]) => [m, rec ? rec.b[m.i] || 0 : e, !!(rec && rec.d[m.i])]);      // the month's euros are fixed by its first tick
  const todo = rows.filter(([, e]) => e > 0), done = todo.filter(([, , y]) => y).length, all = !!todo.length && done === todo.length;
  const next = all ? planDayOf(planAdd(key, 1), day) : date;
  const n = left(next), paper = planPaper(next, d.pu) ? " · on paper" : "", name = planMonth(key);
  const head = n < 0 ? `${name} buys still open` : n === 0 ? "Today is your buying day" : `${n} ${n === 1 ? "day" : "days"} to your next buy`;
  const pill = `${n < 0 ? "since " : ""}${planDate(next)}${paper} · ${all ? name + " done" : `${done} of ${todo.length} done`}`;
  return { ...p, key, date, next, name, rows, done, of: todo.length, all, head, pill };
}

function planTick(d, id, now) {
  const p = planNow(d, now), row = p && p.rows.find(([m, e]) => m.i === id && e > 0);
  if (!row) return;
  const rec = planDone[p.key] || { b: Object.fromEntries(p.rows.map(([m, e]) => [m.i, e])), d: {}, ...(planPaper(p.date, d.pu) ? { p: 1 } : {}) };
  if (rec.d[id]) delete rec.d[id]; else rec.d[id] = 1;
  if (Object.keys(rec.d).length) planDone[p.key] = rec; else delete planDone[p.key];
  planSave();
}

// A new amount re-splits the open month; what is already ticked stays ticked.
function planResplit(d, now) {
  const p = planNow(d, now), rec = p && planDone[p.key];
  if (!rec || p.all) return;
  for (const [m, e] of planOf(d, now).rows) if (!rec.d[m.i]) rec.b[m.i] = e;
  planSave();
}

// Six months: up to four before the open one (never before your first tick), the open one, then what is ahead.
function planMonths(key) {
  const first = Object.keys(planDone).sort()[0] || key;
  let from = planAdd(key, -4);
  if (first > from) from = first < key ? first : key;
  return Array.from({ length: 6 }, (_, i) => planAdd(from, i)).map((k) => {
    const [n, of] = planDone[k] ? planCount(planDone[k]) : [0, 0];
    return { key: k, n, of, paper: !!(planDone[k] && planDone[k].p), state: of && n === of ? "kept" : n ? "part" : k < key ? "missed" : k === key ? "open" : "ahead" };
  });
}

function planBox(d) {
  const p = planNow(d);
  if (!p) return "";
  const rows = p.rows.map(([m, e, y]) => `<div class="bprow${y ? " done" : ""}"><button class="bpgo" data-move="${esc(m.i)}">${avatar(m.i, m.n)}
    <span><span class="tkbig">${esc(m.tk ? m.tk.t : m.n)}</span><span class="muted">${esc([m.n, m.tk && m.tk.x].filter(Boolean).join(" · "))}</span></span><b class="peur">€${e.toLocaleString("en-GB")}</b></button>${
    e > 0 ? `<button class="tick${y ? " y" : ""}" data-tick="${esc(m.i)}" aria-pressed="${y}" aria-label="${esc(m.n)}: order placed"><i>✓</i></button>` : '<span class="tick no" aria-hidden="true"></span>'}</div>`).join("");
  const MARK = { kept: "✓", missed: "–", open: "·", ahead: "" }, WORD = { kept: "plan kept", missed: "nothing ticked", open: "open", ahead: "ahead" };
  const months = planMonths(p.key).map((x) => `<span><i class="m-${x.state}" role="img" aria-label="${x.state === "part" ? `${x.n} of ${x.of} done` : WORD[x.state]}">${x.state === "part" ? `${x.n}/${x.of}` : MARK[x.state]}</i>${esc(planMonth(x.key, "short"))}${x.paper ? "<small>paper</small>" : ""}</span>`).join("");
  const days = p.dates.map((x) => `<li><b>${esc(planDate(x, true))}</b> <span class="muted">${planPaper(x, d.pu) ? "on paper" : "real money, once you have a salary"}</span></li>`).join("");
  const names = (once) => p.rows.filter(([m]) => m.ls && (m.ls.m === "at once") === once).map(([m]) => m.tk ? m.tk.t : m.n).join(", ");
  const once = names(true), steps = names(false);
  const opts = Array.from({ length: 28 }, (_, i) => `<option${i + 1 === (planIn.day || PLAN.day) ? " selected" : ""}>${i + 1}</option>`).join("");
  return `<section class="mbox plan"><h3>${esc(p.name)} buys <span class="pcount">${p.all ? "all done" : `${p.done} of ${p.of} done`}</span></h3>
    <div class="pin"><label>Each month <span class="peuro">€<input data-plan="eur" type="number" inputmode="numeric" min="1" step="1" value="${p.eur}"></span></label>
      <label>Buying day <select data-plan="day">${opts}</select></label></div>
    ${p.set ? "" : `<p class="muted">€${PLAN.eur} is an example. Type what you put in your growth pot each month; it stays on this phone.</p>`}
    <div class="alloc" aria-hidden="true">${p.rows.filter(([, e]) => e).map(([m, e]) => `<i class="${(avatar(m.i, m.n).match(/\bk\d/) || ["k0"])[0]}" style="flex:${e}"></i>`).join("")}</div>
    <div class="bprows">${rows}</div>
    <p class="muted pnote">${planPaper(p.date, d.pu) ? "Practice for now: tick a fund once you would have placed the order." : "Tick a fund once you placed the order yourself on Trading 212."} Ticks stay on this phone.</p>
    <h4>Months you kept the plan</h4><div class="mon">${months}</div>
    <details class="pmore"><summary>Next dates and larger sums</summary><ul class="pdays">${days}</ul>
    ${once || steps ? `<h4>A larger sum</h4><p>${once ? `At once: ${esc(once)}.` : ""} ${steps ? `In 3 monthly steps: ${esc(steps)}.` : ""}</p>` : ""}
    <p class="muted">Search the ticker on Trading 212 and place each order yourself. New money goes first to the part furthest under its target.</p></details></section>`;
}

document.addEventListener("change", (e) => {
  const el = e.target.closest && e.target.closest("[data-plan]");
  if (!el) return;
  planSet(el.dataset.plan, el.value);
  if (el.dataset.plan === "eur") planResplit(movesLatest());
  movesView();
});

// A tick redraws the plan and the figure at the top, nothing else: the filter and your place on the page stay.
document.addEventListener("click", (e) => {
  const el = e.target.closest && e.target.closest("[data-tick]");
  if (!el) return;
  const d = movesLatest(), box = document.querySelector("section.plan"), mid = document.querySelector(".hmid");
  const open = !!box.querySelector("details[open]");
  planTick(d, el.dataset.tick);
  box.outerHTML = planBox(d);
  mid.outerHTML = heroMid(d);
  if (open) document.querySelector("section.plan details").open = true;
  const again = [...document.querySelectorAll("[data-tick]")].find((x) => x.dataset.tick === el.dataset.tick);
  if (again) { again.focus({ preventScroll: true }); if (again.classList.contains("y")) again.classList.add("pop"); }
});
