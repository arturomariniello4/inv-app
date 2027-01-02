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

function planBox(d) {
  const p = planOf(d);
  if (!p) return "";
  const rows = p.rows.map(([m, e]) => `<button class="bprow" data-move="${esc(m.i)}">${avatar(m.i, m.n)}<b class="peur">€${e.toLocaleString("en-GB")}</b>
    <span><span class="tkbig">${esc(m.tk ? m.tk.t : m.n)}</span><span class="muted">${esc([m.n, m.tk && m.tk.x].filter(Boolean).join(" · "))}</span></span><span class="chev">›</span></button>`).join("");
  const days = p.dates.map((x) => `<li><b>${esc(planDate(x, true))}</b> <span class="muted">${planPaper(x, d.pu) ? "on paper" : "real money, once you have a salary"}</span></li>`).join("");
  const names = (once) => p.rows.filter(([m]) => m.ls && (m.ls.m === "at once") === once).map(([m]) => m.tk ? m.tk.t : m.n).join(", ");
  const once = names(true), steps = names(false);
  const opts = Array.from({ length: 28 }, (_, i) => `<option${i + 1 === (planIn.day || PLAN.day) ? " selected" : ""}>${i + 1}</option>`).join("");
  return `<section class="mbox plan"><h3>Your buying plan</h3>
    <div class="pin"><label>Each month <span class="peuro">€<input data-plan="eur" type="number" inputmode="numeric" min="1" step="1" value="${p.eur}"></span></label>
      <label>Buying day <select data-plan="day">${opts}</select></label></div>
    ${p.set ? "" : `<p class="muted">€${PLAN.eur} is an example. Type what you put in your growth pot each month; it stays on this phone.</p>`}
    <div class="alloc" aria-hidden="true">${p.rows.filter(([, e]) => e).map(([m, e]) => `<i class="${(avatar(m.i, m.n).match(/\bk\d/) || ["k0"])[0]}" style="flex:${e}"></i>`).join("")}</div>
    <div class="bprows">${rows}</div>
    <h4>When</h4><ul class="pdays">${days}</ul>
    ${once || steps ? `<h4>A larger sum</h4><p>${once ? `At once: ${esc(once)}.` : ""} ${steps ? `In 3 monthly steps: ${esc(steps)}.` : ""}</p>` : ""}
    <p class="muted">Search the ticker on Trading 212 and place each order yourself. New money goes first to the part furthest under its target.</p></section>`;
}

document.addEventListener("change", (e) => {
  const el = e.target.closest && e.target.closest("[data-plan]");
  if (!el) return;
  planSet(el.dataset.plan, el.value);
  movesView();
});
