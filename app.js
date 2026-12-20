(() => {
  const dramas = window.HONGGUO_DRAMAS || [];
  const categories = window.HONGGUO_CATEGORIES || [];

  const grid = document.getElementById("dramaGrid");
  const filterBar = document.getElementById("filterBar");
  const searchInput = document.getElementById("searchInput");
  const countBadge = document.getElementById("countBadge");
  const emptyState = document.getElementById("emptyState");
  const themeToggle = document.getElementById("themeToggle");
  const controlsToggle = document.getElementById("controlsToggle");
  const controlsPanel = document.getElementById("controlsPanel");
  const controlsArrow = document.getElementById("controlsArrow");
  const activeSummary = document.getElementById("activeSummary");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxTags = document.getElementById("lightboxTags");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxClose = document.getElementById("lightboxClose");

  let activeCat = "all";
  let query = "";
  let controlsOpen = false;

  controlsToggle.addEventListener("click", () => {
    controlsOpen = !controlsOpen;
    controlsPanel.hidden = !controlsOpen;
    controlsToggle.setAttribute("aria-expanded", String(controlsOpen));
    controlsArrow.textContent = controlsOpen ? "收合 ▴" : "展開 ▾";
  });

  const counts = { all: dramas.length, hot: dramas.filter((d) => d.hot).length };
  for (const c of categories) {
    counts[c.id] = dramas.filter((d) => d.cat === c.id).length;
  }

  const filterOptions = [
    { id: "all", label: `全部 (${counts.all})` },
    { id: "hot", label: `🔥 跨串／多人共推 (${counts.hot})` },
    ...categories.map((c) => ({ id: c.id, label: `${c.label} (${counts[c.id] || 0})` })),
  ];

  function renderFilters() {
    filterBar.innerHTML = "";
    for (const opt of filterOptions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (activeCat === opt.id ? " active" : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        activeCat = opt.id;
        renderFilters();
        renderGrid();
      });
      filterBar.appendChild(btn);
    }
  }

  function openLightbox(item) {
    lightboxImg.src = item.img;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = `${item.id}. ${item.title}`;
    lightboxTags.innerHTML = item.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    lightboxDesc.textContent = item.desc;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    const filtered = dramas.filter((d) => {
      if (activeCat === "hot" && !d.hot) return false;
      if (activeCat !== "all" && activeCat !== "hot" && d.cat !== activeCat) return false;
      if (!q) return true;
      const hay = `${d.title} ${d.tags.join(" ")} ${d.desc}`.toLowerCase();
      return hay.includes(q);
    });

    countBadge.textContent = `顯示 ${filtered.length} / ${dramas.length} 筆`;
    const activeOpt = filterOptions.find((o) => o.id === activeCat);
    const catLabel = activeOpt ? activeOpt.label.replace(/\s*\(\d+\)$/, "") : "全部";
    activeSummary.textContent = q
      ? `${catLabel} · 「${query.trim()}」（${filtered.length} 筆）`
      : `${catLabel}（${filtered.length} 筆）`;
    grid.innerHTML = "";
    emptyState.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    for (const item of filtered) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="poster-wrap">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
          ${item.hot ? '<span class="hot-pill">🔥 共推</span>' : ""}
          <span class="num-pill">#${item.id}</span>
        </div>
        <div class="card-body">
          <h2 class="card-title">${item.title}</h2>
          <div class="tags">${item.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
          <p class="card-desc">${item.desc}</p>
        </div>
      `;
      card.addEventListener("click", () => openLightbox(item));
      frag.appendChild(card);
    }
    grid.appendChild(frag);
  }

  searchInput.addEventListener("input", (e) => {
    query = e.target.value;
    renderGrid();
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.querySelector(".lightbox-backdrop").addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  themeToggle.addEventListener("click", () => {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    themeToggle.textContent = next === "dark" ? "☀️" : "🌙";
  });

  renderFilters();
  renderGrid();
})();
