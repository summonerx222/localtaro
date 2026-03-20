
const SUITS = [
  { key: "all", label: "Все карты" },
  { key: "major", label: "Старшие арканы" },
  { key: "Жезлов", label: "Жезлы" },
  { key: "Чаш", label: "Чаши" },
  { key: "Мечей", label: "Мечи" },
  { key: "Пентаклей", label: "Пентакли" },
];

let cards = [];

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[m]));
}

function suitOf(title) {
  if (title.includes("Жезлов")) return "Жезлов";
  if (title.includes("Чаш")) return "Чаш";
  if (title.includes("Мечей")) return "Мечей";
  if (title.includes("Пентаклей")) return "Пентаклей";
  return "major";
}

function suitLabel(title) {
  const key = suitOf(title);
  return SUITS.find(x => x.key === key)?.label || "Старшие арканы";
}

function route() {
  const hash = location.hash.replace(/^#/, "");
  if (!hash) return { page: "home" };
  if (hash.startsWith("card-")) return { page: "card", number: Number(hash.replace("card-", "")) };
  return { page: "home" };
}

function constellationSvg(seed = 1) {
  const variants = [
    [[16,18],[42,28],[64,16],[70,46],[48,66],[22,54],[16,18],[48,66]],
    [[18,22],[34,14],[54,24],[68,18],[62,48],[40,64],[18,54],[18,22]],
    [[14,24],[28,36],[42,18],[58,34],[70,20],[62,58],[36,68],[14,24]],
  ];
  const points = variants[seed % variants.length];
  const circles = points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join("");
  const lines = points.map(([x,y], i) => {
    if (i === points.length - 1) return "";
    const [x2, y2] = points[i+1];
    return `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
  return `
    <svg class="constellation" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="rgba(244,230,255,.6)" stroke-width="1.2">${lines}</g>
      <g fill="rgba(244,230,255,.95)">${circles}</g>
    </svg>
  `;
}

function thumbMarkup(card) {
  if (card.imageUrl) {
    return `<img src="${escapeHtml(card.imageUrl)}" alt="${escapeHtml(card.title)}" />`;
  }
  return `
    <div class="thumb-placeholder">
      ${constellationSvg(card.number)}
      <div><strong>${escapeHtml(card.title)}</strong></div>
      <div class="small">Изображение карты можно добавить позже</div>
    </div>
  `;
}

function cardTile(card) {
  const blocks = card.sections?.length || 0;
  return `
    <article class="card" onclick="location.hash='card-${card.number}'">
      <div class="card-num">Карта ${card.number}</div>
      <div class="thumb">${thumbMarkup(card)}</div>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(suitLabel(card.title))} · ${blocks} смысловых блока</p>
    </article>
  `;
}

function renderHome() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="container">
      <section class="hero">
        <div class="hero-eyebrow">✦ tarot nocturne ✦</div>
        <h1>Готический архив<br>трактовок Таро</h1>
        <p>
          Личный статический сайт с мистической подачей: созвездия, темная палитра,
          удобная выборка по 78 картам и детальные трактовки в аккуратных блоках.
          На каждой странице карты сохранена ссылка на оригинальный источник.
        </p>
        <div class="hero-note">
          Для публикации через GitHub + Cloudflare Pages сборка не нужна: это чистый HTML, CSS и JavaScript.
        </div>
      </section>

      <div class="meta-row">
        <div class="badge">78 карт</div>
        <div class="badge">Поиск по тексту</div>
        <div class="badge">Фильтр по мастям</div>
        <div class="badge">Подходит для Cloudflare Pages</div>
      </div>

      <div class="controls">
        <input id="search" class="input" placeholder="Найти карту, слово или смысловой блок..." />
        <select id="suit" class="select">
          ${SUITS.map(item => `<option value="${item.key}">${item.label}</option>`).join("")}
        </select>
        <select id="sort" class="select">
          <option value="number">По порядку</option>
          <option value="title">По названию</option>
        </select>
      </div>

      <div id="results" class="grid"></div>

      <div class="footer">
        Источник трактовок указан на каждой странице карты. Этот сайт — персональная статическая витрина с собственным оформлением.
      </div>
    </div>
  `;

  const search = document.getElementById("search");
  const suit = document.getElementById("suit");
  const sort = document.getElementById("sort");
  const results = document.getElementById("results");

  function update() {
    const q = search.value.trim().toLowerCase();
    const suitValue = suit.value;
    const sortValue = sort.value;

    let filtered = cards.filter(card => {
      const haystack = [
        card.title,
        ...(card.sections || []).map(x => x.title),
        ...(card.sections || []).flatMap(x => x.paragraphs || []),
      ].join(" ").toLowerCase();

      const bySuit = suitValue === "all" ? true : suitOf(card.title) === suitValue;
      const byQuery = !q || haystack.includes(q);
      return bySuit && byQuery;
    });

    filtered.sort((a,b) => {
      if (sortValue === "title") return a.title.localeCompare(b.title, "ru");
      return a.number - b.number;
    });

    results.innerHTML = filtered.length
      ? filtered.map(cardTile).join("")
      : `<div class="empty">Ничего не найдено. Попробуй другой запрос или сними часть фильтров.</div>`;
  }

  search.addEventListener("input", update);
  suit.addEventListener("change", update);
  sort.addEventListener("change", update);
  update();
}

function renderCard(number) {
  const app = document.getElementById("app");
  const card = cards.find(x => x.number === number);

  if (!card) {
    app.innerHTML = `<div class="container"><div class="empty">Карта не найдена.</div></div>`;
    return;
  }

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <a class="button" href="#">← Назад к выборке</a>
        <div class="badge">#${card.number}</div>
      </div>

      <div class="layout">
        <aside class="sidebar">
          <div class="big-thumb">${thumbMarkup(card)}</div>
          <h1>${escapeHtml(card.title)}</h1>

          <div class="meta">
            <div class="meta-item">
              <strong>Тип карты</strong>
              <div class="small">${escapeHtml(suitLabel(card.title))}</div>
            </div>
            <div class="meta-item">
              <strong>Оригинал</strong>
              <div class="small"><a href="${escapeHtml(card.url)}" target="_blank" rel="noopener noreferrer">Открыть исходную страницу</a></div>
            </div>
          </div>

          <a class="button" href="${escapeHtml(card.url)}" target="_blank" rel="noopener noreferrer">Открыть оригинал ↗</a>
        </aside>

        <main class="content">
          ${card.sections.map(section => `
            <section class="section">
              <h3>${escapeHtml(section.title)}</h3>
              ${(section.paragraphs || []).map(p => `<p>${escapeHtml(p)}</p>`).join("")}
            </section>
          `).join("")}
        </main>
      </div>

      <div class="footer">
        В этой версии сайт использует hash-маршруты, поэтому спокойно работает как статический проект на GitHub и Cloudflare Pages без дополнительной серверной настройки.
      </div>
    </div>
  `;
}

function render() {
  const current = route();
  if (current.page === "card") renderCard(current.number);
  else renderHome();
}

async function boot() {
  const response = await fetch("./cards.json");
  cards = await response.json();
  render();
  window.addEventListener("hashchange", render);
}

boot();
