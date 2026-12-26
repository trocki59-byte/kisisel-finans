/* ==========================================================================
   Kasa — Etkileşimli SVG Grafikler (Dış kütüphanesiz, tema uyumlu)
   ========================================================================== */

(function (global) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function showTooltip(tooltipEl, html, event) {
    if (!tooltipEl) return;
    tooltipEl.innerHTML = html;
    tooltipEl.classList.remove("hidden");
    const pad = 14;
    const rect = tooltipEl.getBoundingClientRect();
    let x = event.clientX + pad;
    let y = event.clientY - rect.height - 10;
    if (x + rect.width > window.innerWidth - 10) {
      x = event.clientX - rect.width - pad;
    }
    if (y < 10) {
      y = event.clientY + pad;
    }
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
  }

  function hideTooltip(tooltipEl) {
    if (tooltipEl) tooltipEl.classList.add("hidden");
  }

  function niceMax(val) {
    if (val <= 0) return 1000;
    const exp = Math.pow(10, Math.floor(Math.log10(val)));
    const f = val / exp;
    let nice;
    if (f <= 1.2) nice = 1.2;
    else if (f <= 1.5) nice = 1.5;
    else if (f <= 2) nice = 2;
    else if (f <= 2.5) nice = 2.5;
    else if (f <= 5) nice = 5;
    else if (f <= 8) nice = 8;
    else nice = 10;
    return nice * exp;
  }

  function renderIncomeExpenseChart(container, series, opts = {}) {
    container.innerHTML = "";
    const tooltip = opts.tooltip;
    const currency = opts.currency || "TRY";
    const privacy = Boolean(opts.privacy);
    const fmt = (v) => privacy ? "••••••" : KasaStore.formatMoney(v, currency, { compact: true });
    const fmtShort = (v) => privacy ? "•••" : KasaStore.formatCompactMoney(v, currency);

    const width = opts.width || (series.length > 8 ? 720 : 580);
    const height = opts.height || 236;
    const m = { top: 18, right: 14, bottom: 32, left: 56 };
    const cw = width - m.left - m.right;
    const ch = height - m.top - m.bottom;

    const maxVal = niceMax(Math.max(100, ...series.flatMap(d => [d.income, d.expense])));
    const svg = el("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Aylık gelir ve gider karşılaştırma grafiği"
    }, container);

    // Yatay kılavuz çizgileri
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const y = m.top + ch - ratio * ch;
      el("line", {
        x1: m.left,
        x2: m.left + cw,
        y1: y,
        y2: y,
        stroke: "var(--chart-grid)",
        "stroke-dasharray": i === 0 ? "none" : "3 3",
        "stroke-width": 1
      }, svg);

      const label = el("text", {
        x: m.left - 8,
        y: y + 4,
        "text-anchor": "end",
        fill: "var(--text-muted)",
        "font-size": 11,
        "font-variant-numeric": "tabular-nums"
      }, svg);
      label.textContent = fmtShort(maxVal * ratio);
    }

    const groupW = cw / series.length;
    const barGap = series.length > 8 ? 2 : 5;
    const barW = Math.min(20, Math.max(6, (groupW * 0.62 - barGap) / 2));

    series.forEach((d, idx) => {
      const gx = m.left + idx * groupW;
      const centerX = gx + groupW / 2;

      const hoverBand = el("rect", {
        x: gx + 2,
        y: m.top,
        width: Math.max(1, groupW - 4),
        height: ch,
        rx: 6,
        fill: "var(--surface-hover)",
        opacity: d.key === opts.activeKey ? 0.55 : 0,
        style: "cursor: pointer; transition: opacity 0.15s ease;"
      }, svg);

      const ih = Math.max(d.income > 0 ? 3 : 0, (d.income / maxVal) * ch);
      const eh = Math.max(d.expense > 0 ? 3 : 0, (d.expense / maxVal) * ch);

      const incomeRect = el("rect", {
        x: centerX - barW - barGap / 2,
        y: m.top + ch - ih,
        width: barW,
        height: ih,
        rx: Math.min(4, barW / 2),
        fill: "var(--chart-income)",
        opacity: d.key === opts.activeKey ? 1 : 0.85,
        style: "pointer-events: none; transition: opacity 0.15s ease;"
      }, svg);

      const expenseRect = el("rect", {
        x: centerX + barGap / 2,
        y: m.top + ch - eh,
        width: barW,
        height: eh,
        rx: Math.min(4, barW / 2),
        fill: "var(--chart-expense)",
        opacity: d.key === opts.activeKey ? 1 : 0.85,
        style: "pointer-events: none; transition: opacity 0.15s ease;"
      }, svg);

      const xLbl = el("text", {
        x: centerX,
        y: height - 10,
        "text-anchor": "middle",
        fill: d.key === opts.activeKey ? "var(--text)" : "var(--text-muted)",
        "font-size": 11,
        "font-weight": d.key === opts.activeKey ? 700 : 500
      }, svg);
      xLbl.textContent = d.label;

      const handleMove = (e) => {
        hoverBand.setAttribute("opacity", "0.8");
        incomeRect.setAttribute("opacity", "1");
        expenseRect.setAttribute("opacity", "1");
        const net = d.income - d.expense;
        const netSign = net > 0 ? "+" : "";
        showTooltip(
          tooltip,
          `<strong>${d.fullLabel}</strong>
           <div>Gelir: ${fmt(d.income)}</div>
           <div>Gider: ${fmt(d.expense)}</div>
           <div style="margin-top:3px;opacity:0.85">Net: ${privacy ? "••••••" : netSign + KasaStore.formatMoney(net, currency, { compact: true })}</div>`,
          e
        );
      };

      const handleLeave = () => {
        hoverBand.setAttribute("opacity", d.key === opts.activeKey ? "0.55" : "0");
        incomeRect.setAttribute("opacity", d.key === opts.activeKey ? "1" : "0.85");
        expenseRect.setAttribute("opacity", d.key === opts.activeKey ? "1" : "0.85");
        hideTooltip(tooltip);
      };

      hoverBand.addEventListener("mousemove", handleMove);
      hoverBand.addEventListener("mouseleave", handleLeave);
      if (opts.onSelectMonth) {
        hoverBand.addEventListener("click", () => opts.onSelectMonth(d.key));
      }
    });
  }

  function renderDonutChart(container, items, opts = {}) {
    container.innerHTML = "";
    const size = 168;
    const cx = size / 2;
    const cy = size / 2;
    const r = 64;
    const stroke = 20;
    const total = items.reduce((s, i) => s + i.amount, 0);
    const currency = opts.currency || "TRY";
    const privacy = Boolean(opts.privacy);
    const tooltip = opts.tooltip;

    const svg = el("svg", {
      viewBox: `0 0 ${size} ${size}`,
      width: size,
      height: size,
      role: "img",
      "aria-label": "Kategori dağılım grafiği"
    }, container);

    // Arka plan halkası
    el("circle", {
      cx, cy, r,
      fill: "none",
      stroke: "var(--surface-hover)",
      "stroke-width": stroke
    }, svg);

    const circumference = 2 * Math.PI * r;
    let offset = 0;

    if (total > 0) {
      items.forEach(item => {
        const frac = item.amount / total;
        const dash = Math.max(0, frac * circumference - (items.length > 1 ? 2.5 : 0));
        const circle = el("circle", {
          cx, cy, r,
          fill: "none",
          stroke: item.color,
          "stroke-width": stroke,
          "stroke-dasharray": `${dash} ${circumference}`,
          "stroke-dashoffset": -offset,
          transform: `rotate(-90 ${cx} ${cy})`,
          style: "cursor: pointer; transition: stroke-width 0.15s ease, opacity 0.15s ease;"
        }, svg);

        circle.addEventListener("mousemove", (e) => {
          circle.setAttribute("stroke-width", stroke + 4);
          const pct = Math.round(frac * 100);
          showTooltip(
            tooltip,
            `<strong>${item.name}</strong>
             <div>${privacy ? "••••••" : KasaStore.formatMoney(item.amount, currency, { compact: true })} (%${pct})</div>`,
            e
          );
        });
        circle.addEventListener("mouseleave", () => {
          circle.setAttribute("stroke-width", stroke);
          hideTooltip(tooltip);
        });
        if (opts.onSelectCategory) {
          circle.addEventListener("click", () => opts.onSelectCategory(item.id));
        }
        offset += frac * circumference;
      });
    }

    const labelTop = el("text", {
      x: cx,
      y: cy - 6,
      "text-anchor": "middle",
      fill: "var(--text-muted)",
      "font-size": 11,
      "font-weight": 500
    }, svg);
    labelTop.textContent = opts.centerLabel || "Toplam Gider";

    const labelVal = el("text", {
      x: cx,
      y: cy + 14,
      "text-anchor": "middle",
      fill: "var(--text)",
      "font-size": 15,
      "font-weight": 700,
      "font-variant-numeric": "tabular-nums"
    }, svg);
    labelVal.textContent = privacy ? "•••••" : KasaStore.formatCompactMoney(total, currency);
  }

  function renderNetTrendChart(container, series, opts = {}) {
    container.innerHTML = "";
    const tooltip = opts.tooltip;
    const currency = opts.currency || "TRY";
    const privacy = Boolean(opts.privacy);
    const width = 680;
    const height = 210;
    const m = { top: 20, right: 18, bottom: 30, left: 56 };
    const cw = width - m.left - m.right;
    const ch = height - m.top - m.bottom;

    const vals = series.map(d => d.net);
    const rawMin = Math.min(0, ...vals);
    const rawMax = Math.max(1000, ...vals);
    const padRange = (rawMax - rawMin) * 0.14 || 1000;
    const minV = rawMin < 0 ? rawMin - padRange : 0;
    const maxV = rawMax + padRange;
    const range = maxV - minV || 1;

    const yFor = (v) => m.top + ch - ((v - minV) / range) * ch;
    const xFor = (i) => m.left + (series.length === 1 ? cw / 2 : (i / (series.length - 1)) * cw);

    const svg = el("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Aylık net nakit akışı grafiği"
    }, container);

    // Kılavuzlar
    for (let i = 0; i <= 3; i++) {
      const v = minV + (range * i) / 3;
      const y = yFor(v);
      el("line", {
        x1: m.left, x2: m.left + cw, y1: y, y2: y,
        stroke: "var(--chart-grid)",
        "stroke-dasharray": "3 3"
      }, svg);
      const t = el("text", {
        x: m.left - 8, y: y + 4,
        "text-anchor": "end",
        fill: "var(--text-muted)",
        "font-size": 11
      }, svg);
      t.textContent = privacy ? "•••" : KasaStore.formatCompactMoney(v, currency);
    }

    // Sıfır çizgisi
    const zeroY = yFor(0);
    el("line", {
      x1: m.left, x2: m.left + cw, y1: zeroY, y2: zeroY,
      stroke: "var(--border-strong)",
      "stroke-width": 1.2
    }, svg);

    // Alan dolgusu
    const pts = series.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.net).toFixed(1)}`);
    const areaD = `M ${xFor(0).toFixed(1)},${zeroY.toFixed(1)} L ${pts.join(" L ")} L ${xFor(series.length - 1).toFixed(1)},${zeroY.toFixed(1)} Z`;
    el("path", {
      d: areaD,
      fill: "var(--primary-soft)"
    }, svg);

    el("path", {
      d: `M ${pts.join(" L ")}`,
      fill: "none",
      stroke: "var(--primary)",
      "stroke-width": 2.4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }, svg);

    series.forEach((d, i) => {
      const cx = xFor(i);
      const cy = yFor(d.net);
      const dot = el("circle", {
        cx, cy, r: 4.5,
        fill: "var(--surface)",
        stroke: d.net >= 0 ? "var(--primary)" : "var(--danger)",
        "stroke-width": 2.2,
        style: "cursor: pointer;"
      }, svg);

      dot.addEventListener("mousemove", (e) => {
        dot.setAttribute("r", 6.5);
        showTooltip(
          tooltip,
          `<strong>${d.fullLabel}</strong>
           <div>Net Nakit Akışı: ${privacy ? "••••••" : KasaStore.formatMoney(d.net, currency, { compact: true, showPlus: true })}</div>
           <div>Tasarruf Oranı: %${d.savingsRate}</div>`,
          e
        );
      });
      dot.addEventListener("mouseleave", () => {
        dot.setAttribute("r", 4.5);
        hideTooltip(tooltip);
      });

      const lbl = el("text", {
        x: cx, y: height - 8,
        "text-anchor": "middle",
        fill: "var(--text-muted)",
        "font-size": 11
      }, svg);
      lbl.textContent = d.label;
    });
  }

  global.KasaCharts = {
    renderIncomeExpenseChart,
    renderDonutChart,
    renderNetTrendChart
  };
})(window);
