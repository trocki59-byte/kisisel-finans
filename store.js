/* ==========================================================================
   Kasa — Veri Katmanı (localStorage + Finansal Hesaplamalar)
   ========================================================================== */

(function (global) {
  "use strict";

  const STORAGE_KEY = "kasa_finans_v2";

  const CURRENCIES = {
    TRY: { code: "TRY", symbol: "₺", locale: "tr-TR", label: "Türk Lirası (₺)" },
    USD: { code: "USD", symbol: "$", locale: "tr-TR", label: "Amerikan Doları ($)" },
    EUR: { code: "EUR", symbol: "€", locale: "tr-TR", label: "Euro (€)" }
  };

  const ACCOUNT_TYPES = {
    bank: "Banka Hesabı",
    cash: "Nakit",
    credit: "Kredi Kartı",
    savings: "Tasarruf / Yatırım"
  };

  const CATEGORIES = {
    expense: [
      { id: "housing", name: "Kira ve Konut", color: "#0f766e", icon: "home" },
      { id: "groceries", name: "Market", color: "#2a9d8f", icon: "cart" },
      { id: "bills", name: "Faturalar", color: "#3b5b92", icon: "bolt" },
      { id: "dining", name: "Yeme-İçme", color: "#d96b43", icon: "utensils" },
      { id: "transport", name: "Ulaşım", color: "#c2852c", icon: "car" },
      { id: "health", name: "Sağlık", color: "#b84a62", icon: "heart" },
      { id: "shopping", name: "Alışveriş", color: "#7b61a6", icon: "bag" },
      { id: "entertainment", name: "Eğlence & Abonelik", color: "#4f7fa3", icon: "film" },
      { id: "education", name: "Eğitim", color: "#5e8c61", icon: "book" },
      { id: "other_exp", name: "Diğer Gider", color: "#767d8a", icon: "tag" }
    ],
    income: [
      { id: "salary", name: "Maaş", color: "#0d7a5f", icon: "briefcase" },
      { id: "freelance", name: "Ek Gelir / Freelance", color: "#2a9d8f", icon: "laptop" },
      { id: "investment", name: "Yatırım / Faiz", color: "#3b5b92", icon: "trend" },
      { id: "gift", name: "Hediye / İade", color: "#c2852c", icon: "gift" },
      { id: "other_inc", name: "Diğer Gelir", color: "#767d8a", icon: "plus" }
    ],
    transfer: [
      { id: "transfer", name: "Hesaplar Arası Transfer", color: "#3b5b92", icon: "swap" }
    ]
  };

  const ALL_CATEGORIES = [
    ...CATEGORIES.expense.map(c => ({ ...c, type: "expense" })),
    ...CATEGORIES.income.map(c => ({ ...c, type: "income" })),
    ...CATEGORIES.transfer.map(c => ({ ...c, type: "transfer" }))
  ];

  const MONTH_NAMES = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];

  const MONTH_SHORT = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"
  ];

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function toMonthKey(year, monthIndex) {
    return `${year}-${pad(monthIndex + 1)}`;
  }

  function parseMonthKey(key) {
    const [y, m] = key.split("-").map(Number);
    return { year: y, month: m - 1 };
  }

  function shiftMonth(key, delta) {
    const { year, month } = parseMonthKey(key);
    const d = new Date(year, month + delta, 1);
    return toMonthKey(d.getFullYear(), d.getMonth());
  }

  function getCurrentMonthKey() {
    const now = new Date();
    return toMonthKey(now.getFullYear(), now.getMonth());
  }

  function todayISO() {
    const now = new Date();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  function formatMonthLabel(key, short = false) {
    const { year, month } = parseMonthKey(key);
    return short ? `${MONTH_SHORT[month]} ${String(year).slice(2)}` : `${MONTH_NAMES[month]} ${year}`;
  }

  function formatDateTR(iso) {
    if (!iso) return "";
    const parts = iso.split("-").map(Number);
    if (parts.length !== 3) return iso;
    return `${parts[2]} ${MONTH_SHORT[parts[1] - 1]} ${parts[0]}`;
  }

  function getCategory(id) {
    return ALL_CATEGORIES.find(c => c.id === id) || {
      id: "other_exp",
      name: "Diğer",
      color: "#767d8a",
      icon: "tag",
      type: "expense"
    };
  }

  function buildSampleData() {
    const currentKey = getCurrentMonthKey();
    const accounts = [
      { id: "acc_bank", name: "Ana Vadesiz Hesap", type: "bank", initialBalance: 24500, institution: "Garanti BBVA" },
      { id: "acc_savings", name: "Vadeli / Altın Birikim", type: "savings", initialBalance: 86000, institution: "İş Bankası" },
      { id: "acc_cash", name: "Cüzdan (Nakit)", type: "cash", initialBalance: 2800, institution: "Nakit" },
      { id: "acc_card", name: "Kredi Kartı", type: "credit", initialBalance: -6400, institution: "Akbank" }
    ];

    const transactions = [];
    const add = (monthOffset, day, type, category, amount, accountId, description, extra = {}) => {
      const mk = shiftMonth(currentKey, monthOffset);
      const { year, month } = parseMonthKey(mk);
      const maxDay = new Date(year, month + 1, 0).getDate();
      const safeDay = Math.min(day, maxDay);
      const date = `${mk}-${pad(safeDay)}`;
      // Avoid future dates in the current month
      const today = todayISO();
      const finalDate = monthOffset === 0 && date > today ? today : date;
      transactions.push({
        id: uid("tx"),
        type,
        category,
        amount: Number(amount),
        accountId,
        toAccountId: extra.toAccountId || null,
        date: finalDate,
        description,
        note: extra.note || "",
        recurring: Boolean(extra.recurring)
      });
    };

    // 6 aylık gerçekçi örnek veriler (bugünkü aya göre göreli)
    const salaryByOffset = [-5, -4, -3, -2, -1, 0];
    const groceriesTotals = [7250, 6890, 7640, 8120, 7480, 5620];
    const diningTotals = [3100, 3850, 2940, 4200, 3490, 2780];
    const utilityTotals = [2380, 2510, 2290, 2650, 2890, 2940];
    const shoppingTotals = [2800, 4600, 1950, 5200, 6100, 2450];
    const freelanceVals = [9500, 0, 12000, 7500, 14500, 11000];

    salaryByOffset.forEach((off, idx) => {
      // Maaş ve düzenli gelirler
      add(off, 1, "income", "salary", 68500, "acc_bank", "Aylık Maaş", { recurring: true });
      if (freelanceVals[idx] > 0) {
        add(off, 14, "income", "freelance", freelanceVals[idx], "acc_bank", "Tasarım Danışmanlığı");
      }
      if (idx % 2 === 1) {
        add(off, 20, "income", "investment", 2450 + idx * 180, "acc_savings", "Vadeli Getirisi");
      }

      // Düzenli giderler
      add(off, 2, "expense", "housing", 21500, "acc_bank", "Ev Kirası", { recurring: true });
      add(off, 5, "expense", "bills", utilityTotals[idx], "acc_bank", "Elektrik, Su ve Doğalgaz", { recurring: true });
      add(off, 6, "expense", "entertainment", 649, "acc_card", "Dijital Abonelikler (Müzik, Dizi, Bulut)", { recurring: true });
      add(off, 8, "expense", "transport", 1450, "acc_card", "Akaryakıt ve Toplu Taşıma");

      // Değişken harcamalar
      const g = groceriesTotals[idx];
      add(off, 3, "expense", "groceries", Math.round(g * 0.42), "acc_card", "Migros Haftalık Alışveriş");
      add(off, 12, "expense", "groceries", Math.round(g * 0.33), "acc_bank", "Pazar ve Manav");
      add(off, 21, "expense", "groceries", Math.round(g * 0.25), "acc_card", "Market Tamamlama");

      const d = diningTotals[idx];
      add(off, 7, "expense", "dining", Math.round(d * 0.45), "acc_card", "Akşam Yemeği");
      add(off, 16, "expense", "dining", Math.round(d * 0.30), "acc_cash", "Kahve ve Öğle Yemeği");
      add(off, 23, "expense", "dining", Math.round(d * 0.25), "acc_card", "Hafta Sonu Kahvaltısı");

      add(off, 15, "expense", "shopping", shoppingTotals[idx], "acc_card", idx === 4 ? "Kışlık Giyim" : "Ev ve Kişisel İhtiyaçlar");

      if (idx === 1 || idx === 3 || idx === 5) {
        add(off, 11, "expense", "health", idx === 5 ? 1150 : 860, "acc_card", "Eczane / Kontrol");
      }
      if (idx === 0 || idx === 2 || idx === 4) {
        add(off, 18, "expense", "education", 1600, "acc_bank", "Online Kurs ve Kitap");
      }

      // Birikim transferi
      add(off, 4, "transfer", "transfer", 12000, "acc_bank", "Aylık Birikim Aktarımı", { toAccountId: "acc_savings" });
    });

    const budgets = {
      housing: 22000,
      groceries: 8500,
      bills: 3500,
      dining: 4000,
      transport: 2500,
      shopping: 5000,
      health: 2000,
      entertainment: 1200,
      education: 2000
    };

    const goals = [
      { id: uid("goal"), name: "Acil Durum Fonu", current: 86000, target: 150000, targetDate: `${parseMonthKey(shiftMonth(currentKey, 8)).year}-08-01` },
      { id: uid("goal"), name: "Yaz Tatili", current: 22500, target: 45000, targetDate: `${parseMonthKey(shiftMonth(currentKey, 6)).year}-06-15` },
      { id: uid("goal"), name: "Yeni Dizüstü Bilgisayar", current: 31000, target: 58000, targetDate: `${parseMonthKey(shiftMonth(currentKey, 4)).year}-04-01` }
    ];

    return {
      version: 1,
      settings: {
        currency: "TRY",
        theme: "light",
        privacyMode: false
      },
      accounts,
      transactions,
      budgets,
      goals
    };
  }

  function createEmptyData() {
    return {
      version: 1,
      settings: {
        currency: "TRY",
        theme: "light",
        privacyMode: false
      },
      accounts: [
        { id: "acc_bank", name: "Ana Banka Hesabı", type: "bank", initialBalance: 0, institution: "" },
        { id: "acc_cash", name: "Nakit Cüzdan", type: "cash", initialBalance: 0, institution: "" },
        { id: "acc_card", name: "Kredi Kartı", type: "credit", initialBalance: 0, institution: "" },
        { id: "acc_savings", name: "Birikim Hesabı", type: "savings", initialBalance: 0, institution: "" }
      ],
      transactions: [],
      budgets: {},
      goals: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const empty = createEmptyData();
        saveState(empty);
        return empty;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.accounts)) {
        throw new Error("Geçersiz veri yapısı");
      }
      return {
        version: 1,
        settings: {
          currency: parsed.settings?.currency || "TRY",
          theme: parsed.settings?.theme || "light",
          privacyMode: Boolean(parsed.settings?.privacyMode)
        },
        accounts: parsed.accounts,
        transactions: parsed.transactions,
        budgets: parsed.budgets || {},
        goals: Array.isArray(parsed.goals) ? parsed.goals : []
      };
    } catch {
      const empty = createEmptyData();
      saveState(empty);
      return empty;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Veri kaydedilemedi:", err);
    }
  }

  function formatMoney(amount, currencyCode = "TRY", opts = {}) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.TRY;
    const abs = Math.abs(Number(amount) || 0);
    const formatted = new Intl.NumberFormat(cfg.locale, {
      minimumFractionDigits: opts.compact ? 0 : 2,
      maximumFractionDigits: opts.compact ? 0 : 2
    }).format(abs);
    const sign = amount < 0 ? "-" : (opts.showPlus && amount > 0 ? "+" : "");
    if (currencyCode === "TRY") {
      return `${sign}${formatted} ${cfg.symbol}`;
    }
    return `${sign}${cfg.symbol}${formatted}`;
  }

  function formatCompactMoney(amount, currencyCode = "TRY") {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.TRY;
    const abs = Math.abs(Number(amount) || 0);
    const sign = amount < 0 ? "-" : "";
    let numStr;
    if (abs >= 1_000_000) {
      numStr = `${(abs / 1_000_000).toFixed(1).replace(".", ",")}M`;
    } else if (abs >= 1_000) {
      numStr = `${Math.round(abs / 1_000)}B`;
    } else {
      numStr = `${Math.round(abs)}`;
    }
    return currencyCode === "TRY" ? `${sign}${numStr} ${cfg.symbol}` : `${sign}${cfg.symbol}${numStr}`;
  }

  function computeAccountBalance(state, accountId) {
    const acc = state.accounts.find(a => a.id === accountId);
    if (!acc) return 0;
    let bal = Number(acc.initialBalance) || 0;
    for (const tx of state.transactions) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income" && tx.accountId === accountId) {
        bal += amt;
      } else if (tx.type === "expense" && tx.accountId === accountId) {
        bal -= amt;
      } else if (tx.type === "transfer") {
        if (tx.accountId === accountId) bal -= amt;
        if (tx.toAccountId === accountId) bal += amt;
      }
    }
    return bal;
  }

  function computeNetWorth(state) {
    return state.accounts.reduce((sum, acc) => sum + computeAccountBalance(state, acc.id), 0);
  }

  function getMonthTransactions(state, monthKey) {
    return state.transactions.filter(tx => (tx.date || "").startsWith(monthKey));
  }

  function computeMonthSummary(state, monthKey) {
    const list = getMonthTransactions(state, monthKey);
    let income = 0;
    let expense = 0;
    let recurringExpense = 0;
    const byCategory = {};

    for (const tx of list) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") {
        income += amt;
      } else if (tx.type === "expense") {
        expense += amt;
        if (tx.recurring) recurringExpense += amt;
        byCategory[tx.category] = (byCategory[tx.category] || 0) + amt;
      }
    }

    const net = income - expense;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    return { income, expense, net, savingsRate, recurringExpense, byCategory, count: list.length };
  }

  function computeMonthlySeries(state, endMonthKey, count = 6) {
    const series = [];
    for (let i = -(count - 1); i <= 0; i++) {
      const key = shiftMonth(endMonthKey, i);
      const s = computeMonthSummary(state, key);
      series.push({
        key,
        label: formatMonthLabel(key, true),
        fullLabel: formatMonthLabel(key, false),
        income: s.income,
        expense: s.expense,
        net: s.net,
        savingsRate: s.savingsRate
      });
    }
    return series;
  }

  function percentChange(current, prev) {
    if (!prev || prev === 0) return null;
    return Math.round(((current - prev) / prev) * 100);
  }

  function buildCSV(state, transactions) {
    const header = ["Tarih", "Tür", "Kategori", "Açıklama", "Hesap", "Hedef Hesap", "Tutar", "Tekrarlayan", "Not"];
    const typeMap = { income: "Gelir", expense: "Gider", transfer: "Transfer" };
    const esc = (v) => {
      const str = String(v ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };
    const rows = transactions.map(tx => {
      const acc = state.accounts.find(a => a.id === tx.accountId)?.name || "";
      const toAcc = tx.toAccountId ? (state.accounts.find(a => a.id === tx.toAccountId)?.name || "") : "";
      const cat = getCategory(tx.category).name;
      const amt = (tx.type === "expense" ? -tx.amount : tx.amount).toFixed(2).replace(".", ",");
      return [
        tx.date,
        typeMap[tx.type] || tx.type,
        cat,
        tx.description,
        acc,
        toAcc,
        amt,
        tx.recurring ? "Evet" : "Hayır",
        tx.note || ""
      ].map(esc).join(";");
    });
    return "\uFEFF" + [header.map(esc).join(";"), ...rows].join("\n");
  }

  global.KasaStore = {
    STORAGE_KEY,
    CURRENCIES,
    ACCOUNT_TYPES,
    CATEGORIES,
    ALL_CATEGORIES,
    MONTH_NAMES,
    uid,
    toMonthKey,
    parseMonthKey,
    shiftMonth,
    getCurrentMonthKey,
    todayISO,
    formatMonthLabel,
    formatDateTR,
    getCategory,
    buildSampleData,
    createEmptyData,
    loadState,
    saveState,
    formatMoney,
    formatCompactMoney,
    computeAccountBalance,
    computeNetWorth,
    getMonthTransactions,
    computeMonthSummary,
    computeMonthlySeries,
    percentChange,
    buildCSV
  };
})(window);
