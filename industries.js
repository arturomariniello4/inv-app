// Industries (Artu, 2 Jan 2027): one page per industry, with its stage and six signals, to see which are still early,
// which are starting to grow for real, and which are already crowded. Opened from More. The text comes from
// industries-data.js (made from config/industries/), so nothing is fetched. Information only.
const IND_STAGE = { lab: "Lab", trials: "Trials", departure: "Departure", rush: "Rush", settled: "Settled" };
const IND_GROUP = [["departure", "Departure"], ["stalled", "Left, then stalled"], ["trials", "Still in trials"], ["lab", "Still in the lab"], ["rush", "Rush"], ["settled", "Settled"]];
const IND_SIG = { use: "Use", customers: "Customers", cost: "Cost", rules: "Rules", money: "Money", science: "Science" };
const IND_STATE = { good: "Good", mixed: "Mixed", weak: "Weak", unknown: "Not known" };
const IND_SAY = {
  lab: ["Watch only", "There are no paying customers yet."],
  trials: ["Watch only", "It is being tried out, not bought at scale."],
  departure: ["Worth a closer look", "Use and customers are both growing. A company still has to pass your checklist, and it starts on paper."],
  stalled: ["Watch only", "It had left, but its use has fallen back. Wait until it grows again."],
  rush: ["No new entry for now", "Money and rivals are pouring in. INV does not measure yet whether prices have run too far."],
  settled: ["Normal checklist", "The industry is established, so each company is judged on its own."],
};

const indLabel = (x) => (x.stalled ? "Stalled" : IND_STAGE[x.stage]);
const indChip = (x) => `<span class="ind-chip ${x.stalled ? "stalled" : x.stage}">${indLabel(x)}</span>`;
function indGood(x) {
  const dark = x.signals.filter((s) => s.state === "unknown").length;
  return `${x.good} of ${x.signals.length} signals good${dark ? `, ${dark} not known yet` : ""}`;
}
function indTrack(x, names) {
  const at = INDUSTRIES.stages.indexOf(x.stage);
  return `<div class="ind-track${names ? " big" : ""}" aria-hidden="true">${INDUSTRIES.stages.map((s, i) =>
    `<span class="${i <= at ? "on" : ""}${i === at ? " now" : ""}"><i></i>${names ? IND_STAGE[s] : ""}</span>`).join("")}</div>`;
}
const indDay = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function industriesView() {
  const all = INDUSTRIES.list, last = all.map((x) => x.scored).sort().pop();
  const row = (x) => `<button class="ind-row" data-ind="${esc(x.id)}"><span class="ind-top"><b>${esc(x.name)}</b>${indChip(x)}</span>
    ${indTrack(x)}<span class="muted">${esc(x.what)}</span><span class="ind-n">${indGood(x)}</span></button>`;
  const groups = IND_GROUP.map(([stage, title]) => {
    const xs = all.filter((x) => (x.stalled ? "stalled" : x.stage) === stage).sort((a, b) => b.good - a.good);
    return xs.length ? `<div class="mbox"><h3>${title}</h3>${xs.map(row).join("")}</div>` : "";
  }).join("");
  view().innerHTML = `${bar("Industries", "more")}<div class="wrap">
    <p class="ind-sub">${all.length} followed · scored ${esc(indDay(last))}</p>
    <div class="mbox"><h3>How to read this</h3><p>An industry reaches <b>Departure</b> when ${INDUSTRIES.need} of 6 signals are good, with use and customers among them.</p>
      <p class="muted ind-gap">First reading, scored by hand. The rules are not yet tested on past industries.</p></div>
    ${groups}</div>`;
}

function industryView(id) {
  const x = INDUSTRIES.list.find((i) => i.id === id);
  if (!x) return industriesView();
  const [say, because] = IND_SAY[x.stalled ? "stalled" : x.stage];
  const src = (s) => (s.sources || []).map((l) => `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a>${l.grade === "trade" ? " (trade source)" : ""}`).join(" · ");
  const sig = x.signals.map((s) => `<div class="ind-sig"><div class="ind-top"><b>${IND_SIG[s.k]}</b><span class="ind-st ${esc(s.state)}">${IND_STATE[s.state]}</span></div>
    <p>${esc(s.line)}</p>${s.sources ? `<div class="muted">${src(s)}</div>` : ""}</div>`).join("");
  view().innerHTML = `<div class="bar"><button class="back" data-go="industries">‹ Industries</button></div><div class="wrap">
    <div class="ind-head"><h1>${esc(x.name)}</h1><p>${esc(x.what)}</p>${indTrack(x, true)}</div>
    <div class="mbox"><h3>${say}</h3><p>${because}</p><p class="ind-gap">${esc(x.why)}</p></div>
    <div class="mbox"><h3>Six signals</h3><p class="muted">${indGood(x)}. Use is measured by: ${esc(x.measure.charAt(0).toLowerCase() + x.measure.slice(1))}.</p>${sig}</div>
    <div class="mbox"><h3>What to watch for</h3><p><b>Next stage:</b> ${esc(x.next_stage)}</p><p class="ind-gap"><b>Proven wrong:</b> ${esc(x.proven_wrong)}</p></div>
    <div class="mbox"><h3>How you could own it</h3><p>${esc(x.own)}</p></div>
    <div class="mbox"><h3>Price heat</h3><p>Not measured yet. A good industry can still be a bad purchase if its shares have already run far ahead.</p></div>
    <p class="muted note">Scored by hand on ${esc(indDay(x.scored))}, rules not yet tested. Information only: you place every order yourself.</p></div>`;
}
