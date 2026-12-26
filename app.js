/* ==========================================================================
   Kasa — Ana Uygulama Mantığı
   ========================================================================== */

(function () {
  "use strict";

  const S = window.KasaStore;
  const C = window.KasaCharts;

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2.5l2.2 10.5a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6.2"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
    utensils: '<path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v7M10 3v7a3 3 0 0 1-3 3M18 3c-2.2 0-3 2.5-3 6h3v12"/>',
    car: '<path d="M5 17h14M6 17a2 2 0 1 1-4 0M22 17a2 2 0 1 1-4 0M3 13l2.2-5.5A2 2 0 0 1 7.1 6h9.8a2 2 0 0 1 1.9 1.5L21 13v4H3z"/>',
    heart: '<path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-4 5 5 0 0 1 9 4c-2 4.5-9 9-9 9z"/>',
    bag: '<path d="M6 8h12l1.2 12a1 1 0 0 1-1 1H5.8a1 1 0 0 1-1-1L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 10h18M3 14h18"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    tag: '<path d="M20.5 12.5 12.5 20.5a2 2 0 0 1-2.8 0L3 13.8V4h9.8l7.7 7.7a1.2 1.2 0 0 1 0 .8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    swap: '<path d="M17 3l4 4-4 4"/><path d="M21 7H7"/><path d="M7 21l-4-4 4-4"/><path d="M3 17h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    download: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    upload: '<path d="M12 15V3m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    printer: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'
  };

  function iconSvg(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.tag}</svg>`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------- Uygulama Durumu ----------
  let state = S.loadState();
  let currentView = "overview";
  let selectedMonth = S.getCurrentMonthKey();

  const txFilters = {
    search: "",
    type: "all",
    category: "all",
    accountId: "all",
    scope: "month", // "month" | "all"
    sort: "date_desc"
  };

  // ---------- DOM Referansları ----------
  const contentEl = document.getElementById("app-content");
  const titleEl = document.getElementById("page-title");
  const subtitleEl = document.getElementById("page-subtitle");
  const monthSwitcherEl = document.getElementById("month-switcher");
  const monthLabelEl = document.getElementById("current-month-label");
  const navTxCountEl = document.getElementById("nav-tx-count");
  const tooltipEl = document.getElementById("chart-tooltip");
  const toastStackEl = document.getElementById("toast-stack");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const importFileInput = document.getElementById("import-file-input");

  // ---------- Yardımcılar ----------
  function fmt(amount, opts = {}) {
    if (state.settings.privacyMode) return "••••••";
    return S.formatMoney(amount, state.settings.currency, opts);
  }

  function fmtNum(val) {
    return state.settings.privacyMode ? "•••" : val;
  }

  function persist() {
    S.saveState(state);
    updateBadge();
  }

  function updateBadge() {
    const count = S.getMonthTransactions(state, selectedMonth).length;
    navTxCountEl.textContent = String(count);
  }

  function applyTheme() {
    const t = state.settings.theme || "light";
    document.documentElement.setAttribute("data-theme", t);
    document.getElementById("icon-moon").classList.toggle("hidden", t === "dark");
    document.getElementById("icon-sun").classList.toggle("hidden", t !== "dark");
  }

  function applyPrivacyIcons() {
    const p = Boolean(state.settings.privacyMode);
    document.getElementById("icon-eye-open").classList.toggle("hidden", p);
    document.getElementById("icon-eye-closed").classList.toggle("hidden", !p);
  }

  function showToast(message, undoFn = null) {
    const toast = document.createElement("div");
    toast.className = "toast";
    const span = document.createElement("span");
    span.textContent = message;
    toast.appendChild(span);

    if (undoFn) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-undo";
      btn.textContent = "Geri Al";
      btn.addEventListener("click", () => {
        undoFn();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    toastStackEl.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, undoFn ? 5200 : 3200);
  }

  function openModal(title, html, onMount) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (onMount) onMount(modalBody);
    const firstInput = modalBody.querySelector("input, select, textarea");
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalBody.innerHTML = "";
    document.body.style.overflow = "";
  }

  function setView(view) {
    currentView = view;
    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ---------- Başlık & Ortak Render ----------
  function renderHeader() {
    const meta = {
      overview: ["Genel Bakış", `${S.formatMonthLabel(selectedMonth)} finansal özetiniz`, true],
      transactions: ["İşlemler", "Gelir, gider ve transfer hareketleriniz", true],
      budgets: ["Bütçeler", `${S.formatMonthLabel(selectedMonth)} aylık harcama limitleri`, true],
      accounts: ["Hesaplar ve Hedefler", "Varlıklarınız, kartlarınız ve birikim planınız", false],
      reports: ["Raporlar", "Yıllık performans ve nakit akışı analizi", true],
      settings: ["Ayarlar", "Para birimi, görünüm ve veri yedekleme", false]
    };
    const [t, sub, showMonth] = meta[currentView] || meta.overview;
    titleEl.textContent = t;
    subtitleEl.textContent = sub;
    monthSwitcherEl.classList.toggle("hidden", !showMonth);
    monthLabelEl.textContent = S.formatMonthLabel(selectedMonth);
    updateBadge();
  }

  function render() {
    renderHeader();
    tooltipEl.classList.add("hidden");
    switch (currentView) {
      case "overview": renderOverview(); break;
      case "transactions": renderTransactionsView(); break;
      case "budgets": renderBudgetsView(); break;
      case "accounts": renderAccountsView(); break;
      case "reports": renderReportsView(); break;
      case "settings": renderSettingsView(); break;
      default: renderOverview();
    }
  }

  // ---------- İşlem Satırı Bileşeni ----------
  function txRowHtml(tx, compact = false) {
    const cat = S.getCategory(tx.category);
    const acc = state.accounts.find(a => a.id === tx.accountId);
    const toAcc = tx.toAccountId ? state.accounts.find(a => a.id === tx.toAccountId) : null;
    const isInc = tx.type === "income";
    const isTr = tx.type === "transfer";
    const amtClass = isInc ? "amt-income" : (isTr ? "amt-transfer" : "amt-expense");
    const prefix = isInc ? "+" : (isTr ? "" : "-");
    const accText = isTr
      ? `${acc?.name || "—"} → ${toAcc?.name || "—"}`
      : (acc?.name || "—");

    if (compact) {
      return `
        <div class="tx-row tx-row-compact">
          <div class="cat-icon" style="background:${cat.color}1a;color:${cat.color}">${iconSvg(cat.icon)}</div>
          <div class="tx-main">
            <div class="tx-title">${esc(tx.description)}</div>
            <div class="tx-sub">${esc(cat.name)} · ${S.formatDateTR(tx.date)}</div>
          </div>
          <div class="tx-amount ${amtClass} num">${state.settings.privacyMode ? "••••••" : prefix + S.formatMoney(tx.amount, state.settings.currency, { compact: false })}</div>
        </div>
      `;
    }

    return `
      <div class="tx-row" data-tx-id="${esc(tx.id)}">
        <div class="cat-icon" style="background:${cat.color}1a;color:${cat.color}">${iconSvg(cat.icon)}</div>
        <div class="tx-main">
          <div class="tx-title">
            <span>${esc(tx.description)}</span>
            ${tx.recurring ? '<span class="tx-recurring">Tekrarlayan</span>' : ""}
          </div>
          <div class="tx-sub">${S.formatDateTR(tx.date)}${tx.note ? " · " + esc(tx.note) : ""}</div>
        </div>
        <div class="tx-meta-col">
          <span class="tx-badge">${esc(cat.name)}</span>
          <span class="tx-sub">${esc(accText)}</span>
        </div>
        <div class="tx-amount ${amtClass} num">${state.settings.privacyMode ? "••••••" : prefix + S.formatMoney(tx.amount, state.settings.currency)}</div>
        <div class="tx-actions">
          <button type="button" class="icon-btn icon-btn-flat" data-action="edit-tx" data-id="${esc(tx.id)}" title="Düzenle" aria-label="Düzenle">${iconSvg("edit")}</button>
          <button type="button" class="icon-btn icon-btn-flat icon-btn-danger" data-action="delete-tx" data-id="${esc(tx.id)}" title="Sil" aria-label="Sil">${iconSvg("trash")}</button>
        </div>
      </div>
    `;
  }

  function deltaBadge(pct, invert = false) {
    if (pct === null || !isFinite(pct)) return '<span class="delta-pill delta-neutral">Önceki ay yok</span>';
    if (pct === 0) return '<span class="delta-pill delta-neutral">%0</span>';
    const good = invert ? pct < 0 : pct > 0;
    const cls = good ? "delta-pos" : "delta-neg";
    const sign = pct > 0 ? "+" : "";
    return `<span class="delta-pill ${cls}">${sign}%${pct}</span>`;
  }

  // ---------- 1. Genel Bakış ----------
  function renderOverview() {
    const netWorth = S.computeNetWorth(state);
    const cur = S.computeMonthSummary(state, selectedMonth);
    const prevKey = S.shiftMonth(selectedMonth, -1);
    const prev = S.computeMonthSummary(state, prevKey);
    const series = S.computeMonthlySeries(state, selectedMonth, 6);

    const catItems = Object.entries(cur.byCategory)
      .map(([id, amount]) => {
        const c = S.getCategory(id);
        return { id, name: c.name, color: c.color, amount };
      })
      .sort((a, b) => b.amount - a.amount);

    const recent = [...S.getMonthTransactions(state, selectedMonth)]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);

    const budgetEntries = Object.entries(state.budgets)
      .filter(([, limit]) => Number(limit) > 0)
      .map(([catId, limit]) => {
        const cat = S.getCategory(catId);
        const spent = cur.byCategory[catId] || 0;
        const pct = Math.round((spent / limit) * 100);
        return { catId, cat, spent, limit: Number(limit), pct };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);

    const totalAssets = state.accounts.reduce((s, a) => {
      const b = S.computeAccountBalance(state, a.id);
      return b > 0 ? s + b : s;
    }, 0);
    const totalDebt = state.accounts.reduce((s, a) => {
      const b = S.computeAccountBalance(state, a.id);
      return b < 0 ? s + Math.abs(b) : s;
    }, 0);

    contentEl.innerHTML = `
      <section class="kpi-grid" aria-label="Özet göstergeler">
        <div class="kpi-card">
          <div class="kpi-label"><span>Toplam Net Bakiye</span></div>
          <div class="kpi-value num">${fmt(netWorth, { compact: true })}</div>
          <div class="kpi-meta">
            <span>Varlık ${fmt(totalAssets, { compact: true })}</span>
            ${totalDebt > 0 ? `· <span style="color:var(--expense)">Borç ${fmt(totalDebt, { compact: true })}</span>` : ""}
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Aylık Gelir</span></div>
          <div class="kpi-value num" style="color:var(--income)">${fmt(cur.income, { compact: true })}</div>
          <div class="kpi-meta">
            ${deltaBadge(S.percentChange(cur.income, prev.income))}
            <span>önceki aya göre</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Aylık Gider</span></div>
          <div class="kpi-value num">${fmt(cur.expense, { compact: true })}</div>
          <div class="kpi-meta">
            ${deltaBadge(S.percentChange(cur.expense, prev.expense), true)}
            <span>önceki aya göre</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Aylık Tasarruf</span></div>
          <div class="kpi-value num" style="color:${cur.net >= 0 ? "var(--primary)" : "var(--danger)"}">${fmt(cur.net, { compact: true, showPlus: true })}</div>
          <div class="kpi-meta">
            <span class="delta-pill ${cur.savingsRate >= 20 ? "delta-pos" : (cur.savingsRate < 0 ? "delta-neg" : "delta-neutral")}">%${fmtNum(cur.savingsRate)} oran</span>
            <span>net nakit akışı</span>
          </div>
        </div>
      </section>

      <section class="grid-2-main">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Gelir ve Gider Dengesi</h2>
              <p class="card-subtitle">Son 6 ay · Detay için sütuna tıklayın</p>
            </div>
            <div class="chart-legend">
              <span class="legend-item"><span class="legend-dot" style="background:var(--chart-income)"></span>Gelir</span>
              <span class="legend-item"><span class="legend-dot" style="background:var(--chart-expense)"></span>Gider</span>
            </div>
          </div>
          <div class="chart-wrap" id="overview-bar-chart"></div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Gider Dağılımı</h2>
              <p class="card-subtitle">${S.formatMonthLabel(selectedMonth)}</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-go-reports">Raporlar</button>
          </div>
          ${catItems.length === 0 ? `
            <div class="empty-state">
              ${iconSvg("inbox")}
              <p>Bu ay için henüz gider kaydı bulunmuyor.</p>
            </div>
          ` : `
            <div class="donut-layout">
              <div id="overview-donut-chart"></div>
              <div class="donut-list">
                ${catItems.slice(0, 6).map(item => {
                  const pct = cur.expense > 0 ? Math.round((item.amount / cur.expense) * 100) : 0;
                  return `
                    <button type="button" class="donut-row" data-filter-cat="${esc(item.id)}">
                      <span class="budget-dot" style="background:${item.color}"></span>
                      <span class="donut-row-name">${esc(item.name)}</span>
                      <span class="donut-row-pct">%${pct}</span>
                      <span class="donut-row-amt">${fmt(item.amount, { compact: true })}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          `}
        </div>
      </section>

      <section class="grid-2-main">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Son İşlemler</h2>
              <p class="card-subtitle">${cur.count} hareket (${S.formatMonthLabel(selectedMonth)})</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-see-all-tx">Tümünü gör</button>
          </div>
          ${recent.length === 0 ? `
            <div class="empty-state">
              ${iconSvg("inbox")}
              <p>Bu ay henüz işlem eklenmemiş.</p>
              <button type="button" class="btn btn-primary btn-sm" id="btn-empty-add-tx">İlk İşlemi Ekle</button>
            </div>
          ` : `<div class="tx-list">${recent.map(tx => txRowHtml(tx, true)).join("")}</div>`}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Bütçe Durumu</h2>
              <p class="card-subtitle">En yoğun kategoriler</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-see-budgets">Yönet</button>
          </div>
          ${budgetEntries.length === 0 ? `
            <div class="empty-state">
              ${iconSvg("trend")}
              <p>Aylık limit belirleyerek harcamalarınızı kontrol altında tutun.</p>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-empty-add-budget">Bütçe Oluştur</button>
            </div>
          ` : budgetEntries.map(b => {
            const cls = b.pct > 100 ? "progress-over" : (b.pct >= 80 ? "progress-warn" : "progress-ok");
            return `
              <div class="budget-item">
                <div class="budget-top">
                  <span class="budget-name"><span class="budget-dot" style="background:${b.cat.color}"></span>${esc(b.cat.name)}</span>
                  <span class="budget-nums">${fmt(b.spent, { compact: true })} / ${fmt(b.limit, { compact: true })}</span>
                </div>
                <div class="progress-track"><div class="progress-fill ${cls}" style="width:${Math.min(100, b.pct)}%"></div></div>
                <div class="budget-foot">
                  <span>%${b.pct} kullanıldı</span>
                  <span style="color:${b.spent > b.limit ? "var(--danger)" : "var(--text-muted)"}">
                    ${b.spent > b.limit ? `${fmt(b.spent - b.limit, { compact: true })} aşıldı` : `${fmt(b.limit - b.spent, { compact: true })} kaldı`}
                  </span>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;

    C.renderIncomeExpenseChart(document.getElementById("overview-bar-chart"), series, {
      tooltip: tooltipEl,
      currency: state.settings.currency,
      privacy: state.settings.privacyMode,
      activeKey: selectedMonth,
      onSelectMonth: (mk) => {
        selectedMonth = mk;
        render();
      }
    });

    if (catItems.length > 0) {
      C.renderDonutChart(document.getElementById("overview-donut-chart"), catItems, {
        tooltip: tooltipEl,
        currency: state.settings.currency,
        privacy: state.settings.privacyMode,
        onSelectCategory: (catId) => {
          txFilters.scope = "month";
          txFilters.type = "expense";
          txFilters.category = catId;
          setView("transactions");
        }
      });
    }

    contentEl.querySelectorAll("[data-filter-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        txFilters.scope = "month";
        txFilters.type = "expense";
        txFilters.category = btn.dataset.filterCat;
        setView("transactions");
      });
    });

    document.getElementById("btn-see-all-tx")?.addEventListener("click", () => setView("transactions"));
    document.getElementById("btn-see-budgets")?.addEventListener("click", () => setView("budgets"));
    document.getElementById("btn-go-reports")?.addEventListener("click", () => setView("reports"));
    document.getElementById("btn-empty-add-tx")?.addEventListener("click", () => openTransactionModal());
    document.getElementById("btn-empty-add-budget")?.addEventListener("click", () => openBudgetModal());
  }

  // ---------- 2. İşlemler ----------
  function getFilteredTransactions() {
    let list = txFilters.scope === "month"
      ? S.getMonthTransactions(state, selectedMonth)
      : [...state.transactions];

    if (txFilters.type !== "all") {
      list = list.filter(t => t.type === txFilters.type);
    }
    if (txFilters.category !== "all") {
      list = list.filter(t => t.category === txFilters.category);
    }
    if (txFilters.accountId !== "all") {
      list = list.filter(t => t.accountId === txFilters.accountId || t.toAccountId === txFilters.accountId);
    }
    if (txFilters.search.trim()) {
      const q = txFilters.search.trim().toLocaleLowerCase("tr-TR");
      list = list.filter(t => {
        const cat = S.getCategory(t.category).name;
        const acc = state.accounts.find(a => a.id === t.accountId)?.name || "";
        return `${t.description} ${t.note || ""} ${cat} ${acc}`.toLocaleLowerCase("tr-TR").includes(q);
      });
    }

    list.sort((a, b) => {
      switch (txFilters.sort) {
        case "date_asc": return a.date.localeCompare(b.date);
        case "amount_desc": return b.amount - a.amount;
        case "amount_asc": return a.amount - b.amount;
        default: return b.date.localeCompare(a.date);
      }
    });
    return list;
  }

  function renderTransactionsView() {
    const filtered = getFilteredTransactions();
    const sumInc = filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const sumExp = filtered.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const sumNet = sumInc - sumExp;

    contentEl.innerHTML = `
      <div class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="filter-bar">
          <div class="search-box">
            ${iconSvg("search")}
            <input type="search" class="input" id="tx-search" placeholder="Açıklama, kategori veya not ara..." value="${esc(txFilters.search)}">
          </div>
          <div class="segmented" role="tablist" aria-label="Tarih aralığı">
            <button type="button" class="${txFilters.scope === "month" ? "active" : ""}" data-scope="month">Bu Ay</button>
            <button type="button" class="${txFilters.scope === "all" ? "active" : ""}" data-scope="all">Tüm Zamanlar</button>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-export-csv">
            ${iconSvg("download")}<span>CSV İndir</span>
          </button>
        </div>

        <div class="filter-bar">
          <select class="select filter-select" id="tx-filter-type" aria-label="İşlem türü">
            <option value="all" ${txFilters.type === "all" ? "selected" : ""}>Tüm Türler</option>
            <option value="income" ${txFilters.type === "income" ? "selected" : ""}>Gelir</option>
            <option value="expense" ${txFilters.type === "expense" ? "selected" : ""}>Gider</option>
            <option value="transfer" ${txFilters.type === "transfer" ? "selected" : ""}>Transfer</option>
          </select>

          <select class="select filter-select" id="tx-filter-cat" aria-label="Kategori">
            <option value="all">Tüm Kategoriler</option>
            ${S.ALL_CATEGORIES.map(c => `<option value="${c.id}" ${txFilters.category === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select>

          <select class="select filter-select" id="tx-filter-acc" aria-label="Hesap">
            <option value="all">Tüm Hesaplar</option>
            ${state.accounts.map(a => `<option value="${esc(a.id)}" ${txFilters.accountId === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
          </select>

          <select class="select filter-select" id="tx-filter-sort" aria-label="Sıralama">
            <option value="date_desc" ${txFilters.sort === "date_desc" ? "selected" : ""}>Tarihe göre (Yeni)</option>
            <option value="date_asc" ${txFilters.sort === "date_asc" ? "selected" : ""}>Tarihe göre (Eski)</option>
            <option value="amount_desc" ${txFilters.sort === "amount_desc" ? "selected" : ""}>Tutara göre (Yüksek)</option>
            <option value="amount_asc" ${txFilters.sort === "amount_asc" ? "selected" : ""}>Tutara göre (Düşük)</option>
          </select>

          ${(txFilters.search || txFilters.type !== "all" || txFilters.category !== "all" || txFilters.accountId !== "all")
            ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-clear-filters">Filtreleri Temizle</button>`
            : ""}
        </div>

        <div class="tx-summary-strip">
          <span><strong>${filtered.length}</strong> kayıt gösteriliyor</span>
          <div class="tx-summary-items">
            <span>Gelir: <strong style="color:var(--income)">${fmt(sumInc)}</strong></span>
            <span>Gider: <strong style="color:var(--expense)">${fmt(sumExp)}</strong></span>
            <span>Net: <strong style="color:${sumNet >= 0 ? "var(--primary)" : "var(--danger)"}">${fmt(sumNet, { showPlus: true })}</strong></span>
          </div>
        </div>
      </div>

      <div class="card">
        ${filtered.length === 0 ? `
          <div class="empty-state">
            ${iconSvg("inbox")}
            <p>Seçili filtrelere uygun işlem bulunamadı.</p>
            <button type="button" class="btn btn-primary btn-sm" id="btn-tx-empty-add">Yeni İşlem Ekle</button>
          </div>
        ` : `<div class="tx-list">${filtered.map(tx => txRowHtml(tx, false)).join("")}</div>`}
      </div>
    `;

    const searchInput = document.getElementById("tx-search");
    searchInput.addEventListener("input", () => {
      txFilters.search = searchInput.value;
      const pos = searchInput.selectionStart;
      renderTransactionsView();
      const nextInput = document.getElementById("tx-search");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });

    contentEl.querySelectorAll("[data-scope]").forEach(b => {
      b.addEventListener("click", () => {
        txFilters.scope = b.dataset.scope;
        renderTransactionsView();
      });
    });

    document.getElementById("tx-filter-type").addEventListener("change", (e) => { txFilters.type = e.target.value; renderTransactionsView(); });
    document.getElementById("tx-filter-cat").addEventListener("change", (e) => { txFilters.category = e.target.value; renderTransactionsView(); });
    document.getElementById("tx-filter-acc").addEventListener("change", (e) => { txFilters.accountId = e.target.value; renderTransactionsView(); });
    document.getElementById("tx-filter-sort").addEventListener("change", (e) => { txFilters.sort = e.target.value; renderTransactionsView(); });

    document.getElementById("btn-clear-filters")?.addEventListener("click", () => {
      txFilters.search = "";
      txFilters.type = "all";
      txFilters.category = "all";
      txFilters.accountId = "all";
      renderTransactionsView();
    });

    document.getElementById("btn-tx-empty-add")?.addEventListener("click", () => openTransactionModal());
    document.getElementById("btn-export-csv").addEventListener("click", () => {
      const csv = S.buildCSV(state, filtered);
      downloadFile(`kasa-islemler-${selectedMonth}.csv`, csv, "text/csv;charset=utf-8;");
      showToast("İşlemler CSV olarak indirildi.");
    });

    bindTxRowActions();
  }

  function bindTxRowActions() {
    contentEl.querySelectorAll('[data-action="edit-tx"]').forEach(btn => {
      btn.addEventListener("click", () => {
        const tx = state.transactions.find(t => t.id === btn.dataset.id);
        if (tx) openTransactionModal(tx);
      });
    });
    contentEl.querySelectorAll('[data-action="delete-tx"]').forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = state.transactions.findIndex(t => t.id === btn.dataset.id);
        if (idx === -1) return;
        const removed = state.transactions[idx];
        state.transactions.splice(idx, 1);
        persist();
        render();
        showToast("İşlem silindi.", () => {
          state.transactions.splice(idx, 0, removed);
          persist();
          render();
        });
      });
    });
  }

  // ---------- 3. Bütçeler ----------
  function renderBudgetsView() {
    const summary = S.computeMonthSummary(state, selectedMonth);
    const entries = Object.entries(state.budgets)
      .filter(([, limit]) => Number(limit) > 0)
      .map(([catId, limit]) => {
        const cat = S.getCategory(catId);
        const spent = summary.byCategory[catId] || 0;
        const lim = Number(limit);
        const pct = lim > 0 ? Math.round((spent / lim) * 100) : 0;
        return { catId, cat, spent, limit: lim, pct };
      })
      .sort((a, b) => b.pct - a.pct);

    const totalBudget = entries.reduce((s, e) => s + e.limit, 0);
    const totalSpent = entries.reduce((s, e) => s + e.spent, 0);
    const totalPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
    const remaining = totalBudget - totalSpent;

    contentEl.innerHTML = `
      <section class="kpi-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
        <div class="kpi-card">
          <div class="kpi-label">Toplam Aylık Bütçe</div>
          <div class="kpi-value num">${fmt(totalBudget, { compact: true })}</div>
          <div class="kpi-meta">${entries.length} kategori tanımlı</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Bütçelenen Harcama</div>
          <div class="kpi-value num">${fmt(totalSpent, { compact: true })}</div>
          <div class="kpi-meta"><span class="delta-pill ${totalPct > 100 ? "delta-neg" : (totalPct >= 80 ? "delta-neutral" : "delta-pos")}">%${totalPct}</span> kullanıldı</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${remaining >= 0 ? "Kalan Bütçe" : "Aşılan Tutar"}</div>
          <div class="kpi-value num" style="color:${remaining >= 0 ? "var(--primary)" : "var(--danger)"}">${fmt(Math.abs(remaining), { compact: true })}</div>
          <div class="kpi-meta">${S.formatMonthLabel(selectedMonth)}</div>
        </div>
      </section>

      <div class="section-heading">
        <h2>Kategori Limitleri</h2>
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-budget">
          ${iconSvg("plus")}<span>Bütçe Ekle / Güncelle</span>
        </button>
      </div>

      ${entries.length === 0 ? `
        <div class="card">
          <div class="empty-state">
            ${iconSvg("trend")}
            <p>Henüz hiç kategori bütçesi tanımlamadınız. Aylık harcama hedefleri belirleyerek tasarrufunuzu kolaylaştırın.</p>
            <button type="button" class="btn btn-primary btn-sm" id="btn-empty-budget">İlk Bütçeyi Oluştur</button>
          </div>
        </div>
      ` : `
        <section class="grid-2">
          ${entries.map(e => {
            const cls = e.pct > 100 ? "progress-over" : (e.pct >= 80 ? "progress-warn" : "progress-ok");
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:12px;">
                <div class="budget-top">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div class="cat-icon" style="background:${e.cat.color}1a;color:${e.cat.color}">${iconSvg(e.cat.icon)}</div>
                    <div>
                      <div style="font-weight:700;font-size:0.95rem;">${esc(e.cat.name)}</div>
                      <div class="tx-sub">%${e.pct} kullanıldı</div>
                    </div>
                  </div>
                  <div class="tx-actions">
                    <button type="button" class="icon-btn icon-btn-flat" data-edit-budget="${esc(e.catId)}" title="Düzenle">${iconSvg("edit")}</button>
                    <button type="button" class="icon-btn icon-btn-flat icon-btn-danger" data-del-budget="${esc(e.catId)}" title="Kaldır">${iconSvg("trash")}</button>
                  </div>
                </div>
                <div class="progress-track" style="height:10px;"><div class="progress-fill ${cls}" style="width:${Math.min(100, e.pct)}%"></div></div>
                <div class="budget-foot" style="font-size:0.82rem;">
                  <span class="num"><strong>${fmt(e.spent, { compact: true })}</strong> / ${fmt(e.limit, { compact: true })}</span>
                  <span class="num" style="font-weight:600;color:${e.spent > e.limit ? "var(--danger)" : "var(--income)"}">
                    ${e.spent > e.limit ? `${fmt(e.spent - e.limit, { compact: true })} aşım` : `${fmt(e.limit - e.spent, { compact: true })} kalan`}
                  </span>
                </div>
              </div>
            `;
          }).join("")}
        </section>
      `}
    `;

    document.getElementById("btn-add-budget").addEventListener("click", () => openBudgetModal());
    document.getElementById("btn-empty-budget")?.addEventListener("click", () => openBudgetModal());

    contentEl.querySelectorAll("[data-edit-budget]").forEach(btn => {
      btn.addEventListener("click", () => openBudgetModal(btn.dataset.editBudget));
    });
    contentEl.querySelectorAll("[data-del-budget]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delBudget;
        delete state.budgets[id];
        persist();
        renderBudgetsView();
        showToast("Bütçe limiti kaldırıldı.");
      });
    });
  }

  // ---------- 4. Hesaplar ve Hedefler ----------
  function renderAccountsView() {
    const accountsWithBal = state.accounts.map(a => ({
      ...a,
      balance: S.computeAccountBalance(state, a.id),
      txCount: state.transactions.filter(t => t.accountId === a.id || t.toAccountId === a.id).length
    }));

    const netWorth = accountsWithBal.reduce((s, a) => s + a.balance, 0);
    const assets = accountsWithBal.filter(a => a.balance > 0).reduce((s, a) => s + a.balance, 0);
    const debts = accountsWithBal.filter(a => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0);

    contentEl.innerHTML = `
      <section class="kpi-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
        <div class="kpi-card">
          <div class="kpi-label">Net Varlık</div>
          <div class="kpi-value num">${fmt(netWorth)}</div>
          <div class="kpi-meta">${state.accounts.length} aktif hesap</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Toplam Varlık</div>
          <div class="kpi-value num" style="color:var(--income)">${fmt(assets)}</div>
          <div class="kpi-meta">Pozitif bakiyeler toplamı</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Toplam Borç</div>
          <div class="kpi-value num" style="color:${debts > 0 ? "var(--expense)" : "var(--text)"}">${fmt(debts)}</div>
          <div class="kpi-meta">Kredi kartı ve negatif bakiyeler</div>
        </div>
      </section>

      <div class="section-heading">
        <h2>Hesaplarım</h2>
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-account">${iconSvg("plus")}<span>Hesap Ekle</span></button>
      </div>

      <section class="grid-3">
        ${accountsWithBal.map(a => `
          <div class="account-card">
            <div class="account-top">
              <div>
                <div class="account-type-tag">${esc(S.ACCOUNT_TYPES[a.type] || a.type)}</div>
                <div class="account-name">${esc(a.name)}</div>
                ${a.institution ? `<div class="tx-sub">${esc(a.institution)}</div>` : ""}
              </div>
              <div class="tx-actions">
                <button type="button" class="icon-btn icon-btn-flat" data-edit-acc="${esc(a.id)}" title="Düzenle">${iconSvg("edit")}</button>
                <button type="button" class="icon-btn icon-btn-flat icon-btn-danger" data-del-acc="${esc(a.id)}" title="Sil">${iconSvg("trash")}</button>
              </div>
            </div>
            <div class="account-balance num" style="color:${a.balance < 0 ? "var(--expense)" : "var(--text)"}">${fmt(a.balance)}</div>
            <div class="account-foot">
              <span>${a.txCount} işlem</span>
              <span>Açılış: ${fmt(a.initialBalance, { compact: true })}</span>
            </div>
          </div>
        `).join("")}
      </section>

      <div class="section-heading" style="margin-top:8px;">
        <h2>Birikim Hedefleri</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-add-goal">${iconSvg("plus")}<span>Hedef Ekle</span></button>
      </div>

      ${state.goals.length === 0 ? `
        <div class="card">
          <div class="empty-state">
            ${iconSvg("trend")}
            <p>Acil durum fonu, tatil veya yeni bir alım için birikim hedefi oluşturun.</p>
          </div>
        </div>
      ` : `
        <section class="grid-3">
          ${state.goals.map(g => {
            const pct = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
            const done = g.current >= g.target;
            return `
              <div class="goal-card">
                <div class="goal-header">
                  <div>
                    <div class="goal-title">${esc(g.name)}</div>
                    <div class="goal-date">${g.targetDate ? `Hedef: ${S.formatDateTR(g.targetDate)}` : "Tarihsiz hedef"}</div>
                  </div>
                  <div class="tx-actions">
                    <button type="button" class="icon-btn icon-btn-flat" data-edit-goal="${esc(g.id)}" title="Düzenle">${iconSvg("edit")}</button>
                    <button type="button" class="icon-btn icon-btn-flat icon-btn-danger" data-del-goal="${esc(g.id)}" title="Sil">${iconSvg("trash")}</button>
                  </div>
                </div>
                <div class="goal-amounts">
                  <span class="goal-current num" style="color:${done ? "var(--income)" : "var(--text)"}">${fmt(g.current, { compact: true })}</span>
                  <span class="goal-target num">/ ${fmt(g.target, { compact: true })}</span>
                </div>
                <div class="progress-track"><div class="progress-fill progress-ok" style="width:${pct}%"></div></div>
                <div class="budget-foot">
                  <span>%${pct} tamamlandı</span>
                  <button type="button" class="btn btn-ghost btn-sm" data-add-contrib="${esc(g.id)}" style="padding:3px 8px;color:var(--primary);">+ Katkı Ekle</button>
                </div>
              </div>
            `;
          }).join("")}
        </section>
      `}
    `;

    document.getElementById("btn-add-account").addEventListener("click", () => openAccountModal());
    document.getElementById("btn-add-goal").addEventListener("click", () => openGoalModal());

    contentEl.querySelectorAll("[data-edit-acc]").forEach(b => {
      b.addEventListener("click", () => {
        const acc = state.accounts.find(a => a.id === b.dataset.editAcc);
        if (acc) openAccountModal(acc);
      });
    });
    contentEl.querySelectorAll("[data-del-acc]").forEach(b => {
      b.addEventListener("click", () => {
        if (state.accounts.length <= 1) {
          showToast("En az bir hesap kalmalıdır.");
          return;
        }
        const id = b.dataset.delAcc;
        const used = state.transactions.some(t => t.accountId === id || t.toAccountId === id);
        if (used) {
          showToast("Bu hesapta kayıtlı işlemler var. Önce işlemleri düzenleyin veya silin.");
          return;
        }
        state.accounts = state.accounts.filter(a => a.id !== id);
        persist();
        renderAccountsView();
        showToast("Hesap silindi.");
      });
    });

    contentEl.querySelectorAll("[data-edit-goal]").forEach(b => {
      b.addEventListener("click", () => {
        const g = state.goals.find(x => x.id === b.dataset.editGoal);
        if (g) openGoalModal(g);
      });
    });
    contentEl.querySelectorAll("[data-del-goal]").forEach(b => {
      b.addEventListener("click", () => {
        state.goals = state.goals.filter(x => x.id !== b.dataset.delGoal);
        persist();
        renderAccountsView();
        showToast("Hedef silindi.");
      });
    });
    contentEl.querySelectorAll("[data-add-contrib]").forEach(b => {
      b.addEventListener("click", () => {
        const g = state.goals.find(x => x.id === b.dataset.addContrib);
        if (!g) return;
        openModal(`"${g.name}" Katkı Ekle`, `
          <form class="form-grid" id="contrib-form">
            <div class="field">
              <label for="contrib-amount">Eklenecek Tutar (${S.CURRENCIES[state.settings.currency].symbol})</label>
              <input type="number" step="0.01" min="0.01" class="input num" id="contrib-amount" required placeholder="1000">
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" data-close-modal>Vazgeç</button>
              <button type="submit" class="btn btn-primary">Ekle</button>
            </div>
          </form>
        `, (root) => {
          root.querySelector("[data-close-modal]").addEventListener("click", closeModal);
          root.querySelector("#contrib-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const amt = Number(root.querySelector("#contrib-amount").value);
            if (!amt || amt <= 0) return;
            g.current = Number(g.current) + amt;
            persist();
            closeModal();
            renderAccountsView();
            showToast("Birikim hedefine katkı eklendi.");
          });
        });
      });
    });
  }

  // ---------- 5. Raporlar ----------
  function renderReportsView() {
    const series12 = S.computeMonthlySeries(state, selectedMonth, 12);
    const activeMonths = series12.filter(m => m.income > 0 || m.expense > 0);
    const totalInc = series12.reduce((s, m) => s + m.income, 0);
    const totalExp = series12.reduce((s, m) => s + m.expense, 0);
    const totalNet = totalInc - totalExp;
    const avgExp = activeMonths.length > 0 ? totalExp / activeMonths.length : 0;
    const cur = S.computeMonthSummary(state, selectedMonth);

    const daysInMonth = new Date(
      S.parseMonthKey(selectedMonth).year,
      S.parseMonthKey(selectedMonth).month + 1,
      0
    ).getDate();
    const dailyAvg = cur.expense / daysInMonth;

    contentEl.innerHTML = `
      <div class="section-heading">
        <h2>12 Aylık Özet</h2>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-print-report">${iconSvg("printer")}<span>Yazdır / PDF</span></button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-report-csv">${iconSvg("download")}<span>Tüm CSV</span></button>
        </div>
      </div>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">12 Aylık Gelir</div>
          <div class="kpi-value num" style="color:var(--income)">${fmt(totalInc, { compact: true })}</div>
          <div class="kpi-meta">${activeMonths.length} aktif ay</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">12 Aylık Gider</div>
          <div class="kpi-value num">${fmt(totalExp, { compact: true })}</div>
          <div class="kpi-meta">Ort. ${fmt(avgExp, { compact: true })}/ay</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Net Birikim</div>
          <div class="kpi-value num" style="color:${totalNet >= 0 ? "var(--primary)" : "var(--danger)"}">${fmt(totalNet, { compact: true, showPlus: true })}</div>
          <div class="kpi-meta">Oran: %${totalInc > 0 ? Math.round((totalNet / totalInc) * 100) : 0}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Günlük Ort. Gider</div>
          <div class="kpi-value num">${fmt(dailyAvg, { compact: true })}</div>
          <div class="kpi-meta">Sabit: ${fmt(cur.recurringExpense, { compact: true })}</div>
        </div>
      </section>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Yıllık Gelir vs Gider</h2>
            <p class="card-subtitle">Son 12 ayın karşılaştırmalı görünümü</p>
          </div>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot" style="background:var(--chart-income)"></span>Gelir</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--chart-expense)"></span>Gider</span>
          </div>
        </div>
        <div class="chart-wrap" id="report-bar-chart"></div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Net Nakit Akışı Trendi</h2>
            <p class="card-subtitle">Aylık gelir eksi gider dengesi</p>
          </div>
        </div>
        <div class="chart-wrap" id="report-net-chart"></div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Aylık Döküm Tablosu</h2>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ay</th>
                <th class="num-col">Gelir</th>
                <th class="num-col">Gider</th>
                <th class="num-col">Net Akış</th>
                <th class="num-col">Tasarruf Oranı</th>
              </tr>
            </thead>
            <tbody>
              ${(() => {
                const rows = [...series12].reverse().filter(m => m.income > 0 || m.expense > 0);
                if (rows.length === 0) {
                  return `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:28px 12px;">Henüz işlem kaydı bulunmuyor.</td></tr>`;
                }
                return rows.map(m => `
                <tr>
                  <td><strong>${esc(m.fullLabel)}</strong></td>
                  <td class="num-col" style="color:var(--income)">${fmt(m.income)}</td>
                  <td class="num-col">${fmt(m.expense)}</td>
                  <td class="num-col" style="font-weight:600;color:${m.net >= 0 ? "var(--primary)" : "var(--danger)"}">${fmt(m.net, { showPlus: true })}</td>
                  <td class="num-col">%${fmtNum(m.savingsRate)}</td>
                </tr>
              `).join("");
              })()}
            </tbody>
          </table>
        </div>
      </div>
    `;

    C.renderIncomeExpenseChart(document.getElementById("report-bar-chart"), series12, {
      tooltip: tooltipEl,
      currency: state.settings.currency,
      privacy: state.settings.privacyMode,
      activeKey: selectedMonth,
      height: 245,
      onSelectMonth: (mk) => { selectedMonth = mk; render(); }
    });

    C.renderNetTrendChart(document.getElementById("report-net-chart"), series12, {
      tooltip: tooltipEl,
      currency: state.settings.currency,
      privacy: state.settings.privacyMode
    });

    document.getElementById("btn-print-report").addEventListener("click", () => window.print());
    document.getElementById("btn-report-csv").addEventListener("click", () => {
      downloadFile("kasa-tum-islemler.csv", S.buildCSV(state, state.transactions), "text/csv;charset=utf-8;");
      showToast("Tüm işlemler CSV olarak indirildi.");
    });
  }

  // ---------- 6. Ayarlar ----------
  function renderSettingsView() {
    contentEl.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Görünüm ve Tercihler</h2>
            <p class="card-subtitle">Kişisel kullanım deneyiminizi özelleştirin</p>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Para Birimi</div>
            <div class="setting-desc">Tüm tutarların gösterileceği varsayılan sembol.</div>
          </div>
          <select class="select filter-select" id="set-currency">
            ${Object.values(S.CURRENCIES).map(c => `<option value="${c.code}" ${state.settings.currency === c.code ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Tema</div>
            <div class="setting-desc">Açık veya koyu arayüz görünümünü seçin.</div>
          </div>
          <div class="segmented">
            <button type="button" class="${state.settings.theme === "light" ? "active" : ""}" data-set-theme="light">Açık</button>
            <button type="button" class="${state.settings.theme === "dark" ? "active" : ""}" data-set-theme="dark">Koyu</button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Gizlilik Modu</div>
            <div class="setting-desc">Ekrandaki parasal tutarları maskeleyerek gizler.</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="set-privacy-btn">${state.settings.privacyMode ? "Tutarları Göster" : "Tutarları Gizle"}</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Veri Yedekleme ve Gizlilik</h2>
            <p class="card-subtitle">Tüm verileriniz yalnızca bu cihazın tarayıcısında (localStorage) saklanır.</p>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">JSON Yedeği</div>
            <div class="setting-desc">Hesaplar, işlemler, bütçeler ve hedeflerinizi tek dosyada yedekleyin veya geri yükleyin.</div>
          </div>
          <div class="setting-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-backup-json">${iconSvg("download")}<span>Yedekle (JSON)</span></button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-restore-json">${iconSvg("upload")}<span>Geri Yükle</span></button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Örnek Verileri Yükle</div>
            <div class="setting-desc">Uygulamayı 6 aylık gerçekçi örnek verilerle tekrar doldurur.</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-load-sample">Örnek Veri Yükle</button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Sıfırdan Başla</div>
            <div class="setting-desc">Tüm işlem, bütçe ve hedef kayıtlarını kalıcı olarak temizler.</div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" id="btn-wipe-data">Tüm Verileri Temizle</button>
        </div>
      </div>
    `;

    document.getElementById("set-currency").addEventListener("change", (e) => {
      state.settings.currency = e.target.value;
      persist();
      showToast("Para birimi güncellendi.");
    });

    contentEl.querySelectorAll("[data-set-theme]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.settings.theme = btn.dataset.setTheme;
        applyTheme();
        persist();
        renderSettingsView();
      });
    });

    document.getElementById("set-privacy-btn").addEventListener("click", () => {
      state.settings.privacyMode = !state.settings.privacyMode;
      applyPrivacyIcons();
      persist();
      renderSettingsView();
    });

    document.getElementById("btn-backup-json").addEventListener("click", () => {
      const json = JSON.stringify(state, null, 2);
      downloadFile(`kasa-yedek-${S.todayISO()}.json`, json, "application/json");
      showToast("JSON yedeği indirildi.");
    });

    document.getElementById("btn-restore-json").addEventListener("click", () => importFileInput.click());

    document.getElementById("btn-load-sample").addEventListener("click", () => {
      const theme = state.settings.theme;
      const currency = state.settings.currency;
      state = S.buildSampleData();
      state.settings.theme = theme;
      state.settings.currency = currency;
      persist();
      selectedMonth = S.getCurrentMonthKey();
      render();
      showToast("Örnek veriler yüklendi.");
    });

    document.getElementById("btn-wipe-data").addEventListener("click", () => {
      openModal("Tüm Verileri Temizle", `
        <p style="margin-top:0;color:var(--text-secondary);font-size:0.9rem;">
          Tüm işlemler, bütçeler ve birikim hedefleri silinecek. Öncesinde JSON yedeği almanız önerilir. Devam etmek istiyor musunuz?
        </p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-close-modal>Vazgeç</button>
          <button type="button" class="btn btn-danger" id="confirm-wipe">Evet, Temizle</button>
        </div>
      `, (root) => {
        root.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        root.querySelector("#confirm-wipe").addEventListener("click", () => {
          const theme = state.settings.theme;
          const currency = state.settings.currency;
          state = S.createEmptyData();
          state.settings.theme = theme;
          state.settings.currency = currency;
          persist();
          closeModal();
          setView("overview");
          showToast("Tüm veriler temizlendi. Sıfırdan başlayabilirsiniz.");
        });
      });
    });
  }

  // ---------- Modallar ----------
  function openTransactionModal(existing = null) {
    let type = existing?.type || "expense";
    const isEdit = Boolean(existing);

    const buildCatOptions = (t, selected) => {
      const list = S.CATEGORIES[t] || S.CATEGORIES.expense;
      return list.map(c => `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${esc(c.name)}</option>`).join("");
    };

    const html = `
      <form class="form-grid" id="tx-form">
        <div class="type-tabs" role="tablist">
          <button type="button" class="type-tab ${type === "expense" ? "active-expense" : ""}" data-tx-type="expense">Gider</button>
          <button type="button" class="type-tab ${type === "income" ? "active-income" : ""}" data-tx-type="income">Gelir</button>
          <button type="button" class="type-tab ${type === "transfer" ? "active-transfer" : ""}" data-tx-type="transfer">Transfer</button>
        </div>

        <div class="form-row-2">
          <div class="field">
            <label for="tx-amount">Tutar (${S.CURRENCIES[state.settings.currency].symbol})</label>
            <input type="number" step="0.01" min="0.01" class="input num" id="tx-amount" required value="${existing ? existing.amount : ""}" placeholder="0,00">
          </div>
          <div class="field">
            <label for="tx-date">Tarih</label>
            <input type="date" class="input" id="tx-date" required value="${existing ? existing.date : S.todayISO()}">
          </div>
        </div>

        <div class="field">
          <label for="tx-desc">Açıklama</label>
          <input type="text" class="input" id="tx-desc" required value="${existing ? esc(existing.description) : ""}" placeholder="Örn: Market alışverişi, Aylık maaş">
        </div>

        <div class="form-row-2">
          <div class="field" id="tx-cat-wrap" class="${type === "transfer" ? "hidden" : ""}">
            <label for="tx-cat">Kategori</label>
            <select class="select" id="tx-cat">${buildCatOptions(type, existing?.category)}</select>
          </div>
          <div class="field">
            <label for="tx-acc" id="tx-acc-label">${type === "transfer" ? "Kaynak Hesap" : "Hesap"}</label>
            <select class="select" id="tx-acc">
              ${state.accounts.map(a => `<option value="${esc(a.id)}" ${(existing?.accountId === a.id) ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field ${type === "transfer" ? "" : "hidden"}" id="tx-to-acc-wrap">
            <label for="tx-to-acc">Hedef Hesap</label>
            <select class="select" id="tx-to-acc">
              ${state.accounts.map((a, i) => `<option value="${esc(a.id)}" ${(existing?.toAccountId === a.id || (!existing && i === 1)) ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="field">
          <label for="tx-note">Not (İsteğe bağlı)</label>
          <input type="text" class="input" id="tx-note" value="${existing ? esc(existing.note || "") : ""}" placeholder="Ek bilgi veya etiket">
        </div>

        <label class="checkbox-row">
          <input type="checkbox" id="tx-recurring" ${existing?.recurring ? "checked" : ""}>
          <span>Düzenli (tekrarlayan) işlem olarak işaretle</span>
        </label>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-close-modal>Vazgeç</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Kaydet" : "Ekle"}</button>
        </div>
      </form>
    `;

    openModal(isEdit ? "İşlemi Düzenle" : "Yeni İşlem", html, (root) => {
      const catWrap = root.querySelector("#tx-cat-wrap");
      const toAccWrap = root.querySelector("#tx-to-acc-wrap");
      const accLabel = root.querySelector("#tx-acc-label");
      const catSelect = root.querySelector("#tx-cat");

      root.querySelectorAll("[data-tx-type]").forEach(btn => {
        btn.addEventListener("click", () => {
          type = btn.dataset.txType;
          root.querySelectorAll("[data-tx-type]").forEach(b => {
            b.className = "type-tab" + (b.dataset.txType === type ? ` active-${type}` : "");
          });
          const isTr = type === "transfer";
          catWrap.classList.toggle("hidden", isTr);
          toAccWrap.classList.toggle("hidden", !isTr);
          accLabel.textContent = isTr ? "Kaynak Hesap" : "Hesap";
          catSelect.innerHTML = buildCatOptions(type);
        });
      });

      root.querySelector("[data-close-modal]").addEventListener("click", closeModal);
      root.querySelector("#tx-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const amount = Number(root.querySelector("#tx-amount").value);
        const date = root.querySelector("#tx-date").value;
        const description = root.querySelector("#tx-desc").value.trim();
        const accountId = root.querySelector("#tx-acc").value;
        const toAccountId = type === "transfer" ? root.querySelector("#tx-to-acc").value : null;
        const category = type === "transfer" ? "transfer" : catSelect.value;
        const note = root.querySelector("#tx-note").value.trim();
        const recurring = root.querySelector("#tx-recurring").checked;

        if (!amount || amount <= 0 || !description) return;
        if (type === "transfer" && accountId === toAccountId) {
          showToast("Kaynak ve hedef hesap farklı olmalıdır.");
          return;
        }

        if (isEdit) {
          Object.assign(existing, { type, amount, date, description, accountId, toAccountId, category, note, recurring });
          showToast("İşlem güncellendi.");
        } else {
          state.transactions.push({
            id: S.uid("tx"),
            type, amount, date, description, accountId, toAccountId, category, note, recurring
          });
          selectedMonth = date.slice(0, 7);
          showToast("Yeni işlem eklendi.");
        }
        persist();
        closeModal();
        render();
      });
    });
  }

  function openBudgetModal(catId = "") {
    const html = `
      <form class="form-grid" id="budget-form">
        <div class="field">
          <label for="bud-cat">Gider Kategorisi</label>
          <select class="select" id="bud-cat">
            ${S.CATEGORIES.expense.map(c => `<option value="${c.id}" ${c.id === catId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="bud-limit">Aylık Limit (${S.CURRENCIES[state.settings.currency].symbol})</label>
          <input type="number" step="1" min="1" class="input num" id="bud-limit" required value="${catId && state.budgets[catId] ? state.budgets[catId] : ""}" placeholder="Örn: 8000">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-close-modal>Vazgeç</button>
          <button type="submit" class="btn btn-primary">Kaydet</button>
        </div>
      </form>
    `;
    openModal(catId ? "Bütçe Limitini Güncelle" : "Bütçe Limiti Ekle", html, (root) => {
      const catSel = root.querySelector("#bud-cat");
      const limInput = root.querySelector("#bud-limit");
      catSel.addEventListener("change", () => {
        limInput.value = state.budgets[catSel.value] || "";
      });
      root.querySelector("[data-close-modal]").addEventListener("click", closeModal);
      root.querySelector("#budget-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const lim = Number(limInput.value);
        if (!lim || lim <= 0) return;
        state.budgets[catSel.value] = lim;
        persist();
        closeModal();
        render();
        showToast("Bütçe limiti kaydedildi.");
      });
    });
  }

  function openAccountModal(existing = null) {
    const isEdit = Boolean(existing);
    const html = `
      <form class="form-grid" id="acc-form">
        <div class="field">
          <label for="acc-name">Hesap Adı</label>
          <input type="text" class="input" id="acc-name" required value="${existing ? esc(existing.name) : ""}" placeholder="Örn: Vadesiz TL Hesabı">
        </div>
        <div class="form-row-2">
          <div class="field">
            <label for="acc-type">Hesap Türü</label>
            <select class="select" id="acc-type">
              ${Object.entries(S.ACCOUNT_TYPES).map(([k, v]) => `<option value="${k}" ${existing?.type === k ? "selected" : ""}>${esc(v)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="acc-init">Açılış Bakiyesi</label>
            <input type="number" step="0.01" class="input num" id="acc-init" required value="${existing ? existing.initialBalance : "0"}">
          </div>
        </div>
        <div class="field">
          <label for="acc-inst">Banka / Kurum (İsteğe bağlı)</label>
          <input type="text" class="input" id="acc-inst" value="${existing ? esc(existing.institution || "") : ""}" placeholder="Örn: İş Bankası">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-close-modal>Vazgeç</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Kaydet" : "Oluştur"}</button>
        </div>
      </form>
    `;
    openModal(isEdit ? "Hesabı Düzenle" : "Yeni Hesap", html, (root) => {
      root.querySelector("[data-close-modal]").addEventListener("click", closeModal);
      root.querySelector("#acc-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = root.querySelector("#acc-name").value.trim();
        const type = root.querySelector("#acc-type").value;
        const initialBalance = Number(root.querySelector("#acc-init").value) || 0;
        const institution = root.querySelector("#acc-inst").value.trim();
        if (!name) return;
        if (isEdit) {
          Object.assign(existing, { name, type, initialBalance, institution });
          showToast("Hesap güncellendi.");
        } else {
          state.accounts.push({ id: S.uid("acc"), name, type, initialBalance, institution });
          showToast("Yeni hesap oluşturuldu.");
        }
        persist();
        closeModal();
        render();
      });
    });
  }

  function openGoalModal(existing = null) {
    const isEdit = Boolean(existing);
    const html = `
      <form class="form-grid" id="goal-form">
        <div class="field">
          <label for="goal-name">Hedef Adı</label>
          <input type="text" class="input" id="goal-name" required value="${existing ? esc(existing.name) : ""}" placeholder="Örn: Acil Durum Fonu">
        </div>
        <div class="form-row-2">
          <div class="field">
            <label for="goal-current">Mevcut Birikim</label>
            <input type="number" step="0.01" min="0" class="input num" id="goal-current" required value="${existing ? existing.current : "0"}">
          </div>
          <div class="field">
            <label for="goal-target">Hedef Tutar</label>
            <input type="number" step="0.01" min="1" class="input num" id="goal-target" required value="${existing ? existing.target : ""}" placeholder="50000">
          </div>
        </div>
        <div class="field">
          <label for="goal-date">Hedef Tarih (İsteğe bağlı)</label>
          <input type="date" class="input" id="goal-date" value="${existing ? (existing.targetDate || "") : ""}">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-close-modal>Vazgeç</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Kaydet" : "Oluştur"}</button>
        </div>
      </form>
    `;
    openModal(isEdit ? "Hedefi Düzenle" : "Yeni Birikim Hedefi", html, (root) => {
      root.querySelector("[data-close-modal]").addEventListener("click", closeModal);
      root.querySelector("#goal-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = root.querySelector("#goal-name").value.trim();
        const current = Number(root.querySelector("#goal-current").value) || 0;
        const target = Number(root.querySelector("#goal-target").value);
        const targetDate = root.querySelector("#goal-date").value;
        if (!name || !target || target <= 0) return;
        if (isEdit) {
          Object.assign(existing, { name, current, target, targetDate });
          showToast("Hedef güncellendi.");
        } else {
          state.goals.push({ id: S.uid("goal"), name, current, target, targetDate });
          showToast("Birikim hedefi oluşturuldu.");
        }
        persist();
        closeModal();
        render();
      });
    });
  }

  // ---------- Global Olaylar ----------
  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  document.getElementById("btn-new-tx-sidebar").addEventListener("click", () => openTransactionModal());
  document.getElementById("btn-new-tx-top").addEventListener("click", () => openTransactionModal());
  document.getElementById("btn-new-tx-mobile").addEventListener("click", () => openTransactionModal());

  document.getElementById("btn-prev-month").addEventListener("click", () => {
    selectedMonth = S.shiftMonth(selectedMonth, -1);
    render();
  });
  document.getElementById("btn-next-month").addEventListener("click", () => {
    selectedMonth = S.shiftMonth(selectedMonth, 1);
    render();
  });
  monthLabelEl.addEventListener("click", () => {
    selectedMonth = S.getCurrentMonthKey();
    render();
  });

  document.getElementById("btn-theme-toggle").addEventListener("click", () => {
    state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
    applyTheme();
    persist();
    render();
  });

  document.getElementById("btn-privacy-toggle").addEventListener("click", () => {
    state.settings.privacyMode = !state.settings.privacyMode;
    applyPrivacyIcons();
    persist();
    render();
  });

  document.getElementById("modal-close").addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  importFileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.transactions)) {
          throw new Error("Geçersiz dosya");
        }
        state = {
          version: 1,
          settings: { ...state.settings, ...(parsed.settings || {}) },
          accounts: parsed.accounts,
          transactions: parsed.transactions,
          budgets: parsed.budgets || {},
          goals: Array.isArray(parsed.goals) ? parsed.goals : []
        };
        applyTheme();
        applyPrivacyIcons();
        persist();
        render();
        showToast("Yedek dosyası başarıyla geri yüklendi.");
      } catch {
        showToast("Dosya okunamadı. Lütfen geçerli bir Kasa JSON yedeği seçin.");
      }
      importFileInput.value = "";
    };
    reader.readAsText(file);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalBackdrop.classList.contains("hidden")) {
      closeModal();
      return;
    }
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if ((e.key === "n" || e.key === "N") && modalBackdrop.classList.contains("hidden")) {
      e.preventDefault();
      openTransactionModal();
    }
  });

  // İlk açılış
  applyTheme();
  applyPrivacyIcons();
  render();
})();
