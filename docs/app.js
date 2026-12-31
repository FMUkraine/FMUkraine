"use strict";
/* FM Україна, Telegram Mini App. No server and no tracking: clubs lie in data.js, the only things kept are the user's own club and language (cloud storage of Telegram or this browser).
   Order of the files: data.js, app.js (words, pages, clicks), map.js (everything drawn on a canvas), then start(). */
const CFG = {channel: "https://t.me/ukrafm", app: "https://t.me/Fmua_bot?startapp=", release: "https://t.me/ukrafm/28", help: "https://t.me/ukrafm/30", sorti: "https://sortitoutsi.net/content/82680/fm-ukraine-01-ukraine-down-to-level-10", video: "https://www.youtube.com/watch?v=0aOuCedaTwg"};  // release: post with the installer, help: post for bugs and questions, sorti: the databases for readers of English, video: the trailer on YouTube
const D = window.DATA, tg = window.Telegram && Telegram.WebApp, inTg = !!(tg && tg.platform && tg.platform !== "unknown");
const [ID, UK, EN, OB, LG, TUK, TEN, SQ, CR, KIT, SHOT, LAT, LON, BORN, VEN, CAP, SURE, COL] = [...Array(18).keys()];
const T = {
  uk: {tabs: ["Головна", "Клуби", "Кубки", "Карта", "База"], title: "Український футбол у <em>FM27</em>", lead: "Від УПЛ до ліг районів і громад. Виграйте кубок своєї області, і чекає Кубок України.", st: ["клубів", "гравців", "ліг", "кубки"],
    find: "Клуб або місто", mine: "Мій клуб", pick: "Оберіть свій клуб", pickSub: "Він завжди буде тут, на головній", rnd: "Випадковий клуб", all: "Усі клуби", crests: "Емблеми з бази", land: "Всеукраїнські ліги", obl: "Області", day: "Клуб дня",
    tower: "Десять рівнів ліг", names: {1: "УПЛ", 2: "Перша ліга", 3: "Друга ліга", 4: "Аматорська ліга", 5: "Прем'єр-ліги областей"}, towerSub: "Лінія під назвою тим довша, чим більше на рівні клубів.",
    clubs: n => pl(n, "клуб", "клуби", "клубів"), leagues: n => pl(n, "ліга", "ліги", "ліг"), none: "Нічого не знайдено", noneSub: "Спробуйте назву міста або села", more: n => `Ще ${n}. Уточніть пошук`,
    back: "Назад", lv: "Рівень", league: "Ліга", ground: "Стадіон", cap: "Місткість", squad: "Гравців у базі", born: "Рік заснування", inEd: "Є у виданнях", kit: "Домашня форма", shot: "Намальовано за фото команди", plain: "У кольорах клубу",
    nocrest: "Емблеми цього клубу ще немає у відкритих джерелах.", nosquad: "Склад ніхто не публікує, гравців створить гра", si: "Склад від самої гри", star: "Зробити моїм", starred: "Мій клуб ✓", onmap: "На карті", share: "Поділитися", shareText: c => `${c}: цей клуб є у базі FM Україна для Football Manager 27`,
    ua: "Уся Україна", hint: "Торкніться області, щоб відкрити її, або клубу, щоб побачити суперників і найдальший виїзд. Зблизька точки стають емблемами. Точки: © учасники OpenStreetMap, межі: Natural Earth.", keys: ["Професіонали", "Аматори, області", "Нижчі ліги", "Володарі кубків"], whole: "Уся країна",
    trip: (n, far, d) => `${pl(n, "суперник", "суперники", "суперників")} у лізі. Найдальший виїзд: <b>${far}</b>, ${d} км по прямій`, soon: "Версія <em>0.1</em> готується", soonSub: "Файли з'являться в каналі одразу після виходу.", chan: "Відкрити канал", bug: "Повідомити про помилку", sorti: "Сторінка на sortitoutsi", video: "Трейлер на YouTube", get: "Завантажити", ready: "Версія <em>0.1</em> вийшла",
    game: "Як це виглядає в грі", game4: ["«Динамо» і «Харків» перед матчем УПЛ", "Роздягальня «Агрона» з Великих Гаїв", "Кубковий день на сільському стадіоні", "Форма цього сезону на полі", "Кубок Тернопільщини: переможці рік за роком", "Кубок України: 72 клуби, аматори поруч із «Динамо» і «Шахтарем»", "На пресконференцію приходять місцеві медіа"],
    shots: "Інсталятор", shot3: ["Перевіряє гру і нічого не ламає: є повний відкат", "Три видання бази, для кожного своя карта клубів", "Ваші паки: залишити, доповнити або замінити, окремо для емблем, форми та облич"],
    eds: "Видання", edsNote: "У грі потрібна одна база. Більше клубів означає довше створення світу.", adv: "радимо", ed: {d5: "Прем'єр-ліги областей. Найлегша.", d8: "Усе, де вистачає даних.", dx: "Усе, що зібрали, з районами і громадами. Експериментальна."}, depth: "рівнів", how: "Як поставити",
    steps: ["Закрийте гру", "Запустіть інсталятор або покладіть один файл .fmf у папку editor data", "У новій кар'єрі позначте лише файл FM Україна", "У додаткових налаштуваннях оберіть найнижчий рядок українських ліг", "Почніть нову кар'єру: у розпочатих база не працює"],
    cups: "Кубки", cupsAll: "Усі кубки", climb: "Шлях до Кубка України", climbSub: "Переможець кожного обласного кубка грає в Кубку України разом із клубами УПЛ, Першої та Другої ліг.", steps3: [["22", "обласні кубки"], ["72", "клуби в Кубку України"], ["1", "трофей країни"]],
    amCup: "Кубок України серед аматорів", obCups: "Обласні кубки", holders: "Володарі кубків", most: "Найбільше кубків", mostSub: "За відомими фіналами з 2015 року.", teams: n => pl(n, "команда", "команди", "команд"), rounds: n => pl(n, "раунд", "раунди", "раундів"), final: "Фінал", fin: (d, m) => `${d} ${"січня лютого березня квітня травня червня липня серпня вересня жовтня листопада грудня".split(" ")[m - 1]}`,
    two: "Є раунди з двох матчів", one: "В усіх раундах один матч", pens: "Нічия: одразу пенальті", extra: "Нічия: додатковий час і пенальті", winners: "Переможці", inFinal: "у фіналі", won: "Кубки клубу", cupOf: "Кубок області", cupAm: "Кубок аматорів", rules: "Як грають",
    road: "Дорожня карта", about: "Про проєкт", foot: "Некомерційний фанатський проєкт. Не пов'язаний зі Sports Interactive, SEGA та УАФ. Емблеми належать клубам."},
  en: {tabs: ["Home", "Clubs", "Cups", "Map", "Database"], title: "Ukrainian football in <em>FM27</em>", lead: "From the Premier League down to districts and communities. Win the cup of your region, and the Cup of Ukraine is next.", st: ["clubs", "players", "leagues", "cups"],
    find: "Club or town", mine: "My club", pick: "Choose your club", pickSub: "It will always wait for you here", rnd: "Random club", all: "All clubs", crests: "Crests in the database", land: "National leagues", obl: "Regions", day: "Club of the day",
    tower: "Ten levels", names: {1: "Premier League", 2: "First League", 3: "Second League", 4: "Amateur League", 5: "Premier leagues of the regions"}, towerSub: "The more clubs a level has, the longer the line under its name.",
    clubs: n => `${n} club${n === 1 ? "" : "s"}`, leagues: n => `${n} league${n === 1 ? "" : "s"}`, none: "Nothing found", noneSub: "Try the name of the town", more: n => `${n} more. Narrow the search`,
    back: "Back", lv: "Level", league: "League", ground: "Ground", cap: "Capacity", squad: "Players in the database", born: "Founded", inEd: "In the editions", kit: "Home kit", shot: "Drawn after a photo of the team", plain: "In the colours of the club",
    nocrest: "No open source shows a crest of this club yet.", nosquad: "Nobody publishes the squad, the game creates the players", si: "The squad is the game's own", star: "Make it mine", starred: "My club ✓", onmap: "On the map", share: "Share", shareText: c => `${c} is in the FM Ukraina database for Football Manager 27`,
    ua: "All Ukraine", hint: "Tap a region to open it, or a club to see its rivals and the longest trip. Near by the dots turn into crests. Points: © OpenStreetMap contributors, borders: Natural Earth.", keys: ["Professionals", "Amateurs, regions", "Lower", "Cup holders"], whole: "The whole country",
    trip: (n, far, d) => `${n} rival${n === 1 ? "" : "s"} in the league. The longest trip: <b>${far}</b>, ${d} km in a straight line`, soon: "Version <em>0.1</em> is on its way", soonSub: "The files will be in the channel as soon as it is out.", chan: "Open the channel", bug: "Report a bug", sorti: "Page on sortitoutsi", video: "Trailer on YouTube", get: "Download", ready: "Version <em>0.1</em> is out",
    game: "How it looks in the game", game4: ["Dynamo and Kharkiv before a league match", "The dressing room of Ahron, a village club", "Cup day at the village ground", "The kits of this season on the pitch", "The Ternopil Cup: winners year by year", "The Ukrainian Cup: 72 clubs, amateurs next to Dynamo and Shakhtar", "Local media come to the press conference"],
    shots: "The installer", shot3: ["It checks the game and breaks nothing: there is a full rollback", "Three editions, each with its own map of clubs", "Your packs: leave, fill the gaps or replace, apart for crests, kits and faces"],
    eds: "Editions", edsNote: "The game needs one database. More clubs mean a longer creation of the world.", adv: "best choice", ed: {d5: "Premier leagues of the regions. The lightest.", d8: "Everything with solid data.", dx: "All we have, with districts and communities. Experimental."}, depth: "levels", how: "How to install",
    steps: ["Close the game", "Run the installer, or put one .fmf file into the folder editor data", "In a new career tick only the FM Ukraina file", "In the advanced setup choose the lowest line of the Ukrainian leagues", "Start a new career: the database does not work in a running one"],
    cups: "Cups", cupsAll: "All cups", climb: "The way to the Cup of Ukraine", climbSub: "The winner of every regional cup plays in the Cup of Ukraine together with the clubs of the three professional leagues.", steps3: [["22", "regional cups"], ["72", "clubs in the Cup of Ukraine"], ["1", "trophy of the country"]],
    amCup: "Amateur Cup of Ukraine", obCups: "Regional cups", holders: "Cup holders", most: "Most cups", mostSub: "Of the finals known since 2015.", teams: n => `${n} team${n === 1 ? "" : "s"}`, rounds: n => `${n} round${n === 1 ? "" : "s"}`, final: "Final", fin: (d, m) => `${d} ${"January February March April May June July August September October November December".split(" ")[m - 1]}`,
    two: "Some rounds over two legs", one: "One match in every round", pens: "Level: penalties at once", extra: "Level: extra time and penalties", winners: "Winners", inFinal: "in the final", won: "Cups of the club", cupOf: "Regional cup", cupAm: "Amateur Cup", rules: "How it is played",
    road: "Roadmap", about: "About the project", foot: "A free fan project, not affiliated with Sports Interactive, SEGA or the UAF. Crests belong to their clubs."}};
function pl(n, a, b, c) { const d = n % 10, h = n % 100; return `${n} ${d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c}`; }

const store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} try { tg.isVersionAtLeast("6.9") && tg.CloudStorage.setItem(k, v || ""); } catch {} }};
let lang = store.get("lang") || ((inTg && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code || navigator.language || "uk").startsWith("en") ? "en" : "uk"), mine = store.get("mine");
const $ = s => document.querySelector(s), t = k => T[lang][k], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), num = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u202f");
const name = c => c[lang === "uk" ? UK : EN], town = c => c[lang === "uk" ? TUK : TEN], league = l => l[lang === "uk" ? 0 : 1], lv = c => D.lg[c[LG]][2], tint = c => `--c:#${c[COL] || "1d4fae"}`;
const oblast = i => lang === "uk" ? D.ob[i][0] : D.ob[i][1], shortOb = i => oblast(i).replace(" область", "");
const byId = new Map(D.cl.map(c => [c[ID], c])), of = (k, v) => D.cl.filter(c => c[k] === v);
const buzz = k => { try { k === "tap" ? tg.HapticFeedback.impactOccurred("light") : k === "win" ? tg.HapticFeedback.notificationOccurred("success") : tg.HapticFeedback.selectionChanged(); } catch {} };
const link = u => { if (inTg && u.startsWith("https://t.me/")) tg.openTelegramLink(u); else if (inTg) tg.openLink(u); else window.open(u, "_blank", "noopener"); };

const I = (d, x = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const ICON = [I('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5v-6h5v6"/>'), I('<path d="M12 3.5c2.5 1.4 5 2 7.5 2V12c0 4.3-3 7-7.500 8.500C7.500 19 4.500 16.300 4.500 12V5.500c2.500 0 5-.6 7.500-2z"/>'),
  I('<path d="M12 20.500s6.500-5.700 6.500-10.500a6.500 6.500 0 0 0-13 0c0 4.800 6.500 10.500 6.500 10.500z"/><circle cx="12" cy="10" r="2.300"/>'), I('<path d="M12 4v10.500m0 0 4-4m-4 4-4-4"/><path d="M4.500 16v2.500a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/>')];
ICON.splice(2, 0, I('<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0z"/><path d="M7.500 5.500H4.200c0 3.600 1.500 5.500 3.900 5.900M16.500 5.500h3.300c0 3.600-1.500 5.500-3.900 5.900M12 14v3.500M8.500 20.500h7l-.8-3H9.300z"/>'));
const LENS = I('<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>'), CHEV = '<svg class="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.500 1.500 5 5-5 5"/></svg>';
const PLUS = I('<path d="M12 5v14M5 12h14"/>', 'stroke-width="2.4"'), MINUS = I('<path d="M5 12h14"/>', 'stroke-width="2.4"'), WHOLE = I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');
const TROPHY = (x = "") => I('<path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 5.600H3.800c0 4 1.700 6.200 4.200 6.600M17 5.600h3.200c0 4-1.700 6.200-4.200 6.600M12 15v3M8.200 20.500h7.600l-.8-2.500H9z"/>', `class="cup" ${x}`).replace('stroke-width="1.8"', 'stroke-width="1.5"');
const CUPS = D.cups.ob, AMCUP = D.cups.am, W3 = lang => lang === "uk" ? 1 : 2, side = x => x ? x[lang === "uk" ? 1 : 2] : "", pic3 = (x, big) => { const c = x && x[0] && byId.get(x[0]); return c ? crest(c) : `<span class="mono">${esc(side(x).replace(/^(ФК|СК|FC|SC)\s+/i, "").slice(0, 2).toUpperCase())}</span>`; };;
const cupName = k => k[0] < 0 ? t("amCup") : lang === "uk" ? `Кубок ${oblast(k[0]) === "м. Київ" ? "Києва" : oblast(k[0]).replace(/а область$/, "ої області")}` : `${oblast(k[0])} Cup`, WON = new Map();  // key of a club -> [[cup, years]]
for (const k of [...CUPS, AMCUP]) for (const [y, a] of k[8]) if (a && a[0]) { const L = WON.get(a[0]) || WON.set(a[0], []).get(a[0]); const q = L.find(x => x[0] === k); q ? q[1].push(y) : L.push([k, [y]]); }
const holderCard = k => { const [y, a] = k[8][0] || [], n = [...CUPS, AMCUP].indexOf(k); return `<button class="hold" data-cup="${n}" ><img class="lg" src="img/l/${k[1]}.webp" alt="" loading="lazy"><span class="pic">${pic3(a)}</span><b>${esc(side(a))}</b><small>${esc(k[0] < 0 ? t("cupAm") : shortOb(k[0]))} · ${y}</small></button>`; };
const mono = c => name(c).replace(/^(ФК|СК|ФСК|ДЮСШ|FC|SC|FSC)\s+/i, "").replace(/[«»"']/g, "").slice(0, 2).toUpperCase();
const crest = c => c[CR] ? `<img src="img/c/${c[CR]}.webp" alt="" loading="lazy">` : `<span class="mono">${esc(mono(c))}</span>`;
const row = (c, sub) => `<button class="row" data-club="${c[ID]}"><span class="pic">${crest(c)}</span><span><b>${esc(name(c))}</b><small>${esc(sub || town(c))}</small></span>${CHEV}</button>`;
const lgRow = (i, l, long) => `<button class="row" data-lg="${i}"><span class="lv">${l[2]}</span><span><b>${esc(long && l[3] >= 0 ? shortOb(l[3]) : short(l))}</b><small>${long && l[3] >= 0 ? esc(short(l)) + " · " : ""}${t("clubs")(of(LG, i).length)}</small></span>${CHEV}</button>`;
const short = l => { const s = league(l).replace(/^Ukrainian /, ""); if (lang !== "uk" || l[2] < 5) return s; const p = s.split(", "); return p.length > 1 && / область$|^м\. /.test(p[0]) ? cap1(p.slice(1).join(", ")) : s; }, cap1 = s => s[0].toUpperCase() + s.slice(1);
const LEAGUE_ORDER = D.lg.map((l, i) => [l, i]).sort((a, b) => a[0][2] - b[0][2] || a[0][0].localeCompare(b[0][0], "uk", {numeric: true})), WITH = D.cl.filter(c => c[CR]), BEST = WITH.filter(c => c[KIT] && c[SHOT] && lv(c) > 3);
const cap = (text, right = "") => `<h2 class="cap"><span>${text}</span>${right}</h2>`;

/* ---- pages ---- */
const PAGE = {
  home() {
    const m = byId.get(mine), today = Math.floor(Date.now() / 864e5), c = BEST[today * 53 % BEST.length], some = Array.from({length: 24}, (_, i) => WITH[(i * 37 + today * 11) % WITH.length]);
    const levels = [...new Set(D.lg.map(l => l[2]))].sort((a, b) => a - b).map(v => [v, D.cl.filter(c => lv(c) === v).length, D.lg.filter(l => l[2] === v).length]), most = Math.max(...levels.map(l => l[1]));
    return `<section class="hero"><canvas id="sky"></canvas><div class="body"><h1>${t("title")}</h1><p>${t("lead")}</p><div class="stats">${D.st.map((n, i) => `<div><b>${num(n)}</b><span>${t("st")[i]}</span></div>`).join("")}</div></div></section>
    <div class="duo"><div>${cap(t("mine"))}<div class="card ${m ? "mine" : ""}" style="${m ? tint(m) : ""}">${m ? row(m, league(D.lg[m[LG]])) : `<button class="row" data-tab="1"><span class="lv">+</span><span><b>${t("pick")}</b><small>${t("pickSub")}</small></span>${CHEV}</button>`}</div>
    ${cap(t("day"))}<button class="day" style="${tint(c)}" data-club="${c[ID]}"><span class="txt"><span class="pic">${crest(c)}</span><h2>${esc(name(c))}</h2><p>${esc(town(c))}<br>${esc(league(D.lg[c[LG]]))}</p></span><img src="img/k/${c[KIT]}.webp" alt=""></button></div>
    <div>${cap(t("tower"))}<div class="tower">${levels.map(([v, n, l], i) => `<button data-level="${v}" style="--w:${Math.max(3, Math.round(100 * n / most))}%"><b>${v}</b>${esc(t("names")[v] || t("leagues")(l))}<span>${t("clubs")(n)}</span></button>`).join("")}</div><p class="note">${t("towerSub")}</p></div></div>
    ${cap(t("holders"), `<button data-tab="2">${t("cupsAll")}</button>`)}<div class="holds">${[AMCUP, ...CUPS.slice().sort((a, b) => b[8][0][0] - a[8][0][0])].map(holderCard).join("")}</div>
    ${cap(t("crests"), `<button data-tab="1">${t("all")}</button>`)}<div class="belts"><div class="belt">${some.map(c => `<button class="badge" data-club="${c[ID]}" aria-label="${esc(name(c))}">${crest(c)}</button>`).join("")}</div></div>
    <div class="two" style="margin-top:28px"><button class="go quiet" data-random>${t("rnd")}</button><button class="go" data-tab="3">${t("onmap")}</button></div><p class="note foot">${t("foot")}</p>`;
  },
  clubs() {
    return `<label class="find">${LENS}<input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="${t("find")}" value="${esc(S.q || "")}"><button data-clear aria-label="×" ${S.q ? "" : "hidden"}>×</button></label><div id="found">${found()}</div>`;
  },
  region() {
    const L = LEAGUE_ORDER.filter(([l]) => l[3] === S.ob), n = of(OB, S.ob).filter(c => lv(c) > 3), top = of(OB, S.ob).filter(c => lv(c) < 5).sort((a, b) => lv(a) - lv(b));
    return `${crumb()}<div class="title">${shape(S.ob)}<h2>${esc(oblast(S.ob))}</h2><p>${t("clubs")(n.length)} · ${t("leagues")(L.length)}</p></div><button class="go quiet" style="margin-top:12px" data-tomapob="${S.ob}">${t("onmap")}</button>${CUPS.some(k => k[0] === S.ob) ? `${cap(t("cupOf"))}<div class="holds one">${CUPS.filter(k => k[0] === S.ob).map(holderCard).join("")}</div>` : ""}${top.length ? `${cap(t("land"))}<div class="card many">${top.map(c => row(c, league(D.lg[c[LG]]))).join("")}</div>` : ""}
    ${[...new Set(L.map(([l]) => l[2]))].map(v => `${cap(`${t("lv")} ${v}`)}<div class="card many">${L.filter(([l]) => l[2] === v).map(([l, i]) => lgRow(i, l)).join("")}</div>`).join("")}`;
  },
  level() {
    const L = LEAGUE_ORDER.filter(([l]) => l[2] === S.v), n = L.reduce((s, [, i]) => s + of(LG, i).length, 0);
    return `${crumb()}<div class="title"><h2>${t("lv")} ${S.v}</h2><p>${t("clubs")(n)} · ${t("leagues")(L.length)}</p></div><div class="card many" style="margin-top:14px">${L.map(([l, i]) => lgRow(i, l, true)).join("")}</div>`;
  },
  league() {
    const l = D.lg[S.lg], C = of(LG, S.lg).sort((a, b) => name(a).localeCompare(name(b), lang));
    return `${crumb()}<div class="title">${l[3] >= 0 ? shape(l[3]) : ""}<h2>${esc(league(l))}</h2><p>${t("lv")} ${l[2]} · ${t("clubs")(C.length)}</p></div><div class="card many" style="margin-top:14px">${C.map(c => row(c)).join("")}</div>`;
  },
  cups() {
    const all = new Map(); for (const k of CUPS) for (const [y, a] of k[8]) { const id = a[0] || a[1]; const q = all.get(id) || all.set(id, [a, 0, k]).get(id); q[1]++; }
    const best = [...all.values()].sort((a, b) => b[1] - a[1]).slice(0, 8), top = best[0][1];
    return `<div class="title"><h2 style="max-width:none">${t("climb")}</h2><p style="max-width:58ch">${t("climbSub")}</p></div><div class="climb">${t("steps3").slice(0, 2).map(([n, w]) => `<div><b>${n}</b><span>${w}</span></div>`).join("")}</div>
    ${cap(t("amCup"))}${wide(AMCUP)}
    ${cap(t("obCups"))}<div class="holds grid">${CUPS.slice().sort((a, b) => shortOb(a[0]).localeCompare(shortOb(b[0]), lang)).map(holderCard).join("")}</div>
    <div>${cap(t("most"))}<div class="most">${best.map(([a, n, k]) => `<button ${a[0] ? `data-club="${a[0]}"` : `data-cup="${CUPS.indexOf(k)}"`} style="--w:${Math.round(n / top * 100)}%"><span class="pic">${pic3(a)}</span><b>${esc(side(a))}</b><em>${n}</em></button>`).join("")}</div><p class="note">${t("mostSub")}</p></div>`;
  },
  cup() {
    const k = [...CUPS, AMCUP][S.k], [, img, n, r, two, pens, d, m, L] = k;
    return `${crumb()}<div class="title cuptitle"><img src="img/l/${img}.webp" alt=""><div><h2>${esc(cupName(k))}</h2><p>${t("teams")(n)} · ${t("rounds")(r)}</p></div></div>
    <div class="card tree">${bracket(n, r)}</div>
    <div class="facts"><div class="card"><span class="big">${t("fin")(d, m)}</span><small>${t("final")}</small></div><div class="card"><span class="big">${n}</span><small>${t("teams")(n).replace(/^\d+ /, "")}</small></div><div class="card wide"><small>${t(two ? "two" : "one")}. ${t(pens ? "pens" : "extra")}.</small></div></div>
    ${cap(t("winners"))}<div class="card">${L.map(([y, a, b], i) => `<button class="row win ${i ? "" : "first"}" ${a[0] ? `data-club="${a[0]}"` : "disabled"}><span class="yr">${y}</span><span style="display:grid;grid-template-columns:42px 1fr;gap:12px;align-items:center"><span class="pic">${pic3(a)}</span><span><b>${esc(side(a))}</b>${b ? `<small>${t("inFinal")}: ${esc(side(b))}</small>` : ""}</span></span>${i ? "" : TROPHY()}</button>`).join("")}</div>`;
  },
  map() {
    return `<div class="chips"><button data-zoom="-1" class="${S.at == null ? "on" : ""}">${t("ua")}</button>${D.ob.map((o, i) => [i, of(OB, i).length]).filter(([i, n]) => n > 1 && D.ob[i][0]).sort((a, b) => b[1] - a[1]).map(([i]) => `<button data-zoom="${i}" class="${S.at === i ? "on" : ""}">${esc(shortOb(i))}</button>`).join("")}</div>
    <div class="map"><canvas id="land"></canvas><div class="zoom"><button data-z="1" aria-label="+">${PLUS}</button><button data-z="-1" aria-label="−">${MINUS}</button><button data-zoom="-1" aria-label="${t("whole")}" title="${t("whole")}">${WHOLE}</button></div><div id="pick"></div></div>
    <div class="key">${["#f5c518", "#7fb0ff", "#c9d3e6", "#f5c518"].map((c, i) => `<button data-key="${i}" style="--c:${c}"><i></i>${t("keys")[i]}</button>`).join("")}</div><p class="note">${t("hint")}</p>`;
  },
  base() {
    const out = !!CFG.release, R = D.road[lang], help = R[R.length - 1], SH = D.shots || [];
    return `<section class="hero"><canvas id="sky"></canvas><div class="body" style="min-height:400px"><h1>${t(out ? "ready" : "soon")}</h1><p>${out ? t("lead") : t("soonSub")}</p><button class="go" style="max-width:300px;margin-top:auto" data-link="${CFG.release || CFG.channel}">${t(out ? "get" : "chan")}</button></div></section>
    ${D.game ? `<div>${cap(t("game"))}<div class="shots">${t("game4").map((x, i) => `<figure><img src="img/s/game_${i}.webp" width="1280" height="720" alt="" loading="lazy"><figcaption>${x}</figcaption></figure>`).join("")}</div></div>` : ""}
    ${SH.length ? `<div>${cap(t("shots"))}<div class="shots">${SH.map((k, i) => `<figure><img src="img/s/${lang}_${k}.webp" width="960" height="608" alt="" loading="lazy"><figcaption>${t("shot3")[i]}</figcaption></figure>`).join("")}</div></div>` : ""}
    ${cap(t("eds"))}<div class="eds">${D.ed.map(e => `<div class="card ed ${e.k === "d8" ? "best" : ""}"><canvas data-depth="${e.depth}"></canvas><h3>${e.name}${e.k === "d8" ? `<em>${t("adv")}</em>` : ""}</h3><p>${t("ed")[e.k]}</p><dl>${[[t("st")[0], num(e.clubs)], [t("st")[1], num(e.players)], [t("depth"), e.depth]].map(([a, b]) => `<div><dd>${b}</dd><dt>${a}</dt></div>`).join("")}</dl></div>`).join("")}</div><p class="note">${t("edsNote")}</p>
    ${cap(t("how"))}<div class="card"><ol class="steps">${t("steps").map(s => `<li>${s}</li>`).join("")}</ol></div>
    <div>${cap(t("road"))}<div class="road">${R.slice(0, -1).map(([h, L], i) => `<section class="card ${i ? "" : "now"}"><h3>${esc(h)}</h3><ul>${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("")}</div></div>
    ${cap(esc(help[0]))}<div class="card" style="padding:16px"><div class="road" style="padding:0;display:block"><ul style="margin:0 0 16px">${help[1].map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>${CFG.help ? `<button class="go" style="margin-bottom:10px" data-link="${CFG.help}">${t("bug")}</button>` : ""}<button class="go quiet" data-link="${CFG.channel}">${t("chan")}</button>${["video", "sorti"].filter(k => CFG[k]).map(k => `<button class="go quiet" style="margin-top:10px" data-link="${CFG[k]}">${t(k)}</button>`).join("")}</div>
    ${cap(t("about"))}<div class="card">${D.about[lang].map(([h, L]) => `<details><summary>${esc(h)}${CHEV}</summary><ul>${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>`).join("")}</div><p class="note foot">${t("foot")}</p>`;
  }};
const wide = k => { const [y, a, b] = k[8][0]; return `<button class="day cupday" data-cup="${[...CUPS, AMCUP].indexOf(k)}"><span class="txt"><span class="pic">${pic3(a)}</span><h2>${esc(side(a))}</h2><p>${y}, ${t("inFinal")}: ${esc(side(b))}<br>${t("teams")(k[2])}, ${t("final").toLowerCase()} ${t("fin")(k[6], k[7])}</p></span>${TROPHY()}</button>`; };
/* the way through a cup: the last sixteen at most are drawn, the lines run to the trophy */
function bracket(n, r) {
  const R = Math.min(r, 4), H = 190, W = 340, col = (W - 74) / R; let path = "", dots = "";
  for (let i = 0; i < R; i++) { const c = 2 ** (R - i), h = H / c; for (let j = 0; j < c; j++) { const x = 10 + i * col, y = h * (j + .5), y2 = H / (c / 2) * (Math.floor(j / 2) + .5), x2 = x + col; path += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}H${(x + col * .5).toFixed(1)}V${y2.toFixed(1)}H${x2.toFixed(1)}"/>`; dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.2 + i * .5).toFixed(1)}"/>`; } }
  const names = Array.from({length: R}, (_, i) => { const c = 2 ** (R - i); return `<text x="${(10 + i * col).toFixed(1)}" y="${H + 18}">${c === 2 ? t("final") : "1/" + c / 2}</text>`; }).join("");
  return `<svg viewBox="0 0 ${W} ${H + 26}" aria-hidden="true"><g fill="none" stroke="#888" stroke-width="1.2">${path}</g><g>${dots}</g>${names}<g transform="translate(${10 + R * col + 8} ${H / 2 - 20})">${TROPHY('width="40" height="40"')}</g></svg>`;
}
const crumb = () => `<button class="crumb" data-back>${CHEV}${t("back")}</button>`;

const fold = s => s.toLowerCase().replace(/['’ʼ`"«».\-]/g, " ").replace(/[ії]/g, "и").replace(/є/g, "е").replace(/ґ/g, "г").replace(/\s+/g, " ").trim(), KEY = D.cl.map(c => fold([c[UK], c[EN], c[TUK], c[TEN]].join(" ")));
function found() {
  const q = fold(S.q || "");
  if (!q) {
    const N = LEAGUE_ORDER.filter(([l]) => l[2] < 5), O = D.ob.map((o, i) => [i, of(OB, i).filter(c => lv(c) > 4)]).filter(([, L]) => L.length).sort((a, b) => oblast(a[0]).localeCompare(oblast(b[0]), lang));
    return `${cap(t("obl"))}<div class="tiles">${O.map(([i, L]) => `<button class="tile" data-ob="${i}">${shape(i)}<b>${esc(shortOb(i))}</b><span>${t("clubs")(L.length)}</span></button>`).join("")}</div>${cap(t("land"))}<div class="card many">${N.map(([l, i]) => lgRow(i, l)).join("")}</div>`;
  }
  const W = q.split(" "), hit = D.cl.map((c, i) => [c, KEY[i]]).filter(([, k]) => W.every(w => k.includes(w))).map(([c]) => [c, fold(name(c)).startsWith(q) ? 0 : fold(town(c)).startsWith(q) ? 1 : 2]).sort((a, b) => a[1] - b[1] || lv(a[0]) - lv(b[0])).map(x => x[0]);
  if (!hit.length) return `<div class="empty"><h2>${t("none")}</h2><p style="margin-top:6px">${t("noneSub")}</p></div>`;
  return `<div class="card many" style="margin-top:14px">${hit.slice(0, 60).map(c => row(c, `${town(c)} · ${league(D.lg[c[LG]])}`)).join("")}</div>${hit.length > 60 ? `<p class="note">${t("more")(hit.length - 60)}</p>` : ""}`;
}

/* ---- what comes to life after a page is written ---- */
let sky = null;
const AFTER = {
  home() {
    new Sky($("#sky"), {area: heroArea});
  },
  base() {
    new Sky($("#sky"), {area: heroArea}); document.querySelectorAll("canvas[data-depth]").forEach(c => mini(c, +c.dataset.depth));
  },
  map() {
    const was = S.keep; S.keep = null;
    sky = new Sky($("#land"), {live: true, tap: (j, ob) => {
      if (j < 0) { $("#pick").innerHTML = ""; if (sky.sel >= 0 || S.hold) { S.hold = false; keys(); return sky.drop(); } if (ob != null && ob !== sky.ob) { buzz(); chip(ob); return sky.region(ob); } return; }
      buzz(); const [x, y] = sky.px(j); show(j, false, [...PT.keys()].filter(i => { const [a, b] = sky.px(i); return i !== j && sky.want[i] > .1 && Math.hypot(a - x, b - y) < 11; }).sort((a, b) => lv(D.cl[a]) - lv(D.cl[b])));
    }});
    sky.show = show;
    if (was) { sky.view = was.view; sky.t0 -= 6000; sky.ob = was.ob; sky.keys = was.keys; sky.paint(); if (was.sel >= 0) show(was.sel); }
    else if (S.club0) { const j = D.cl.indexOf(byId.get(S.club0)); S.club0 = null; setTimeout(() => sky.cv.isConnected && show(j, true), CALM ? 0 : 420); }
    else if (S.at != null) setTimeout(() => sky.cv.isConnected && sky.region(S.at), CALM ? 0 : 380);
    keys();
    if (S.hold) setTimeout(() => sky.cv.isConnected && sky.only(HOLDERS()), CALM || was ? 0 : 380);
    function show(j, move, near = []) {
      const far = sky.choose(j, move), c = D.cl[j], last = far[far.length - 1], sub = c => `${town(c)} · ${league(D.lg[c[LG]])}`;
      $("#pick").innerHTML = `<div class="pick">${row(c, sub(c))}${last && last[1] ? `<p class="trip">${t("trip")(far.length, esc(name(D.cl[last[0]])), last[1])}</p>` : ""}${near.map(i => row(D.cl[i], sub(D.cl[i]))).join("")}</div>`;
    }
  }};
const keys = () => document.querySelectorAll("[data-key]").forEach((b, i) => b.classList.toggle("off", i < 3 ? !sky.keys[i] : !S.hold));
/* the region that is open now, in the row above the map */
const chip = i => { S.at = i; document.querySelectorAll(".chips button").forEach(x => { const on = +x.dataset.zoom === (i == null ? -1 : i); x.classList.toggle("on", on); if (on) x.scrollIntoView({inline: "center", block: "nearest", behavior: "smooth"}); }); };
const HOLDERS = () => [...new Set([...CUPS, AMCUP].map(k => k[8][0] && k[8][0][1][0]).filter(Boolean))].map(id => D.cl.indexOf(byId.get(id)));
const heroArea = (W, H) => W > 700 ? [W * .46, 6, W * .54 - 6, H - 30] : [10, H * .43, W - 20, H * .4];

/* ---- card of a club ---- */
function openClub(id) {
  const c = byId.get(id); if (!c) return;
  const l = D.lg[c[LG]], v = l[2], fact = (a, b, k = "") => b ? `<div class="card ${k}"><span class="big ${k === "wide" ? "sm" : ""}">${b}</span><small>${a}</small></div>` : "", odd = [c[CAP], c[SQ], c[BORN]].filter(Boolean).length % 2;
  $("#sheet").innerHTML = `<div class="face" style="${tint(c)}"><button class="x" data-close aria-label="×">×</button><div class="crest">${c[CR] ? `<img src="img/c/${c[CR]}.webp" alt="">` : `<span class="mono">${esc(mono(c))}</span>`}</div><h2>${esc(name(c))}</h2><p>${esc([town(c), D.ob[c[OB]][0] !== "м. Київ" && oblast(c[OB])].filter(Boolean).join(", "))}</p></div>
  <div class="in12"><div class="two"><button class="go" data-star="${id}">${t(mine === id ? "starred" : "star")}</button><button class="go quiet" data-tomap="${id}">${t("onmap")}</button></div>
  <div class="card" style="margin-top:12px"><button class="row" data-lg="${c[LG]}"><span class="lv">${v}</span><span><b>${esc(league(l))}</b><small>${t("clubs")(of(LG, c[LG]).length)}</small></span>${CHEV}</button></div>
  ${c[KIT] ? `<div class="card kit" style="margin-top:12px;${tint(c)}"><div><b>${t("kit")}</b><small>${t(c[SHOT] ? "shot" : "plain")}</small></div><img src="img/k/${c[KIT]}.webp" alt=""></div>` : ""}
  <div class="facts">${fact(t("cap"), c[CAP] ? (c[SURE] ? "" : "≈ ") + num(c[CAP]) : "")}${fact(t("squad"), c[SQ] || "")}${fact(t("born"), c[BORN] || "")}${odd ? fact(t("lv"), v) : ""}${fact(t("ground"), c[VEN] && lang === "uk" ? esc(c[VEN]) : "", "wide")}${c[SQ] ? "" : `<div class="card wide"><small>${t(v < 4 ? "si" : "nosquad")}</small></div>`}
  ${WON.has(id) ? `<div class="card wide won"><small>${t("won")}</small>${WON.get(id).map(([k, Y]) => `<button data-cup="${[...CUPS, AMCUP].indexOf(k)}"><b>${esc(k[0] < 0 ? t("cupAm") : t("cupOf"))}${Y.length > 1 ? " × " + Y.length : ""}</b><em>${Y.slice().sort().join(", ")}</em></button>`).join("")}</div>` : ""}
  <div class="card wide"><small>${t("inEd")}</small><div class="tags">${D.ed.map(e => `<span class="${v <= e.depth ? "yes" : ""}">${e.name}</span>`).join("")}</div></div></div>
  ${c[CR] ? "" : `<p class="note">${t("nocrest")}</p>`}<button class="go quiet" style="margin-top:12px" data-share="${id}">${t("share")}</button></div>`;
  const s = $("#sheet"); s.getAnimations().forEach(a => a.cancel()); s.style.transform = ""; s.hidden = $("#shade").hidden = false; s.scrollTop = 0; document.body.style.overflow = "hidden"; S.sheet = id; drag(s); backs();
}
function closeSheet() { $("#sheet").hidden = $("#shade").hidden = true; document.body.style.overflow = ""; S.sheet = null; backs(); }
/* the card goes down with the finger and closes when it is far enough */
function drag(s) {
  const f = $(".face"); let y0 = null, y = 0;
  f.onpointerdown = e => { if (e.target.closest("button") || innerWidth > 819) return; y0 = e.clientY; y = 0; f.setPointerCapture(e.pointerId); };
  f.onpointermove = e => { if (y0 == null) return; y = Math.max(0, e.clientY - y0); s.style.transform = `translateY(${y}px)`; };
  f.onpointerup = f.onpointercancel = () => { if (y0 == null) return; y0 = null; if (y > 90) { const a = s.animate([{transform: `translateY(${y}px)`}, {transform: "translateY(100%)"}], {duration: 200, easing: "ease-in"}); a.onfinish = () => { s.style.transform = ""; closeSheet(); }; } else { if (y) s.animate([{transform: `translateY(${y}px)`}, {transform: "none"}], {duration: 260, easing: "ease-out"}); s.style.transform = ""; } };
}
/* ---- going from page to page ---- */
let S = {page: "home"}, trail = [];
const TABS = ["home", "clubs", "cups", "map", "base"], tabOf = {region: "clubs", league: "clubs", level: "home", cup: "cups"};
function draw(top = 0) {
  const v = $("#view"), n = TABS.indexOf(tabOf[S.page] || S.page), nav = $("#tabs"); document.documentElement.lang = lang;
  v.innerHTML = PAGE[S.page](); v.classList.remove("in"); void v.offsetWidth; v.classList.add("in");
  if (!nav.children.length) nav.innerHTML = ICON.map((x, i) => `<button data-tab="${i}">${x}<span></span></button>`).join("");
  [...nav.children].forEach((b, i) => { b.classList.toggle("on", i === n); b.lastChild.textContent = t("tabs")[i]; }); nav.style.setProperty("--n", n);
  window.scrollTo(0, top); sky = null; AFTER[S.page] && AFTER[S.page](); backs();
}
function go(page, more = {}) { trail.push([{...S, sheet: null}, window.scrollY]); if (S.sheet) closeSheet(); S = {page, ...more}; draw(0); }
function back() { if (S.sheet) return closeSheet(); const p = trail.pop(); if (p) { S = p[0]; draw(p[1]); } }
function backs() { if (!inTg) return; S.sheet || trail.length ? tg.BackButton.show() : tg.BackButton.hide(); try { S.page === "map" || S.sheet ? tg.disableVerticalSwipes() : tg.enableVerticalSwipes(); } catch {} }

document.addEventListener("click", e => {
  const b = e.target.closest("button,#shade"); if (!b) return; const d = b.dataset;
  if (b.id === "shade" || "close" in d) return closeSheet();
  if ("back" in d) return back();
  if (d.tab) { buzz(); if (S.sheet) closeSheet(); trail = []; S = {page: TABS[d.tab]}; draw(0); if (d.tab === "1" && !b.closest("#tabs")) $("#q").focus(); }
  else if (d.club) { buzz("tap"); openClub(d.club); }
  else if (d.ob) go("region", {ob: +d.ob});
  else if (d.level) { buzz(); const L = LEAGUE_ORDER.filter(([l]) => l[2] === +d.level); L.length === 1 ? go("league", {lg: L[0][1]}) : go("level", {v: +d.level}); }
  else if (d.lg) go("league", {lg: +d.lg});
  else if ("random" in d) { buzz("tap"); openClub(D.cl[Math.floor(Math.random() * D.cl.length)][ID]); }
  else if (d.star) { mine = mine === d.star ? null : d.star; store.set("mine", mine || ""); buzz(mine ? "win" : "tap"); b.textContent = t(mine === d.star ? "starred" : "star"); if (S.page === "home") { const y = window.scrollY, s = S.sheet; draw(y); S.sheet = s; backs(); } }
  else if (d.tomap) { const id = d.tomap; closeSheet(); go("map", {club0: id}); }
  else if (d.tomapob) go("map", {at: +d.tomapob});
  else if (d.share) link(`https://t.me/share/url?url=${encodeURIComponent(CFG.app + "c_" + d.share)}&text=${encodeURIComponent(t("shareText")(name(byId.get(d.share))))}`);
  else if (d.link) link(d.link);
  else if (d.lang) { if (d.lang === lang) return; buzz(); lang = d.lang; store.set("lang", lang); const id = S.sheet, y = window.scrollY; if (sky) S.keep = {view: sky.view, ob: sky.ob, sel: sky.sel, keys: sky.keys}; draw(y); if (id) openClub(id); }
  else if (d.zoom) { buzz(); chip(+d.zoom < 0 ? null : +d.zoom); $("#pick").innerHTML = ""; S.hold = false; keys(); sky.region(S.at); }
  else if (d.z) { sky.zoomBy(+d.z > 0 ? 1.9 : 1 / 1.9); }
  else if (d.key === "3") { buzz(); S.hold = !S.hold; keys(); $("#pick").innerHTML = ""; if (S.hold) chip(null); S.hold ? sky.only(HOLDERS()) : sky.drop(); }
  else if (d.cup) { buzz(); go("cup", {k: +d.cup}); }
  else if (d.key) { buzz(); sky.keys[d.key] ^= 1; b.classList.toggle("off", !sky.keys[d.key]); sky.paint(); }
  else if ("clear" in d) { S.q = ""; $("#q").value = ""; b.hidden = true; $("#found").innerHTML = found(); $("#q").focus(); }
});
document.addEventListener("input", e => { if (e.target.id === "q") { S.q = e.target.value; $("[data-clear]").hidden = !S.q; $("#found").innerHTML = found(); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") back(); });

function start() {
  if (inTg) {
    const paint = () => { const c = document.documentElement.classList.contains("light") ? "#f4f5f8" : "#0a0f1c"; for (const f of ["setHeaderColor", "setBackgroundColor", "setBottomBarColor"]) try { tg[f](c); } catch {} };
    document.documentElement.classList.add("tg"); tg.ready(); tg.expand(); tg.BackButton.onClick(back); paint(); tg.onEvent("themeChanged", () => { scheme(); paint(); });
    try { tg.isVersionAtLeast("6.9") && tg.CloudStorage.getItems(["mine", "lang"], (err, v) => { if (err || !v) return; const l = v.lang && T[v.lang] && v.lang !== lang, m = v.mine && v.mine !== mine; if (l) lang = v.lang; if (m) mine = v.mine; if (l || m && S.page === "home") draw(window.scrollY); }); } catch {}
  }
  const ask = inTg && tg.initDataUnsafe.start_param || new URLSearchParams(location.search).get("startapp") || "", first = ask.match(/^c_([0-9a-f]+)$/);  // a link may open a page (?startapp=map) or a club (?startapp=c_...)
  if (TABS.includes(ask)) S = {page: ask};
  draw(); if (first) openClub(first[1]);
}
