(() => {
  const R = 3958.7613, rad = d => d * Math.PI / 180;
  const hav = (a, b, c, d) => { const p = rad(c-a), q = rad(d-b);
    const h = Math.sin(p/2)**2 + Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(q/2)**2;
    return 2 * R * Math.asin(Math.sqrt(h)); };
  const centerNow = () => { const m = location.href.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || location.href.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/); return m ? [+m[1], +m[2]] : null; };

  const PHONE = /\(?\d{3}\)?[\s.\-]\d{3}[\s.\-]\d{4}/;
  const cleanAddr = s => { s = s.split(PHONE)[0]; s = s.replace(/(Open 24 hours|24 hours|Open|Closed|Closes|Opens|Permanently|Temporarily).*$/i, ""); return s.trim(); };
  const expand = lines => { const out = []; lines.forEach(t => { if (t) t.split(/[·⋅]/).forEach(x => { const v = x.trim(); if (v) out.push(v); }); }); return out; };
  const cardText = card => { if (!card) return []; let raw = [...card.querySelectorAll('.fontBodyMedium')].map(e => e.textContent); if (!raw.length) raw = (card.innerText || "").split("\n"); return expand(raw); };
  const pickAddr = parts => { const strong = parts.find(s => /\b\d{1,6}\s+[A-Za-z].*\b(st|street|ave|avenue|rd|road|blvd|dr|drive|ln|lane|way|hwy|highway|pkwy|ct|court|pl|place|ste|suite|ter|terrace|cir|circle|sq|square|trail|trl|pike|route|rte)\b/i.test(cleanAddr(s))); if (strong) return cleanAddr(strong); const weak = parts.find(s => /^\d{1,6}\s+[A-Za-z]/.test(s)); return weak ? cleanAddr(weak) : ""; };
  const pickPhone = parts => { for (const s of parts) { const m = s.match(PHONE); if (m) return m[0]; } return ""; };

  if (!window.__ORIGIN) window.__ORIGIN = centerNow();  // default until user sets exact origin
  let rows = [];

  function scan() {
    const origin = window.__ORIGIN;
    const MAX = parseFloat(document.getElementById("mds-radius").value) || 30;
    const seen = new Set(); rows = [];
    if (origin) {
      document.querySelectorAll('a[href*="/maps/place/"]').forEach(a => {
        const m = a.href.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || a.href.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (!m) return;
        const lat = +m[1], lon = +m[2];
        const name = a.getAttribute("aria-label") || decodeURIComponent((a.href.match(/place\/([^/@]+)/) || [,""])[1]).replace(/\+/g, " ");
        const key = name + lat.toFixed(5) + lon.toFixed(5);
        if (seen.has(key)) return; seen.add(key);
        const miles = +hav(origin[0], origin[1], lat, lon).toFixed(1);
        if (miles > MAX) return;
        const parts = cardText(a.closest('[role="article"]') || a.parentElement);
        rows.push({ name, miles, address: pickAddr(parts), phone: pickPhone(parts), url: a.href });
      });
      rows.sort((x, y) => x.miles - y.miles);
    }
    render(MAX);
  }

  function originLabel() {
    const o = window.__ORIGIN;
    return o ? `origin ${o[0].toFixed(4)}, ${o[1].toFixed(4)}` : "no origin set";
  }

  function render(MAX) {
    document.getElementById("mds-count").textContent = window.__ORIGIN
      ? `${rows.length} places ≤ ${MAX} mi` : "Set an origin first";
    document.getElementById("mds-origin").textContent = originLabel();
    const list = document.getElementById("mds-list");
    list.innerHTML = "";
    rows.forEach(r => {
      const a = document.createElement("a");
      a.href = r.url; a.target = "_blank"; a.rel = "noopener";
      a.style.cssText = "display:flex;gap:8px;padding:8px 10px;border-top:1px solid #eee;text-decoration:none;color:#202124";
      a.onmouseover = () => a.style.background = "#f1f7ff";
      a.onmouseout = () => a.style.background = "#fff";
      const d = document.createElement("span");
      d.textContent = r.miles + " mi";
      d.style.cssText = "color:#1a73e8;font-weight:600;min-width:52px;flex:0 0 auto";
      const info = document.createElement("span");
      const nm = document.createElement("div"); nm.textContent = r.name;
      const ad = document.createElement("div"); ad.textContent = [r.address, r.phone].filter(Boolean).join("  ·  "); ad.style.cssText = "color:#5f6368;font-size:12px";
      info.append(nm, ad);
      a.append(d, info); list.append(a);
    });
  }

  document.getElementById("mds-cpanel")?.remove();
  const p = document.createElement("div");
  p.id = "mds-cpanel";
  p.style.cssText = "position:fixed;top:70px;right:16px;width:350px;overflow:hidden;z-index:2147483647;background:#fff;border:1px solid #ccc;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.25);font:13px Roboto,Arial,sans-serif;color:#202124";
  if (window.__MDS_POS) { p.style.left = window.__MDS_POS[0] + "px"; p.style.top = window.__MDS_POS[1] + "px"; p.style.right = "auto"; }
  p.innerHTML =
    '<div id="mds-head" title="Drag to move" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:#1a73e8;color:#fff;cursor:move;user-select:none">' +
      '<b id="mds-count">—</b>' +
      '<div><button id="mds-copy" style="margin-right:6px;cursor:pointer;border:0;border-radius:6px;padding:4px 8px">Copy CSV</button>' +
      '<button id="mds-min" title="Collapse" style="margin-right:6px;cursor:pointer;border:0;border-radius:6px;padding:4px 9px">–</button>' +
      '<button id="mds-close" style="cursor:pointer;border:0;border-radius:6px;padding:4px 8px">✕</button></div>' +
    '</div>' +
    '<div id="mds-body" style="max-height:70vh;overflow:auto">' +
    '<div style="padding:8px 10px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #eee">' +
      '<button id="mds-setorigin" style="cursor:pointer;border:1px solid #1a73e8;background:#1a73e8;color:#fff;border-radius:6px;padding:5px 9px">Set origin ⟵ map</button>' +
      '<label style="color:#5f6368">Within <input id="mds-radius" type="number" value="30" min="1" style="width:56px;padding:3px 5px;border:1px solid #cfd4da;border-radius:5px"> mi</label>' +
      '<button id="mds-rescan" style="cursor:pointer;border:0;background:#eef1f5;border-radius:6px;padding:5px 9px">Rescan</button>' +
      '<div id="mds-origin" style="width:100%;color:#80868b;font-size:11px"></div>' +
    '</div>' +
    '<div id="mds-list"></div></div>';
  document.body.append(p);

  // Drag by the header
  const head = document.getElementById("mds-head");
  head.onmousedown = e => {
    if (e.target.tagName === "BUTTON") return;
    const r = p.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const move = ev => {
      const x = Math.max(0, Math.min(window.innerWidth - 60, ev.clientX - dx));
      const y = Math.max(0, Math.min(window.innerHeight - 40, ev.clientY - dy));
      p.style.left = x + "px"; p.style.top = y + "px"; p.style.right = "auto";
      window.__MDS_POS = [x, y];
    };
    const up = () => { document.removeEventListener("mousemove", move); document.removeEventListener("mouseup", up); };
    document.addEventListener("mousemove", move); document.addEventListener("mouseup", up);
    e.preventDefault();
  };
  // Collapse / expand
  const body = document.getElementById("mds-body"), minBtn = document.getElementById("mds-min");
  minBtn.onclick = () => {
    const hide = body.style.display !== "none";
    body.style.display = hide ? "none" : "block";
    minBtn.textContent = hide ? "+" : "–";
    minBtn.title = hide ? "Expand" : "Collapse";
  };

  document.getElementById("mds-close").onclick = () => p.remove();
  document.getElementById("mds-rescan").onclick = scan;
  document.getElementById("mds-setorigin").onclick = () => {
    const v = prompt("Set origin:\n• Leave blank to use the current map location (search your exact address in Maps first so it's pinned)\n• Or paste  lat, lon", "");
    if (v === null) return;
    const m = v.trim().match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
    window.__ORIGIN = m ? [parseFloat(m[1]), parseFloat(m[2])] : centerNow();
    scan();
  };
  document.getElementById("mds-copy").onclick = () => {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const csv = ["Name,Distance (mi),Address,Phone", ...rows.map(r => [q(r.name), r.miles, q(r.address), q(r.phone)].join(","))].join("\n");
    navigator.clipboard.writeText(csv).then(() => document.getElementById("mds-copy").textContent = "Copied ✓");
  };

  scan();
  return "Panel ready. Set your origin, search facilities, then Rescan.";
})();
