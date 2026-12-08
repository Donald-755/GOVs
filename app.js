/* GOVS Study Guide – App-Logik (Vanilla JS, keine Abhängigkeiten) */
(() => {
  "use strict";

  // ---------- Helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $("#view");
  const ORDER = [...GOVS].sort((a, b) => a.staat.localeCompare(b.staat, "en"));      // alphabetisch nach Staat
  const byId = Object.fromEntries(GOVS.map(g => [g.id, g]));
  const TOTAL = GOVS.length;
  const NSTATES = GOVS.filter(g => g.typ === "staat").length;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const localDay = (offset = 0) => { const d = new Date(Date.now() + offset * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const today = () => localDay(0);
  const yesterday = () => localDay(-1);
  const fmtTime = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  const MONATE = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
  const fmtDate = s => { const [y, m, d] = String(s).split("-"); return d ? `${d}.${m}.${y}` : m ? `${MONATE[+m - 1]} ${y}` : y; };
  // Amtsantritt in der Zukunft? (Monatsangabe gilt bis Monatsende als „noch nicht im Amt“)
  const isFuture = g => { const s = g.seit; if (s.length === 10) return today() < s; const [y, m] = s.split("-").map(Number); const nx = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; return today().slice(0, 7) < nx; };
  const startYear = g => +g.seit.slice(0, 4);
  const partyClass = g => g.partei === "D" ? "D" : g.partei === "R" ? "R" : "O";
  const partyName = p => (PARTEIEN[p] || { name: p }).name;
  const regionOf = id => REGIONEN.find(r => r.id === id);
  const regionLabel = id => regionOf(id).name;
  const neighbors = g => GOVS.filter(x => x !== g && Math.max(Math.abs(x.grid[0] - g.grid[0]), Math.abs(x.grid[1] - g.grid[1])) <= 1);
  let timers = [];
  const clearTimers = () => { timers.forEach(clearInterval); timers = []; };

  // ---------- Piktogramme (SVG, Farbe folgt dem Text) ----------
  const ICON = {
    backup: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h13l3 3v15H4z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 3v6h8V3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><rect x="7.5" y="13" width="9" height="8" fill="currentColor"/></svg>`,
    stats: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/><rect x="4.5" y="12" width="4" height="7" fill="currentColor"/><rect x="10" y="5" width="4" height="14" fill="currentColor"/><rect x="15.5" y="9" width="4" height="10" fill="currentColor"/></svg>`,
    reset: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/><path d="M4 3v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="miter" stroke-linecap="square"/></svg>`,
    map: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="5.5" height="5.5" fill="currentColor"/><rect x="9.25" y="4" width="5.5" height="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="16" y="4" width="5.5" height="5.5" fill="currentColor"/><rect x="2.5" y="11" width="5.5" height="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="9.25" y="11" width="5.5" height="5.5" fill="currentColor"/><rect x="9.25" y="18" width="5.5" height="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>`,
    dome: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v3" stroke="currentColor" stroke-width="2.4"/><path d="M5 13a7 7 0 0 1 14 0z" fill="currentColor"/><path d="M3 21h18M5 13h14" stroke="currentColor" stroke-width="2.4"/><path d="M7 14v6M12 14v6M17 14v6" stroke="currentColor" stroke-width="2.2"/></svg>`
  };

  // ---------- Lernthemen ----------
  // gov = Gouverneure, cap = Hauptstädte (eigener Fortschritt)
  const TOPICS = { gov: { label: "Gouverneure", short: "Gouverneure", ico: "★" }, cap: { label: "Hauptstädte", short: "Hauptstädte", ico: ICON.dome } };

  // ---------- Persistenz ----------
  const KEY = "govs-study-v1";
  const defaultState = () => ({
    cards: { gov: {}, cap: {} },            // topic -> id -> { box: 0..5, ok, no, last, errs }
    conf: { gov: {}, cap: {} },             // topic -> id -> { verwechselte Antwort: Anzahl }
    quiz: { answered: 0, correct: 0, best: 0, rounds: 0, perfect: 0 },
    drill: { perfect: 0, done: 0 },
    match: { played: 0, perfect: 0 },
    marathon: { finished: 0, perfect: 0, best: {} },
    chain: { best: {}, completed: 0 },
    streak: { count: 0, last: null, max: 0 },
    badges: {},
    qstats: {},
    settings: { topic: "gov", regions: [], weak: false, party: "", cardDir: { gov: "s2g", cap: "s2c" }, matchSize: 5, hints: true,
      qtypes: ["s2g", "g2s", "fact", "party"], maraMode: "run", maraOrder: "alpha", mapColor: "party" }
  });
  function hydrate(obj) {
    const d = defaultState();
    const o = obj || {};
    const s = Object.assign(d, o);
    for (const k of ["quiz", "drill", "match", "marathon", "chain", "streak", "settings"]) s[k] = Object.assign(defaultState()[k], o[k] || {});
    s.settings.cardDir = Object.assign(defaultState().settings.cardDir, (o.settings || {}).cardDir || {});
    for (const k of ["cards", "conf"]) s[k] = { gov: (o[k] && o[k].gov) || {}, cap: (o[k] && o[k].cap) || {} };
    s.badges = (o.badges && typeof o.badges === "object") ? o.badges : {};
    s.qstats = (o.qstats && typeof o.qstats === "object") ? o.qstats : {};
    if (!Array.isArray(s.settings.regions)) s.settings.regions = [];
    if (!Array.isArray(s.settings.qtypes) || !s.settings.qtypes.length) s.settings.qtypes = defaultState().settings.qtypes;
    return s;
  }
  let state;
  try { state = hydrate(JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { state = defaultState(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
  const topic = () => state.settings.topic === "cap" ? "cap" : "gov";

  const card = (t, id) => state.cards[t][id] || (state.cards[t][id] = { box: 0, ok: 0, no: 0, last: 0 });
  const boxOf = (id, t = topic()) => (state.cards[t][id] ? state.cards[t][id].box : 0);

  function touchStreak() {
    const t = today();
    if (state.streak.last === t) return;
    state.streak.count = state.streak.last === yesterday() ? state.streak.count + 1 : 1;
    state.streak.last = t;
    state.streak.max = Math.max(state.streak.max || 0, state.streak.count);
  }
  // Fehler protokollieren: Art des Fehlers und Verwechslungen
  function logMiss(t, id, type, confused) {
    const c = card(t, id);
    c.errs = c.errs || {};
    c.errs[type] = (c.errs[type] || 0) + 1;
    if (confused && confused !== answerLabel(t, byId[id])) {
      const m = state.conf[t][id] || (state.conf[t][id] = {});
      m[confused] = (m[confused] || 0) + 1;
    }
  }
  function grade(t, id, ok) {
    const c = card(t, id);
    if (ok) { c.box = Math.min(5, c.box + 1); c.ok++; }
    else { c.box = 1; c.no++; }
    c.last = Date.now();
    touchStreak(); save(); checkBadges();
  }
  const answerLabel = (t, g) => t === "cap" ? g.hauptstadt : g.name;
  // Beschriftung -> Eintrag (für Verwechslungen)
  const findByLabel = lbl => GOVS.find(g => g.name === lbl || g.hauptstadt === lbl || g.staat === lbl);

  // ---------- Abzeichen ----------
  const reviewed = () => ["gov", "cap"].reduce((s, t) => s + Object.values(state.cards[t]).reduce((a, c) => a + c.ok + c.no, 0), 0);
  const masteredCount = (t = "gov") => GOVS.filter(g => boxOf(g.id, t) >= 4).length;
  const level5 = () => GOVS.filter(g => boxOf(g.id, "gov") >= 5).length;
  const regionsMastered = () => REGIONEN.filter(r => GOVS.filter(g => g.region === r.id).every(g => boxOf(g.id, "gov") >= 4)).length;
  const chainBest = () => Math.max(0, ...Object.values(state.chain.best || {}));
  const maraBestAll = () => { const v = Object.entries(state.marathon.best || {}).filter(([k]) => k.endsWith("|all")).map(([, v]) => v); return v.length ? Math.min(...v) : 0; };
  const TIERS = ["", "Bronze", "Silber", "Gold"];
  const BADGES = [
    { id: "cards", m: "▣", name: "Fleißig", unit: "Antworten insgesamt", v: () => reviewed(), t: [50, 250, 1000] },
    { id: "mastered", m: "★", name: "Gouverneurs-Kenner", unit: "Gouverneure sicher (Level 4+)", v: () => masteredCount("gov"), t: [15, 30, TOTAL] },
    { id: "masters", m: "V", name: "Meisterklasse", unit: "Gouverneure auf Level 5", v: level5, t: [10, 28, TOTAL] },
    { id: "regions", m: "Rg", name: "Regionen komplett", unit: "Regionen komplett sicher", v: regionsMastered, t: [1, 3, REGIONEN.length] },
    { id: "caps", m: "⌂", name: "Hauptstadt-Profi", unit: "Hauptstädte sicher (Level 4+)", v: () => masteredCount("cap"), t: [15, 30, TOTAL] },
    { id: "quiz", m: "?", name: "Quizmaster", unit: "Quizfragen beantwortet", v: () => state.quiz.answered, t: [50, 250, 1000] },
    { id: "perfect", m: "10", name: "Volltreffer", unit: "Quiz-Runden mit 10/10", v: () => state.quiz.perfect || 0, t: [1, 5, 20] },
    { id: "match", m: "⇄", name: "Zuordner", unit: "perfekte Zuordnen-Runden", v: () => state.match.perfect, t: [3, 10, 30] },
    { id: "mara", m: "»", name: "Marathon", unit: "Marathons beendet", v: () => state.marathon.finished, t: [1, 5, 15] },
    { id: "maraP", m: "M★", name: "Fehlerfrei", unit: `Alle ${TOTAL} im Marathon ohne Fehler`,
      tier: () => { const b = maraBestAll(); return !b ? 0 : b < 300000 ? 3 : b < 480000 ? 2 : 1; },
      tiersText: ["fehlerfrei geschafft", "fehlerfrei unter 8:00", "fehlerfrei unter 5:00"],
      show: () => maraBestAll() ? `Rekord ${fmtTime(maraBestAll())}` : "noch kein Lauf" },
    { id: "chain", m: "↻", name: "Kettenglied", unit: "längste Kette am Stück", v: chainBest, t: [10, 28, TOTAL] },
    { id: "drill", m: "✗", name: "Fehler-Bezwinger", unit: "Einzeltrainings ohne Fehler", v: () => state.drill.perfect || 0, t: [1, 10, 30] },
    { id: "streak", m: "T", name: "Disziplin", unit: "Tage-Serie (Rekord)", v: () => state.streak.max || 0, t: [7, 30, 100] }
  ];
  const tierOf = b => b.tier ? b.tier() : b.t.filter(x => b.v() >= x).length;
  function badgeProgress(b) {
    if (b.show) return b.show();
    const v = b.v(), t = tierOf(b);
    return t >= 3 ? `${v} · max` : `${v}/${b.t[t]}`;
  }
  function checkBadges(silent) {
    const ups = [];
    BADGES.forEach(b => {
      const t = tierOf(b), had = +state.badges[b.id] || 0;
      if (t > had) { state.badges[b.id] = t; ups.push(`${TIERS[t]}: ${b.name}`); }
    });
    if (!ups.length) return;
    save();
    if (!silent) toast(`★ ${ups.join(" · ")}`, 3000);
  }
  function showBadge(id) {
    const b = BADGES.find(x => x.id === id), t = tierOf(b);
    const rows = [1, 2, 3].map(i => {
      const txt = b.tiersText ? b.tiersText[i - 1] : `${b.t[i - 1]} ${b.unit}`;
      return `<div class="tier-row ${t >= i ? "got" : ""}"><span class="disc t${i}">${b.m}</span><span><b>${TIERS[i]}</b><br><span class="muted small">${esc(txt)}</span></span><span class="tick">${t >= i ? "✓" : ""}</span></div>`;
    }).join("");
    openSheet(`<span class="eyebrow">Orden &amp; Ehrenzeichen</span>
      <h3 class="section-title" style="font-size:22px">${esc(b.name)}</h3>
      <p class="section-sub">${esc(b.unit)} · Stand: <b>${esc(badgeProgress(b))}</b></p>
      <div class="tiers">${rows}</div>`);
  }

  // ---------- Abschnitte: Regionen (Mehrfachauswahl), Schwächen, Partei ----------
  const selList = () => {
    const s = state.settings;
    return ORDER.filter(g => (!s.regions.length || s.regions.includes(g.region)) &&
      (!s.party || (s.party === "O" ? !["D", "R"].includes(g.partei) : g.partei === s.party)));
  };
  const selKey = () => (state.settings.regions.length ? [...state.settings.regions].sort().join("+") : "all") + (state.settings.party ? "~" + state.settings.party : "");
  function pool() {
    let list = selList();
    if (!list.length) list = ORDER;
    if (state.settings.weak) {
      const weak = list.filter(g => boxOf(g.id) < 4);
      list = weak.length >= 4 ? weak : list;
    }
    return list;
  }
  function rangeChips(noWeak) {
    const s = state.settings;
    const n = selList().length;
    const multi = s.regions.length > 1 || (s.regions.length && s.party);
    return `<div class="chips">
      <button class="chip ${s.regions.length || s.party ? "" : "on"}" data-range="all">Alle ${TOTAL}</button>
      ${REGIONEN.map(r => `<button class="chip ${s.regions.includes(r.id) ? "on" : ""}" data-range="${r.id}">${esc(r.id === "Territorien" ? "D.C. & Terr." : r.name)}</button>`).join("")}
      ${noWeak ? "" : `<button class="chip ${s.weak ? "on" : ""}" data-range="weak">★ Schwächen</button>`}
      <button class="chip party D ${s.party === "D" ? "on" : ""}" data-party="D">Nur D</button>
      <button class="chip party R ${s.party === "R" ? "on" : ""}" data-party="R">Nur R</button>
    </div>${multi || s.party ? `<div class="sel-info">${s.regions.length || "alle"} ${s.regions.length === 1 ? "Region" : "Regionen"}${s.party ? " · nur " + partyName(s.party) : ""} · ${n} Einträge</div>` : ""}`;
  }
  function bindRange(rerender) {
    const on = $(".chips .chip.on[data-range]", view); if (on && on.scrollIntoView && on.dataset.range !== "all") on.scrollIntoView({ block: "nearest", inline: "center" });
    const keep = () => { const sx = $(".chips", view) ? $(".chips", view).scrollLeft : 0; save(); rerender(); const c = $(".chips", view); if (c) c.scrollLeft = sx; };
    $$("[data-range]", view).forEach(b => b.onclick = () => {
      const id = b.dataset.range, s = state.settings;
      if (id === "all") { s.regions = []; s.party = ""; }
      else if (id === "weak") s.weak = !s.weak;
      else {
        s.regions = s.regions.includes(id) ? s.regions.filter(x => x !== id) : [...s.regions, id];
        if (s.regions.length === REGIONEN.length) s.regions = [];
      }
      keep();
    });
    $$("[data-party]", view).forEach(b => b.onclick = () => {
      const s = state.settings; s.party = s.party === b.dataset.party ? "" : b.dataset.party; keep();
    });
  }
  // Lernthema umschalten (Gouverneure / Hauptstädte)
  const topicSeg = () => `<div class="seg topic-seg">
      <button data-topic="gov" class="${topic() === "gov" ? "on" : ""}">★ Gouverneure</button>
      <button data-topic="cap" class="${topic() === "cap" ? "on" : ""}">${ICON.dome} Hauptstädte</button></div>`;
  function bindTopic(rerender) {
    $$("[data-topic]", view).forEach(b => b.onclick = () => { if (state.settings.topic === b.dataset.topic) return; state.settings.topic = b.dataset.topic; save(); rerender(); });
  }

  // Gewichtete Auswahl: schwache Karten häufiger
  function weightedPick(list, avoid, t = topic()) {
    const cand = list.length > 1 ? list.filter(g => g.id !== avoid) : list;
    const w = cand.map(g => { const b = boxOf(g.id, t); return (6 - b) ** 2 + (b === 0 ? 4 : 0); });
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < cand.length; i++) { r -= w[i]; if (r <= 0) return cand[i]; }
    return cand[cand.length - 1];
  }

  // ---------- Bausteine ----------
  const codeBadge = (g, sm) => `<span class="num-badge sc ${sm ? "sm" : ""} ${partyClass(g)}">${g.id}</span>`;
  const statusText = g => isFuture(g) ? `ab ${fmtDate(g.seit)}` : `seit ${fmtDate(g.seit)}`;
  function govDetail(g, opts = {}) {
    const bG = boxOf(g.id, "gov"), bC = boxOf(g.id, "cap");
    const fut = isFuture(g);
    const vg = g.vorgaenger;
    const kv = (k, v) => `<div class="kv"><span class="kv-k">${k}</span><span class="kv-v">${v}</span></div>`;
    return `
      <div class="pres-head">
        ${codeBadge(g)}
        <div>
          <div class="pres-name">${esc(g.name)}</div>
          <div class="pres-sub">${esc(g.titel)} · ${esc(g.staat)}</div>
          <div class="pres-meta">
            <span class="tag ${partyClass(g)}">${esc(partyName(g.partei))}</span>
            <span class="tag">${esc(regionLabel(g.region))}</span>
            ${fut ? `<span class="tag gold">Gewählt</span>` : ""}
            ${opts.noLevel ? "" : `<span class="tag lvl${bG}">Gouv. L${bG}</span><span class="tag lvl${bC}">Hauptst. L${bC}</span>`}
          </div>
        </div>
      </div>
      ${fut && vg ? `<div class="notice">Amtsantritt ${fmtDate(g.seit)} – bis dahin amtiert ${esc(vg.name)} (${esc(vg.partei)}, seit ${vg.von}).</div>` : ""}
      <div class="kvs">
        ${kv("Hauptstadt", esc(g.hauptstadt))}
        ${kv(fut ? "Amtsantritt" : "Im Amt seit", fmtDate(g.seit) + (g.wiedergewaehlt ? ` · wiedergewählt ${g.wiedergewaehlt}` : ""))}
        ${kv("Amtsende", `${fmtDate(g.amtsende)} · nächste Wahl ${g.wahl}`)}
        ${kv("Begrenzung", `${g.begrenzt ? "ja" : "nein"} – ${esc(g.begrenzung)}${g.letzteAmtszeit ? " · <b>letzte Amtszeit</b>" : ""}`)}
        ${g.beitritt ? kv("Beitritt", `Nr. ${g.beitritt} · ${g.beitrittJahr}`) : ""}
        ${!fut && vg ? kv("Vorgänger", `${esc(vg.name)} (${esc(vg.partei)}, ${vg.von}–${vg.bis})`) : ""}
      </div>
      <ul class="facts">${g.fakten.map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      <div class="vp"><span class="vp-l">Vize</span><span>${g.vize ? esc(g.vize) : "<i>kein Vize-Gouverneur</i>"}</span></div>`;
  }
  function pips(id) { const b = boxOf(id); return `<span class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? "on" : ""}"></i>`).join("")}</span>`; }

  function openSheet(html) {
    $("#sheet-content").innerHTML = html;
    $("#sheet").hidden = false;
    $(".sheet-panel").scrollTop = 0;
    document.body.style.overflow = "hidden";
  }
  function closeSheet() { $("#sheet").hidden = true; document.body.style.overflow = ""; }
  $$("#sheet [data-close]").forEach(el => el.addEventListener("click", closeSheet));
  function showGov(id) {
    const g = byId[id];
    const i = ORDER.indexOf(g);
    const prev = ORDER[i - 1], next = ORDER[i + 1];
    openSheet(`${govDetail(g)}
      <div class="btn-row mt">
        <button class="btn sm" ${prev ? `data-goto="${prev.id}"` : "disabled"}>← ${prev ? prev.id : ""}</button>
        <button class="btn sm" ${next ? `data-goto="${next.id}"` : "disabled"}>${next ? next.id : ""} →</button>
      </div>`);
    $$("#sheet-content [data-goto]").forEach(b => b.onclick = () => showGov(b.dataset.goto));
  }

  let toastT;
  function toast(msg, ms = 1800) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms);
  }

  // ---------- Backup ----------
  function exportCode() {
    const s = JSON.parse(JSON.stringify(state));
    for (const t of ["gov", "cap"]) for (const c of Object.values(s.cards[t])) delete c.last;
    return "GOVS1." + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
  }
  function importCode(code) {
    const raw = String(code).trim().replace(/\s+/g, "");
    if (!raw.startsWith("GOVS1.")) throw new Error("Kein gültiger Backup-Code.");
    const obj = JSON.parse(decodeURIComponent(escape(atob(raw.slice(6)))));
    if (!obj || typeof obj.cards !== "object") throw new Error("Backup-Code ist beschädigt.");
    for (const t of ["gov", "cap"]) for (const c of Object.values((obj.cards && obj.cards[t]) || {})) { c.box = Math.max(0, Math.min(5, +c.box || 0)); c.ok = +c.ok || 0; c.no = +c.no || 0; c.last = 0; }
    state = hydrate(obj); save();
  }
  function openBackup() {
    const code = exportCode();
    openSheet(`
      <span class="eyebrow">${ICON.backup} Backup</span>
      <h3 class="section-title" style="font-size:22px">Fortschritt sichern</h3>
      <p class="section-sub">Kopiere den Code und bewahre ihn z. B. in den Notizen auf. Damit kannst du deinen Fortschritt nach dem Löschen der App oder auf einem neuen iPhone wiederherstellen.</p>
      <textarea class="code" id="exp" readonly rows="4">${esc(code)}</textarea>
      <button class="btn navy block mt" id="copy">Code kopieren</button>
      <div class="divider"></div>
      <h3 class="section-title" style="font-size:22px">Wiederherstellen</h3>
      <p class="section-sub">Füge einen Backup-Code ein. Der aktuelle Fortschritt wird dabei ersetzt.</p>
      <textarea class="code" id="imp" rows="4" placeholder="GOVS1.…"></textarea>
      <button class="btn gold block mt" id="doImp">Wiederherstellen</button>`);
    $("#copy").onclick = async () => {
      const ta = $("#exp");
      try { await navigator.clipboard.writeText(code); toast("Code kopiert ✓"); }
      catch { ta.focus(); ta.select(); ta.setSelectionRange(0, code.length); toast("Code markiert – jetzt kopieren"); }
    };
    $("#doImp").onclick = () => {
      try { importCode($("#imp").value); closeSheet(); go("home"); toast("Fortschritt wiederhergestellt ✓"); }
      catch (e) { toast(e.message && e.message.length < 60 ? e.message : "Ungültiger Code", 2600); }
    };
  }
  function openReset() {
    openSheet(`<span class="eyebrow red">Achtung</span>
      <h3 class="section-title" style="font-size:22px">Fortschritt löschen?</h3>
      <p class="section-sub">Alle Level (Gouverneure und Hauptstädte), Quiz-Ergebnisse, Orden und deine Serie werden unwiderruflich zurückgesetzt. Tipp: Vorher ein Backup machen.</p>
      <div class="btn-row"><button class="btn" id="noReset">Abbrechen</button><button class="btn red" id="doReset">Löschen</button></div>`);
    $("#noReset").onclick = closeSheet;
    $("#doReset").onclick = () => {
      const s = state.settings; state = defaultState(); state.settings = s; save(); closeSheet(); renderHome(); toast("Fortschritt gelöscht");
    };
  }

  // ================================================================
  // HOME
  // ================================================================
  function govOfDay() {
    const d = new Date(); const day = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
    const g = ORDER[(day * 11) % TOTAL];
    return { g, fact: g.fakten[day % g.fakten.length] };
  }
  function renderHome() {
    const t = topic();
    const mastered = masteredCount(t);
    const seen = GOVS.filter(g => boxOf(g.id) > 0).length;
    const acc = state.quiz.answered ? Math.round(100 * state.quiz.correct / state.quiz.answered) : 0;
    const points = GOVS.reduce((s, g) => s + boxOf(g.id), 0);   // je Eintrag 0–5 Punkte (= Level)
    const pct = Math.round(100 * points / (TOTAL * 5));
    const streakAlive = state.streak.last === today() || state.streak.last === yesterday();
    const pod = govOfDay();
    const earned = BADGES.reduce((s, b) => s + tierOf(b), 0);
    const changes = GOVS.filter(isFuture).length;

    view.innerHTML = `
      <section class="box hero">
        <div class="stars-bg" aria-hidden="true">★★★★★ ★★★★ ★★★★★ ★★★★ ★★★★★</div>
        <span class="eyebrow gold">Stand ${fmtDate(STAND)}</span>
        <h2>${TOTAL} ${t === "cap" ? "Hauptstädte" : "Gouverneure"}.<br><em>Eine</em> Mission.</h2>
        <p>${NSTATES} Staaten, D.C. und 5 Territorien – ${t === "cap" ? "Hauptstädte und Regionen" : "Namen, Parteien und Fakten"}, Karte für Karte.</p>
        <div class="progressbar" aria-label="Gesamtfortschritt"><div style="width:${pct}%"></div></div>
        <div class="small" style="margin-top:6px;font-family:var(--mono)">Gesamtfortschritt ${TOPICS[t].label} ${pct}%</div>
      </section>

      <div class="mt">${topicSeg()}</div>

      <div class="stats" style="margin-top:0">
        <div class="stat gold"><div class="v">${mastered}</div><div class="l">Gemeistert</div></div>
        <div class="stat"><div class="v">${acc}<span style="font-size:15px">%</span></div><div class="l">Quiz-Quote</div></div>
        <div class="stat red"><div class="v">${streakAlive ? state.streak.count : 0}</div><div class="l">Tage-Serie</div></div>
      </div>

      <button class="box pod mt" data-gov="${pod.g.id}">
        <span class="eyebrow red">Gouverneur des Tages</span>
        <div class="pres-head">
          ${codeBadge(pod.g)}
          <div style="text-align:left">
            <div class="pres-name">${esc(pod.g.name)}</div>
            <div class="pres-sub">${esc(pod.g.staat)} · ${esc(pod.g.hauptstadt)}</div>
            <div class="pres-meta"><span class="tag ${partyClass(pod.g)}">${esc(partyName(pod.g.partei))}</span><span class="tag">${statusText(pod.g)}</span></div>
          </div>
        </div>
        <div class="pod-fact">★ ${esc(pod.fact)}</div>
      </button>

      <div class="modes">
        <button class="mode navy" data-route="cards"><span class="mi">▣</span><span><div class="mt">Karteikarten</div><div class="md">${t === "cap" ? "Staat ↔ Hauptstadt" : "Staat ↔ Gouverneur"} + Steckbrief</div></span></button>
        <button class="mode red" data-route="quiz"><span class="mi">?</span><span><div class="mt">Quiz</div><div class="md">10 Fragen, Themen frei kombinierbar</div></span></button>
        <button class="mode gold" data-route="match"><span class="mi">⇄</span><span><div class="mt">Zuordnen</div><div class="md">${t === "cap" ? "Hauptstädte" : "Gouverneure"} ihren Staaten zuordnen</div></span></button>
        <button class="mode" data-route="marathon"><span class="mi">»</span><span><div class="mt">Marathon</div><div class="md">Alle eintippen – Durchlauf oder Kette</div></span></button>
        <button class="mode" data-route="errors"><span class="mi">✗</span><span><div class="mt">Fehler</div><div class="md">Analyse &amp; einzeln lernen</div></span></button>
        <button class="mode" data-route="lexikon"><span class="mi">☰</span><span><div class="mt">Lexikon</div><div class="md">Alle Einträge nach Regionen</div></span></button>
        <button class="mode navy" data-route="map"><span class="mi">${ICON.map}</span><span><div class="mt">Karte</div><div class="md">Kachelkarte nach Partei oder Lernstand</div></span></button>
      </div>

      <section class="box mt">
        <span class="eyebrow">Lagebericht · ${TOPICS[t].label}</span>
        <h3 class="section-title" style="font-size:20px">Dein Fortschritt</h3>
        <p class="section-sub small" style="margin:0">${seen} von ${TOTAL} gesehen · ${mastered} sicher (Level 4+). Tippe auf ein Kürzel für den Steckbrief.</p>
        <div class="grid47">${ORDER.map(g => `<button class="tile lvl${boxOf(g.id)}" data-gov="${g.id}" aria-label="${esc(g.staat)}">${g.id}</button>`).join("")}</div>
        <div class="legend">
          <span><i class="lvl0"></i>neu</span><span><i class="lvl1"></i>schwach</span><span><i class="lvl2"></i>lernend</span>
          <span><i class="lvl3"></i>gut</span><span><i class="lvl4"></i>sicher</span><span><i class="lvl5"></i>Meister</span>
        </div>
      </section>

      ${changes ? `<section class="box mt fb-warn">
        <span class="eyebrow red">Wachwechsel</span>
        <h3 class="section-title" style="font-size:20px">${changes} neue Amtsinhaber</h3>
        <p class="section-sub small" style="margin:0 0 10px">Die App zeigt bereits die Gewählten. Bis zum Amtsantritt regieren noch die Vorgänger.</p>
        <div class="chipwrap">${GOVS.filter(isFuture).sort((a, b) => a.seit.localeCompare(b.seit) || a.id.localeCompare(b.id)).map(g => `<button class="chip" data-gov="${g.id}">${g.id} · ${fmtDate(g.seit)}</button>`).join("")}</div>
      </section>` : ""}

      <section class="box mt">
        <span class="eyebrow">Orden &amp; Ehrenzeichen</span>
        <h3 class="section-title" style="font-size:20px">Abzeichen ${earned}/${BADGES.length * 3}</h3>
        <p class="section-sub small" style="margin:0">Jeder Orden hat drei Stufen: Bronze, Silber, Gold. Tippe für Details.</p>
        <div class="medals">
          ${BADGES.map(b => { const tt = tierOf(b); return `<button class="medal ${tt ? "won" : ""}" data-badge="${b.id}">
            <span class="disc t${tt} ${b.m.length > 2 ? "long" : ""}">${b.m}</span>
            <span class="pips3">${[1, 2, 3].map(i => `<i class="${i <= tt ? "on t" + i : ""}"></i>`).join("")}</span>
            <span class="mn">${esc(b.name)}</span>
            <span class="mp">${esc(badgeProgress(b))}</span></button>`; }).join("")}
        </div>
      </section>

      <div class="center mt">
        <span class="small muted">Quiz-Runden: ${state.quiz.rounds} · Bestwert: ${state.quiz.best}/10 · Zuordnen perfekt: ${state.match.perfect}/${state.match.played}${maraBestAll() ? ` · Marathon-Rekord: ${fmtTime(maraBestAll())}` : ""}</span>
        <div class="btn-row mt"><button class="btn sm" id="backup">${ICON.backup} Backup</button><button class="btn sm" id="reset">${ICON.reset} Zurücksetzen</button></div>
      </div>`;

    $$("[data-gov]", view).forEach(b => b.onclick = () => showGov(b.dataset.gov));
    $$("[data-badge]", view).forEach(b => b.onclick = () => showBadge(b.dataset.badge));
    bindTopic(renderHome);
    $("#backup").onclick = openBackup;
    $("#reset").onclick = openReset;
  }

  // ================================================================
  // KARTEIKARTEN
  // ================================================================
  let cur = null, sessionCount = 0;
  const DIRS = {
    gov: [{ id: "s2g", label: "Staat → Gouv." }, { id: "g2s", label: "Gouv. → Staat" }],
    cap: [{ id: "s2c", label: "Staat → Hauptst." }, { id: "c2s", label: "Hauptst. → Staat" }]
  };
  function renderCards() {
    const t = topic();
    const list = pool();
    if (!cur || !list.includes(cur)) cur = weightedPick(list);
    const g = cur;
    const dir = state.settings.cardDir[t];
    let front;
    if (dir === "s2g") front = `<div class="q">Wer regiert …</div><div class="big-num">${g.id}</div><div class="big-sub">${esc(g.staat)}?</div>`;
    else if (dir === "g2s") front = `<div class="q">Wo regiert …</div><div class="big-name">${esc(g.name)}</div><div class="tag ${partyClass(g)}">${esc(g.titel)}</div>`;
    else if (dir === "s2c") front = `<div class="q">Hauptstadt von …</div><div class="big-num">${g.id}</div><div class="big-sub">${esc(g.staat)}?</div>`;
    else front = `<div class="q">Hauptstadt von welchem Staat?</div><div class="big-name">${esc(g.hauptstadt)}</div>`;

    view.innerHTML = `
      <h2 class="section-title">Karteikarten</h2>
      ${topicSeg()}
      <div class="seg">${DIRS[t].map(d => `<button data-dir="${d.id}" class="${dir === d.id ? "on" : ""}">${d.label}</button>`).join("")}</div>
      ${rangeChips()}
      <div class="card-scene">
        <div class="flip" id="flip" role="button" aria-label="Karte umdrehen">
          <div class="face front"><div class="flag-corner"></div>${front}<div class="tap-hint">↻ Tippen zum Umdrehen</div></div>
          <div class="face back">${t === "cap" ? `<div class="cap-answer"><span class="mini-h">Hauptstadt</span><div class="big-name" style="margin:2px 0 0">${esc(g.hauptstadt)}</div></div>` : ""}${govDetail(g)}</div>
        </div>
      </div>
      <div class="card-count">Diese Session: ${sessionCount} Karten · ${list.length} im Stapel</div>
      <div class="btn-row" id="gradeRow" style="visibility:hidden">
        <button class="btn red" data-grade="0">✗ Nochmal</button>
        <button class="btn green" data-grade="1">✓ Gewusst</button>
      </div>`;

    const flip = $("#flip");
    // Flaches Umdrehen (2D, kein 3D-Effekt): kurz zusammenklappen, Seite wechseln, aufklappen
    flip.onclick = () => {
      if (flip.classList.contains("squash")) return;
      flip.classList.add("squash");
      setTimeout(() => { flip.classList.toggle("flipped"); flip.classList.remove("squash"); $("#gradeRow").style.visibility = "visible"; }, 130);
    };
    bindTopic(() => { cur = null; renderCards(); });
    $$("[data-dir]", view).forEach(b => b.onclick = () => { state.settings.cardDir[t] = b.dataset.dir; save(); renderCards(); });
    bindRange(() => { cur = null; renderCards(); });
    $$("[data-grade]", view).forEach(b => b.onclick = () => {
      if (b.dataset.grade !== "1") logMiss(t, g.id, "cards");
      grade(t, g.id, b.dataset.grade === "1");
      sessionCount++;
      cur = weightedPick(pool(), g.id);
      renderCards();
      window.scrollTo({ top: 0 });
    });
  }

  // ================================================================
  // QUIZ
  // ================================================================
  let quiz = null;
  const QLEN = 10;
  const QTYPES = [
    { id: "s2g", label: "Staat → Gouverneur" },
    { id: "g2s", label: "Gouverneur → Staat" },
    { id: "party", label: "Partei" },
    { id: "fact", label: "Fakten" },
    { id: "start", label: "Amtsantritt" },
    { id: "cap", label: "Hauptstadt" },
    { id: "region", label: "Region" }
  ];
  const ERR_LABEL = { s2g: "Staat → Gouverneur", g2s: "Gouverneur → Staat", party: "Partei", fact: "Fakten", start: "Amtsantritt",
    cap: "Hauptstadt", region: "Region", cards: "Karteikarten", type: "Eintippen", match: "Zuordnen" };
  const topicOfType = t => (t === "cap" || t === "region") ? "cap" : "gov";
  const confusedWith = (t, id) => Object.entries(state.conf[t][id] || {}).sort((a, b) => b[1] - a[1]).map(x => x[0]);

  // Falsche Antworten: eigene Verwechslungen > Nachbarstaaten > gleiche Region > Rest
  function distractors(g, count, prefer, labelFn) {
    const others = GOVS.filter(x => x !== g);
    const pref = shuffle(others.filter(x => prefer.includes(labelFn(x))));
    const near = shuffle(neighbors(g));
    const same = shuffle(others.filter(x => x.region === g.region));
    const out = [];
    for (const x of [...pref, ...near, ...same, ...shuffle(others)]) {
      if (out.length >= count) break;
      if (!out.includes(x) && labelFn(x) !== labelFn(g)) out.push(x);
    }
    return out;
  }
  const optsFor = (g, labelFn, prefer) => shuffle([g, ...distractors(g, 3, prefer, labelFn)]).map(o => ({ label: labelFn(o), ok: o === g, conf: labelFn(o) }));
  const nameL = x => x.name, staatL = x => x.staat, capL = x => x.hauptstadt;
  function redact(g, text) {
    let s = text;
    const toks = g.name.replace(/[„“"]/g, " ").split(/[\s]+/).filter(x => x.length >= 3);
    [g.name, ...toks].forEach(tk => { s = s.split(tk).join("▇▇▇"); });
    return s.replace(/(▇▇▇[\s-]*)+/g, "▇▇▇ ").replace(/▇▇▇ ([.,;:!?])/g, "▇▇▇$1").trim();
  }
  function makeQuestion(g, type, dir) {
    const t = topicOfType(type);
    const prefer = confusedWith(t, g.id);
    const who = `<u>${esc(g.name)}</u>`;
    if (type === "s2g") return { g, type, html: `Wer regiert <u>${esc(g.staat)}</u>?${g.typ === "dc" ? ` <span class="muted" style="font-size:16px">(Bürgermeisterin)</span>` : ""}`, opts: optsFor(g, nameL, prefer) };
    if (type === "g2s") return { g, type, html: `Wo regiert ${who}?`, opts: optsFor(g, staatL, prefer) };
    if (type === "party") {
      const right = partyName(g.partei);
      const all = ["D", "R", "I", "PNP"].map(partyName);
      return { g, type, html: `Welcher Partei gehört ${who} <span class="muted" style="font-size:16px">(${g.id})</span> an?`, opts: shuffle(all).map(o => ({ label: o, ok: o === right, conf: o })) };
    }
    if (type === "start") {
      const y = startYear(g);
      const fut = isFuture(g);
      const ys = new Set([y]);
      for (const c of shuffle([y - 1, y + 1, y - 2, y + 2, y - 4, y - 3, y + 3].filter(v => v >= 2013 && v <= 2028))) { if (ys.size >= 4) break; ys.add(c); }
      return { g, type, html: `In welchem Jahr ${fut ? "tritt" : "trat"} ${who} <span class="muted" style="font-size:16px">(${g.id})</span> das Amt an?`,
        opts: [...ys].sort((a, b) => a - b).map(v => ({ label: String(v), ok: v === y, conf: String(v) })) };
    }
    if (type === "cap") {
      const d = dir || pick(["s", "c"]);
      if (d === "s") return { g, type, html: `Was ist die Hauptstadt von <u>${esc(g.staat)}</u>?`, opts: optsFor(g, capL, prefer) };
      return { g, type, html: `<u>${esc(g.hauptstadt)}</u> ist die Hauptstadt von …?`, opts: optsFor(g, staatL, prefer) };
    }
    if (type === "region") {
      const right = REGIONEN.find(r => r.id === g.region);
      const rest = shuffle(REGIONEN.filter(r => r !== right)).slice(0, 3);
      return { g, type, html: `In welcher Region liegt <u>${esc(g.staat)}</u>?`, opts: shuffle([right, ...rest]).map(r => ({ label: `${r.name} (${r.de})`, ok: r === right, conf: r.name })) };
    }
    // Fakten (Name geschwärzt)
    const f = redact(g, pick(g.fakten));
    return { g, type: "fact", html: `Auf wen trifft das zu?<span class="fact">${esc(f)}</span>`, opts: optsFor(g, nameL, prefer) };
  }
  function newQuiz(custom) {
    const list = custom || pool();
    const types = state.settings.qtypes.length ? state.settings.qtypes : ["s2g"];
    const qs = [];
    let guard = 0, last;
    while (qs.length < QLEN && guard++ < 800) {
      const t = pick(types.includes("fact") ? [...types, "fact"] : types);
      const g = weightedPick(list, last, topicOfType(t));
      if (list.length >= QLEN && qs.some(q => q.g === g)) continue;
      qs.push(makeQuestion(g, t)); last = g.id;
    }
    quiz = { qs, i: 0, results: [], custom: custom || null, len: qs.length };
  }
  function topicChips() {
    const on = state.settings.qtypes;
    return `<div class="mini-h" style="margin-top:2px">Themen</div><div class="chips wrap">${QTYPES.map(t =>
      `<button class="chip ${on.includes(t.id) ? "on" : ""}" data-qt="${t.id}">${t.label}</button>`).join("")}</div>`;
  }
  function bindTopics() {
    $$("[data-qt]", view).forEach(b => b.onclick = () => {
      const id = b.dataset.qt, s = state.settings;
      if (s.qtypes.includes(id)) { if (s.qtypes.length === 1) { toast("Mindestens ein Thema auswählen"); return; } s.qtypes = s.qtypes.filter(x => x !== id); }
      else s.qtypes = [...s.qtypes, id];
      save(); newQuiz(quiz && quiz.custom); renderQuiz();
    });
  }
  function renderQuiz() {
    if (!quiz) newQuiz();
    if (quiz.i >= quiz.len) return renderQuizResult();
    const q = quiz.qs[quiz.i];
    view.innerHTML = `
      <h2 class="section-title">Quiz</h2>
      ${topicChips()}
      ${quiz.custom ? `<div class="sel-info">Fehler-Training · ${quiz.custom.length} Einträge <button class="linkish" id="qNormal">beenden</button></div>` : `<div class="mini-h">Abschnitte</div>${rangeChips()}`}
      <div class="q-top">
        <span>FRAGE ${quiz.i + 1}/${quiz.len}</span>
        <span class="q-dots">${quiz.qs.map((_, k) => `<i class="${k < quiz.results.length ? (quiz.results[k] ? "ok" : "no") : k === quiz.i ? "cur" : ""}"></i>`).join("")}</span>
      </div>
      <div class="box">
        <div class="qtype">${ERR_LABEL[q.type]}${topicOfType(q.type) === "cap" ? " · zählt für Hauptstädte" : ""}</div>
        <div class="question">${q.html}</div>
        <div class="answers" id="answers">
          ${q.opts.map((o, k) => `<button class="answer" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.label)}</span></button>`).join("")}
        </div>
      </div>
      <div id="fb"></div>`;
    bindTopics();
    if (!quiz.custom) bindRange(() => { newQuiz(); renderQuiz(); });
    const qn = $("#qNormal"); if (qn) qn.onclick = () => { newQuiz(); renderQuiz(); };
    $$(".answer", view).forEach(b => b.onclick = () => answer(+b.dataset.k));
  }
  function recordAnswer(q, k) {
    const ok = q.opts[k].ok;
    const t = topicOfType(q.type);
    const qs = state.qstats[q.type] || (state.qstats[q.type] = { ok: 0, no: 0 });
    if (ok) qs.ok++; else {
      qs.no++;
      // Verwechslung als Antwort im Format des Themas speichern (Name bzw. Hauptstadt)
      const other = findByLabel(q.opts[k].conf);
      logMiss(t, q.g.id, q.type, other && ["s2g", "g2s", "fact", "cap"].includes(q.type) ? answerLabel(t, other) : null);
    }
    grade(t, q.g.id, ok);
    return ok;
  }
  function markAnswers(q, k) {
    const wrap = $("#answers");
    wrap.classList.add("locked");
    $$(".answer", wrap).forEach((b, j) => {
      if (q.opts[j].ok) b.classList.add("correct");
      else if (j === k) b.classList.add("wrong");
      else b.classList.add("dim");
    });
  }
  function answer(k) {
    const q = quiz.qs[quiz.i];
    markAnswers(q, k);
    state.quiz.answered++;
    const ok = recordAnswer(q, k);
    if (ok) state.quiz.correct++;
    quiz.results.push(ok); save();
    $("#fb").innerHTML = `
      <div class="box feedback ${ok ? "fb-ok" : "fb-no"}">
        <div class="verdict">${ok ? "✓ Richtig!" : "✗ Leider falsch"}</div>
        ${govDetail(q.g, { noLevel: true })}
      </div>
      <button class="btn navy block mt" id="nextQ">${quiz.i + 1 < quiz.len ? "Nächste Frage →" : "Ergebnis ansehen"}</button>`;
    $("#nextQ").onclick = () => { quiz.i++; renderQuiz(); window.scrollTo({ top: 0 }); };
    $("#fb").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function renderQuizResult() {
    const score = quiz.results.filter(Boolean).length;
    if (!quiz.saved) {
      state.quiz.rounds++; if (quiz.len === QLEN) { state.quiz.best = Math.max(state.quiz.best, score); if (score === QLEN) state.quiz.perfect = (state.quiz.perfect || 0) + 1; } quiz.saved = true; save(); checkBadges();
    }
    const msg = score === quiz.len ? "Perfekt – Amtseid bestanden!" : score >= quiz.len * .8 ? "Stark – fast Kabinettsreife." : score >= quiz.len / 2 ? "Solide. Weiter so!" : "Übung macht den Gouverneur.";
    const wrong = [...new Map(quiz.qs.filter((_, i) => !quiz.results[i]).map(q => [q.g.id + "|" + topicOfType(q.type), q])).values()];
    view.innerHTML = `
      <h2 class="section-title">Ergebnis</h2>
      <div class="box center">
        <span class="eyebrow">Runde abgeschlossen</span>
        <div class="result-big">${score}/${quiz.len}</div>
        <p style="font-weight:800;font-size:18px;margin:12px 0 0">${msg}</p>
      </div>
      ${wrong.length ? `<div class="box"><span class="eyebrow">Einzeln lernen</span><div class="list">${wrong.map(q => `
        <button class="row" data-drill="${q.g.id}" data-dt="${topicOfType(q.type)}">${codeBadge(q.g, true)}<span class="info"><div class="nm">${esc(topicOfType(q.type) === "cap" ? q.g.hauptstadt : q.g.name)}</div><div class="yr">${esc(q.g.staat)} · ${topicOfType(q.type) === "cap" ? "Hauptstadt" : "Gouverneur"}</div></span><span class="go">Lernen →</span></button>`).join("")}</div></div>` : ""}
      <div class="btn-row mt"><button class="btn" data-route="errors">✗ Fehleranalyse</button><button class="btn red" id="again">Neue Runde</button></div>`;
    $$("[data-drill]", view).forEach(b => b.onclick = () => { state.settings.topic = b.dataset.dt; save(); startDrill(b.dataset.drill); });
    $("#again").onclick = () => { newQuiz(quiz.custom); renderQuiz(); };
  }

  // ================================================================
  // FEHLERANALYSE & EINZELTRAINING
  // ================================================================
  function errorList(t = topic()) {
    return ORDER.map(g => {
      const c = state.cards[t][g.id] || { ok: 0, no: 0, box: 0 };
      const score = c.no * 2 - c.ok * 0.5 + (c.box <= 1 && c.no ? 1 : 0);
      return { g, c, score, conf: Object.entries(state.conf[t][g.id] || {}).sort((a, b) => b[1] - a[1]),
        errs: Object.entries(c.errs || {}).sort((a, b) => b[1] - a[1]) };
    }).filter(x => x.c.no > 0).sort((a, b) => (a.c.box >= 4) - (b.c.box >= 4) || b.score - a.score || b.c.no - a.c.no);
  }
  function renderErrors() {
    const t = topic();
    const list = errorList(t);
    const open = list.filter(x => x.c.box < 4);
    const totalNo = list.reduce((s, x) => s + x.c.no, 0);
    const totalAll = Object.values(state.cards[t]).reduce((s, c) => s + c.ok + c.no, 0);
    const typeRows = Object.entries(state.qstats).filter(([k, v]) => v.ok + v.no > 0 && topicOfType(k) === t)
      .map(([k, v]) => ({ k, rate: Math.round(100 * v.no / (v.ok + v.no)), n: v.ok + v.no })).sort((a, b) => b.rate - a.rate);
    const regRows = REGIONEN.map(r => {
      let ok = 0, no = 0;
      GOVS.filter(g => g.region === r.id).forEach(g => { const c = state.cards[t][g.id]; if (c) { ok += c.ok; no += c.no; } });
      return { k: r.id === "Territorien" ? "D.C./Terr." : r.name, rate: ok + no ? Math.round(100 * no / (ok + no)) : 0, n: ok + no };
    }).filter(r => r.n > 0).sort((a, b) => b.rate - a.rate);
    const pairs = [];
    Object.entries(state.conf[t]).forEach(([id, m]) => Object.entries(m).forEach(([lbl, cnt]) => pairs.push({ g: byId[id], lbl, cnt })));
    pairs.sort((a, b) => b.cnt - a.cnt);
    const rateBars = rows => `<div class="sbars">${rows.map(r => `
      <div class="sbar"><div class="sb-l">${esc(ERR_LABEL[r.k] || r.k)}</div>
      <div class="sb-track"><div class="sb-fill R" style="width:${Math.max(3, r.rate)}%"></div></div><div class="sb-v">${r.rate}%</div></div>`).join("")}</div>`;
    const lbl = g => t === "cap" ? g.hauptstadt : g.name;
    view.innerHTML = `
      <h2 class="section-title">Fehleranalyse</h2>
      ${topicSeg()}
      <p class="section-sub">Wo hakt es? Tippe einen Eintrag an, um ihn einzeln zu lernen.</p>
      <div class="stats" style="margin-top:0">
        <div class="stat red"><div class="v">${open.length}</div><div class="l">Baustellen</div></div>
        <div class="stat"><div class="v">${totalNo}</div><div class="l">Fehler gesamt</div></div>
        <div class="stat gold"><div class="v">${totalAll ? Math.round(100 * (totalAll - totalNo) / totalAll) : 0}<span style="font-size:15px">%</span></div><div class="l">Trefferquote</div></div>
      </div>
      ${!list.length ? `<div class="box mt center"><span class="eyebrow">Keine Fehler</span><p class="section-sub" style="margin:8px 0 0">Bisher noch keine Fehler bei den ${TOPICS[t].label}n gespeichert. Lerne ein paar Runden – dann zeigt dir diese Seite, was du verwechselst.</p></div>` : `
      ${open.length ? `<button class="btn red block mt" id="errQuiz">Quiz nur mit meinen Fehlern (${Math.min(open.length, 12)})</button>` : ""}
      <section class="box mt">
        <span class="eyebrow red">Häufigste Fehler</span>
        <div class="list mt">${list.slice(0, 20).map(x => {
          const rate = Math.round(100 * x.c.no / (x.c.ok + x.c.no));
          const fixed = x.c.box >= 4;
          return `<button class="row err-row ${fixed ? "fixed" : ""}" data-drill="${x.g.id}">
            ${codeBadge(x.g, true)}
            <span class="info">
              <div class="nm">${esc(lbl(x.g))}</div>
              <div class="yr">${esc(x.g.staat)} · ${x.c.no}× falsch · ${x.c.ok}× richtig · ${rate}%</div>
              ${x.errs.length ? `<div class="err-tags">${x.errs.slice(0, 3).map(([ty, k]) => `<span class="tag">${esc(ERR_LABEL[ty] || ty)} ${k}×</span>`).join("")}</div>` : ""}
              ${x.conf.length ? `<div class="conf">verwechselt mit: <b>${x.conf.slice(0, 2).map(([nm, k]) => `${esc(nm)} (${k}×)`).join(", ")}</b></div>` : ""}
            </span>
            <span class="go">${fixed ? "✓" : "→"}</span>
          </button>`; }).join("")}</div>
      </section>
      ${pairs.length ? `<section class="box mt"><span class="eyebrow">Verwechslungen</span><h3 class="sub-h">Häufigste Paare</h3>
        <div class="list">${pairs.slice(0, 6).map(x => { const o = findByLabel(x.lbl); return `<div class="pair"><b>${esc(lbl(x.g))}</b> <span class="muted">${x.g.id}</span><span class="vs">↔</span><b>${esc(x.lbl)}</b> <span class="muted">${o ? o.id : ""}</span><span class="cnt">${x.cnt}×</span></div>`; }).join("")}</div></section>` : ""}
      ${typeRows.length ? `<section class="box mt"><span class="eyebrow">Fragetypen</span><h3 class="sub-h">Fehlerquote je Quiz-Thema</h3>${rateBars(typeRows)}</section>` : ""}
      ${regRows.length ? `<section class="box mt"><span class="eyebrow">Regionen</span><h3 class="sub-h">Fehlerquote je Region</h3>${rateBars(regRows)}</section>` : ""}`}`;
    bindTopic(renderErrors);
    $$("[data-drill]", view).forEach(b => b.onclick = () => startDrill(b.dataset.drill));
    const eq = $("#errQuiz"); if (eq) eq.onclick = () => {
      const s = state.settings;
      if (t === "cap" && !s.qtypes.some(x => topicOfType(x) === "cap")) s.qtypes = [...s.qtypes, "cap"];
      if (t === "gov" && !s.qtypes.some(x => topicOfType(x) === "gov")) s.qtypes = [...s.qtypes, "s2g"];
      save(); newQuiz(open.slice(0, 12).map(x => x.g)); go("quiz");
    };
  }

  // Einzeltraining: Steckbrief → 4 Fragen nur zu diesem Eintrag
  let drill = null;
  function startDrill(id) {
    const g = byId[id], t = topic();
    const qs = t === "cap"
      ? [makeQuestion(g, "cap", "s"), makeQuestion(g, "cap", "c"), makeQuestion(g, "region"), makeQuestion(g, "cap", pick(["s", "c"]))]
      : shuffle(["s2g", "g2s", "fact", "party", "start"]).slice(0, 4).map(ty => makeQuestion(g, ty));
    drill = { id, t, step: "learn", qs, i: 0, results: [] };
    go("drill");
  }
  function renderDrill() {
    if (!drill) return go("errors");
    const g = byId[drill.id], t = drill.t;
    const conf = confusedWith(t, g.id);
    const errLink = `<button class="linkish" data-route="errors">← Fehleranalyse</button>`;
    const lbl = x => t === "cap" ? x.hauptstadt : x.name;
    if (drill.step === "learn") {
      const confHtml = conf.length ? `<div class="box mt fb-warn"><span class="eyebrow red">Nicht verwechseln</span>
        <div class="list">${conf.slice(0, 3).map(nm => { const o = findByLabel(nm); return `
          <div class="pair"><b>${esc(nm)}</b><span class="muted">${o ? `${o.id} · ${esc(o.staat)} · ${esc(partyName(o.partei))}` : ""}</span></div>`; }).join("")}
          <div class="pair"><b>${esc(lbl(g))}</b><span class="muted">${g.id} · ${esc(g.staat)}</span><span class="cnt">← gesucht</span></div></div></div>` : "";
      const nb = neighbors(g).slice(0, 4);
      view.innerHTML = `
        ${errLink}
        <h2 class="section-title">Einzeltraining</h2>
        <div class="box">${t === "cap" ? `<div class="cap-answer"><span class="mini-h">Hauptstadt von ${esc(g.staat)}</span><div class="big-name" style="margin:2px 0 0">${esc(g.hauptstadt)}</div></div>` : ""}${govDetail(g)}
          ${nb.length ? `<div class="neighbors"><span>Nachbarn auf der Karte: ${nb.map(x => `${x.id} ${esc(lbl(x))}`).join(" · ")}</span></div>` : ""}
        </div>
        ${confHtml}
        <button class="btn navy block mt" id="dGo">Ich hab's mir gemerkt – abfragen (${drill.qs.length})</button>`;
      $("#dGo").onclick = () => { drill.step = "quiz"; renderDrill(); window.scrollTo({ top: 0 }); };
      return;
    }
    if (drill.step === "quiz" && drill.i < drill.qs.length) {
      const q = drill.qs[drill.i];
      view.innerHTML = `
        ${errLink}
        <h2 class="section-title">Einzeltraining</h2>
        <div class="q-top"><span>${esc(lbl(g)).toUpperCase()}</span><span>${drill.i + 1}/${drill.qs.length}</span></div>
        <div class="box">
          <div class="qtype">${ERR_LABEL[q.type]}</div>
          <div class="question">${q.html}</div>
          <div class="answers" id="answers">${q.opts.map((o, k) => `<button class="answer" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.label)}</span></button>`).join("")}</div>
        </div>
        <div id="fb"></div>`;
      $$(".answer", view).forEach(b => b.onclick = () => {
        const k = +b.dataset.k;
        markAnswers(q, k);
        const ok = recordAnswer(q, k); save();
        drill.results.push(ok);
        $("#fb").innerHTML = `<div class="verdict mt" style="font-weight:900;text-transform:uppercase">${ok ? "✓ Richtig" : "✗ Falsch – " + esc(q.opts.find(o => o.ok).label)}</div>
          <button class="btn navy block mt" id="dNext">${drill.i + 1 < drill.qs.length ? "Weiter →" : "Auswertung"}</button>`;
        $("#dNext").onclick = () => { drill.i++; renderDrill(); window.scrollTo({ top: 0 }); };
      });
      return;
    }
    const score = drill.results.filter(Boolean).length;
    if (!drill.saved) { drill.saved = true; state.drill.done++; if (score === drill.qs.length) state.drill.perfect++; save(); checkBadges(); }
    const nextErr = errorList(t).find(x => x.c.box < 4 && x.g !== g);
    view.innerHTML = `
      ${errLink}
      <h2 class="section-title">Einzeltraining</h2>
      <div class="box center ${score === drill.qs.length ? "fb-ok" : ""}">
        <span class="eyebrow">${esc(lbl(g))}</span>
        <div class="result-big">${score}/${drill.qs.length}</div>
        <p style="font-weight:800;font-size:18px;margin:12px 0 0">${score === drill.qs.length ? "Sitzt! Level jetzt " + boxOf(g.id, t) + "/5" : "Noch nicht ganz – nochmal?"}</p>
      </div>
      <div class="btn-row mt">
        <button class="btn" id="dAgain">↻ Nochmal</button>
        ${nextErr ? `<button class="btn red" id="dNextErr">Nächster Fehler →</button>` : `<button class="btn green" data-route="errors">Fertig</button>`}
      </div>`;
    $("#dAgain").onclick = () => startDrill(g.id);
    const ne = $("#dNextErr"); if (ne) ne.onclick = () => startDrill(nextErr.g.id);
  }

  // ================================================================
  // TRAINING: ZUORDNEN
  // ================================================================
  const trainSeg = active => `<div class="seg">
      <button data-route="match" class="${active === "match" ? "on" : ""}">⇄ Zuordnen</button>
      <button data-route="marathon" class="${active === "marathon" ? "on" : ""}">» Marathon</button></div>`;
  let matchGame = null;
  function newMatch() {
    const t = topic();
    const list = pool();
    const size = Math.min(state.settings.matchSize, list.length);
    const chosen = [];
    // ähnliche Staaten bevorzugen: Startstaat + Nachbarn/gleiche Region, Rest zufällig
    const start = weightedPick(list);
    chosen.push(start);
    for (const x of [...shuffle(neighbors(start).filter(n => list.includes(n))), ...shuffle(list)]) {
      if (chosen.length >= size) break;
      if (!chosen.includes(x)) chosen.push(x);
    }
    matchGame = { t, slots: shuffle(chosen), items: shuffle(chosen), placed: [], checked: false };
  }
  function renderMatch() {
    if (!matchGame || matchGame.t !== topic()) newMatch();
    const g = matchGame, t = g.t;
    const lbl = x => t === "cap" ? x.hauptstadt : x.name;
    const size = g.slots.length;
    view.innerHTML = `
      <h2 class="section-title">Training</h2>
      ${trainSeg("match")}
      ${topicSeg()}
      <p class="section-sub">Ordne die ${t === "cap" ? "Hauptstädte" : "Gouverneure"} ihren Staaten zu: Tippe die Namen der Reihe nach für die Felder von oben nach unten an. Tippe ein Feld, um es zu leeren.</p>
      <div class="chips">
        ${[4, 5, 7].map(s => `<button data-size="${s}" class="chip ${state.settings.matchSize === s ? "on" : ""}">${s} Paare</button>`).join("")}
      </div>
      ${rangeChips()}
      <div class="slots">
        ${g.slots.map((s, i) => {
          const p = g.placed[i];
          let cls = p ? "filled" : "";
          let real = "";
          if (g.checked && p) { const ok = p === s; cls += ok ? " ok" : " no"; if (!ok) real = `<span class="real">${esc(lbl(s))}</span>`; }
          return `<div class="slot match-slot ${cls}" ${p && !g.checked ? `data-unplace="${i}"` : ""}>
            <span class="pos sc">${s.id}</span>
            <span class="nm"><span class="slot-state">${esc(s.staat)}</span>${p ? esc(lbl(p)) : `<span class="muted" style="font-weight:600">frei</span>`}</span>${real}</div>`;
        }).join("")}
      </div>
      <div class="pool" ${g.checked ? 'style="display:none"' : ""}>
        ${g.items.map(p => `<button class="pill ${g.placed.includes(p) ? "used" : ""}" data-place="${p.id}">${esc(lbl(p))}</button>`).join("")}
      </div>
      <div id="matchFb" class="mt"></div>
      ${g.checked
        ? `<button class="btn navy block" id="newMatch">Neue Runde →</button>`
        : `<div class="btn-row"><button class="btn" id="undo" ${g.placed.length ? "" : "disabled"}>↶ Zurück</button><button class="btn gold" id="check" ${g.placed.filter(Boolean).length === size ? "" : "disabled"}>Prüfen</button></div>`}`;

    $$("[data-place]", view).forEach(b => b.onclick = () => {
      if (g.checked) return;
      const p = byId[b.dataset.place];
      if (g.placed.includes(p)) return;
      const free = [...Array(size).keys()].find(i => !g.placed[i]);
      if (free === undefined) return;
      g.placed[free] = p;
      renderMatch();
    });
    $$("[data-unplace]", view).forEach(s => s.onclick = () => { g.placed[+s.dataset.unplace] = undefined; renderMatch(); });
    $$("[data-size]", view).forEach(b => b.onclick = () => { state.settings.matchSize = +b.dataset.size; save(); newMatch(); renderMatch(); });
    bindTopic(() => { newMatch(); renderMatch(); });
    bindRange(() => { newMatch(); renderMatch(); });
    const undo = $("#undo"); if (undo) undo.onclick = () => { const last = [...g.placed.keys()].filter(i => g.placed[i]).pop(); if (last !== undefined) g.placed[last] = undefined; renderMatch(); };
    const check = $("#check"); if (check) check.onclick = () => {
      g.checked = true;
      const ok = g.slots.every((s, i) => g.placed[i] === s);
      state.match.played++; if (ok) state.match.perfect++;
      g.slots.forEach((s, i) => {
        const right = g.placed[i] === s;
        if (!right) logMiss(t, s.id, "match", lbl(g.placed[i]));
        grade(t, s.id, right);
      });
      renderMatch();
      $("#matchFb").innerHTML = `<div class="box ${ok ? "fb-ok" : "fb-warn"}" style="margin-bottom:16px">
        <div style="font-weight:900;text-transform:uppercase">${ok ? "✓ Alles richtig zugeordnet!" : "Richtige Zuordnung:"}</div>
        ${ok ? "" : `<ul style="margin:8px 0 0;padding-left:20px;line-height:1.6">${g.slots.map(s => `<li><b>${esc(s.staat)}</b> → ${esc(lbl(s))}</li>`).join("")}</ul>`}
      </div>`;
    };
    const nm = $("#newMatch"); if (nm) nm.onclick = () => { newMatch(); renderMatch(); };
  }

  // ================================================================
  // TRAINING: MARATHON (Durchlauf & Kette)
  // ================================================================
  // Namenserkennung: Nachname reicht, wenn eindeutig – sonst „mehrdeutig“
  function buildMatcher(labels, firstToo, extra = {}) {
    const map = new Map();
    const add = (k, l) => { k = norm(k); if (!k) return; if (!map.has(k)) map.set(k, new Set()); map.get(k).add(l); };
    for (const l of labels) {
      const toks = norm(l).split(" ").filter(Boolean);
      add(l, l);
      for (let i = 1; i < toks.length; i++) add(toks.slice(i).join(" "), l);                // „Huckabee Sanders“, „Sanders“
      toks.forEach((tk, i) => { if ((i > 0 || firstToo) && tk.length >= 3) add(tk, l); });   // einzelne Namensteile
      if (toks.length > 2) add(toks[0] + " " + toks[toks.length - 1], l);
      add(toks.filter(tk => tk.length > 1).join(" "), l);
    }
    for (const [k, v] of Object.entries(extra)) add(k, v);
    return raw => {
      const v = norm(raw);
      if (!v) return { empty: true };
      const exact = labels.find(l => norm(l) === v);
      const s = exact ? new Set([exact]) : map.get(v);
      if (s && s.size > 1) return { amb: true };
      return { label: s ? [...s][0] : null };
    };
  }
  const MATCH = {
    gov: buildMatcher(GOVS.map(g => g.name), false, { "tony ada": "Vicente „Tony“ Ada", "jkt": "Jonathan Kreiss-Tomkins", "huckabee": "Sarah Huckabee Sanders" }),
    cap: buildMatcher([...new Set(GOVS.map(g => g.hauptstadt))], true, { "st paul": "Saint Paul", "saint paul": "Saint Paul", "washington dc": "Washington", "dc": "Washington", "pago": "Pago Pago" })
  };
  const LABELS = { gov: GOVS.map(g => g.name), cap: [...new Set(GOVS.map(g => g.hauptstadt))] };
  function bindSugg(input, sugg, onPick, t) {
    const draw = () => {
      const v = norm(input.value);
      if (!state.settings.hints || v.length < 3) { sugg.innerHTML = ""; return; }
      const hits = LABELS[t].filter(nm => norm(nm).split(" ").some(tk => tk.startsWith(v)) || norm(nm).startsWith(v)).slice(0, 4);
      sugg.innerHTML = hits.map(h => `<button class="chip" data-s="${esc(h)}">${esc(h)}</button>`).join("");
      $$("[data-s]", sugg).forEach(b => b.onclick = () => onPick(b.dataset.s));
    };
    input.addEventListener("input", draw);
  }
  const wrongMsg = (t, lbl) => {
    if (!lbl) return "✗ Nicht erkannt / falsch";
    const o = GOVS.find(g => answerLabel(t, g) === lbl);
    return t === "cap" ? `✗ ${lbl} ist Hauptstadt von ${o.staat}` : `✗ ${lbl} regiert ${o.staat}`;
  };
  const shake = input => { input.value = ""; input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake"); };
  // Reihenfolge: alphabetisch oder nach Beitritt (D.C. & Territorien am Ende)
  function maraSeq() {
    const list = selList().length ? selList() : ORDER;
    if (state.settings.maraOrder !== "beitritt") return list;
    return [...list].sort((a, b) => (a.beitritt || 99) - (b.beitritt || 99) || a.staat.localeCompare(b.staat, "en"));
  }
  const maraKey = () => `${topic()}|${state.settings.maraOrder}|${selKey()}`;
  const maraHead = () => {
    const m = state.settings.maraMode || "run", o = state.settings.maraOrder;
    return `<div class="mini-h">Variante</div><div class="chips">
      <button class="chip ${m === "run" ? "on" : ""}" data-mm="run">» Durchlauf</button>
      <button class="chip ${m === "chain" ? "on" : ""}" data-mm="chain">↻ Kette</button>
      <span class="chip-gap"></span>
      <button class="chip ${o !== "beitritt" ? "on" : ""}" data-mo="alpha">A–Z</button>
      <button class="chip ${o === "beitritt" ? "on" : ""}" data-mo="beitritt">Beitritt</button></div>`;
  };
  const bindMaraHead = () => {
    $$("[data-mm]", view).forEach(b => b.onclick = () => { state.settings.maraMode = b.dataset.mm; save(); renderMarathon(); });
    $$("[data-mo]", view).forEach(b => b.onclick = () => { state.settings.maraOrder = b.dataset.mo; save(); mara = null; chain = null; renderMarathon(); });
    bindTopic(() => { mara = null; chain = null; renderMarathon(); });
  };
  const promptHtml = (g, t) => `<div class="mara-q">${codeBadge(g)}<span><span>${t === "cap" ? `Hauptstadt von <b>${esc(g.staat)}</b>?` : `Wer regiert <b>${esc(g.staat)}</b>?`}</span>${state.settings.maraOrder === "beitritt" && g.beitritt ? `<span class="mara-sub">Beitritt Nr. ${g.beitritt} · ${g.beitrittJahr}</span>` : ""}</span></div>`;

  let mara = null;
  function newMarathon() {
    const seq = maraSeq();
    mara = { key: maraKey(), t: topic(), seq, i: 0, errors: 0, misses: 0, hint: 0, triesHere: 0, start: 0, end: 0, gaveUp: false, log: [] };
  }
  function startClock(m) {
    if (!m.start) m.start = Date.now();
    if (!timers.length) timers.push(setInterval(() => { const el = $("#mTime"); if (el) el.textContent = fmtTime(Date.now() - m.start); }, 1000));
  }
  function renderMarathon() {
    if (state.settings.maraMode === "chain") return renderChain();
    clearTimers();
    if (!mara || mara.key !== maraKey()) newMarathon();
    const m = mara, t = m.t;
    if (m.end) return renderMarathonResult();
    const total = m.seq.length, done = m.i;
    const g = m.seq[m.i];
    const target = answerLabel(t, g);
    const hintTxt = m.hint ? target.replace(/[„“]/g, "").split(" ").map(w => w.slice(0, m.hint) + "·".repeat(Math.max(0, w.length - m.hint))).join(" ") : "";
    const best = state.marathon.best[m.key];
    view.innerHTML = `
      <h2 class="section-title">Training</h2>
      ${trainSeg("marathon")}
      ${topicSeg()}
      ${maraHead()}
      <p class="section-sub">Durchlauf: Tippe zu jedem Staat ${t === "cap" ? "die Hauptstadt" : "den Gouverneur"} ein – Fehler werden gezählt.${t === "gov" ? " Nachname reicht, wenn er eindeutig ist." : ""}</p>
      ${rangeChips(true)}
      <div class="stats" style="margin-top:0">
        <div class="stat"><div class="v" id="mTime">${m.start ? fmtTime(Date.now() - m.start) : "0:00"}</div><div class="l">Zeit</div></div>
        <div class="stat gold"><div class="v">${done}/${total}</div><div class="l">Geschafft</div></div>
        <div class="stat red"><div class="v">${m.errors}</div><div class="l">Fehler</div></div>
      </div>
      ${best ? `<div class="small muted center" style="margin-top:8px;font-family:var(--mono)">Fehlerfrei-Rekord: ${fmtTime(best)}</div>` : ""}
      <div class="box mt">
        ${promptHtml(g, t)}
        ${hintTxt ? `<div class="hint">${esc(hintTxt)}</div>` : ""}
        <form id="mForm" autocomplete="off">
          <input class="search" id="mIn" type="text" placeholder="${t === "cap" ? "Hauptstadt" : "Name"} eingeben…" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go">
        </form>
        <div class="sugg" id="sugg"></div>
        <div class="btn-row">
          <button class="btn sm" id="mHint">Tipp</button>
          <button class="btn sm" id="mSkip">Auflösen</button>
          <button class="btn sm ${state.settings.hints ? "gold" : ""}" id="mSug">Vorschläge ${state.settings.hints ? "an" : "aus"}</button>
        </div>
        <button class="btn sm red block mt" id="mQuit">⚑ Aufgeben</button>
      </div>
      ${m.log.length ? `<div class="box mt"><span class="eyebrow">Bisher</span><div class="mlog">${m.log.slice().reverse().map(e =>
        `<span class="mchip ${e.ok ? "" : "miss"}"><b>${e.g.id}</b> ${esc(answerLabel(t, e.g))}</span>`).join("")}</div></div>` : ""}`;

    const input = $("#mIn");
    bindMaraHead();
    bindSugg(input, $("#sugg"), submit, t);
    $("#mForm").onsubmit = e => { e.preventDefault(); submit(input.value); };
    $("#mHint").onclick = () => { m.hint = Math.min(m.hint + 1, 14); renderMarathon(); };
    $("#mSkip").onclick = () => advance(false, true);
    $("#mSug").onclick = () => { state.settings.hints = !state.settings.hints; save(); renderMarathon(); };
    $("#mQuit").onclick = () => {
      openSheet(`<span class="eyebrow red">Marathon</span>
        <h3 class="section-title" style="font-size:22px">Wirklich aufgeben?</h3>
        <p class="section-sub">Du hast ${m.i} von ${m.seq.length} geschafft. Der Lauf wird beendet und zählt nicht als abgeschlossen.</p>
        <div class="btn-row"><button class="btn" id="qNo">Weiterlaufen</button><button class="btn red" id="qYes">Aufgeben</button></div>`);
      $("#qNo").onclick = closeSheet;
      $("#qYes").onclick = () => { closeSheet(); m.gaveUp = true; m.end = Date.now(); if (!m.start) m.start = m.end; renderMarathon(); };
    };
    bindRange(() => { newMarathon(); renderMarathon(); });
    setTimeout(() => input.focus(), 50);
    if (m.start) startClock(m);

    function submit(raw) {
      const r = MATCH[t](raw);
      if (r.empty) return;
      startClock(m);
      if (r.amb) { toast("Mehrdeutig – bitte genauer eingeben", 2200); return; }
      if (r.label === target) return advance(true);
      m.errors++; m.triesHere++;
      logMiss(t, g.id, "type", r.label);
      toast(wrongMsg(t, r.label), 2200);
      shake(input); $("#sugg").innerHTML = "";
      $$(".stat.red .v", view).forEach(x => x.textContent = m.errors);
    }
    function advance(ok, revealed) {
      startClock(m);
      const clean = ok && m.triesHere === 0 && m.hint === 0;
      if (revealed) { m.errors++; m.misses++; logMiss(t, g.id, "type"); toast(`${g.staat}: ${target}`, 2200); }
      else if (m.hint) m.misses++;
      m.log.push({ g, ok: clean });
      grade(t, g.id, clean);
      m.i++; m.hint = 0; m.triesHere = 0;
      if (m.i >= m.seq.length) m.end = Date.now();
      renderMarathon();
    }
  }
  function renderMarathonResult() {
    const m = mara, t = m.t;
    const time = m.end - m.start;
    const perfect = !m.gaveUp && m.errors === 0 && m.misses === 0;
    if (!m.saved) {
      m.saved = true;
      if (!m.gaveUp) {
        state.marathon.finished++;
        if (perfect) {
          state.marathon.perfect++;
          if (!state.marathon.best[m.key] || time < state.marathon.best[m.key]) { state.marathon.best[m.key] = time; m.record = true; }
        }
      }
      save(); checkBadges();
    }
    const missed = m.log.filter(e => !e.ok).map(e => e.g);
    const rest = m.gaveUp ? m.seq.slice(m.i) : [];
    const row = g => `<button class="row" data-gov="${g.id}">${codeBadge(g, true)}<span class="info"><div class="nm">${esc(answerLabel(t, g))}</div><div class="yr">${esc(g.staat)}</div></span></button>`;
    view.innerHTML = `
      <h2 class="section-title">Training</h2>
      ${trainSeg("marathon")}
      <div class="box center">
        <span class="eyebrow ${m.gaveUp ? "red" : ""}">${m.gaveUp ? "Aufgegeben" : "Marathon beendet"}</span>
        <div class="result-big">${m.gaveUp ? `${m.i}/${m.seq.length}` : fmtTime(time)}</div>
        <p style="font-weight:800;font-size:18px;margin:12px 0 0">${m.gaveUp ? `Nach ${fmtTime(time)} · ${m.errors} Fehler` : perfect ? (m.record ? "Fehlerfrei – neuer Rekord!" : "Fehlerfrei! Respekt.") : `${m.errors} Fehler · ${missed.length} nicht auf Anhieb`}</p>
      </div>
      ${missed.length ? `<div class="box"><span class="eyebrow">Üben</span><div class="list">${missed.map(row).join("")}</div></div>` : ""}
      ${rest.length ? `<div class="box"><span class="eyebrow">Noch offen</span><div class="list">${rest.slice(0, 8).map(row).join("")}</div>${rest.length > 8 ? `<p class="note">… und ${rest.length - 8} weitere</p>` : ""}</div>` : ""}
      <button class="btn red block mt" id="maraAgain">Nochmal laufen</button>`;
    $$("[data-gov]", view).forEach(b => b.onclick = () => showGov(b.dataset.gov));
    $("#maraAgain").onclick = () => { newMarathon(); renderMarathon(); };
  }

  // Kette: so weit wie möglich, bei Fehler/„Weiß nicht“ die nächsten 3 zeigen, dann von vorne
  let chain = null;
  function newChain() {
    chain = { key: maraKey(), t: topic(), seq: maraSeq(), i: 0, round: 1, far: 0, reveal: null, done: false };
  }
  function renderChain() {
    clearTimers();
    if (!chain || chain.key !== maraKey()) newChain();
    const g0 = chain, t = g0.t;
    const best = state.chain.best[g0.key] || 0;
    const head = `
      <h2 class="section-title">Training</h2>
      ${trainSeg("marathon")}
      ${topicSeg()}
      ${maraHead()}
      <p class="section-sub">Kette: So weit du kommst. Beim ersten Fehler siehst du die nächsten 3 – dann geht's von vorne los.</p>
      ${rangeChips(true)}
      <div class="stats" style="margin-top:0">
        <div class="stat"><div class="v">${g0.round}</div><div class="l">Runde</div></div>
        <div class="stat gold"><div class="v">${g0.i}/${g0.seq.length}</div><div class="l">Diese Runde</div></div>
        <div class="stat red"><div class="v">${Math.max(best, g0.far)}</div><div class="l">Rekord</div></div>
      </div>`;
    const chainSoFar = g0.i ? `<div class="box mt"><span class="eyebrow">Deine Kette</span><div class="mlog">${g0.seq.slice(0, g0.i).map(x =>
      `<span class="mchip"><b>${x.id}</b> ${esc(answerLabel(t, x))}</span>`).join("")}</div></div>` : "";

    if (g0.done) {
      view.innerHTML = head + `
        <div class="box mt center fb-ok">
          <span class="eyebrow">Kette komplett</span>
          <div class="result-big">${g0.seq.length}/${g0.seq.length}</div>
          <p style="font-weight:800;font-size:18px;margin:12px 0 0">${g0.round === 1 ? "Im ersten Anlauf – stark!" : `Geschafft in ${g0.round} Runden.`}</p>
        </div>
        <button class="btn red block mt" id="cAgain">Neue Kette</button>`;
      bindMaraHead();
      $("#cAgain").onclick = () => { newChain(); renderChain(); };
      bindRange(() => { newChain(); renderChain(); });
      return;
    }
    if (g0.reveal !== null) {
      const next = g0.seq.slice(g0.reveal, g0.reveal + 3);
      view.innerHTML = head + `
        <div class="box mt fb-warn">
          <span class="eyebrow red">Hier hakt's</span>
          <h3 class="sub-h">Merke dir die nächsten ${next.length}:</h3>
          <div class="list">${next.map((x, k) => `
            <div class="row chain-next ${k === 0 ? "first" : ""}">${codeBadge(x, true)}
              <span class="info"><div class="nm">${esc(answerLabel(t, x))}</div><div class="yr">${esc(x.staat)}${t === "gov" ? " · " + esc(partyName(x.partei)) : ""}</div></span></div>`).join("")}</div>
        </div>
        <button class="btn navy block mt" id="cRestart">↻ Von vorne beginnen</button>
        ${chainSoFar}`;
      bindMaraHead();
      $("#cRestart").onclick = () => { g0.i = 0; g0.reveal = null; g0.round++; renderChain(); window.scrollTo({ top: 0 }); };
      bindRange(() => { newChain(); renderChain(); });
      return;
    }
    const g = g0.seq[g0.i];
    const target = answerLabel(t, g);
    view.innerHTML = head + `
      <div class="box mt">
        ${promptHtml(g, t)}
        <form id="cForm" autocomplete="off">
          <input class="search" id="cIn" type="text" placeholder="${t === "cap" ? "Hauptstadt" : "Name"} eingeben…" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go">
        </form>
        <div class="sugg" id="sugg"></div>
        <div class="btn-row">
          <button class="btn sm red" id="cDunno">Weiß nicht</button>
          <button class="btn sm ${state.settings.hints ? "gold" : ""}" id="cSug">Vorschläge ${state.settings.hints ? "an" : "aus"}</button>
        </div>
      </div>
      ${chainSoFar}`;
    const input = $("#cIn");
    bindMaraHead();
    const fail = () => { grade(t, g.id, false); g0.reveal = g0.i; renderChain(); };
    const submit = raw => {
      const r = MATCH[t](raw);
      if (r.empty) return;
      if (r.amb) { toast("Mehrdeutig – bitte genauer eingeben", 2200); return; }
      if (r.label === target) {
        if (g0.i >= g0.far) grade(t, g.id, true);       // nur neues Terrain zählt für den Lernstand
        g0.i++; g0.far = Math.max(g0.far, g0.i);
        if (g0.far > (state.chain.best[g0.key] || 0)) state.chain.best[g0.key] = g0.far;
        if (g0.i >= g0.seq.length) { g0.done = true; state.chain.completed++; }
        save(); checkBadges(); renderChain();
        const ni = $("#cIn"); if (ni) ni.focus();
        return;
      }
      toast(wrongMsg(t, r.label), 2400);
      logMiss(t, g.id, "type", r.label);
      fail();
    };
    bindSugg(input, $("#sugg"), submit, t);
    $("#cForm").onsubmit = e => { e.preventDefault(); submit(input.value); };
    $("#cDunno").onclick = () => { logMiss(t, g.id, "type"); fail(); };
    $("#cSug").onclick = () => { state.settings.hints = !state.settings.hints; save(); renderChain(); };
    bindRange(() => { newChain(); renderChain(); });
    setTimeout(() => input.focus(), 50);
  }

  // ================================================================
  // LEXIKON: LISTE · KARTE · STATISTIK
  // ================================================================
  const lexSeg = active => `<div class="seg">
      <button data-route="lexikon" class="${active === "lexikon" ? "on" : ""}">☰ Liste</button>
      <button data-route="map" class="${active === "map" ? "on" : ""}">${ICON.map} Karte</button>
      <button data-route="stats" class="${active === "stats" ? "on" : ""}">${ICON.stats} Statistik</button></div>`;
  let lexQuery = "";
  function renderLexikon() {
    view.innerHTML = `
      <h2 class="section-title">Lexikon</h2>
      ${lexSeg("lexikon")}
      <input class="search" id="q" type="search" placeholder="Staat, Kürzel, Name, Partei, Stichwort…" value="${esc(lexQuery)}" autocomplete="off">
      <p class="note" style="margin:-4px 0 12px">Stand ${fmtDate(STAND)} · Pips = Lernstand ${TOPICS[topic()].label}</p>
      <div class="list" id="lexList"></div>`;
    const draw = () => {
      const q = norm(lexQuery);
      const match = g => {
        if (!q) return true;
        if (q.length <= 2) return g.id.toLowerCase() === q || norm(g.staat).startsWith(q) || norm(g.name).split(" ").some(x => x.startsWith(q));
        const hay = norm([g.staat, ...g.alias, g.id, g.name, g.hauptstadt, partyName(g.partei), g.partei === "D" ? "demokrat" : g.partei === "R" ? "republikaner" : "", g.vize || "", g.vorgaenger ? g.vorgaenger.name : "", ...g.fakten].join(" | "));
        return hay.includes(q);
      };
      let html = "";
      for (const r of REGIONEN) {
        const items = ORDER.filter(g => g.region === r.id && match(g));
        if (!items.length) continue;
        html += `<div class="era-sep"><span>${esc(r.name)} · ${esc(r.de)}</span></div>
          <div class="era-act"><span class="muted small">${GOVS.filter(g => g.region === r.id).length} Einträge</span>
            <button class="chip" data-reg-go="cards" data-reg="${r.id}">▣ Lernen</button>
            <button class="chip" data-reg-go="quiz" data-reg="${r.id}">? Quiz</button></div>`;
        html += items.map(g => `
          <button class="row" data-gov="${g.id}">
            ${codeBadge(g, true)}
            <span class="info"><div class="nm">${esc(g.name)}</div><div class="yr">${esc(g.staat)} · ${g.partei} · ${statusText(g)}</div></span>
            ${isFuture(g) ? `<span class="tag gold new">neu</span>` : ""}${pips(g.id)}
          </button>`).join("");
      }
      $("#lexList").innerHTML = html || `<p class="muted center">Nichts gefunden.</p>`;
      $$("[data-reg-go]", view).forEach(b => b.onclick = () => {
        state.settings.regions = [b.dataset.reg]; state.settings.weak = false; state.settings.party = ""; save();
        if (b.dataset.regGo === "quiz") quiz = null; else cur = null;
        go(b.dataset.regGo);
      });
      $$("[data-gov]", view).forEach(b => b.onclick = () => showGov(b.dataset.gov));
    };
    $("#q").addEventListener("input", e => { lexQuery = e.target.value; draw(); });
    draw();
  }

  function renderMap() {
    const mode = state.settings.mapColor === "level" ? "level" : "party";
    const cls = g => mode === "party" ? "m" + partyClass(g) : "lvl" + boxOf(g.id);
    const tile = g => `<button class="mtile ${cls(g)}" data-gov="${g.id}" style="grid-column:${g.grid[0] + 1};grid-row:${g.grid[1] + 1}" aria-label="${esc(g.staat)}">${g.id}${isFuture(g) ? `<i class="dot"></i>` : ""}</button>`;
    const main = GOVS.filter(g => g.grid[1] <= 7), terr = GOVS.filter(g => g.grid[1] === 8);
    const cnt = p => GOVS.filter(g => g.typ === "staat" && partyClass(g) === p).length;
    view.innerHTML = `
      <h2 class="section-title">Karte</h2>
      ${lexSeg("map")}
      <div class="seg sm-seg">
        <button data-mc="party" class="${mode === "party" ? "on" : ""}">Farbe = Partei</button>
        <button data-mc="level" class="${mode === "level" ? "on" : ""}">Farbe = Lernstand</button>
      </div>
      ${mode === "level" ? topicSeg() : ""}
      <div class="box map-box">
        <div class="tmap">${main.map(tile).join("")}</div>
        <div class="mini-h" style="margin:14px 0 6px">Territorien</div>
        <div class="tmap terr">${terr.map(g => tile(Object.assign({}, g, { grid: [g.grid[0], 0] })).replace(/style="[^"]*"/, "")).join("")}</div>
      </div>
      ${mode === "party"
        ? `<div class="legend"><span><i class="mD"></i>Demokraten (${cnt("D")} Staaten)</span><span><i class="mR"></i>Republikaner (${cnt("R")})</span><span><i class="mO"></i>andere</span><span><i class="lg-dot"></i>Amtsantritt steht bevor</span></div>`
        : `<div class="legend"><span><i class="lvl0"></i>neu</span><span><i class="lvl1"></i>schwach</span><span><i class="lvl2"></i>lernend</span><span><i class="lvl3"></i>gut</span><span><i class="lvl4"></i>sicher</span><span><i class="lvl5"></i>Meister</span></div>`}
      <p class="note">Vereinfachte Kachelkarte: ein Quadrat pro Staat, grob nach Lage angeordnet. Tippe ein Kürzel für den Steckbrief.</p>`;
    $$("[data-gov]", view).forEach(b => b.onclick = () => showGov(b.dataset.gov));
    $$("[data-mc]", view).forEach(b => b.onclick = () => { state.settings.mapColor = b.dataset.mc; save(); renderMap(); });
    bindTopic(renderMap);
  }

  // ---------- Statistik ----------
  let statScope = "states";
  function renderStats() {
    const all = statScope === "all";
    const set = all ? GOVS : GOVS.filter(g => g.typ === "staat");
    const N = set.length;
    const nowY = new Date().getFullYear();
    const count = (arr, key) => {
      const m = new Map();
      arr.forEach(x => { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); });
      return [...m.entries()].map(([k, v]) => ({ k, v, n: v.length }));
    };
    const bars = (rows, opts = {}) => {
      const max = opts.max || Math.max(...rows.map(r => r.n));
      return `<div class="sbars">${rows.map(r => `
        <div class="sbar">
          <div class="sb-l">${esc(r.k)}</div>
          <div class="sb-track"><div class="sb-fill ${opts.cls ? opts.cls(r) : ""}" style="width:${r.n ? Math.max(4, 100 * r.n / max) : 0}%"></div></div>
          <div class="sb-v">${opts.fmt ? opts.fmt(r.n) : r.n}</div>
          ${opts.names ? `<div class="sb-names">${r.v.map(g => g.id).join(" · ")}</div>` : ""}
        </div>`).join("")}</div>`;
    };
    const gChip = g => `<button class="chip" data-gov="${g.id}">${g.id} · ${esc(g.name)}</button>`;
    const kpi = (v, l, cls = "") => `<div class="stat ${cls}"><div class="v">${v}</div><div class="l">${l}</div></div>`;

    const parties = ["D", "R", "I", "PNP"].map(p => ({ k: partyName(p), p, v: set.filter(g => g.partei === p), n: set.filter(g => g.partei === p).length })).filter(r => r.n);
    const pcls = r => r.p === "D" ? "D" : r.p === "R" ? "R" : "O";
    const women = set.filter(g => g.geschlecht === "w");
    const sexRows = [{ k: "Frauen", v: women, n: women.length }, { k: "Männer", v: set.filter(g => g.geschlecht === "m"), n: N - women.length }];
    const byParty = p => { const s = set.filter(g => g.partei === p); return s.length ? Math.round(100 * s.filter(g => g.geschlecht === "w").length / s.length) : 0; };
    const withAge = set.filter(g => g.geburtsjahr).map(g => ({ g, a: nowY - g.geburtsjahr }));
    const avgAge = withAge.length ? Math.round(withAge.reduce((s, x) => s + x.a, 0) / withAge.length) : "–";
    const ageRows = [["unter 45", 0, 44], ["45–54", 45, 54], ["55–64", 55, 64], ["65+", 65, 120]]
      .map(([k, lo, hi]) => { const v = withAge.filter(x => x.a >= lo && x.a <= hi).map(x => x.g); return { k, v, n: v.length }; });
    const young = [...withAge].sort((a, b) => a.a - b.a).slice(0, 3), old = [...withAge].sort((a, b) => b.a - a.a).slice(0, 3);
    const inOffice = set.filter(g => !isFuture(g));
    const longest = [...inOffice].sort((a, b) => a.seit.localeCompare(b.seit)).slice(0, 5);
    const newest = set.filter(isFuture).sort((a, b) => b.seit.localeCompare(a.seit));
    const elections = count(set, g => String(g.wahl)).sort((a, b) => a.k.localeCompare(b.k));
    const limited = set.filter(g => g.begrenzt), unlimited = set.filter(g => !g.begrenzt), lastTerm = set.filter(g => g.letzteAmtszeit);
    const flips = set.filter(g => isFuture(g) && g.vorgaenger && g.vorgaenger.partei !== g.partei);
    const noVize = set.filter(g => !g.vize);
    const twoYear = set.filter(g => g.amtszeitJahre === 2);
    const split = set.filter(g => g.vize && /\((D|R)\)/.test(g.vize) && !g.vize.includes(`(${g.partei})`));
    const ret = set.filter(g => g.wiedergewaehlt === 2026);
    const regionRows = REGIONEN.filter(r => all || r.id !== "Territorien").map(r => {
      const v = set.filter(g => g.region === r.id);
      return { k: r.id === "Territorien" ? "D.C./Terr." : r.name, v, n: v.length, d: v.filter(g => g.partei === "D").length };
    });
    const yearsIn = g => { const [y, m] = g.seit.split("-").map(Number); const d = new Date(); return (d.getFullYear() + d.getMonth() / 12) - (y + (m - 1) / 12); };

    view.innerHTML = `
      <h2 class="section-title">Statistik</h2>
      ${lexSeg("stats")}
      <div class="seg sm-seg">
        <button data-sc="states" class="${all ? "" : "on"}">50 Staaten</button>
        <button data-sc="all" class="${all ? "on" : ""}">Alle ${TOTAL} (inkl. D.C. &amp; Terr.)</button>
      </div>
      <div class="stats" style="margin-top:0">
        ${kpi(parties.find(r => r.p === "D") ? parties.find(r => r.p === "D").n : 0, "Demokraten", "gold")}${kpi(parties.find(r => r.p === "R") ? parties.find(r => r.p === "R").n : 0, "Republikaner", "red")}${kpi(women.length, "Frauen")}
      </div>
      <p class="note center">Stand ${fmtDate(STAND)} · gezählt werden die Gewählten (ab Amtsantritt 2026/27)</p>

      <section class="box mt">
        <span class="eyebrow">Parteien</span>
        <h3 class="sub-h">Parteienverteilung</h3>
        ${bars(parties, { cls: pcls, names: true })}
        <h3 class="sub-h mt">Demokraten je Region</h3>
        <div class="sbars">${regionRows.map(r => `
          <div class="sbar"><div class="sb-l">${esc(r.k)}</div>
          <div class="sb-track split"><div class="sb-fill D" style="width:${r.n ? 100 * r.d / r.n : 0}%"></div><div class="sb-fill R" style="width:${r.n ? 100 * (r.n - r.d) / r.n : 0}%"></div></div>
          <div class="sb-v">${r.d}/${r.n}</div></div>`).join("")}</div>
        <p class="note">Blau = Demokraten, Rot = Republikaner oder andere.</p>
      </section>

      <section class="box mt">
        <span class="eyebrow">Frauen</span>
        <h3 class="sub-h">Frauenanteil: ${Math.round(100 * women.length / N)} %</h3>
        ${bars(sexRows, { max: N })}
        <div class="two mt"><div class="rec-box"><div class="rv">${byParty("D")} %</div><div class="rl">Frauen bei den <b>Demokraten</b></div></div>
        <div class="rec-box"><div class="rv">${byParty("R")} %</div><div class="rl">Frauen bei den <b>Republikanern</b></div></div></div>
        <div class="chipwrap mt">${women.map(gChip).join("")}</div>
      </section>

      <section class="box mt">
        <span class="eyebrow">Alter</span>
        <h3 class="sub-h">Alter ${nowY} · Ø ${avgAge} Jahre</h3>
        ${bars(ageRows, { names: true })}
        <div class="two mt">
          <div><div class="mini-h">Jüngste</div>${young.map(x => `<div class="rec"><b>${x.a}</b> ${esc(x.g.name)}</div>`).join("")}</div>
          <div><div class="mini-h">Älteste</div>${old.map(x => `<div class="rec"><b>${x.a}</b> ${esc(x.g.name)}</div>`).join("")}</div>
        </div>
        <p class="note">Alter aus dem Geburtsjahr berechnet (± 1 Jahr). ${set.length - withAge.length ? `Ohne gesichertes Geburtsjahr: ${set.filter(g => !g.geburtsjahr).map(g => g.id).join(", ")}.` : ""}</p>
      </section>

      <section class="box mt">
        <span class="eyebrow">Amtszeit</span>
        <h3 class="sub-h">Am längsten im Amt (Jahre)</h3>
        ${bars(longest.map(g => ({ k: g.id, v: [g], n: Math.round(yearsIn(g) * 10) / 10 })), { fmt: n => n.toFixed(1).replace(".", ",") })}
        <p class="note">${longest.map(g => `${g.id}: ${esc(g.name)} (seit ${fmtDate(g.seit)})`).join(" · ")}</p>
        <h3 class="sub-h mt">Kürzeste Amtszeit: neu im Amt</h3>
        ${newest.length ? `<p class="small" style="margin:0 0 8px">${newest.length} Amtsinhaber treten ihr Amt erst noch an – als Letzte am ${fmtDate(newest[0].seit)}:</p><div class="chipwrap">${newest.slice(0, 4).map(gChip).join("")}</div>`
          : `<div class="chipwrap">${[...inOffice].sort((a, b) => b.seit.localeCompare(a.seit)).slice(0, 4).map(gChip).join("")}</div>`}
      </section>

      <section class="box mt">
        <span class="eyebrow">Wahlen</span>
        <h3 class="sub-h">Nächste reguläre Wahl</h3>
        ${bars(elections, { names: true })}
        <p class="note">Kentucky, Louisiana und Mississippi wählen in ungeraden Jahren, New Jersey und Virginia ein Jahr nach der Präsidentenwahl. New Hampshire und Vermont wählen alle zwei Jahre.</p>
      </section>

      <section class="box mt">
        <span class="eyebrow">Begrenzung</span>
        <h3 class="sub-h">Amtszeitbegrenzungen</h3>
        ${bars([{ k: "begrenzt", v: limited, n: limited.length }, { k: "unbegrenzt", v: unlimited, n: unlimited.length }], { max: N, names: true })}
        <h3 class="sub-h mt">In der letzten erlaubten Amtszeit: ${lastTerm.length}</h3>
        <div class="chipwrap">${lastTerm.map(gChip).join("")}</div>
        <p class="note">Virginia verbietet die direkte Wiederwahl. Viele Staaten erlauben zwei Amtszeiten in Folge, einige nur zwei insgesamt.</p>
      </section>

      <section class="box mt">
        <span class="eyebrow">Kurioses</span>
        <h3 class="sub-h">Wahl 2026 &amp; mehr</h3>
        <div class="recs">
          <div class="rec-box"><div class="rv">${flips.length}</div><div class="rl">Wechsel der Partei bei der Wahl 2026<br><b>${flips.map(g => g.id).join(", ")}</b></div></div>
          <div class="rec-box"><div class="rv">${ret.length}</div><div class="rl">Amtsinhaber 2026 wiedergewählt</div></div>
          <div class="rec-box"><div class="rv">${noVize.length}</div><div class="rl">ohne Vize-Gouverneur<br><b>${noVize.map(g => g.id).join(", ")}</b></div></div>
          <div class="rec-box"><div class="rv">${twoYear.length}</div><div class="rl">mit nur 2 Jahren Amtszeit<br><b>${twoYear.map(g => g.id).join(", ") || "–"}</b></div></div>
        </div>
        <ul class="facts">
          ${split.map(g => `<li><b>${esc(g.staat)}:</b> Gouverneur und Vize gehören verschiedenen Parteien an (${esc(g.name)}, ${g.partei} – ${esc(g.vize)}).</li>`).join("")}
          <li>Dienstältester Gouverneur: <b>${esc(longest[0].name)}</b> (${esc(longest[0].staat)}, seit ${longest[0].seit.slice(0, 4)}).</li>
          <li>Dritte Amtszeit 2027: <b>Ned Lamont</b> (CT), <b>JB Pritzker</b> (IL) und <b>Brad Little</b> (ID) – in ihren Staaten gibt es keine Begrenzung.</li>
          <li>Abgewählte Amtsinhaber 2026: <b>Greg Abbott</b> (TX) und <b>Joe Lombardo</b> (NV). Dan McKee (RI) verlor bereits die Vorwahl.</li>
          <li>In Alaska und Hawaii beginnt die Amtszeit schon Anfang Dezember, in North Dakota Mitte Dezember.</li>
        </ul>
      </section>`;
    $$("[data-gov]", view).forEach(b => b.onclick = () => showGov(b.dataset.gov));
    $$("[data-sc]", view).forEach(b => b.onclick = () => { statScope = b.dataset.sc; const y = window.scrollY; renderStats(); window.scrollTo(0, y); });
  }

  // ================================================================
  // Router
  // ================================================================
  const routes = { home: renderHome, cards: renderCards, quiz: renderQuiz, match: renderMatch, marathon: renderMarathon, lexikon: renderLexikon, map: renderMap, errors: renderErrors, drill: renderDrill, stats: renderStats };
  const tabOf = { errors: "home", drill: "home", match: "match", marathon: "match", lexikon: "lexikon", map: "lexikon", stats: "lexikon" };
  function go(route) {
    if (!routes[route]) route = "home";
    clearTimers();
    $$(".tab").forEach(t => t.classList.toggle("on", t.dataset.route === (tabOf[route] || route)));
    closeSheet();
    routes[route]();
    window.scrollTo({ top: 0 });
    if (location.hash !== "#" + route) history.replaceState(null, "", "#" + route);
  }
  let lastTrain = null, lastLex = null;
  document.addEventListener("click", e => {
    const r = e.target.closest("[data-route]");
    if (!r) return;
    e.preventDefault();
    // Tabs merken sich den zuletzt genutzten Unterbereich
    let route = r.dataset.route;
    if (r.classList.contains("tab") && route === "match" && lastTrain) route = lastTrain;
    if (r.classList.contains("tab") && route === "lexikon" && lastLex) route = lastLex;
    if (route === "match" || route === "marathon") lastTrain = route;
    if (route === "lexikon" || route === "map" || route === "stats") lastLex = route;
    go(route);
  });
  window.addEventListener("hashchange", () => { const r = location.hash.slice(1); if (routes[r]) go(r); });
  go(location.hash.slice(1) || "home");
  checkBadges(true);

  // ---------- Gedrückt-Effekt für Touch (iOS zeigt :active sonst kaum) ----------
  (function pressFx() {
    const SEL = ".btn, .mode, .answer, .pill, .row, .pod, .chip, .tile, .mtile, .tab, .seg button, .medal, .sheet-close, .slot[data-unplace], .flip";
    let el = null, t0 = 0, x0 = 0, y0 = 0;
    const release = () => {
      if (!el) return;
      const e = el; el = null;
      setTimeout(() => e.classList.remove("pressed"), Math.max(0, 130 - (Date.now() - t0)));
    };
    document.addEventListener("pointerdown", ev => {
      const t = ev.target.closest(SEL);
      if (!t || t.disabled) return;
      el = t; t0 = Date.now(); x0 = ev.clientX; y0 = ev.clientY;
      t.classList.add("pressed");
    }, { passive: true });
    document.addEventListener("pointermove", ev => { if (el && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { el.classList.remove("pressed"); el = null; } }, { passive: true });
    ["pointerup", "pointercancel"].forEach(n => document.addEventListener(n, release, { passive: true }));
    document.addEventListener("touchstart", () => {}, { passive: true });
  })();

  // ---------- Feste Kopfzeile: Höhe messen ----------
  const topbar = $(".topbar");
  const setHead = () => document.documentElement.style.setProperty("--head-h", topbar.offsetHeight + "px");
  setHead(); window.addEventListener("resize", setHead); window.addEventListener("load", setHead);
  window.addEventListener("orientationchange", () => setTimeout(setHead, 300));
  if (window.ResizeObserver) { try { new ResizeObserver(setHead).observe(topbar, { box: "border-box" }); } catch { new ResizeObserver(setHead).observe(topbar); } }
  setTimeout(setHead, 600);

  // ---------- Intro-Animation (~5 s, Tippen überspringt) ----------
  (function intro() {
    const el = $("#intro");
    if (!el) return;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const T0 = performance.now();
    const C_START = 2550, C_END = 3950, OUT = reduce ? 1200 : 4400;
    const SEQ = GOVS.filter(g => g.beitritt).sort((a, b) => a.beitritt - b.beitritt);   // Beitrittsreihenfolge DE → HI
    const code = $("#inNum"), name = $("#inName"), sub = $("#inYears"), nr = $("#inNo");
    let raf, done = false, last = 0;
    const tick = now => {
      const t = now - T0;
      if (t >= C_START && !done) {
        const k = Math.min(1, (t - C_START) / (C_END - C_START));
        const e = 1 - Math.pow(1 - k, 3);
        const n = Math.max(1, Math.min(SEQ.length, Math.round(1 + e * (SEQ.length - 1))));
        if (n !== last) {
          last = n; const g = SEQ[n - 1];
          code.textContent = g.id; nr.textContent = String(n).padStart(2, "0"); name.textContent = g.name; sub.textContent = `${g.staat} · ${g.beitrittJahr}`;
        }
        if (k >= 1) { done = true; $(".in-counter").classList.add("done"); }
      }
      if (t < OUT) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    let finished = false;
    const finish = fast => {
      if (finished) return; finished = true;
      cancelAnimationFrame(raf);
      if (fast) el.style.transitionDuration = ".35s";
      el.classList.add("out");
      setTimeout(() => { el.remove(); document.body.classList.remove("intro-on"); }, fast ? 380 : 620);
    };
    const t1 = setTimeout(() => finish(false), OUT);
    el.addEventListener("click", () => { clearTimeout(t1); finish(true); });
  })();

  // ---------- Offline (Service Worker) ----------
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
