"use strict";
/* FM Україна, Telegram Mini App. No server and no tracking: clubs lie in data.js, the only thing kept is the user's own club (cloud storage of Telegram or this browser). */
const CFG = {channel: "https://t.me/ukrafm", app: "https://t.me/Fmua_bot?startapp=", release: null};  // release: link to the files once 0.1 is out
const D = window.DATA, tg = window.Telegram && Telegram.WebApp, inTg = !!(tg && tg.platform && tg.platform !== "unknown");
const [ID, UK, EN, OB, LG, TUK, TEN, SQ, CR, KIT, SHOT, LAT, LON, BORN, VEN, CAP, SURE, COL] = [...Array(18).keys()];
const T = {
  uk: {tabs: ["Головна", "Клуби", "Карта", "База"], title: "Український футбол у FM27", lead: "Від УПЛ до ліг районів і громад. Справжні клуби, склади, стадіони та кубки.", st: ["клубів", "гравців", "ліг", "кубки"],
    find: "Клуб або місто", mine: "Мій клуб", pick: "Оберіть свій клуб", pickSub: "Він завжди буде тут, на головній", rnd: "Випадковий клуб", all: "Усі клуби", crests: "Емблеми з бази", land: "Всеукраїнські ліги", obl: "Області",
    clubs: n => pl(n, "клуб", "клуби", "клубів"), leagues: n => pl(n, "ліга", "ліги", "ліг"), players: n => pl(n, "гравець", "гравці", "гравців"), none: "Нічого не знайдено", noneSub: "Спробуйте назву міста або села", more: n => `Ще ${n}. Уточніть пошук`,
    back: "Назад", lv: "Рівень", league: "Ліга", ground: "Стадіон", cap: "Місткість", squad: "Гравців у базі", born: "Засновано", inEd: "Є у виданнях", kit: "Домашня форма", shot: "Намальовано за фото команди", plain: "У кольорах клубу",
    nocrest: "Емблеми цього клубу ще немає у відкритих джерелах.", nosquad: "Склад ніхто не публікує, гравців створить гра", si: "Склад від самої гри", star: "Зробити моїм", starred: "Мій клуб ✓", onmap: "На карті", share: "Поділитися", shareText: c => `${c}: цей клуб є у базі FM Україна для Football Manager 27`,
    ua: "Уся Україна", hint: "Торкніться точки. Двома пальцями або коліщатком: наблизити. Точки: © учасники OpenStreetMap.", keys: ["УПЛ, Перша, Друга", "Аматори та області", "Нижчі ліги"], soon: "Версія 0.1 готується", soonSub: "Файли з'являться в каналі одразу після виходу.", chan: "Відкрити канал", get: "Завантажити", ready: "Версія 0.1 вийшла",
    eds: "Видання", edsNote: "У грі потрібна одна база. Більше клубів означає довше створення світу.", adv: "радимо", ed: {d5: "Прем'єр-ліги областей. Найлегша.", d8: "Усе, де вистачає даних.", dx: "Усе, що зібрали, з районами і громадами. Експериментальна."}, depth: "рівнів", how: "Як поставити",
    steps: ["Закрийте гру", "Запустіть інсталятор або покладіть один файл .fmf у папку editor data", "У новій кар'єрі позначте лише файл FM Україна", "У додаткових налаштуваннях оберіть найнижчий рядок українських ліг", "Почніть нову кар'єру: у розпочатих база не працює"],
    road: "Що далі", about: "Про проєкт", lang: "Мова", foot: "Некомерційний фанатський проєкт. Не пов'язаний зі Sports Interactive, SEGA та УАФ. Емблеми належать клубам."},
  en: {tabs: ["Home", "Clubs", "Map", "Database"], title: "The football of Ukraine in FM27", lead: "From the Premier League down to districts and communities. Real clubs, squads, grounds and cups.", st: ["clubs", "players", "leagues", "cups"],
    find: "Club or town", mine: "My club", pick: "Choose your club", pickSub: "It will always wait for you here", rnd: "Random club", all: "All clubs", crests: "Crests in the database", land: "National leagues", obl: "Regions",
    clubs: n => `${n} club${n === 1 ? "" : "s"}`, leagues: n => `${n} league${n === 1 ? "" : "s"}`, players: n => `${n} player${n === 1 ? "" : "s"}`, none: "Nothing found", noneSub: "Try the name of the town", more: n => `${n} more. Narrow the search`,
    back: "Back", lv: "Level", league: "League", ground: "Ground", cap: "Capacity", squad: "Players in the database", born: "Founded", inEd: "In the editions", kit: "Home kit", shot: "Drawn after a photo of the team", plain: "In the colours of the club",
    nocrest: "No open source shows a crest of this club yet.", nosquad: "Nobody publishes the squad, the game creates the players", si: "The squad is the game's own", star: "Make it mine", starred: "My club ✓", onmap: "On the map", share: "Share", shareText: c => `${c} is in the FM Ukraina database for Football Manager 27`,
    ua: "All Ukraine", hint: "Tap a dot. Pinch or use the wheel to zoom. Points: © OpenStreetMap contributors.", keys: ["Top three leagues", "Amateurs and regions", "Lower leagues"], soon: "Version 0.1 is on its way", soonSub: "The files will be in the channel as soon as it is out.", chan: "Open the channel", get: "Download", ready: "Version 0.1 is out",
    eds: "Editions", edsNote: "The game needs one database. More clubs mean a longer creation of the world.", adv: "best choice", ed: {d5: "Premier leagues of the regions. The lightest.", d8: "Everything with solid data.", dx: "All we have, with districts and communities. Experimental."}, depth: "levels", how: "How to install",
    steps: ["Close the game", "Run the installer, or put one .fmf file into the folder editor data", "In a new career tick only the FM Ukraina file", "In the advanced setup choose the lowest line of the Ukrainian leagues", "Start a new career: the database does not work in a running one"],
    road: "What comes next", about: "About the project", lang: "Language", foot: "A free fan project, not affiliated with Sports Interactive, SEGA or the UAF. Crests belong to their clubs."}};
function pl(n, a, b, c) { const d = n % 10, h = n % 100; return `${n} ${d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c}`; }

const store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} try { tg.isVersionAtLeast("6.9") && tg.CloudStorage.setItem(k, v || ""); } catch {} }};
let lang = store.get("lang") || ((inTg && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code || navigator.language || "uk").startsWith("en") ? "en" : "uk"), mine = store.get("mine");
const $ = s => document.querySelector(s), t = k => T[lang][k], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), num = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u202f");
const name = c => c[lang === "uk" ? UK : EN], town = c => c[lang === "uk" ? TUK : TEN], league = l => l[lang === "uk" ? 0 : 1], lv = c => D.lg[c[LG]][2];
const oblast = i => lang === "uk" ? D.ob[i][0] : D.ob[i][1], shortOb = i => oblast(i).replace(" область", "");
const byId = new Map(D.cl.map(c => [c[ID], c])), of = (k, v) => D.cl.filter(c => c[k] === v);
const RAMP = ["#e0a100", "#c98a00", "#b27800", "#3a8f5c", "#2f7fd6", "#3b6fc9", "#4a60bb", "#5a54ab", "#69499a", "#753f88"], shade = l => RAMP[l - 1];
const buzz = k => { try { k === "tap" ? tg.HapticFeedback.impactOccurred("light") : tg.HapticFeedback.selectionChanged(); } catch {} };
const link = u => { if (inTg && u.startsWith("https://t.me/")) tg.openTelegramLink(u); else if (inTg) tg.openLink(u); else window.open(u, "_blank", "noopener"); };

const I = (d, x = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const ICON = [I('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5v-6h5v6"/>'), I('<path d="M12 3.5c2.5 1.4 5 2 7.5 2V12c0 4.3-3 7-7.500 8.500C7.500 19 4.500 16.300 4.500 12V5.500c2.500 0 5-.6 7.500-2z"/>'),
  I('<path d="M12 20.500s6.500-5.700 6.500-10.500a6.500 6.500 0 0 0-13 0c0 4.800 6.500 10.500 6.500 10.500z"/><circle cx="12" cy="10" r="2.300"/>'), I('<path d="M12 4v10.500m0 0 4-4m-4 4-4-4"/><path d="M4.500 16v2.500a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/>')];
const LENS = I('<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>'), CHEV = '<svg class="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.500 1.500 5 5-5 5"/></svg>';
const mono = c => name(c).replace(/^(ФК|СК|ФСК|ДЮСШ|FC|SC|FSC)\s+/i, "").replace(/[«»"']/g, "").slice(0, 2).toUpperCase();
const crest = c => c[CR] ? `<img src="img/c/${c[CR]}.webp" alt="" loading="lazy">` : `<span class="mono">${esc(mono(c))}</span>`;
const row = (c, sub) => `<button class="row" data-club="${c[ID]}"><span class="pic">${crest(c)}</span><span><b>${esc(name(c))}</b><small>${esc(sub || town(c))}</small></span>${CHEV}</button>`;
const lgRow = (i, l) => `<button class="row" data-lg="${i}"><span class="lv" style="background:${shade(l[2])}">${l[2]}</span><span><b>${esc(short(l))}</b><small>${t("clubs")(of(LG, i).length)}</small></span>${CHEV}</button>`;
const short = l => { const s = league(l).replace(/^Ukrainian /, ""); if (lang !== "uk" || l[2] < 5) return s; const p = s.split(", "); return p.length > 1 && / область$|^м\. /.test(p[0]) ? cap1(p.slice(1).join(", ")) : s; }, cap1 = s => s[0].toUpperCase() + s.slice(1);

/* ---- pages ---- */
const LEAGUE_ORDER = D.lg.map((l, i) => [l, i]).sort((a, b) => a[0][2] - b[0][2] || a[0][0].localeCompare(b[0][0], "uk", {numeric: true}));
const PAGE = {
  home() {
    const m = byId.get(mine), C = D.cl.filter(c => c[CR]), some = Array.from({length: 18}, (_, i) => C[(i * 37 + new Date().getDate() * 11) % C.length]);
    return `<section class="hero"><img class="logo" src="img/logo.webp" alt="FM Україна"><h1>${t("title")}</h1><p>${t("lead")}</p><div class="bar"></div><div class="stats">${D.st.map((n, i) => `<div><b>${num(n)}</b><span>${t("st")[i]}</span></div>`).join("")}</div>${land("dots")}</section>
    <p class="cap">${t("mine")}</p><div class="card">${m ? row(m, league(D.lg[m[LG]])) : `<button class="row" data-tab="1"><span class="lv" style="background:var(--btn)">★</span><span><b>${t("pick")}</b><small>${t("pickSub")}</small></span>${CHEV}</button>`}</div>
    <p class="cap">${t("crests")}</p><div class="strip">${some.map(c => `<button class="badge press" data-club="${c[ID]}" aria-label="${esc(name(c))}">${crest(c)}</button>`).join("")}</div>
    <div class="two" style="margin-top:16px"><button class="go" data-tab="1">${t("all")}</button><button class="go quiet" data-random>${t("rnd")}</button></div><p class="note" style="text-align:center;margin-top:22px">${t("foot")}</p>`;
  },
  clubs() {
    return `<label class="find">${LENS}<input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="${t("find")}" value="${esc(S.q || "")}"><button data-clear aria-label="×" ${S.q ? "" : "hidden"}>×</button></label><div id="found">${found()}</div>`;
  },
  region() {
    const L = LEAGUE_ORDER.filter(([l]) => l[3] === S.ob), n = of(OB, S.ob).filter(c => lv(c) > 3);
    const top = n.filter(c => lv(c) === 4), pro = of(OB, S.ob).filter(c => lv(c) < 4);
    return `${crumb()}<div class="title"><h2>${esc(oblast(S.ob))}</h2><p>${t("clubs")(n.length)} · ${t("leagues")(L.length)}</p></div>${pro.length || top.length ? `<p class="cap">${t("land")}</p><div class="card many">${[...pro, ...top].map(c => row(c, league(D.lg[c[LG]]))).join("")}</div>` : ""}
    ${[...new Set(L.map(([l]) => l[2]))].map(v => `<p class="cap">${t("lv")} ${v}</p><div class="card many">${L.filter(([l]) => l[2] === v).map(([l, i]) => lgRow(i, l)).join("")}</div>`).join("")}`;
  },
  league() {
    const l = D.lg[S.lg], C = of(LG, S.lg).sort((a, b) => name(a).localeCompare(name(b), lang));
    return `${crumb()}<div class="title"><h2>${esc(league(l))}</h2><p>${t("lv")} ${l[2]} · ${t("clubs")(C.length)}</p></div><div class="card many" style="margin-top:14px">${C.map(c => row(c)).join("")}</div>`;
  },
  map() {
    return `<div class="chips"><button data-zoom="-1" class="${S.at == null ? "on" : ""}">${t("ua")}</button>${D.ob.map((o, i) => [i, of(OB, i).length]).filter(([i, n]) => n > 1 && D.ob[i][0]).sort((a, b) => b[1] - a[1]).map(([i]) => `<button data-zoom="${i}" class="${S.at === i ? "on" : ""}">${esc(shortOb(i))}</button>`).join("")}</div>
    <div class="map">${land("land")}<div class="zoom"><button data-z="1" aria-label="+">+</button><button data-z="-1" aria-label="−">−</button></div><div id="pick"></div></div><p class="key">${[["#ffd500", 0], ["#6fb2ff", 1], ["#dfe8fb", 2]].map(([c, i]) => `<span><i style="background:${c}"></i>${t("keys")[i]}</span>`).join("")}</p><p class="note" style="margin-left:8px">${t("hint")}</p>`;
  },
  base() {
    const out = !!CFG.release;
    return `<section class="hero"><img class="logo" src="img/logo.webp" alt=""><h1>${t(out ? "ready" : "soon")}</h1><p>${out ? t("lead") : t("soonSub")}</p><div class="bar"></div><button class="go" style="max-width:320px;background:var(--sun);color:#1b1500" data-link="${CFG.release || CFG.channel}">${t(out ? "get" : "chan")}</button>${land("dots")}</section>
    <p class="cap">${t("eds")}</p><div class="eds">${D.ed.map(e => `<div class="card ed"><h3>${e.name}${e.k === "d8" ? `<em>${t("adv")}</em>` : ""}</h3><p>${t("ed")[e.k]}</p><dl>${[[t("st")[0], num(e.clubs)], [t("st")[1], num(e.players)], [t("depth"), e.depth]].map(([a, b]) => `<div><dd>${b}</dd><dt>${a}</dt></div>`).join("")}</dl></div>`).join("")}</div><p class="note">${t("edsNote")}</p>
    <p class="cap">${t("how")}</p><div class="card"><ol class="steps">${t("steps").map(s => `<li>${s}</li>`).join("")}</ol></div>
    ${[["road", D.road], ["about", D.about]].map(([k, X]) => `<p class="cap">${t(k)}</p><div class="card">${X[lang].map(([h, L]) => `<details><summary>${esc(h)}${CHEV}</summary><ul>${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>`).join("")}</div>`).join("")}
    <p class="cap">${t("lang")}</p><div class="seg" style="max-width:320px"><button data-lang="uk" class="${lang === "uk" ? "on" : ""}">Українська</button><button data-lang="en" class="${lang === "en" ? "on" : ""}">English</button></div><p class="note" style="margin-top:22px">${t("foot")}</p>`;
  }};
const crumb = () => `<button class="crumb" data-back>${CHEV}${t("back")}</button>`;

const fold = s => s.toLowerCase().replace(/['’ʼ`"«».\-]/g, " ").replace(/[ії]/g, "и").replace(/є/g, "е").replace(/ґ/g, "г").replace(/\s+/g, " ").trim(), KEY = D.cl.map(c => fold([c[UK], c[EN], c[TUK], c[TEN]].join(" ")));
function found() {
  const q = fold(S.q || "");
  if (!q) {
    const N = LEAGUE_ORDER.filter(([l]) => l[2] < 5), O = D.ob.map((o, i) => [i, of(OB, i).filter(c => lv(c) > 4)]).filter(([i, L]) => L.length).sort((a, b) => oblast(a[0]).localeCompare(oblast(b[0]), lang));
    return `<p class="cap">${t("land")}</p><div class="card many">${N.map(([l, i]) => lgRow(i, l)).join("")}</div><p class="cap">${t("obl")}</p><div class="card many">${O.map(([i, L]) => `<button class="row flat" data-ob="${i}" style="grid-template-columns:1fr auto auto"><b>${esc(shortOb(i))}</b><span class="end">${L.length}</span>${CHEV}</button>`).join("")}</div>`;
  }
  const W = q.split(" "), hit = D.cl.map((c, i) => [c, KEY[i]]).filter(([, k]) => W.every(w => k.includes(w))).map(([c, k]) => [c, fold(name(c)).startsWith(q) ? 0 : fold(town(c)).startsWith(q) ? 1 : 2]).sort((a, b) => a[1] - b[1] || lv(a[0]) - lv(b[0])).map(x => x[0]);
  if (!hit.length) return `<div class="empty"><h2>${t("none")}</h2><p style="margin-top:6px">${t("noneSub")}</p></div>`;
  return `<div class="card many" style="margin-top:14px">${hit.slice(0, 60).map(c => row(c, `${town(c)} · ${league(D.lg[c[LG]])}`)).join("")}</div>${hit.length > 60 ? `<p class="note">${t("more")(hit.length - 60)}</p>` : ""}`;
}

/* ---- map ---- */
const K = Math.cos(48.8 * Math.PI / 180), X = lon => (lon - 22) * K * 76, Y = lat => (52.6 - lat) * 76, FULL = [-14, -8, X(40.3) + 28, Y(44.2) + 20];
const PT = D.cl.map(c => [X(c[LON]), Y(c[LAT])]), dotCol = v => v < 4 ? "#ffd500" : v < 6 ? "#6fb2ff" : "#dfe8fb";
function land(cls) {
  const o = [...D.cl.keys()].sort((a, b) => lv(D.cl[b]) - lv(D.cl[a]));
  return `<svg class="${cls}" viewBox="${FULL.join(" ")}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M${D.line.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join("L")}Z" fill="rgba(74,128,232,.16)" stroke="rgba(140,184,255,.7)" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><g>${o.map(i => `<circle cx="${PT[i][0].toFixed(1)}" cy="${PT[i][1].toFixed(1)}" r="${lv(D.cl[i]) < 4 ? 5 : lv(D.cl[i]) < 6 ? 3.6 : 2.7}" fill="${dotCol(lv(D.cl[i]))}" fill-opacity="${lv(D.cl[i]) < 6 ? .95 : .6}"/>`).join("")}</g></svg>`;
}
const ORDER = [...D.cl.keys()].sort((a, b) => lv(D.cl[a]) - lv(D.cl[b]));
let vb = null;
function mapReady() {
  const svg = $("svg.land"), box = $(".map"), P = new Map(), dots = [...svg.querySelectorAll("circle")], R = dots.map(d => +d.getAttribute("r"));
  let last = null, moved = 0, anim = 0, wait = 0;
  const texts = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "g"));
  const names = () => { if (!box.isConnected) return;  // names of the clubs once there is room for them, the higher league first, none over another
    const s = scale(), w = box.clientWidth / s, h = box.clientHeight / s, x0 = vb[0] + vb[2] / 2 - w / 2, y0 = vb[1] + vb[3] / 2 - h / 2, B = [], out = [];
    if (s / base > 3) for (const i of ORDER) {
      const [x, y] = PT[i]; if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) continue;
      const n = name(D.cl[i]), lw = n.length * 7 / s, b = [x + 7 / s, y - 8 / s, x + 7 / s + lw, y + 8 / s];
      if (b[2] > x0 + w || B.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue;
      B.push(b); out.push(`<text x="${b[0]}" y="${y + 4 / s}" font-size="${11.500 / s}" fill="#dbe7ff" fill-opacity=".92" style="pointer-events:none">${esc(n)}</text>`); if (out.length > 34) break;
    }
    texts.innerHTML = out.join("");
  };
  const set = v => { if (!box.isConnected) return; vb = v; svg.setAttribute("viewBox", v.map(x => x.toFixed(2)).join(" ")); const k = Math.max(.16, Math.pow(scale() / base, -.72)); dots.forEach((d, i) => d.setAttribute("r", (R[i] * k).toFixed(2))); clearTimeout(wait); wait = setTimeout(names, 90); };
  const scale = () => Math.min(box.clientWidth / vb[2], box.clientHeight / vb[3]);
  vb = FULL.slice(); const base = scale();
  const at = e => { const r = svg.getBoundingClientRect(), s = scale(); return [vb[0] + vb[2] / 2 + (e.clientX - r.left - r.width / 2) / s, vb[1] + vb[3] / 2 + (e.clientY - r.top - r.height / 2) / s]; };
  const zoom = (k, [x, y]) => { k = Math.min(Math.max(k, base / scale()), 26 * base / scale()); set([x - (x - vb[0]) / k, y - (y - vb[1]) / k, vb[2] / k, vb[3] / k]); };
  const fly = to => { cancelAnimationFrame(anim); const from = vb.slice(), t0 = performance.now(), go = n => { if (!box.isConnected) return; const p = Math.min(1, (n - t0) / 420), e = 1 - Math.pow(1 - p, 3); set(from.map((a, i) => a + (to[i] - a) * e)); p < 1 && (anim = requestAnimationFrame(go)); }; anim = requestAnimationFrame(go); };
  mapReady.to = i => {
    if (i == null) return fly(FULL);
    const Q = D.cl.map((c, j) => [c, PT[j]]).filter(([c]) => c[OB] === i && lv(c) > 3).map(x => x[1]), xs = Q.map(p => p[0]), ys = Q.map(p => p[1]), a = Math.min(...xs) - 14, b = Math.min(...ys) - 14;
    fly([a, b, Math.max(Math.max(...xs) + 14 - a, 26), Math.max(Math.max(...ys) + 14 - b, 26)]);
  };
  mapReady.club = c => { const j = D.cl.indexOf(c); fly([PT[j][0] - 34, PT[j][1] - 34, 68, 68]); show(j); };
  mapReady.z = d => zoom(d > 0 ? 1.7 : 1 / 1.7, [vb[0] + vb[2] / 2, vb[1] + vb[3] / 2]);
  const show = (j, all = [j]) => {
    svg.querySelector(".me")?.remove();
    const n = document.createElementNS("http://www.w3.org/2000/svg", "circle"); n.setAttribute("class", "me"); n.setAttribute("cx", PT[j][0]); n.setAttribute("cy", PT[j][1]); n.setAttribute("r", 9 * Math.pow(scale() / base, -.72)); n.setAttribute("fill", "none"); n.setAttribute("stroke", "#ffd500"); n.setAttribute("stroke-width", "2.500"); n.setAttribute("vector-effect", "non-scaling-stroke"); svg.append(n);
    $("#pick").innerHTML = `<div class="pick">${all.map(i => row(D.cl[i], `${town(D.cl[i])} · ${league(D.lg[D.cl[i][LG]])}`)).join("")}</div>`;
  };
  svg.onpointerdown = e => { cancelAnimationFrame(anim); svg.setPointerCapture(e.pointerId); P.set(e.pointerId, e); last = at(e); if (P.size === 1) moved = 0; };
  svg.onpointermove = e => {
    if (!P.has(e.pointerId)) return;
    const old = P.get(e.pointerId); moved += Math.abs(e.clientX - old.clientX) + Math.abs(e.clientY - old.clientY);
    if (P.size === 2) {
      const [a, b] = [...P.values()], d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); P.set(e.pointerId, e);
      const [c, d] = [...P.values()], mid = {clientX: (c.clientX + d.clientX) / 2, clientY: (c.clientY + d.clientY) / 2}; zoom(Math.hypot(c.clientX - d.clientX, c.clientY - d.clientY) / (d0 || 1), at(mid)); return;
    }
    P.set(e.pointerId, e); const n = at(e); set([vb[0] - n[0] + last[0], vb[1] - n[1] + last[1], vb[2], vb[3]]); last = at(e);
  };
  svg.onpointerup = svg.onpointercancel = e => {
    P.delete(e.pointerId); if (P.size) { last = at([...P.values()][0]); return; }
    if (moved > 8 || e.type !== "pointerup") return;
    const [x, y] = at(e); let j = -1, m = 26 / scale(); PT.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y) + (lv(D.cl[i]) > 5 ? 3 / scale() : 0); if (d < m) { m = d; j = i; } });
    if (j >= 0) { buzz(); const near = 9 / scale(); show(j, [...PT.keys()].filter(i => Math.hypot(PT[i][0] - PT[j][0], PT[i][1] - PT[j][1]) < near).sort((a, b) => lv(D.cl[a]) - lv(D.cl[b]) || (a === j ? -1 : 1))); } else { svg.querySelector(".me")?.remove(); $("#pick").innerHTML = ""; }
  };
  box.onwheel = e => { e.preventDefault(); zoom(Math.pow(1.0016, -e.deltaY), at(e)); };
  if (S.club0) { const c = byId.get(S.club0); S.club0 = null; mapReady.club(c); } else if (S.at != null) mapReady.to(S.at);
}

/* ---- card of a club ---- */
function openClub(id) {
  const c = byId.get(id); if (!c) return;
  const l = D.lg[c[LG]], v = l[2], fact = (a, b) => b ? `<div class="row flat" style="grid-template-columns:auto 1fr"><small style="font-size:15px">${a}</small><span style="text-align:right">${b}</span></div>` : "";
  $("#sheet").innerHTML = `<div class="face" style="--c:#${c[COL] || "1d4fae"}"><button class="x" data-close aria-label="×">×</button><div class="crest">${c[CR] ? `<img src="img/c/${c[CR]}.webp" alt="">` : `<span class="mono">${esc(mono(c))}</span>`}</div><h2>${esc(name(c))}</h2><p>${esc([town(c), D.ob[c[OB]][0] !== "м. Київ" && oblast(c[OB])].filter(Boolean).join(", "))}</p></div>
  <div class="in12"><div class="two"><button class="go" data-star="${id}">${t(mine === id ? "starred" : "star")}</button><button class="go quiet" data-tomap="${id}">${t("onmap")}</button></div>
  <div class="card" style="margin-top:12px"><button class="row" data-lg="${c[LG]}"><span class="lv" style="background:${shade(v)}">${v}</span><span><b>${esc(league(l))}</b><small>${t("clubs")(of(LG, c[LG]).length)}</small></span>${CHEV}</button></div>
  ${c[KIT] ? `<div class="card kit" style="margin-top:12px"><img src="img/k/${c[KIT]}.webp" alt=""><div><b>${t("kit")}</b><small>${t(c[SHOT] ? "shot" : "plain")}</small></div></div>` : ""}
  <div class="card" style="margin-top:12px">${fact(t("ground"), c[VEN] && lang === "uk" ? esc(c[VEN]) : "")}${fact(t("cap"), c[CAP] ? (c[SURE] ? "" : "≈ ") + num(c[CAP]) : "")}${fact(t("squad"), c[SQ] ? c[SQ] : `<small style="color:var(--hint)">${t(v < 4 ? "si" : "nosquad")}</small>`)}${fact(t("born"), c[BORN] || "")}
  ${fact(t("inEd"), `<span class="tags">${D.ed.map(e => `<span class="${v <= e.depth ? "yes" : ""}">${e.name}</span>`).join("")}</span>`)}</div>
  ${c[CR] ? "" : `<p class="note">${t("nocrest")}</p>`}<button class="go quiet" style="margin-top:12px" data-share="${id}">${t("share")}</button></div>`;
  $("#sheet").scrollTop = 0; $("#sheet").hidden = $("#shade").hidden = false; document.body.style.overflow = "hidden"; S.sheet = id; backs();
}
function closeSheet() { $("#sheet").hidden = $("#shade").hidden = true; document.body.style.overflow = ""; S.sheet = null; backs(); }

/* ---- going from page to page ---- */
let S = {page: "home"}, trail = [];
const TABS = ["home", "clubs", "map", "base"], tabOf = {region: "clubs", league: "clubs"};
function draw(top = 0) {
  const v = $("#view"); v.innerHTML = PAGE[S.page](); v.classList.remove("in"); void v.offsetWidth; v.classList.add("in"); document.documentElement.lang = lang;
  $("#tabs").innerHTML = t("tabs").map((n, i) => `<button data-tab="${i}" class="${TABS[i] === (tabOf[S.page] || S.page) ? "on" : ""}">${ICON[i]}<span>${n}</span></button>`).join("");
  if (S.page === "map") mapReady();
  window.scrollTo(0, top); backs();
}
function go(page, more = {}) { trail.push([{...S, sheet: null}, window.scrollY]); if (S.sheet) closeSheet(); S = {page, ...more}; draw(); }
function back() { if (S.sheet) return closeSheet(); const p = trail.pop(); if (p) { S = p[0]; draw(p[1]); } }
function backs() { if (!inTg) return; S.sheet || trail.length ? tg.BackButton.show() : tg.BackButton.hide(); try { S.page === "map" || S.sheet ? tg.disableVerticalSwipes() : tg.enableVerticalSwipes(); } catch {} }

document.addEventListener("click", e => {
  const b = e.target.closest("button,#shade"); if (!b) return; const d = b.dataset;
  if (b.id === "shade" || "close" in d) return closeSheet();
  if ("back" in d) return back();
  if (d.tab) { buzz(); if (S.sheet) closeSheet(); trail = []; S = {page: TABS[d.tab]}; draw(); if (d.tab === "1" && !b.closest("#tabs")) $("#q").focus(); }
  else if (d.club) { buzz("tap"); openClub(d.club); }
  else if (d.ob) go("region", {ob: +d.ob});
  else if (d.lg) go("league", {lg: +d.lg});
  else if ("random" in d) { buzz("tap"); openClub(D.cl[Math.floor(Math.random() * D.cl.length)][ID]); }
  else if (d.star) { mine = mine === d.star ? null : d.star; store.set("mine", mine || ""); buzz("tap"); b.textContent = t(mine === d.star ? "starred" : "star"); if (S.page === "home") { const y = window.scrollY, s = S.sheet; draw(y); S.sheet = s; } }
  else if (d.tomap) { const id = d.tomap; closeSheet(); go("map", {club0: id}); }
  else if (d.share) link(`https://t.me/share/url?url=${encodeURIComponent(CFG.app + "c_" + d.share)}&text=${encodeURIComponent(t("shareText")(name(byId.get(d.share))))}`);
  else if (d.link) link(d.link);
  else if (d.lang) { lang = d.lang; store.set("lang", lang); draw(window.scrollY); }
  else if (d.zoom) { buzz(); S.at = +d.zoom < 0 ? null : +d.zoom; document.querySelectorAll(".chips button").forEach(x => x.classList.toggle("on", x === b)); $("#pick").innerHTML = ""; b.scrollIntoView({inline: "center", block: "nearest", behavior: "smooth"}); mapReady.to(S.at); }
  else if (d.z) mapReady.z(+d.z);
  else if ("clear" in d) { S.q = ""; $("#q").value = ""; b.hidden = true; $("#found").innerHTML = found(); $("#q").focus(); }
});
document.addEventListener("input", e => { if (e.target.id === "q") { S.q = e.target.value; $("[data-clear]").hidden = !S.q; $("#found").innerHTML = found(); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") back(); });

if (inTg) {
  document.documentElement.classList.add("tg"); tg.ready(); tg.expand(); tg.BackButton.onClick(back);
  try { tg.setHeaderColor("secondary_bg_color"); tg.setBackgroundColor("secondary_bg_color"); } catch {}
  try { tg.isVersionAtLeast("6.9") && tg.CloudStorage.getItem("mine", (err, v) => { if (!err && v && v !== mine) { mine = v; if (S.page === "home") draw(window.scrollY); } }); } catch {}
}
draw();
const first = (inTg && tg.initDataUnsafe.start_param || new URLSearchParams(location.search).get("startapp") || "").match(/^c_([0-9a-f]+)$/);
if (first) openClub(first[1]);
