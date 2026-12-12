const MODULE_NAMES = {
  todo: "待办",
  theme: "主题",
  calendar: "日历",
  weather: "天气",
  holiday: "节日",
  fun: "娱乐",
  life: "生活",
  music: "音乐",
  video: "视频",
  checkin: "签到",
  diary: "日记",
  book: "小说",
  ledger: "记账",
  asset: "资产",
  chore: "家务",
  family: "家人",
  relative: "亲友",
  "site-search": "站内搜索",
  "web-search": "站外搜索",
  "bookmark-add": "新增书签",
  "bookmark-edit": "修改书签",
  "bookmark-delete": "删除书签",
  "bookmark-restore": "恢复书签",
  "bookmark-sort": "拖拽排序",
  "music-clear": "清空音乐",
  "video-clear": "清空视频",
  "diary-delete": "删除日记",
  "book-clear": "清空书架",
  "ledger-delete": "删除账单",
  "asset-delete": "删除资产",
  "chore-delete": "删除家务",
  "family-delete": "删除家人",
  "relative-delete": "删除亲友",
  report: "报表"
};

const moduleChart = document.getElementById("module-chart");
const visitChart = document.getElementById("visit-chart");
const topChart = document.getElementById("top-chart");
const ledgerDayChart = document.getElementById("ledger-day-chart");
const ledgerChannelChart = document.getElementById("ledger-channel-chart");
const ledgerExpenseChart = document.getElementById("ledger-expense-chart");
const ledgerIncomeChart = document.getElementById("ledger-income-chart");
const ledgerIncomeEl = document.getElementById("ledger-income");
const ledgerExpenseEl = document.getElementById("ledger-expense");
const ledgerBalanceEl = document.getElementById("ledger-balance");
const timelineEl = document.getElementById("event-timeline");
const errorEl = document.getElementById("report-error");
const emptyEl = document.getElementById("report-empty");
const customForm = document.getElementById("custom-range");
const fromInput = document.getElementById("from-date");
const toInput = document.getElementById("to-date");

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatDay(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDay(text) {
  const parts = String(text || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some((item) => Number.isNaN(item))) return null;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  if (date.getFullYear() !== parts[0] || date.getMonth() !== parts[1] - 1 || date.getDate() !== parts[2]) return null;
  return date;
}

function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function daysBetween(from, to) {
  return Math.round((to - from) / 86400000);
}

function eachDay(fromText, toText) {
  const from = parseDay(fromText);
  const to = parseDay(toText);
  const days = [];
  if (!from || !to) return days;
  for (let cursor = new Date(from); cursor <= to; cursor = addDays(cursor, 1)) {
    days.push(formatDay(cursor));
  }
  return days;
}

function cssVar(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function accentColor() {
  return cssVar("--accent", "#1565c0");
}

function formatYuan(cents) {
  const value = Number(cents || 0) / 100;
  const abs = Math.abs(value).toFixed(2);
  return value < 0 ? `-¥${abs}` : `¥${abs}`;
}

function emptyLedgerSummary() {
  return { income: 0, expense: 0, balance: 0, by_channel: [], by_category: [], by_day: [] };
}

function localDay() {
  return formatDay(new Date());
}

function localTime() {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function trackReport() {
  fetch("/api/usage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      day: localDay(),
      time: localTime(),
      at: new Date().toISOString(),
      kind: "module",
      key: "report",
      name: MODULE_NAMES.report
    })
  }).catch((error) => {
    console.warn("usage track failed", error);
  });
}

function sumByDay(rows, days) {
  const map = Object.fromEntries(days.map((day) => [day, 0]));
  for (const row of rows) {
    if (map[row.day] == null) continue;
    map[row.day] += Number(row.count) || 0;
  }
  return days.map((day) => map[day]);
}

function detailsByDay(rows, days, nameOf) {
  const map = Object.fromEntries(days.map((day) => [day, new Map()]));
  for (const row of rows) {
    if (!map[row.day]) continue;
    const key = row.key;
    const current = map[row.day].get(key) || { name: nameOf(row), count: 0 };
    current.count += Number(row.count) || 0;
    current.name = nameOf(row) || current.name;
    map[row.day].set(key, current);
  }
  return Object.fromEntries(days.map((day) => [
    day,
    [...map[day].values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh"))
  ]));
}

function moduleName(row) {
  return MODULE_NAMES[row.key] || row.name || row.key;
}

function visitHref(key) {
  const text = String(key || "").trim();
  if (/^https?:\/\//i.test(text)) return text;
  if (text.includes(".")) return `https://${text}`;
  return "";
}

function eventHtml(event) {
  if (event.kind === "visit") {
    const name = event.name || event.key || "书签";
    const href = visitHref(event.key);
    const link = href
      ? ` <a class="event-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`
      : "";
    return `打开书签「${escapeHtml(name)}」${link}`;
  }
  if (event.kind === "music") {
    const title = event.name || "音乐";
    const label = event.artist ? `${title} - ${event.artist}` : title;
    const percent = Number(event.percent) || 0;
    const suffix = percent >= 100 ? "（完整听完）" : `（已听 ${percent}%）`;
    return `听歌「${escapeHtml(label)}」${suffix}`;
  }
  const name = MODULE_NAMES[event.key] || event.name || event.key;
  if (event.key && event.key.startsWith("bookmark-")) return `点击「${escapeHtml(name)}」`;
  return `使用「${escapeHtml(name)}」`;
}

function eventDate(event) {
  if (event.at) {
    const date = new Date(event.at);
    if (!Number.isNaN(date.getTime())) return date;
  }
  if (event.created_at) {
    const date = new Date(Number(event.created_at) * 1000);
    if (!Number.isNaN(date.getTime())) return date;
  }
  const time = String(event.time || "00:00:00");
  const stamp = `${event.day || ""}T${time.length === 5 ? `${time}:00` : time}`;
  const date = new Date(stamp);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function formatClock(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function renderTimeline(events) {
  if (!timelineEl) return;
  const rows = (Array.isArray(events) ? events : []).map((event) => {
    const date = eventDate(event);
    return { ...event, date, localDay: formatDay(date) };
  }).sort((a, b) => b.date - a.date || (b.id || 0) - (a.id || 0));
  if (!rows.length) {
    timelineEl.innerHTML = `<p class="event-empty">这段时间还没有带时刻的操作记录</p>`;
    return;
  }
  const groups = [];
  for (const event of rows) {
    const last = groups[groups.length - 1];
    if (!last || last.day !== event.localDay) groups.push({ day: event.localDay, items: [event] });
    else last.items.push(event);
  }
  timelineEl.innerHTML = groups.map((group) => `
    <div class="event-day">
      <div class="event-day-title">${escapeHtml(group.day)}</div>
      <ul class="event-list">
        ${group.items.map((event) => `
          <li class="event-item">
            <span class="event-text">${escapeHtml(formatClock(event.date))} ${eventHtml(event)}</span>
          </li>
        `).join("")}
      </ul>
    </div>
  `).join("");
}

function visitKey(key) {
  try {
    const parsed = new URL(key);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol}//${host}${path}${parsed.search}`;
  } catch {
    return String(key || "").replace(/\/+$/, "").toLowerCase();
  }
}

function topVisits(rows) {
  const map = new Map();
  for (const row of rows) {
    const key = visitKey(row.key);
    const current = map.get(key) || { key, name: row.name || key, count: 0 };
    current.count += Number(row.count) || 0;
    current.name = row.name || current.name;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh")).slice(0, 10);
}

function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.width;
  const height = Math.max(220, Math.round(width * (canvas.height / (canvas.width || 960))));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function niceMax(value) {
  if (value <= 0) return 4;
  const raw = Math.ceil(value);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * mag;
}

function drawAxes(ctx, width, height, labels, maxValue, color) {
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 36;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = color.line;
  ctx.fillStyle = color.muted;
  ctx.lineWidth = 1;
  ctx.font = "12px Avenir Next, PingFang SC, sans-serif";
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();
  const ticks = 4;
  for (let i = 0; i <= ticks; i += 1) {
    const value = Math.round((maxValue * (ticks - i)) / ticks);
    const y = padT + (plotH * i) / ticks;
    ctx.fillStyle = color.muted;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(String(value), padL - 8, y);
    ctx.strokeStyle = color.grid;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
  }
  const step = labels.length > 16 ? Math.ceil(labels.length / 8) : 1;
  labels.forEach((label, index) => {
    if (index % step !== 0 && index !== labels.length - 1) return;
    const x = padL + (plotW * (index + 0.5)) / Math.max(labels.length, 1);
    ctx.fillStyle = color.muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(label.slice(5), x, padT + plotH + 8);
  });
  return { padL, padT, plotW, plotH };
}

const tooltipEl = document.getElementById("chart-tooltip");
const chartHits = new WeakMap();

function axisColors() {
  return {
    ink: cssVar("--ink", "#1c1915"),
    muted: cssVar("--muted", "#6b6459"),
    line: cssVar("--line", "#e4d9c8"),
    grid: "rgba(138, 124, 104, 0.18)"
  };
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.hidden = true;
}

function showTooltip(clientX, clientY, html) {
  if (!tooltipEl) return;
  tooltipEl.innerHTML = html;
  tooltipEl.hidden = false;
  const pad = 14;
  const rect = tooltipEl.getBoundingClientRect();
  let left = clientX + pad;
  let top = clientY + pad;
  if (left + rect.width > window.innerWidth - 8) left = clientX - rect.width - pad;
  if (top + rect.height > window.innerHeight - 8) top = clientY - rect.height - pad;
  tooltipEl.style.left = `${Math.max(8, left)}px`;
  tooltipEl.style.top = `${Math.max(8, top)}px`;
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tipList(title, items, emptyText) {
  if (!items.length) return `<div class="tip-title">${escapeHtml(title)}</div><div class="tip-empty">${escapeHtml(emptyText)}</div>`;
  const rows = items.map((item) => `<div class="tip-row"><span>${escapeHtml(item.name)}</span><b>${item.count}</b></div>`).join("");
  return `<div class="tip-title">${escapeHtml(title)}</div>${rows}`;
}

function drawBars(canvas, labels, values, details) {
  const { ctx, width, height } = setupCanvas(canvas);
  const color = axisColors();
  const maxValue = niceMax(Math.max(0, ...values));
  const box = drawAxes(ctx, width, height, labels, maxValue, color);
  const colW = box.plotW / Math.max(labels.length, 1);
  const gap = Math.max(4, colW * 0.28);
  const barW = Math.max(6, colW - gap);
  const hits = [];
  values.forEach((value, index) => {
    const x = box.padL + colW * index + gap / 2;
    const h = (value / maxValue) * box.plotH;
    ctx.fillStyle = accentColor();
    ctx.fillRect(x, box.padT + box.plotH - h, barW, Math.max(h, 0));
    hits.push({
      x: box.padL + colW * index,
      y: box.padT,
      w: colW,
      h: box.plotH,
      title: labels[index],
      items: details[labels[index]] || []
    });
  });
  chartHits.set(canvas, { width, height, hits, kind: "day-list", empty: "当天没有模块使用" });
}

function drawLine(canvas, labels, values, details) {
  const { ctx, width, height } = setupCanvas(canvas);
  const color = axisColors();
  const maxValue = niceMax(Math.max(0, ...values));
  const box = drawAxes(ctx, width, height, labels, maxValue, color);
  const colW = box.plotW / Math.max(labels.length, 1);
  const points = values.map((value, index) => {
    const x = box.padL + colW * (index + 0.5);
    const y = box.padT + box.plotH - (value / maxValue) * box.plotH;
    return { x, y };
  });
  ctx.strokeStyle = accentColor();
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  ctx.fillStyle = cssVar("--accent-hover", "#0d47a1");
  points.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  const hits = labels.map((label, index) => ({
    x: box.padL + colW * index,
    y: box.padT,
    w: colW,
    h: box.plotH,
    title: label,
    items: details[label] || []
  }));
  chartHits.set(canvas, { width, height, hits, kind: "day-list", empty: "当天没有书签访问" });
}

function drawHBars(canvas, items, options = {}) {
  if (!canvas) return;
  const money = options.format === "yuan";
  const barColor = options.color || accentColor();
  const empty = options.empty || "暂无站点";
  const { ctx, width, height } = setupCanvas(canvas);
  const muted = cssVar("--muted", "#6b6459");
  const ink = cssVar("--ink", "#1c1915");
  ctx.clearRect(0, 0, width, height);
  ctx.font = "12px Avenir Next, PingFang SC, sans-serif";
  const padL = 120;
  const padR = 36;
  const padT = 12;
  const padB = 12;
  const plotW = width - padL - padR;
  const rows = Math.max(items.length, 1);
  const rowH = (height - padT - padB) / rows;
  const values = items.map((item) => money ? Number(item.count || 0) / 100 : Number(item.count || 0));
  const maxValue = niceMax(Math.max(0, ...values));
  const hits = [];
  items.forEach((item, index) => {
    const y = padT + rowH * index + rowH * 0.18;
    const h = rowH * 0.58;
    const w = (values[index] / maxValue) * plotW;
    ctx.fillStyle = muted;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const label = item.name.length > 12 ? `${item.name.slice(0, 12)}…` : item.name;
    ctx.fillText(label, padL - 10, y + h / 2);
    ctx.fillStyle = barColor;
    ctx.fillRect(padL, y, Math.max(w, 2), h);
    ctx.fillStyle = ink;
    ctx.textAlign = "left";
    const text = money ? formatYuan(item.count) : String(item.count);
    ctx.fillText(text, padL + Math.max(w, 2) + 8, y + h / 2);
    hits.push({
      x: 0,
      y: padT + rowH * index,
      w: width,
      h: rowH,
      title: item.name,
      items: [{ name: item.name, count: money ? formatYuan(item.count) : item.count }]
    });
  });
  chartHits.set(canvas, { width, height, hits, kind: "site", empty, tipTitle: options.tipTitle || "站点访问" });
}

function drawLedgerDays(canvas, labels, incomes, expenses) {
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  const color = axisColors();
  const incomeYuan = incomes.map((value) => Number(value || 0) / 100);
  const expenseYuan = expenses.map((value) => Number(value || 0) / 100);
  const maxValue = niceMax(Math.max(0, ...incomeYuan, ...expenseYuan));
  const box = drawAxes(ctx, width, height, labels, maxValue, color);
  const colW = box.plotW / Math.max(labels.length, 1);
  const gap = Math.max(4, colW * 0.22);
  const barW = Math.max(4, (colW - gap) / 2);
  const hits = [];
  labels.forEach((label, index) => {
    const x0 = box.padL + colW * index + gap / 2;
    const hIn = (incomeYuan[index] / maxValue) * box.plotH;
    const hEx = (expenseYuan[index] / maxValue) * box.plotH;
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(x0, box.padT + box.plotH - hIn, barW, Math.max(hIn, 0));
    ctx.fillStyle = "#c62828";
    ctx.fillRect(x0 + barW, box.padT + box.plotH - hEx, barW, Math.max(hEx, 0));
    hits.push({
      x: box.padL + colW * index,
      y: box.padT,
      w: colW,
      h: box.plotH,
      title: label,
      items: [
        { name: "收入", count: formatYuan(incomes[index]) },
        { name: "支出", count: formatYuan(expenses[index]) }
      ]
    });
  });
  chartHits.set(canvas, { width, height, hits, kind: "day-list", empty: "当天没有记账" });
}

function drawDualHBars(canvas, items) {
  if (!canvas) return;
  const { ctx, width, height } = setupCanvas(canvas);
  const muted = cssVar("--muted", "#6b6459");
  const ink = cssVar("--ink", "#1c1915");
  ctx.clearRect(0, 0, width, height);
  ctx.font = "12px Avenir Next, PingFang SC, sans-serif";
  const padL = 120;
  const padR = 48;
  const padT = 12;
  const padB = 12;
  const plotW = width - padL - padR;
  const rows = Math.max(items.length, 1);
  const rowH = (height - padT - padB) / rows;
  const maxValue = niceMax(Math.max(0, ...items.flatMap((item) => [Number(item.income || 0), Number(item.expense || 0)]).map((value) => value / 100)));
  const hits = [];
  items.forEach((item, index) => {
    const y = padT + rowH * index + rowH * 0.12;
    const h = rowH * 0.32;
    const wEx = (Number(item.expense || 0) / 100 / maxValue) * plotW;
    const wIn = (Number(item.income || 0) / 100 / maxValue) * plotW;
    ctx.fillStyle = muted;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const label = item.name.length > 12 ? `${item.name.slice(0, 12)}…` : item.name;
    ctx.fillText(label, padL - 10, y + h + 1);
    ctx.fillStyle = "#c62828";
    ctx.fillRect(padL, y, Math.max(wEx, item.expense ? 2 : 0), h);
    ctx.fillStyle = "#2e7d32";
    ctx.fillRect(padL, y + h + 3, Math.max(wIn, item.income ? 2 : 0), h);
    ctx.fillStyle = ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    if (item.expense) ctx.fillText(formatYuan(item.expense), padL + Math.max(wEx, 2) + 8, y + h / 2);
    if (item.income) ctx.fillText(formatYuan(item.income), padL + Math.max(wIn, 2) + 8, y + h + 3 + h / 2);
    hits.push({
      x: 0,
      y: padT + rowH * index,
      w: width,
      h: rowH,
      title: item.name,
      items: [
        { name: "支出", count: formatYuan(item.expense) },
        { name: "收入", count: formatYuan(item.income) }
      ]
    });
  });
  chartHits.set(canvas, { width, height, hits, kind: "site", empty: "暂无渠道", tipTitle: "渠道收支" });
}

function bindChartHover(canvas) {
  canvas.addEventListener("mousemove", (event) => {
    const meta = chartHits.get(canvas);
    if (!meta) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (meta.width / rect.width);
    const y = (event.clientY - rect.top) * (meta.height / rect.height);
    const hit = meta.hits.find((item) => x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h);
    if (!hit) {
      hideTooltip();
      canvas.style.cursor = "default";
      return;
    }
    canvas.style.cursor = "pointer";
    if (meta.kind === "site") {
      showTooltip(event.clientX, event.clientY, tipList(meta.tipTitle || "站点访问", hit.items, meta.empty));
      return;
    }
    showTooltip(event.clientX, event.clientY, tipList(hit.title, hit.items, meta.empty));
  });
  canvas.addEventListener("mouseleave", () => {
    canvas.style.cursor = "default";
    hideTooltip();
  });
}

function defaultRange(days) {
  const to = new Date();
  const from = addDays(to, 1 - days);
  return { from: formatDay(from), to: formatDay(to) };
}

function renderLedger(summary, days) {
  const data = summary || emptyLedgerSummary();
  if (ledgerIncomeEl) ledgerIncomeEl.textContent = formatYuan(data.income);
  if (ledgerExpenseEl) ledgerExpenseEl.textContent = formatYuan(data.expense);
  if (ledgerBalanceEl) ledgerBalanceEl.textContent = formatYuan(data.balance);
  const dayMap = Object.fromEntries((data.by_day || []).map((row) => [row.day, row]));
  const incomes = days.map((day) => Number((dayMap[day] || {}).income || 0));
  const expenses = days.map((day) => Number((dayMap[day] || {}).expense || 0));
  drawLedgerDays(ledgerDayChart, days, incomes, expenses);
  const channels = [...(data.by_channel || [])].sort(
    (a, b) => (b.expense + b.income) - (a.expense + a.income) || a.name.localeCompare(b.name, "zh")
  );
  drawDualHBars(ledgerChannelChart, channels.length ? channels : [{ name: "暂无渠道", income: 0, expense: 0 }]);
  const cats = data.by_category || [];
  const expenseCats = cats.filter((item) => item.kind === "expense").slice(0, 10).map((item) => ({ name: item.name, count: item.amount }));
  const incomeCats = cats.filter((item) => item.kind === "income").slice(0, 10).map((item) => ({ name: item.name, count: item.amount }));
  drawHBars(ledgerExpenseChart, expenseCats.length ? expenseCats : [{ name: "暂无分类", count: 0 }], {
    format: "yuan",
    color: "#c62828",
    empty: "暂无支出分类",
    tipTitle: "支出分类"
  });
  drawHBars(ledgerIncomeChart, incomeCats.length ? incomeCats : [{ name: "暂无分类", count: 0 }], {
    format: "yuan",
    color: "#2e7d32",
    empty: "暂无收入分类",
    tipTitle: "收入分类"
  });
}

function renderEmptyUsage(days) {
  const zeros = days.map(() => 0);
  const emptyDetails = Object.fromEntries(days.map((day) => [day, []]));
  drawBars(moduleChart, days, zeros, emptyDetails);
  drawLine(visitChart, days, zeros, emptyDetails);
  drawHBars(topChart, [{ name: "暂无站点", count: 0 }]);
  renderTimeline([]);
}

async function loadReport(from, to) {
  errorEl.hidden = true;
  emptyEl.hidden = true;
  const days = eachDay(from, to);
  let usageOk = false;
  let ledgerOk = false;
  try {
    const [usageRes, ledgerRes] = await Promise.all([
      fetch(`/api/usage?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
      fetch(`/api/ledger?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
    ]);
    let hasUsage = false;
    let hasLedger = false;
    if (usageRes.ok) {
      const payload = await usageRes.json();
      const moduleValues = sumByDay(payload.modules || [], days);
      const visitValues = sumByDay(payload.visits || [], days);
      const top = topVisits(payload.visits || []);
      hasUsage = moduleValues.some((value) => value > 0) || visitValues.some((value) => value > 0);
      const moduleDetails = detailsByDay(payload.modules || [], days, moduleName);
      const visitDetails = detailsByDay(payload.visits || [], days, (row) => row.name || row.key);
      drawBars(moduleChart, days, moduleValues, moduleDetails);
      drawLine(visitChart, days, visitValues, visitDetails);
      drawHBars(topChart, top.length ? top : [{ name: "暂无站点", count: 0 }]);
      renderTimeline(payload.events || []);
      usageOk = true;
    }
    if (ledgerRes.ok) {
      const ledger = await ledgerRes.json();
      const summary = ledger.summary || emptyLedgerSummary();
      renderLedger(summary, days);
      hasLedger = Number(summary.income || 0) > 0 || Number(summary.expense || 0) > 0;
      ledgerOk = true;
    }
    emptyEl.hidden = hasUsage || hasLedger;
  } catch (error) {
    errorEl.hidden = false;
  }
  if (!usageOk) {
    errorEl.hidden = false;
    renderEmptyUsage(days);
  }
  if (!ledgerOk) renderLedger(emptyLedgerSummary(), days);
}

function setActive(range) {
  document.querySelectorAll(".range-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.range === range);
  });
  customForm.hidden = range !== "custom";
}

async function applyPreset(days) {
  const range = defaultRange(days);
  fromInput.value = range.from;
  toInput.value = range.to;
  await loadReport(range.from, range.to);
}

document.querySelectorAll(".range-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const range = btn.dataset.range;
    setActive(range);
    if (range === "custom") return;
    applyPreset(Number(range));
  });
});

customForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const from = parseDay(fromInput.value);
  const to = parseDay(toInput.value);
  if (!from || !to || from > to || daysBetween(from, to) > 366) {
    errorEl.hidden = false;
    errorEl.textContent = "请选择有效的起止日期，最长 366 天";
    return;
  }
  errorEl.textContent = "统计暂时读不到，请确认服务在运行";
  loadReport(formatDay(from), formatDay(to));
});

window.addEventListener("resize", () => {
  if (fromInput.value && toInput.value) loadReport(fromInput.value, toInput.value);
});

[moduleChart, visitChart, topChart, ledgerDayChart, ledgerChannelChart, ledgerExpenseChart, ledgerIncomeChart]
  .filter(Boolean)
  .forEach(bindChartHover);
trackReport();
setActive("7");
applyPreset(7);
