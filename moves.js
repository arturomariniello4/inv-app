// Your moves: the home screen. One Buy / Buy? / Hold / Sell / Trim / Wait / Check per instrument, each with a
// one-line why; a tap opens the full why (case for and against, how much, what would change it, evidence).
// The data (inv/moves.py, compact keys) rides inside the midday read and the evening briefing, by encrypted push,
// so only this phone can read it. Loaded before app.js, which supplies esc, bar, when, safeUrl and cache.
// Advice only: the app never trades; you place every order.
const MV = { "BUY": ["BUY", "buy"], "BUY?": ["BUY?", "buy"], "HOLD": ["HOLD", "hold"], "SELL": ["SELL", "sell"],
  "TRIM": ["TRIM", "sell"], "WAIT": ["WAIT", "wait"], "CHECK": ["CHECK", "wait"] };
const KIND = { core: "core plan", stock: "", holding: "you hold it" };

function movesLatest() {
  // newest message carrying moves (midday read, a ranking update or the evening briefing)
  const m = cache.find((x) => x.doc && x.doc.moves);
  return m ? m.doc.moves : null;
}
const mvPct = (x) => x == null ? "" : (x * 100).toFixed(0) + "%";
function mvTime(iso) {
  const d = new Date(iso || 0);
  return isNaN(d) ? "" : d.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}
function mvChip(mv, big) {
  const [label, cls] = MV[mv] || [mv, "hold"];
  return `<span class="mv mv-${cls}${big ? " big" : ""}">${esc(label)}</span>`;
}
function mvSub(m, short) {
  const bits = [];
  if (m.h != null) bits.push(`you hold ${typeof pfMoney === "function" ? pfMoney(m.h, "EUR") : m.h + " €"}`);
  else if (KIND[m.k]) bits.push(KIND[m.k]);
  if (!short && m.ro && m.k === "stock") bits.push(m.ro === "core" ? "satellite, quality company" : "satellite, speculative");
  return bits.join(" · ");
}

// One plain line for the list (Artu, 2 Jan 2027: a shorter list); the full reason stays on the card.
const MV_GUARD = { "cool-off": "Big price jump: let it cool off for a few days", "falling knife": "Falling fast with no news: let the price settle",
  "satellite room": "Good company, but no room for more single stocks yet", news: "Bad news confirmed: wait 2 days",
  spread: "Good company, but too close to what you already have" };
const MV_BROKE = [[/^red flag/, "Red flag in its official filings"], [/shareholders' money|money invested/, "No longer earns enough on its money"],
  [/sales growing/, "Sales or margins no longer hold up"], [/bad year/, "Might not survive a bad year"],
  [/diluted/, "New shares keep shrinking your part"], [/last until|pay its way/, "Could run out of cash"],
  [/into cash|make cash/, "Does not make enough cash"], [/easily/, "Too small to trade easily"], [/^base case|^expected return/, "Too little return left to expect"]];
function mvShort(m) {
  const e = m.en || {}, t = m.tg != null ? mvPct(m.tg) + " target" : "target";
  if (m.k === "core") return m.mv === "BUY" ? `Under its ${t}: buy it each month` : m.mv === "TRIM" ? `Over its ${t}: send new money elsewhere`
    : m.mv === "HOLD" ? `On its ${t}: nothing to do` : mvFirst(m.l);
  if (m.mv === "CHECK") return "Not analysed yet: hold for now";
  if (m.mv === "SELL") {
    const why = String(m.l || "").replace(/^The reason to own it broke: /, "").replace(/^fails: /, "");
    const hit = MV_BROKE.find(([re]) => re.test(why));
    return hit ? hit[1] : mvFirst(m.l);
  }
  if (m.mv === "TRIM") return "Too much of your pot in one company";
  if (m.mv === "HOLD") return "The reasons to own it still stand";
  if (m.mv === "BUY?") return e.st ? "Good company, fair moment: buy in 2 steps" : "Good company, good moment: passes every check";
  if (m.mv === "WAIT") {
    if (e.gd) return MV_GUARD[e.gd] || mvFirst(m.l);
    if (/the trend is down/.test(m.l)) return "Good company, but the price is still falling";
    if (/price is high/.test(m.l)) return "Good company, but the price is too high today";
    if (/poor entry/.test(m.l)) return "Good company, but not a good moment yet";
  }
  return mvFirst(m.l);
}
const mvFirst = (l) => String(l || "").split(/[.;:] /)[0].replace(/\.$/, "");      // any other reason: its first part

function mvRow(m) {
  const fresh = m.ch && Date.now() - new Date(m.ch.at) < 3 * 864e5;                     // changed in the last 3 days
  return `<button class="mrow" data-move="${esc(m.i)}" data-kind="${(MV[m.mv] || ["", "hold"])[1]}">${avatar(m.i, m.n)}<span>
    <div class="t"><span class="nm">${esc(m.n)}</span>${mvChip(m.mv)}</div>
    <div class="idl">${m.tk ? `<span class="tk">${esc(m.tk.t)}</span>` : ""}<span class="muted">${esc(mvSub(m, true))}</span>${fresh ? `<span class="chg">${m.ch.f ? "was " + esc(m.ch.f) : "new"}</span>` : ""}</div>
    <div class="why">${esc(mvShort(m))}</div></span></button>`;
}

// The top figure: days to the next buying day and the month's amount (plan.js), or how many moves ask for something.
function heroMid(d) {
  const p = planNow(d), todo = d.m.filter((m) => !["WAIT", "HOLD"].includes(m.mv)).length;
  return `<div class="hmid"><div class="hl">${p ? esc(p.head) : "To do"}</div>
      <b class="hbig">${p ? "€" + p.eur.toLocaleString("en-GB") : todo}</b>
      <div class="hpill">${p ? esc(p.pill) : "moves"}</div></div>`;
}

function movesView() {
  const d = movesLatest();
  if (!d) {
    view().innerHTML = bar("Your moves") + setupBanner() + `<div class="empty"><h2>Your first moves arrive with the next update</h2>
      <p class="muted">The moves are checked every hour. This page fills with what to buy, hold, sell or wait on, and why,
      as soon as a move changes (changes at night wait until 07:00), and with the midday read and the evening briefing.
      Advice only: you place every order.</p></div>`;
    return;
  }
  const by = Object.fromEntries(d.m.map((m) => [m.i, m]));
  const k = d.mk || {}, gauges = [];
  const g = (name, val, word, cls) => gauges.push(`<div class="gz ${cls}"><span>${name}</span><b>${esc(val)}</b><small>${word}</small></div>`);
  if (k.world_vs_sma200 != null) g("World vs 200-day", `${k.world_vs_sma200 >= 0 ? "+" : "−"}${Math.abs(k.world_vs_sma200 * 100).toFixed(1)}%`, k.world_vs_sma200 >= 0 ? "above" : "below", k.world_vs_sma200 >= 0 ? "good" : "bad");
  if (k.vix_close != null) g("Fear index (VIX)", k.vix_close.toFixed(1), k.vix_close < 25 ? "calm" : "nervous", k.vix_close < 25 ? "good" : "bad");
  if (k.hy_oas_chg_3m != null) g("Credit spreads", `${k.hy_oas_chg_3m >= 0 ? "+" : "−"}${Math.abs(k.hy_oas_chg_3m).toFixed(1)} pt`, k.hy_oas_chg_3m >= 1 ? "widening" : "steady", k.hy_oas_chg_3m >= 1 ? "bad" : "good");
  else if (k.hy_proxy_3m != null) g("Credit", `${k.hy_proxy_3m >= 0 ? "+" : "−"}${Math.abs(k.hy_proxy_3m * 100).toFixed(1)}%`, k.hy_proxy_3m <= -0.035 ? "stressed" : "steady", k.hy_proxy_3m <= -0.035 ? "bad" : "good");
  const mood = (d.mood && d.mood.t) || gauges.length ? `<div class="mood-box">${d.mood && d.mood.t ? `<b>${esc(d.mood.t)}</b>` : ""}
    ${d.mood && d.mood.l ? `<div>${esc(d.mood.l)}</div>` : ""}${gauges.length ? `<div class="gzs">${gauges.join("")}</div>` : ""}${k.hy_oas_chg_3m != null ? `<div class="muted fine">Credit spread data (grade A, FRED): this product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis.</div>` : ""}</div>` : "";
  const paper = d.pu ? `<p class="paper">Paper trading until ${esc(new Date(d.pu).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }))}:
    every Buy is followed in the paper portfolio first.</p>` : "";
  const tr = d.tr ? trackBox(d.tr) : "";
  const sp = d.sp ? spreadBox(d.sp) : "";
  const secs = d.s.filter(([, , ids]) => ids.length).map(([id, title, ids]) => `<section class="msec">
    <div class="msec-h"><span>${esc(title)}</span><span>${ids.length}</span></div>${ids.map((i) => by[i] ? mvRow(by[i]) : "").join("")}</section>`).join("");
  const hero = `<div class="mhead hero"><div class="hbar"><div><h1>Your moves</h1><div class="hl fineh">Checked ${esc(mvTime(d.u))}</div></div><button class="hbtn" data-go="settings" aria-label="Settings">${icon("gear")}</button></div>
    ${heroMid(d)}
    ${actions([["plan", "Plan", 'data-jump="section.plan"'], ["chart", "Prices", 'data-go="portfolio"'], ["search", "Research", 'data-go="ideas"'], ["bell", "Alerts", 'data-go="alerts"']])}</div>`;
  const kinds = [["all", "All"], ["buy", "Buy"], ["sell", "Sell"], ["hold", "Hold"], ["wait", "Wait"]].map(([k, t]) =>
    [k, t, k === "all" ? d.m.length : d.m.filter((m) => (MV[m.mv] || ["", "hold"])[1] === k).length]).filter(([, , n]) => n);
  const filter = secs ? `<div class="mfil">${kinds.map(([k, t, n]) => `<button data-mfilter="${k}" class="f-${k}${k === "all" ? " on" : ""}">${t} <i>${n}</i></button>`).join("")}</div>` : "";
  view().innerHTML = hero
    + setupBanner() + `<div class="wrap">${planBox(d)}${filter}${secs}${mood}${paper}${tr}${sp}${secs ? "" : '<p class="muted">Nothing to do today.</p>'}
    <p class="muted note">Advice only. The app never trades; you place every order.</p></div>`;
}

function moveCard(id) {
  const d = movesLatest(), m = d && d.m.find((x) => x.i === id);
  if (!m) return movesView();
  const list = (xs) => xs && xs.length ? `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="muted">Nothing found.</p>';
  const gates = (m.g || []).map(([rule, ok]) => `<div class="kv"><span>${esc(rule)}</span><span class="${ok ? "ok" : "no"}">${ok ? "yes" : "no"}</span></div>`).join("");
  const ev = (m.ev || []).map(([t, u, g, dt]) => `<li>${u ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}
    <span class="muted">${esc([g && g.length === 1 ? "grade " + g : "", dt].filter(Boolean).join(" · "))}</span></li>`).join("");
  const sub = [mvSub(m), m.sh != null ? mvPct(m.sh) + " of your growth pot" : ""].filter(Boolean).join(" · ");
  view().innerHTML = `<div class="bar"><button class="back" data-go="moves">‹ Your moves</button></div><div class="wrap">
    <div class="mtitle">${avatar(m.i, m.n, "xl")}<div><h1>${esc(m.n)}</h1><div class="muted">${esc([m.tk && m.tk.t, sub].filter(Boolean).join(" · "))}</div></div>${mvChip(m.mv, true)}</div>
    ${m.ch ? `<div class="chg">Changed: was ${esc(m.ch.f || "new")} · ${esc(when(m.ch.at))}</div>` : ""}
    ${jumps([["c-sum", "Summary"], ["c-price", "Price"], ["c-time", "Timing"], ["c-why", "Why"], ["c-size", "How much"], ["c-ev", "Evidence"]])}
    <div class="mbox" id="c-sum"><h3>In one line</h3><p>${esc(m.l)}</p></div>
    ${whyNowBox(m)}
    <div id="c-price">${typeof priceBox === "function" ? priceBox(m.i) : ""}</div>
    ${tickerBox(m)}
    <div id="c-time">${entryBox(m)}</div>
    ${newsBox(m)}
    <div id="c-why">${m.yb && m.yb.length ? `<div class="mbox"><h3>Why buy or keep</h3>${list(m.yb)}</div>` : ""}
    <div class="mbox"><h3>Why not</h3>${list(m.yn)}</div></div>
    <div class="mbox" id="c-size"><h3>How much</h3><div class="kv"><span>Size</span><b>${esc(m.ls ? (m.sz || "").split(";")[0] : (m.sz || "n/a"))}</b></div>
      ${planRows(m)}
      ${m.p ? '<div class="kv"><span>Paper first</span><span>yes, until month 3</span></div>' : ""}
      ${costRow(m)}</div>
    ${gates ? `<div class="mbox"><h3>Rules checked</h3>${gates}</div>` : ""}
    ${m.ci ? `<div class="mbox"><h3>What would change this</h3><p>${esc(m.ci)}</p></div>` : ""}
    <div class="mbox" id="c-ev"><h3>Evidence · confidence ${esc(m.c)}</h3><ul>${ev}</ul></div>
    ${m.k === "stock" ? `<button class="row" data-idea="${esc(m.i)}"><span><div class="t">Full company analysis</div>
      <div class="muted">Checks, grades, value range, statements</div></span><span class="chev">›</span></button>` : ""}
    <p class="muted note">Advice only. You place every order yourself.</p></div>`;
  view().querySelectorAll(".jump [data-jump]").forEach((b) => {                          // no shortcut to a part this move lacks
    const el = document.querySelector(b.dataset.jump);
    if (!el || !el.textContent.trim()) b.remove();
  });
}

// A core part's line of the buying plan (plan.js): its euros each month and the next buying day.
function planRows(m) {
  const p = m.k === "core" ? planFor(movesLatest(), m.i) : null;
  return !p ? "" : `<div class="kv"><span>Each month</span><b>€${p.eur} of €${p.of}${p.set ? "" : " (example)"}</b></div>
    <div class="kv"><span>Next buying day</span><b>${esc(planDate(p.next, true))}${p.paper ? " (on paper)" : ""}</b></div>`;
}

// Why now, not yesterday or tomorrow (plan step 5300): what changed since the last list, the next dated event,
// what waiting would buy. It explains timing; it never changes the move.
function whyNowBox(m) {
  const w = m.wn;
  if (!w) return "";
  const pd = w.pd ? new Date(w.pd + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  const next = (w.n || []).map(([t, u, src]) => `<li>${u ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}
    <span class="muted">${esc(src)}</span></li>`).join("");
  return `<div class="mbox whynow"><h3>Why now</h3>
    <h4>Since ${esc(pd || "the last list")}</h4><ul>${(w.s || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <h4>Next dated event</h4>${next ? `<ul>${next}</ul>` : '<p class="muted">Nothing dated in the next 3 weeks.</p>'}
    <h4>Wait or act?</h4><p>${esc(w.w)}</p></div>`;
}

// Cost against gain (Medallion step 6): a buy and a later sell, against the expected gain. Shown only when not zero.
function costRow(m) {
  const c = m.co;
  if (!c) return "";
  return `<div class="kv"><span>Trading cost</span><b class="${c.f ? "no" : ""}">${(c.t * 100).toFixed(2)}% round trip</b></div>
    <p class="muted costl">${esc(c.l)}${c.a ? " " + esc(c.a) + "." : ""}</p>`;
}

// In the news: only confirmed reports (official source, two outlets or the company's own filing). News alone never
// makes a Buy; confirmed bad news holds a Buy? back for 2 days.
function newsBox(m) {
  if (!m.nw || !m.nw.length) return "";
  const arrow = { up: "▲ ", down: "▼ " };
  const items = m.nw.map(([t, u, why, d, tone]) => `<li>${esc(arrow[tone] || "")}${u ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}
    <span class="muted">${esc([why, d].filter(Boolean).join(" · "))}</span></li>`).join("");
  return `<div class="mbox"><h3>In the news</h3><ul>${items}</ul>
    <p class="muted">Confirmed reports only. News alone never makes a Buy.</p></div>`;
}

// How to find it on Trading 212: the ticker its app shows, the listing the analysis priced, the ISIN (exact match).
function tickerBox(m) {
  const k = m.tk;
  if (!k) return "";
  const seen = k.ok === true ? "found in Trading 212's list" : k.ok === false ? "not found in Trading 212's list: search the ISIN" : "";
  return `<div class="mbox"><h3>On Trading 212</h3>
    <div class="kv"><span>Search</span><b class="tkbig">${esc(k.t)}</b></div>
    ${k.n && k.n !== m.n ? `<div class="kv"><span>Name</span><span>${esc(k.n)}</span></div>` : ""}
    ${k.x ? `<div class="kv"><span>Listing</span><span>${esc(k.x)}</span></div>` : ""}
    ${k.isin ? `<div class="kv"><span>ISIN</span><span>${esc(k.isin)}</span></div>` : ""}
    ${seen ? `<p class="muted">${esc(seen)}</p>` : ""}
    ${m.k === "core" ? '<p class="muted">The plan\'s suggested fund for this part; any similar fund you prefer works too.</p>' : ""}</div>`;
}

// The entry rules on the why card: Price, Trend and Market out of 2 each, the guards, the trigger; core: the lump-sum rule.
function entryBox(m) {
  if (m.ls) return `<div class="mbox"><h3>Timing</h3><p>Monthly money goes in every month, whatever the signals say.
    A lump sum goes in <b>${esc(m.ls.m === "at once" ? "at once" : m.ls.m === "not measured" ? "in 3 monthly steps (trend not measured yet)" : "in 3 monthly steps")}</b>: ${esc(m.ls.w)}.</p></div>`;
  const e = m.en;
  if (!e) return "";
  if (e.gd) return `<div class="mbox"><h3>Is now a good moment? Not yet</h3><p>${esc(mvShort(m))}.</p>
    ${e.tr ? `<div class="kv"><span>Re-check</span><span>${esc(e.tr)}</span></div>` : ""}</div>`;
  const NAMES = { price: "Price", trend: "Trend", market: "Market" };
  // The ring: six pieces, two each for price, trend and market; a filled piece is a point earned.
  const p = e.p || {}, pts = (k) => Math.max(0, Math.min(2, (p[k] || [0])[0]));
  const arc = (i) => {
    const k = Object.keys(NAMES)[i >> 1], on = i % 2 < pts(k), a0 = -Math.PI / 2 + i * Math.PI / 3 + 0.15, a1 = a0 + Math.PI / 3 - 0.3;
    const at = (a) => `${(66 + 54 * Math.cos(a)).toFixed(1)} ${(66 + 54 * Math.sin(a)).toFixed(1)}`;
    return `<path d="M${at(a0)}A54 54 0 0 1 ${at(a1)}" class="r-${on ? k : "off"}"/>`;
  };
  const word = e.s >= 5 ? "good" : e.s >= 3 ? "mixed" : "poor";
  const ring = `<div class="dial"><svg viewBox="0 0 132 132" role="img" aria-label="Timing score ${e.s} of 6, ${word}">${[0, 1, 2, 3, 4, 5].map(arc).join("")}
    <text x="66" y="74" class="dn">${e.s}/6</text><text x="66" y="92" class="dw">${word}</text></svg>
    <div class="dl">${Object.keys(NAMES).map((k) => `<div><i class="d-${k}"></i><span>${NAMES[k]}</span><b>${pts(k)} of 2</b></div>`).join("")}</div></div>`;
  const rows = Object.entries(p).map(([k, [, txt]]) => `<div class="erow"><span class="en">${NAMES[k]}</span>
    <span class="et">${esc(txt)}</span></div>`).join("");
  const verdict = e.s >= 5 ? "Good entry: buy" : e.s >= 3 ? "Mixed entry: buy in 2 steps" : "Poor entry: wait";
  // Ratios (P/E, EV/EBITDA, P/FCF, PEG or P/B against peers) and analysts: they move the score by a point at most.
  const sign = (p) => (p > 0 ? "+1" : p < 0 ? "−1" : "±0");
  const extra = (e.r ? `<div class="erow"><span class="en">Ratios</span><span class="et"><b>${esc(e.r[0])}</b>: ${esc(e.r[1])}</span></div>` : "")
    + (e.an ? `<div class="erow"><span class="en">Analysts</span><span class="et"><b>${sign(e.an[0])}</b>: ${esc(e.an[1])}</span></div>` : "");
  return `<div class="mbox"><h3>Is now a good moment?</h3><p class="ev">${verdict}</p>${ring}${rows}${extra}
    ${e.a ? `<p class="muted">${esc(e.a)}</p>` : ""}${e.tr ? `<div class="kv"><span>Waiting for</span><span>${esc(e.tr)}</span></div>` : ""}
    <p class="muted">5-6 buy, 3-4 buy in 2 steps, 0-2 wait. A good company still needs a fair price, an up trend and a calm market.
    Ratios move Price by a point; analysts move the score by a point at most and never turn a wait into a buy.</p></div>`;
}

// The paper track record: every Buy followed on paper from the last close, scored against the World ETF.
function trackBox(t) {
  const pc = (x) => x == null ? "" : (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(1) + "%";
  const rows = t.c.map(([n, since, r, v, open]) => `<div class="kv"><span>${esc(n)} <span class="muted">${esc(since)}${open ? "" : " · sold"}</span></span>
    <span>${esc(pc(r))} <span class="${v >= 0 ? "ok" : "no"}">(${esc(pc(v))} vs World)</span></span></div>`).join("");
  return `<details class="mbox track"><summary><b>Paper track record</b> · ${t.n} call${t.n === 1 ? "" : "s"},
    ${t.b} beat the World ETF · average ${esc(pc(t.v))} vs World</summary>${rows}
    <p class="muted">Each Buy bought on paper at the last close and compared with the World ETF over the same days.
    Early calls say little; the record counts from 30 days.</p></details>`;
}

// More: everything that is not a move, one tap away.
function moreView() {
  const row = (go, t, sub, ic) => `<button class="row" data-go="${go}"><i class="ti ti-${ic}">${icon(ic)}</i><span><div class="t">${t}</div><div class="muted">${sub}</div></span><span class="chev">›</span></button>`;
  view().innerHTML = bar("More") + `<div class="wrap">
    ${row("ideas", "Research", "Every company ranked from its filings, and the Radar", "search")}
    ${row("industries", "Industries", "Which are still early, growing or crowded", "layers")}
    ${row("reports", "Calendar and reports", "Past briefings, past days and Saturday reports", "cal")}
    ${row("settings", "Settings", "Notifications, watchlist, schedule, delivery log", "gear")}</div>`;
}

// News: the briefing, alerts and calendar under one tab, switched at the top.
function newsTabs(on) {
  const b = (go, label) => `<button data-go="${go}" class="${on === go ? "on" : ""}">${label}</button>`;
  return `<div class="newstabs">${b("today", "Today")}${b("alerts", "Alerts")}${b("reports", "Calendar")}</div>`;
}

// How spread the single stocks are (inv/spread.py, Artu 2026-12-06): sectors your kept stocks and Buy? picks cover,
// what is missing, and how many good picks the spread rule held back. The All-World ETF already holds every sector.
function spreadBox(s) {
  const regions = Object.entries(s.r || {}).map(([r, n]) => `${r} ${n}`).join(" · ");
  return `<details class="mbox spread"><summary><b>How spread</b> · ${esc(s.l.split(". ")[0].replace(/\.$/, ""))}</summary>
    ${s.m && s.m.length ? `<div class="kv"><span>Not covered yet</span><span>${esc(s.m.join(", "))}</span></div>` : ""}
    ${regions ? `<div class="kv"><span>Regions</span><span>${esc(regions)}</span></div>` : ""}
    ${s.hb ? `<div class="kv"><span>Held back by the spread rule</span><span>${s.hb}</span></div>` : ""}
    <p class="muted">At most one Buy? per sector and two per region, counting the stocks you keep, and never two that
    move almost in step. The All-World ETF already holds every sector; this keeps the picks on top of it spread.</p></details>`;
}
