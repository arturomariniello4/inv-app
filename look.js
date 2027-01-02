// INV look (Artu, 2 Jan 2027): the colourful pieces the screens share. A wash of colour behind the top of each tab,
// one big figure, round shortcut buttons, and a round picture for every fund and company.
// Only how things look: no data is read or changed here. Loaded before the screens; app.js supplies esc.
const ICON = {
  plan: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  chart: '<path d="M4 16l5-6 4 4 7-8"/><path d="M15 6h5v5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  coins: '<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5.5c0 1.7 3.100 3 7 3s7-1.3 7-3V6.5M5 12v5.5c0 1.7 3.100 3 7 3s7-1.3 7-3V12"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12h7M7 15h4"/>',
  layers: '<path d="M12 4l8.5 4.5L12 13 3.5 8.500z"/><path d="M4 12.500l8 4.300 8-4.300M4 16.300l8 4.200 8-4.200"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
  bank: '<path d="M4 10l8-5 8 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 19.5h16"/>',
  bars: '<path d="M9 5h6l1.5 5h-9zM4.5 13h6L12 18.5H3zM13.5 13h6l1.5 5.5h-9z"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ""}</svg>`;

// Round picture: the company's own logo, a coin for each core fund, else its initials on a fixed colour.
const COIN = { global_equity: ["globe", 0], us_equity: ["500", 1], euro_govt_3_7y: ["bank", 2], gold: ["bars", 3] };
function avatar(id, name, cls) {
  const f = typeof LOGOS !== "undefined" && LOGOS[id], c = COIN[id];
  if (c) return `<span class="av coin k${c[1]} ${cls || ""}">${ICON[c[0]] ? icon(c[0]) : `<b>${c[0]}</b>`}</span>`;
  let h = 0;
  for (const ch of String(id || name)) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const ini = esc(String(name || id).replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase());
  return `<span class="av t${h % 6} ${cls || ""}"><b>${ini}</b>${f ? `<img src="logos/${esc(f)}" alt="" onerror="this.remove()">` : ""}</span>`;
}

// Round shortcuts under the big figure: [icon, label, attribute].
function actions(list) {
  return `<div class="acts">${list.map(([ic, label, attr]) => `<button ${attr}><i>${icon(ic)}</i>${esc(label)}</button>`).join("")}</div>`;
}

// Quick jumps at the top of a long card: [id of the part, label].
function jumps(list) {
  return `<div class="jump">${list.map(([id, t]) => `<button data-jump="#${id}">${esc(t)}</button>`).join("")}</div>`;
}

// Filter chips over the move list (Buy, Sell, Wait...); a tap hides the other rows, nothing is stored.
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mfilter]");
  if (b) {
    const k = b.dataset.mfilter, root = document.getElementById("view");
    root.querySelectorAll("[data-mfilter]").forEach((x) => x.classList.toggle("on", x === b));
    root.querySelectorAll(".msec").forEach((s) => {
      let n = 0;
      s.querySelectorAll(".mrow").forEach((r) => { const show = k === "all" || r.dataset.kind === k; r.classList.toggle("hidden", !show); n += show; });
      s.classList.toggle("hidden", !n);
    });
  }
  const j = e.target.closest("[data-jump]");
  if (j) { const el = document.querySelector(j.dataset.jump); if (el) { if (window.motion) motion.glide(el); else el.scrollIntoView(); } }
});
