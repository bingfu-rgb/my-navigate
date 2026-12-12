const APP_VERSION = "0.0.28";

const APP_CHANGELOG = [
  { ver: "0.0.28", note: "计算器新增贷款计算：等额本息/等额本金，算月供、总利息与逐期还款计划" },
  { ver: "0.0.27", note: "系统设置新增帮助，可查看最近 10 个版本的更新记录" },
  { ver: "0.0.26", note: "成语接龙限量、限时可下拉选择，排行按档位分开记录" },
  { ver: "0.0.25", note: "主页副标题「数据保存在本地」改为红色" },
  { ver: "0.0.24", note: "成语接龙增加汉字/拼音查询，以及自动接龙表演（呼吸高亮并朗读）" },
  { ver: "0.0.23", note: "抛硬币改用真实音效，并记录最近 100 次正反与概率" },
  { ver: "0.0.22", note: "新增白板：文字、画笔、图形与橡皮" },
  { ver: "0.0.21", note: "新增亲戚称呼计算器" },
  { ver: "0.0.20", note: "新增二维码制作，可调纠错级别和尺寸并下载 PNG" },
  { ver: "0.0.19", note: "新增生肖查询，可按年份、年龄或生肖互查" },
  { ver: "0.0.18", note: "新增成语接龙：谐音可接，含练习、限量、限时与前十排行" }
];

const CATEGORIES = [
  { id: "work", title: "工作", kicker: "Daily tools" },
  { id: "learn", title: "学习", kicker: "Keep reading" },
  { id: "life", title: "生活", kicker: "Off hours" }
];

const board = document.getElementById("board");
const searchInput = document.getElementById("bookmark-search");
const searchResults = document.getElementById("search-results");
const searchSwitch = document.getElementById("search-switch");
const siteSearchBtn = document.getElementById("site-search-btn");
const webSearchBtn = document.getElementById("web-search-btn");
const webForm = document.getElementById("web-search-form");
const webInput = document.getElementById("web-search");
const webBox = document.getElementById("web-search-box");
const webSubmit = document.getElementById("web-submit");
const engineToggle = document.getElementById("engine-toggle");
const engineToggleIcon = document.getElementById("engine-toggle-icon");
const engineToggleName = document.getElementById("engine-toggle-name");
const engineMenu = document.getElementById("engine-menu");
const webInputIcon = document.getElementById("web-input-icon");

const WEB_ENGINES = [
  {
    id: "baidu",
    name: "百度",
    host: "www.baidu.com",
    action: "https://www.baidu.com/s?wd=",
    button: "百度一下",
    placeholder: "输入关键词搜索"
  },
  {
    id: "bing",
    name: "必应",
    host: "www.bing.com",
    action: "https://cn.bing.com/search?q=",
    button: "必应搜索",
    placeholder: "搜索网页、图片、视频"
  },
  {
    id: "so",
    name: "360搜索",
    host: "www.so.com",
    action: "https://www.so.com/s?q=",
    button: "360搜索",
    placeholder: "搜索其实很简单"
  },
  {
    id: "sogou",
    name: "搜狗",
    host: "www.sogou.com",
    action: "https://www.sogou.com/web?query=",
    button: "搜狗搜索",
    placeholder: "上网从搜狗开始"
  },
  {
    id: "quark",
    name: "夸克",
    host: "quark.cn",
    action: "https://quark.sm.cn/s?q=",
    button: "夸克搜索",
    placeholder: "高效搜索，智能整理"
  },
  {
    id: "sm",
    name: "神马",
    host: "m.sm.cn",
    action: "https://m.sm.cn/s?q=",
    button: "神马搜索",
    placeholder: "神马都有"
  },
  {
    id: "toutiao",
    name: "头条搜索",
    host: "so.toutiao.com",
    action: "https://so.toutiao.com/search?keyword=",
    button: "头条搜索",
    placeholder: "搜你想看的"
  },
  {
    id: "weixin",
    name: "微信搜一搜",
    host: "weixin.sogou.com",
    action: "https://weixin.sogou.com/weixin?type=2&query=",
    button: "搜一搜",
    placeholder: "搜索公众号与文章"
  }
];

let currentEngine = WEB_ENGINES[0];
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
  settings: "系统设置",
  skin: "换肤",
  help: "帮助",
  about: "关于",
  tools: "工具",
  calc: "计算器",
  "calc-loan": "贷款计算",
  "calc-clear": "清空计算历史",
  unit: "单位换算",
  timer: "计时器",
  coin: "抛硬币",
  idiom: "成语接龙",
  zodiac: "生肖查询",
  qr: "二维码制作",
  kinship: "亲戚称呼",
  whiteboard: "白板",
  "whiteboard-clear": "清空白板",
  "site-search": "站内搜索",
  "web-search": "站外搜索",
  "bookmark-add": "新增书签",
  "bookmark-edit": "修改书签",
  "bookmark-delete": "删除书签",
  "bookmark-restore": "恢复书签",
  "bookmark-sort": "拖拽排序",
  "music-clear": "清空音乐",
  "music-clone": "制作同款",
  "music-lyrics": "保存歌词",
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

const FEATURE_ENTRIES = [
  { id: "todo", name: "待办", group: "日程", desc: "查看未完成事项，可直接签到", keywords: "任务 待办事项 角标", open: "todo-toggle" },
  { id: "calendar", name: "日历", group: "日程", desc: "阳历农历节日、日程与签到", keywords: "日程 农历 节气 签到", open: "calendar-toggle" },
  { id: "checkin", name: "签到", group: "日程", desc: "每天签到一次，计入待办", keywords: "积分 打卡", open: "todo-toggle" },
  { id: "weather", name: "天气", group: "信息", desc: "查看七日天气并切换城市", keywords: "气温 预报 城市", open: "weather-widget" },
  { id: "holiday", name: "节日提醒", group: "信息", desc: "节日与二十四节气提醒", keywords: "节气 假期 清明", open: "holiday-preview" },
  { id: "theme", name: "明暗主题", group: "系统设置", desc: "切换明亮或暗黑模式", keywords: "关灯 开灯 灯泡 月牙 夜间", open: "theme-toggle" },
  { id: "report", name: "报表", group: "系统", desc: "操作记录与家庭记账统计", keywords: "统计 图表 时间线 使用记录", open: "report" },
  { id: "music", name: "背景音乐", group: "娱乐", desc: "本地听歌、歌词与制作同款", keywords: "歌曲 播放器 mp3 同款 歌词", open: "music-toggle" },
  { id: "video", name: "本地视频", group: "娱乐", desc: "播放保存在本地的视频", keywords: "影片 播放器", open: "video-toggle" },
  { id: "book", name: "小说阅读", group: "娱乐", desc: "本地 TXT/EPUB 与朗读", keywords: "电子书 书架 朗读", open: "book-toggle" },
  { id: "diary", name: "图文日记", group: "生活", desc: "写日记并附带图片与心情", keywords: "日记本 心情 照片", open: "diary-toggle" },
  { id: "ledger", name: "家庭记账", group: "生活", desc: "按月记录收入与支出", keywords: "账单 收支 支付宝 微信", open: "ledger-toggle" },
  { id: "asset", name: "我的资产", group: "生活", desc: "房子车子存款负债与物品", keywords: "净资产 负债 存款", open: "asset-toggle" },
  { id: "chore", name: "家务管理", group: "生活", desc: "安排扫地洗碗等家务", keywords: "打扫 任务 指派", open: "chore-toggle" },
  { id: "family", name: "家人管理", group: "生活", desc: "家人姓名关系电话与生日", keywords: "通讯录 家人", open: "family-toggle" },
  { id: "relative", name: "亲友管理", group: "生活", desc: "亲友姓名关系电话与生日", keywords: "通讯录 朋友 亲戚", open: "relative-toggle" },
  { id: "calc", name: "计算器", group: "工具", desc: "四则运算，历史保存在本地", keywords: "加减乘除 计算", open: "calc-toggle" },
  { id: "loan", name: "贷款计算器", group: "工具", desc: "等额本息与等额本金，算月供、总利息和还款计划", keywords: "房贷 车贷 贷款 月供 利率 还款 利息 等额本息 等额本金", open: "calc-loan" },
  { id: "unit", name: "单位换算", group: "工具", desc: "体积长度面积时间角度速度温度压力热量功率重量字节", keywords: "换算 立方米 公里 平方米 摄氏度 帕斯卡 焦耳 瓦特 千克 斤 bit Byte KB MB GB", open: "unit-toggle" },
  { id: "timer", name: "计时器", group: "工具", desc: "正计时与倒计时，各最多 5 个", keywords: "秒表 倒计时 提醒 闹钟", open: "timer-toggle" },
  { id: "coin", name: "抛硬币", group: "工具", desc: "随机正面或反面，可开仿真音效", keywords: "硬币 正反 随机 猜拳", open: "coin-toggle" },
  { id: "idiom", name: "成语接龙", group: "工具", desc: "谐音接龙，可选限量个数与限时时长，含拼音解释与前十排行", keywords: "成语 接龙 谐音 拼音 学习 排行榜", open: "idiom-toggle" },
  { id: "zodiac", name: "生肖查询", group: "工具", desc: "按出生年份或年龄查生肖，也可按生肖反查", keywords: "属相 鼠牛虎兔龙蛇马羊猴鸡狗猪 虚龄 实龄 周岁", open: "zodiac-toggle" },
  { id: "qr", name: "二维码制作", group: "工具", desc: "输入文字或网址生成二维码并下载", keywords: "二维码 QR 扫码 海报 链接", open: "qr-toggle" },
  { id: "kinship", name: "亲戚称呼计算器", group: "工具", desc: "按关系算出该怎么称呼", keywords: "亲戚 称谓 舅舅 姑姑 堂表", open: "kinship-toggle" },
  { id: "whiteboard", name: "白板", group: "工具", desc: "写字、画笔、图形与橡皮", keywords: "画板 演示 画笔 图形", open: "whiteboard-toggle" },
  { id: "skin", name: "换肤", group: "系统设置", desc: "经典、国风、科幻、二次元、海盐", keywords: "皮肤 主题 国风 水墨", open: "skin-toggle" },
  { id: "help", name: "帮助", group: "系统设置", desc: "查看最近版本的更新记录", keywords: "更新 版本 说明 日志 changelog", open: "help-toggle" },
  { id: "about", name: "关于", group: "系统设置", desc: "查看当前版本号", keywords: "版本 说明", open: "about-toggle" },
  { id: "bookmark-add", name: "新增书签", group: "书签", desc: "在工作分类新增一个站点", keywords: "添加 收藏 网址", open: "add-bookmark" },
  { id: "bookmark-restore", name: "恢复书签", group: "书签", desc: "找回已删除的书签", keywords: "回收站 还原", open: "restore" },
  { id: "web-search", name: "站外搜索", group: "搜索", desc: "用百度、必应等搜索网页", keywords: "百度 必应 搜狗 夸克", open: "web-search" }
];
let siteSearchTracked = false;

function localDay() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function localTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
}

function track(kind, key, name, extra) {
  if (!kind || !key) return;
  const body = {
    day: localDay(),
    time: localTime(),
    at: new Date().toISOString(),
    kind,
    key,
    name: name || key
  };
  if (extra) Object.assign(body, extra);
  fetch("/api/usage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify(body)
  }).catch((error) => {
    console.warn("usage track failed", error);
  });
}

function trackModule(key) {
  track("module", key, MODULE_NAMES[key] || key);
}

const confirmDialog = document.getElementById("confirm-dialog");
const confirmForm = document.getElementById("confirm-form");
const confirmTitle = document.getElementById("confirm-title");
const confirmMessage = document.getElementById("confirm-message");
const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
const confirmOkBtn = document.getElementById("confirm-ok-btn");
let confirmResolver = null;

function closeConfirmDialog(ok) {
  const resolve = confirmResolver;
  confirmResolver = null;
  if (confirmDialog && confirmDialog.open) confirmDialog.close();
  if (resolve) resolve(Boolean(ok));
}

function confirmAction(title, message, okText) {
  if (!confirmDialog) return Promise.resolve(window.confirm(message));
  return new Promise((resolve) => {
    if (confirmResolver) confirmResolver(false);
    confirmResolver = resolve;
    if (confirmTitle) confirmTitle.textContent = title || "确认操作";
    if (confirmMessage) confirmMessage.textContent = message || "确定继续吗？";
    if (confirmOkBtn) confirmOkBtn.textContent = okText || "确认";
    confirmDialog.showModal();
  });
}

if (confirmForm) {
  confirmForm.addEventListener("submit", (event) => {
    event.preventDefault();
    closeConfirmDialog(true);
  });
}
if (confirmCancelBtn) {
  confirmCancelBtn.addEventListener("click", () => closeConfirmDialog(false));
}
if (confirmDialog) {
  confirmDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeConfirmDialog(false);
  });
  confirmDialog.addEventListener("click", (event) => {
    if (event.target === confirmDialog) closeConfirmDialog(false);
  });
  confirmDialog.addEventListener("close", () => closeConfirmDialog(false));
}

function trackVisit(url, name) {
  track("visit", urlKey(url), name || url);
}
const dialog = document.getElementById("bookmark-dialog");
const form = document.getElementById("bookmark-form");
const dialogTitle = document.getElementById("dialog-title");
const dialogCategory = document.getElementById("dialog-category");
const fieldName = document.getElementById("field-name");
const fieldUrl = document.getElementById("field-url");
const fieldDesc = document.getElementById("field-desc");
const cancelBtn = document.getElementById("cancel-btn");
const formError = document.getElementById("form-error");
const nameSuggest = document.getElementById("name-suggest");
const deleteDialog = document.getElementById("delete-dialog");
const deleteForm = document.getElementById("delete-form");
const deleteMessage = document.getElementById("delete-message");
const deleteCancelBtn = document.getElementById("delete-cancel-btn");
const restoreDialog = document.getElementById("restore-dialog");
const restoreForm = document.getElementById("restore-form");
const restoreCategoryLabel = document.getElementById("restore-category");
const restoreList = document.getElementById("restore-list");
const restoreEmpty = document.getElementById("restore-empty");
const restoreAll = document.getElementById("restore-all");
const restoreAllWrap = document.getElementById("restore-all-wrap");
const restoreError = document.getElementById("restore-error");
const restoreCancelBtn = document.getElementById("restore-cancel-btn");

let data = emptyGroups();
let trash = emptyGroups();
let editing = null;
let pendingDelete = null;
let restoreCategoryId = null;
let dragState = null;
let suggestItems = [];
let suggestIndex = -1;

function emptyGroups() {
  return { work: [], learn: [], life: [] };
}

function normalizeGroups(value) {
  const source = value && typeof value === "object" ? value : {};
  return {
    work: Array.isArray(source.work) ? source.work : [],
    learn: Array.isArray(source.learn) ? source.learn : [],
    life: Array.isArray(source.life) ? source.life : []
  };
}

async function loadState() {
  const response = await fetch("/api/data");
  if (!response.ok) throw new Error("load failed");
  const payload = await response.json();
  data = normalizeGroups(payload.bookmarks);
  trash = normalizeGroups(payload.trash);
}

async function saveState() {
  const response = await fetch("/api/data", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookmarks: data, trash })
  });
  if (!response.ok) throw new Error("save failed");
  const payload = await response.json();
  data = normalizeGroups(payload.bookmarks);
  trash = normalizeGroups(payload.trash);
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

function faviconMarkup(item) {
  const host = hostnameOf(item.url);
  const letter = escapeHtml(item.name.slice(0, 1) || "#");
  if (item.icon) {
    return `<img class="favicon" src="${item.icon}" alt="" data-host="${escapeHtml(host)}" data-fallback="${letter}">`;
  }
  const src = host ? `/api/favicon?host=${encodeURIComponent(host)}` : "";
  return `<span class="favicon-fallback" data-host="${escapeHtml(host)}" data-src="${escapeHtml(src)}" data-fallback="${letter}">${letter}</span>`;
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function charPinyin(ch) {
  const mapped = (window.PINYIN_MAP || {})[ch] || "";
  if (mapped) return mapped;
  if (/^[a-z0-9]$/i.test(ch)) return ch.toLowerCase();
  return "";
}

function matchPinyinRange(text, query) {
  const q = query.trim().toLowerCase().replace(/\s+/g, "");
  if (!q || !/^[a-z0-9]+$/.test(q)) return null;
  const chars = Array.from(String(text));
  for (let start = 0; start < chars.length; start++) {
    if (!charPinyin(chars[start])) continue;
    let qi = 0;
    let end = start;
    for (let i = start; i < chars.length && qi < q.length; i++) {
      const py = charPinyin(chars[i]);
      if (!py) break;
      const rest = q.slice(qi);
      if (rest.startsWith(py)) {
        qi += py.length;
        end = i + 1;
      } else if (rest.startsWith(py[0])) {
        qi += 1;
        end = i + 1;
      } else if (py.startsWith(rest)) {
        qi += rest.length;
        end = i + 1;
      } else {
        break;
      }
    }
    if (qi >= q.length && end > start) return [start, end];
  }
  return null;
}

function highlightText(text, query) {
  const source = String(text);
  const chars = Array.from(source);
  const q = query.trim();
  if (!q || !chars.length) return escapeHtml(source);
  const marks = new Array(chars.length).fill(false);
  const hay = chars.join("").toLowerCase();
  const needle = q.toLowerCase();
  let from = 0;
  while (from <= hay.length) {
    const idx = hay.indexOf(needle, from);
    if (idx < 0) break;
    for (let i = 0; i < needle.length; i += 1) marks[idx + i] = true;
    from = idx + Math.max(needle.length, 1);
  }
  const range = matchPinyinRange(source, q);
  if (range) {
    for (let i = range[0]; i < range[1]; i += 1) marks[i] = true;
  }
  let html = "";
  let i = 0;
  while (i < chars.length) {
    if (!marks[i]) {
      html += escapeHtml(chars[i]);
      i += 1;
      continue;
    }
    let j = i + 1;
    while (j < chars.length && marks[j]) j += 1;
    html += `<span class="search-hit">${escapeHtml(chars.slice(i, j).join(""))}</span>`;
    i = j;
  }
  return html;
}

function fieldMatches(text, query) {
  const source = String(text);
  const q = query.trim().toLowerCase();
  if (!q) return false;
  if (source.toLowerCase().includes(q)) return true;
  return Boolean(matchPinyinRange(source, query));
}

function allBookmarks() {
  return CATEGORIES.flatMap((category) =>
    (data[category.id] || []).map((item) => ({ ...item, category }))
  );
}

function searchBookmarks(query) {
  const q = query.trim();
  if (!q) return [];
  return allBookmarks().filter((item) =>
    [item.name, item.url, hostOf(item.url), item.desc].some((field) =>
      fieldMatches(field, q)
    )
  );
}

function searchFeatures(query) {
  const q = query.trim();
  if (!q) return [];
  return FEATURE_ENTRIES.filter((item) =>
    [item.name, item.group, item.desc, item.keywords].some((field) => fieldMatches(field, q))
  );
}

function openFeature(entry) {
  if (!entry) return;
  if (searchResults) {
    searchResults.hidden = true;
  }
  if (entry.open === "report") {
    window.open("report.html", "_blank", "noopener,noreferrer");
    return;
  }
  if (entry.open === "add-bookmark") {
    openDialog("add", "work");
    return;
  }
  if (entry.open === "restore") {
    openRestoreDialog("work");
    return;
  }
  if (entry.open === "web-search") {
    showWebSearch();
    return;
  }
  if (entry.open === "calc-loan") {
    const calcEntry = document.getElementById("calc-toggle");
    if (calcEntry) calcEntry.click();
    const loanTab = document.querySelector('[data-calc-tab="loan"]');
    if (loanTab) loanTab.click();
    return;
  }
  const target = document.getElementById(entry.open);
  if (target) target.click();
}

function renderSearch() {
  if (!searchInput || !searchResults) return;
  if (isWebMode()) {
    searchResults.hidden = true;
    return;
  }
  const query = searchInput.value.trim();
  if (!query) {
    searchResults.hidden = true;
    searchResults.innerHTML = "";
    siteSearchTracked = false;
    return;
  }
  if (!siteSearchTracked) {
    siteSearchTracked = true;
    trackModule("site-search");
  }
  const features = searchFeatures(query);
  const items = searchBookmarks(query);
  if (!features.length && !items.length) {
    searchResults.hidden = false;
    searchResults.innerHTML = `<p class="search-empty">没有匹配的书签或功能。</p>`;
    return;
  }
  const featureHtml = features.map((item) => `
    <button type="button" class="search-item search-feature" data-feature="${item.id}">
      <span class="search-item-title">
        <span class="search-feature-mark">功能</span>
        <span>${highlightText(item.name, query)}</span>
      </span>
      <p class="search-item-meta">${escapeHtml(item.group)} · 点击进入</p>
      <p class="search-item-desc">${highlightText(item.desc, query)}</p>
    </button>
  `).join("");
  const bookmarkHtml = items.map((item) => `
    <a class="search-item" href="${item.url}" target="_blank" rel="noopener noreferrer">
      <span class="search-item-title">
        ${faviconMarkup(item)}
        <span>${highlightText(item.name, query)}</span>
      </span>
      <p class="search-item-meta">${escapeHtml(item.category.title)} · ${highlightText(item.url, query)}</p>
      <p class="search-item-desc">${highlightText(item.desc, query)}</p>
    </a>
  `).join("");
  searchResults.hidden = false;
  searchResults.innerHTML = featureHtml + bookmarkHtml;
  hydrateFavicons(searchResults);
  searchResults.querySelectorAll("button.search-feature").forEach((button) => {
    button.addEventListener("click", () => {
      const entry = FEATURE_ENTRIES.find((item) => item.id === button.dataset.feature);
      openFeature(entry);
    });
  });
  searchResults.querySelectorAll("a.search-item").forEach((link) => {
    link.addEventListener("click", () => {
      const name = link.querySelector(".search-item-title span:last-child")?.textContent?.trim() || link.href;
      trackVisit(link.href, name);
    });
  });
}

function loadFaviconImage(src, onload, retries = 4) {
  const img = new Image();
  img.onload = () => onload(img);
  img.onerror = () => {
    if (retries <= 0) return;
    setTimeout(() => loadFaviconImage(src, onload, retries - 1), 900);
  };
  img.src = `${src}${src.includes("?") ? "&" : "?"}t=${Date.now()}`;
  return img;
}

function hydrateFavicons(root = board) {
  root.querySelectorAll(".favicon-fallback[data-src]").forEach((el) => {
    const src = el.dataset.src;
    if (!src) return;
    loadFaviconImage(src, (img) => {
      img.className = "favicon";
      img.alt = "";
      img.dataset.host = el.dataset.host || "";
      img.dataset.fallback = el.dataset.fallback || el.textContent || "#";
      if (el.isConnected) el.replaceWith(img);
    });
  });
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function urlKey(url) {
  try {
    const parsed = new URL(normalizeUrl(url));
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol}//${host}${path}${parsed.search}`;
  } catch {
    return normalizeUrl(url).replace(/\/+$/, "").toLowerCase();
  }
}

function findDuplicate(url, excludeId) {
  const key = urlKey(url);
  for (const category of CATEGORIES) {
    const match = data[category.id].find((item) =>
      item.id !== excludeId && urlKey(item.url) === key
    );
    if (match) return { category, bookmark: match };
  }
  return null;
}

function showFormError(message) {
  formError.hidden = !message;
  formError.textContent = message || "";
}

function hideSuggest() {
  suggestItems = [];
  suggestIndex = -1;
  nameSuggest.hidden = true;
  nameSuggest.innerHTML = "";
}

function siteHaystack(site) {
  return [
    site.name,
    site.domain,
    site.url,
    site.pinyin,
    ...(site.aliases || [])
  ].join(" ").toLowerCase();
}

function scoreSite(site, query) {
  const q = query.trim().toLowerCase();
  if (!q) return -1;
  const name = site.name.toLowerCase();
  const domain = site.domain.toLowerCase();
  const aliases = (site.aliases || []).map((item) => item.toLowerCase());
  const pinyin = (site.pinyin || "").toLowerCase();
  if (name === q || aliases.includes(q) || domain === q) return 3000 - site.rank;
  if (name.startsWith(q) || aliases.some((item) => item.startsWith(q)) || domain.startsWith(q)) {
    return 2000 - site.rank;
  }
  if (pinyin.split(" ").some((item) => item.startsWith(q))) return 1600 - site.rank;
  if (siteHaystack(site).includes(q)) return 1000 - site.rank;
  return -1;
}

function searchSites(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];
  return SITE_CATALOG
    .map((site) => ({ site, score: scoreSite(site, q) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((item) => item.site);
}

function renderSuggest(items) {
  suggestItems = items;
  suggestIndex = items.length ? 0 : -1;
  if (!items.length) {
    hideSuggest();
    return;
  }
  nameSuggest.innerHTML = items.map((site, index) => `
    <li>
      <button type="button" class="suggest-item${index === 0 ? " active" : ""}" data-index="${index}">
        <span class="suggest-name">${escapeHtml(site.name)}</span>
        <span class="suggest-meta">${escapeHtml(site.domain)} · ${escapeHtml(site.desc)}</span>
      </button>
    </li>
  `).join("");
  nameSuggest.hidden = false;
}

function applySite(site) {
  fieldName.value = site.name;
  fieldUrl.value = site.url;
  fieldDesc.value = site.desc;
  hideSuggest();
  showFormError("");
}

function moveSuggest(step) {
  if (!suggestItems.length) return;
  suggestIndex = (suggestIndex + step + suggestItems.length) % suggestItems.length;
  nameSuggest.querySelectorAll(".suggest-item").forEach((item, index) => {
    item.classList.toggle("active", index === suggestIndex);
  });
}

function render() {
  board.innerHTML = CATEGORIES.map((category) => {
    const items = data[category.id];
    const list = items.length
      ? items.map((item) => {
          const host = hostnameOf(item.url);
          return `
          <li class="bookmark" draggable="true" data-id="${item.id}" data-category="${category.id}">
            <a href="${item.url}" draggable="false" target="_blank" rel="noopener noreferrer">
              <span class="bookmark-title">
                ${faviconMarkup(item)}
                <span class="bookmark-name">${escapeHtml(item.name)}</span>
              </span>
              <span class="bookmark-url">${escapeHtml(hostOf(item.url))}</span>
            </a>
            <div class="bookmark-actions">
              <button class="icon-btn" data-action="edit" data-category="${category.id}" data-id="${item.id}">改</button>
              <button class="icon-btn" data-action="delete" data-category="${category.id}" data-id="${item.id}">删</button>
            </div>
            <p class="bookmark-desc">${escapeHtml(item.desc)}</p>
          </li>
        `;
        }).join("")
      : `<p class="empty">还没有书签，点右上角新增。</p>`;

    return `
      <section class="card" data-id="${category.id}">
        <div class="card-head">
          <div>
            <p class="card-kicker">${category.kicker}</p>
            <h2 class="card-title">${category.title}</h2>
          </div>
          <div class="card-actions">
            <button class="btn add" data-action="add" data-category="${category.id}">新增</button>
            <button class="btn restore" data-action="restore" data-category="${category.id}">恢复</button>
          </div>
        </div>
        <ul class="bookmarks">${list}</ul>
      </section>
    `;
  }).join("");
  hydrateFavicons();
  renderSearch();
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function openDialog(mode, categoryId, bookmark) {
  const category = CATEGORIES.find((item) => item.id === categoryId);
  editing = { mode, categoryId, id: bookmark?.id || null };
  dialogTitle.textContent = mode === "edit" ? "修改书签" : "新增书签";
  dialogCategory.textContent = category.title;
  fieldName.value = bookmark?.name || "";
  fieldUrl.value = bookmark?.url || "";
  fieldDesc.value = bookmark?.desc || "";
  showFormError("");
  hideSuggest();
  dialog.showModal();
  fieldName.focus();
}

function openDeleteDialog(categoryId, bookmark) {
  pendingDelete = { categoryId, id: bookmark.id };
  deleteMessage.textContent = `确认删除「${bookmark.name}」吗？删除后可在恢复里找回。`;
  deleteDialog.showModal();
}

function showRestoreError(message) {
  restoreError.hidden = !message;
  restoreError.textContent = message || "";
}

function renderRestoreList(categoryId) {
  const items = trash[categoryId] || [];
  restoreEmpty.hidden = items.length > 0;
  restoreAllWrap.hidden = items.length === 0;
  restoreList.hidden = items.length === 0;
  restoreAll.checked = false;
  restoreAll.indeterminate = false;
  restoreList.innerHTML = items.map((item) => `
    <li class="restore-item">
      <input type="checkbox" name="restore-id" value="${item.id}">
      <span>
        <span class="restore-item-name">${escapeHtml(item.name)}</span>
        <span class="restore-item-meta">${escapeHtml(hostOf(item.url))} · ${escapeHtml(item.desc)}</span>
      </span>
    </li>
  `).join("");
}

function openRestoreDialog(categoryId) {
  const category = CATEGORIES.find((item) => item.id === categoryId);
  restoreCategoryId = categoryId;
  restoreCategoryLabel.textContent = category.title;
  showRestoreError("");
  renderRestoreList(categoryId);
  restoreDialog.showModal();
}

function selectedRestoreIds() {
  return [...restoreList.querySelectorAll('input[name="restore-id"]:checked')].map((input) => input.value);
}

function syncRestoreAllState() {
  const boxes = [...restoreList.querySelectorAll('input[name="restore-id"]')];
  const checked = boxes.filter((box) => box.checked).length;
  restoreAll.checked = boxes.length > 0 && checked === boxes.length;
  restoreAll.indeterminate = checked > 0 && checked < boxes.length;
}

function clearDropMarks() {
  board.querySelectorAll(".bookmark").forEach((item) => {
    item.classList.remove("dragging", "drop-before", "drop-after");
  });
}

function moveBookmark(fromCategory, fromId, toCategory, toId, placeAfter) {
  const source = data[fromCategory];
  const fromIndex = source.findIndex((item) => item.id === fromId);
  if (fromIndex < 0) return;
  const before = CATEGORIES.map((item) => data[item.id].map((bookmark) => bookmark.id).join(","));
  const [moved] = source.splice(fromIndex, 1);
  const dest = data[toCategory];
  let toIndex = dest.length;
  if (toId) {
    toIndex = dest.findIndex((item) => item.id === toId);
    if (toIndex < 0) toIndex = dest.length;
    else if (placeAfter) toIndex += 1;
  }
  dest.splice(toIndex, 0, moved);
  const changed = CATEGORIES.some((item, index) => data[item.id].map((bookmark) => bookmark.id).join(",") !== before[index]);
  if (changed) trackModule("bookmark-sort");
  saveState().then(render);
}

function showLetterFallback(img) {
  const letter = img.dataset.fallback || "#";
  const placeholder = document.createElement("span");
  placeholder.className = "favicon-fallback";
  placeholder.textContent = letter;
  img.replaceWith(placeholder);
}

board.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link && board.contains(link) && !event.target.closest("button")) {
    const item = link.closest(".bookmark");
    const name = item?.querySelector(".bookmark-name")?.textContent?.trim() || link.href;
    trackVisit(link.href, name);
  }
  const button = event.target.closest("button");
  if (!button) return;
  const { action, category, id } = button.dataset;
  if (action === "add") {
    openDialog("add", category);
    return;
  }
  if (action === "edit") {
    const bookmark = data[category].find((item) => item.id === id);
    if (bookmark) openDialog("edit", category, bookmark);
    return;
  }
  if (action === "delete") {
    const bookmark = data[category].find((item) => item.id === id);
    if (bookmark) openDeleteDialog(category, bookmark);
    return;
  }
  if (action === "restore") {
    openRestoreDialog(category);
  }
});

board.addEventListener("dragstart", (event) => {
  const item = event.target.closest(".bookmark");
  if (!item || event.target.closest("button")) {
    event.preventDefault();
    return;
  }
  dragState = { id: item.dataset.id, category: item.dataset.category };
  item.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", item.dataset.id);
});

board.addEventListener("dragover", (event) => {
  if (!dragState) return;
  const item = event.target.closest(".bookmark");
  const card = event.target.closest(".card");
  if (!card) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  clearDropMarks();
  const dragging = board.querySelector(`.bookmark[data-id="${dragState.id}"]`);
  if (dragging) dragging.classList.add("dragging");
  if (item && item.dataset.id !== dragState.id) {
    const rect = item.getBoundingClientRect();
    const before = event.clientY < rect.top + rect.height / 2;
    item.classList.toggle("drop-before", before);
    item.classList.toggle("drop-after", !before);
  }
});

board.addEventListener("drop", (event) => {
  event.preventDefault();
  if (!dragState) return;
  const card = event.target.closest(".card");
  if (!card) return;
  const target = event.target.closest(".bookmark");
  const toCategory = card.dataset.id;
  let toId = null;
  let placeAfter = false;
  if (target && target.dataset.id !== dragState.id) {
    toId = target.dataset.id;
    const rect = target.getBoundingClientRect();
    placeAfter = event.clientY >= rect.top + rect.height / 2;
  }
  moveBookmark(dragState.category, dragState.id, toCategory, toId, placeAfter);
  dragState = null;
});

board.addEventListener("dragend", () => {
  dragState = null;
  clearDropMarks();
});

board.addEventListener("error", (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains("favicon")) return;
  showLetterFallback(img);
}, true);

fieldName.addEventListener("input", () => {
  if (editing?.mode !== "add") {
    hideSuggest();
    return;
  }
  renderSuggest(searchSites(fieldName.value));
});

fieldName.addEventListener("keydown", (event) => {
  if (nameSuggest.hidden) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveSuggest(1);
    return;
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    moveSuggest(-1);
    return;
  }
  if (event.key === "Enter" && suggestIndex >= 0) {
    event.preventDefault();
    applySite(suggestItems[suggestIndex]);
    return;
  }
  if (event.key === "Escape") {
    hideSuggest();
  }
});

nameSuggest.addEventListener("mousedown", (event) => {
  event.preventDefault();
  const button = event.target.closest(".suggest-item");
  if (!button) return;
  const site = suggestItems[Number(button.dataset.index)];
  if (site) applySite(site);
});

fieldName.addEventListener("blur", (event) => {
  const next = event.relatedTarget;
  if (next && (nameSuggest.contains(next) || next === fieldName)) return;
  setTimeout(() => {
    if (document.activeElement === fieldName || nameSuggest.contains(document.activeElement)) return;
    hideSuggest();
  }, 120);
});

cancelBtn.addEventListener("click", () => {
  hideSuggest();
  dialog.close();
});
deleteCancelBtn.addEventListener("click", () => deleteDialog.close());
restoreCancelBtn.addEventListener("click", () => restoreDialog.close());

restoreAll.addEventListener("change", () => {
  restoreList.querySelectorAll('input[name="restore-id"]').forEach((box) => {
    box.checked = restoreAll.checked;
  });
  restoreAll.indeterminate = false;
});

restoreList.addEventListener("change", (event) => {
  if (event.target.name === "restore-id") syncRestoreAllState();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const bookmark = {
    id: editing.id || `b-${Date.now()}`,
    name: fieldName.value.trim(),
    url: normalizeUrl(fieldUrl.value),
    desc: fieldDesc.value.trim()
  };
  if (!bookmark.name || !bookmark.url || !bookmark.desc) return;

  const duplicate = findDuplicate(bookmark.url, editing.mode === "edit" ? bookmark.id : null);
  if (duplicate) {
    showFormError(`该地址已存在于「${duplicate.category.title}」：${duplicate.bookmark.name}`);
    fieldUrl.focus();
    return;
  }

  if (editing.mode === "edit") {
    data[editing.categoryId] = data[editing.categoryId].map((item) =>
      item.id === bookmark.id ? bookmark : item
    );
    trackModule("bookmark-edit");
  } else {
    data[editing.categoryId].push(bookmark);
    trackModule("bookmark-add");
  }
  saveState().then(() => {
    dialog.close();
    render();
  });
});

deleteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!pendingDelete) return;
  const { categoryId, id } = pendingDelete;
  const bookmark = data[categoryId].find((item) => item.id === id);
  data[categoryId] = data[categoryId].filter((item) => item.id !== id);
  if (bookmark) {
    trash[categoryId] = [
      bookmark,
      ...(trash[categoryId] || []).filter((item) => item.id !== bookmark.id && urlKey(item.url) !== urlKey(bookmark.url))
    ];
  }
  pendingDelete = null;
  trackModule("bookmark-delete");
  saveState().then(() => {
    deleteDialog.close();
    render();
  });
});

restoreForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!restoreCategoryId) return;
  const ids = selectedRestoreIds();
  if (!ids.length) {
    showRestoreError("请先勾选要恢复的书签。");
    return;
  }
  const selected = (trash[restoreCategoryId] || []).filter((item) => ids.includes(item.id));
  const blocked = selected.filter((item) => findDuplicate(item.url));
  if (blocked.length) {
    showRestoreError(`这些地址已存在：${blocked.map((item) => item.name).join("、")}`);
    return;
  }
  data[restoreCategoryId].push(...selected);
  trash[restoreCategoryId] = (trash[restoreCategoryId] || []).filter((item) => !ids.includes(item.id));
  trackModule("bookmark-restore");
  saveState().then(() => {
    restoreDialog.close();
    render();
  });
});

function isWebMode() {
  return searchSwitch?.classList.contains("is-web");
}

function engineIconSrc(engine) {
  return `/api/favicon?host=${encodeURIComponent(engine.host)}`;
}

function bindEngineIcon(img, engine) {
  if (!img || !engine) return;
  loadFaviconImage(engineIconSrc(engine), (ready) => {
    img.src = ready.src;
  });
}

function closeEngineMenu() {
  if (!engineMenu) return;
  engineMenu.hidden = true;
  engineToggle?.setAttribute("aria-expanded", "false");
  document.querySelector(".search-stage")?.classList.remove("menu-open");
}

function renderEngineMenu() {
  engineMenu.innerHTML = WEB_ENGINES.map((engine) => `
    <li>
      <button type="button" class="engine-option${engine.id === currentEngine.id ? " active" : ""}" data-engine="${engine.id}">
        <img class="engine-icon" data-engine="${engine.id}" alt="">
        <span>${escapeHtml(engine.name)}</span>
      </button>
    </li>
  `).join("");
  engineMenu.querySelectorAll("img.engine-icon").forEach((img) => {
    const engine = WEB_ENGINES.find((item) => item.id === img.dataset.engine);
    bindEngineIcon(img, engine);
  });
}

function applyEngine(engine) {
  currentEngine = engine;
  webBox.className = `web-box engine-${engine.id}`;
  engineToggleName.textContent = engine.name;
  bindEngineIcon(engineToggleIcon, engine);
  bindEngineIcon(webInputIcon, engine);
  webSubmit.textContent = engine.button;
  webInput.placeholder = engine.placeholder;
  closeEngineMenu();
  renderEngineMenu();
}

function showSiteSearch() {
  searchSwitch.classList.remove("is-web");
  searchSwitch.dataset.mode = "site";
  closeEngineMenu();
  searchInput.focus();
  renderSearch();
}

function showWebSearch() {
  searchSwitch.classList.add("is-web");
  searchSwitch.dataset.mode = "web";
  searchResults.hidden = true;
  webInput.focus();
}

function bindSearch() {
  if (!searchInput) return;
  renderEngineMenu();
  applyEngine(currentEngine);
  searchInput.addEventListener("input", renderSearch);
  searchInput.addEventListener("keyup", renderSearch);
  searchInput.addEventListener("compositionend", renderSearch);
  webSearchBtn.addEventListener("click", showWebSearch);
  siteSearchBtn.addEventListener("click", showSiteSearch);
  engineToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = engineMenu.hidden;
    engineMenu.hidden = !open;
    engineToggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.querySelector(".search-stage")?.classList.toggle("menu-open", open);
  });
  engineMenu.addEventListener("click", (event) => {
    const button = event.target.closest(".engine-option");
    if (!button) return;
    const engine = WEB_ENGINES.find((item) => item.id === button.dataset.engine);
    if (engine) applyEngine(engine);
    webInput.focus();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".engine-select")) closeEngineMenu();
  });
  webForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = webInput.value.trim();
    if (!query) {
      webInput.focus();
      return;
    }
    trackModule("web-search");
    window.open(`${currentEngine.action}${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer");
  });
}

bindSearch();

const themeToggle = document.getElementById("theme-toggle");

function isDarkTheme() {
  return document.documentElement.dataset.theme === "dark";
}

function applyTheme(theme) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try {
    localStorage.setItem("nav-theme", dark ? "dark" : "light");
  } catch (error) {}
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", dark ? "开灯" : "关灯");
    themeToggle.title = dark ? "开灯" : "关灯";
  }
}

function bindTheme() {
  if (!themeToggle) return;
  applyTheme(isDarkTheme() ? "dark" : "light");
  themeToggle.addEventListener("click", () => {
    trackModule("theme");
    applyTheme(isDarkTheme() ? "light" : "dark");
  });
}

bindTheme();

const weatherWidget = document.getElementById("weather-widget");
const weatherIcon = document.getElementById("weather-icon");
const weatherTemp = document.getElementById("weather-temp");
const weatherDialog = document.getElementById("weather-dialog");
const weatherCityInput = document.getElementById("weather-city");
const weatherCityList = document.getElementById("weather-city-list");
const weatherCityName = document.getElementById("weather-city-name");
const weatherNow = document.getElementById("weather-now");
const weatherDays = document.getElementById("weather-days");
const weatherClose = document.getElementById("weather-close");
const weatherHotCities = document.getElementById("weather-hot-cities");

const DEFAULT_CITY = { name: "北京", admin: "北京市", country: "中国", lat: 39.9042, lon: 116.4074 };
const HOT_CITIES = [
  DEFAULT_CITY,
  { name: "上海", admin: "上海市", country: "中国", lat: 31.2304, lon: 121.4737 },
  { name: "广州", admin: "广东省", country: "中国", lat: 23.1291, lon: 113.2644 },
  { name: "深圳", admin: "广东省", country: "中国", lat: 22.5431, lon: 114.0579 },
  { name: "杭州", admin: "浙江省", country: "中国", lat: 30.2741, lon: 120.1551 },
  { name: "成都", admin: "四川省", country: "中国", lat: 30.5728, lon: 104.0668 },
  { name: "武汉", admin: "湖北省", country: "中国", lat: 30.5928, lon: 114.3055 },
  { name: "西安", admin: "陕西省", country: "中国", lat: 34.3416, lon: 108.9398 }
];
let weatherCity = loadWeatherCity();
let weatherData = null;
let citySearchTimer = 0;

function loadWeatherCity() {
  try {
    const raw = localStorage.getItem("nav-weather-city");
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed.lat === "number" && typeof parsed.lon === "number") return parsed;
  } catch (error) {}
  return DEFAULT_CITY;
}

function saveWeatherCity(city) {
  weatherCity = city;
  try {
    localStorage.setItem("nav-weather-city", JSON.stringify(city));
  } catch (error) {}
}

function weatherLabel(code) {
  const map = {
    0: "晴",
    1: "大部晴朗",
    2: "多云",
    3: "阴",
    45: "雾",
    48: "雾凇",
    51: "小毛毛雨",
    53: "毛毛雨",
    55: "大毛毛雨",
    61: "小雨",
    63: "中雨",
    65: "大雨",
    71: "小雪",
    73: "中雪",
    75: "大雪",
    80: "阵雨",
    81: "强阵雨",
    82: "暴雨",
    95: "雷阵雨",
    96: "雷阵雨带冰雹",
    99: "强雷暴冰雹"
  };
  return map[code] || "天气";
}

function weatherGlyph(code) {
  if ([0, 1].includes(code)) {
    return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ffe566"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="#ffe566" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }
  if ([2].includes(code)) {
    return `<svg viewBox="0 0 24 24"><circle cx="8.5" cy="10" r="4" fill="#ffe566"/><path d="M8 16h9.2a3.6 3.6 0 0 0 .2-7.2A5.4 5.4 0 0 0 7.4 11 3.2 3.2 0 0 0 8 16z" fill="#eaf4ff"/></svg>`;
  }
  if ([3, 45, 48].includes(code)) {
    return `<svg viewBox="0 0 24 24"><path d="M7 16h10a4 4 0 0 0 .3-8A6 6 0 0 0 6.2 10 3.5 3.5 0 0 0 7 16z" fill="#eaf4ff"/></svg>`;
  }
  if ([71, 73, 75].includes(code)) {
    return `<svg viewBox="0 0 24 24"><path d="M7 13h10a4 4 0 0 0 .3-8A6 6 0 0 0 6.2 7 3.5 3.5 0 0 0 7 13z" fill="#eaf4ff"/><circle cx="8" cy="17" r="1.1" fill="#fff"/><circle cx="12" cy="19" r="1.1" fill="#fff"/><circle cx="16" cy="16.5" r="1.1" fill="#fff"/></svg>`;
  }
  if ([95, 96, 99].includes(code)) {
    return `<svg viewBox="0 0 24 24"><path d="M7 13h10a4 4 0 0 0 .3-8A6 6 0 0 0 6.2 7 3.5 3.5 0 0 0 7 13z" fill="#cfe3ff"/><path d="M11 13l-2 4h3l-1.2 4 4.4-6h-3z" fill="#ffe566"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24"><path d="M7 13h10a4 4 0 0 0 .3-8A6 6 0 0 0 6.2 7 3.5 3.5 0 0 0 7 13z" fill="#eaf4ff"/><path d="M9 15.2l-1.2 3.2M12 15.2l-1.2 3.2M15 15.2l-1.2 3.2" stroke="#7ec8ff" stroke-width="1.7" stroke-linecap="round"/></svg>`;
}

function formatTemp(value) {
  if (value == null || Number.isNaN(Number(value))) return "--°";
  return `${Math.round(Number(value))}°`;
}

function weekdayLabel(dateText) {
  const date = new Date(`${dateText}T00:00:00`);
  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()] || dateText;
}

function cityTitle(city) {
  return [city.name, city.admin, city.country].filter(Boolean).filter((item, index, arr) => arr.indexOf(item) === index).join(" · ");
}

async function fetchWeather(city) {
  const response = await fetch(`/api/weather?lat=${encodeURIComponent(city.lat)}&lon=${encodeURIComponent(city.lon)}`);
  if (!response.ok) throw new Error("weather failed");
  return response.json();
}

function renderWeatherWidget() {
  const code = weatherData?.current?.code ?? 2;
  weatherIcon.innerHTML = weatherGlyph(code);
  weatherTemp.textContent = formatTemp(weatherData?.current?.temp);
  weatherWidget.title = `${cityTitle(weatherCity)} ${weatherLabel(code)} ${formatTemp(weatherData?.current?.temp)}`;
}

function isSameCity(a, b) {
  return Math.abs(a.lat - b.lat) < 0.05 && Math.abs(a.lon - b.lon) < 0.05;
}

function renderHotCities() {
  if (!weatherHotCities) return;
  weatherHotCities.innerHTML = HOT_CITIES.map((city, index) => `
    <button type="button" class="weather-hot-city${isSameCity(city, weatherCity) ? " active" : ""}" data-index="${index}">${escapeHtml(city.name)}</button>
  `).join("");
  weatherHotCities.querySelectorAll(".weather-hot-city").forEach((button) => {
    button.addEventListener("click", () => {
      const city = HOT_CITIES[Number(button.dataset.index)];
      hideCityList();
      weatherCityInput.value = "";
      loadWeather(city);
    });
  });
}

function renderWeatherDialog() {
  weatherCityName.textContent = cityTitle(weatherCity);
  renderHotCities();
  const code = weatherData?.current?.code ?? 2;
  weatherNow.textContent = weatherData
    ? `现在 ${weatherLabel(code)} ${formatTemp(weatherData.current?.temp)}`
    : "正在获取天气...";
  const days = weatherData?.days || [];
  weatherDays.innerHTML = days.map((day) => `
    <li class="weather-day">
      <span class="weather-day-date">${weekdayLabel(day.date)}</span>
      <span class="weather-glyph">${weatherGlyph(day.code)}</span>
      <span class="weather-day-text">${weatherLabel(day.code)}</span>
      <span class="weather-day-temp">${formatTemp(day.low)} / ${formatTemp(day.high)}</span>
    </li>
  `).join("");
}

async function loadWeather(city = weatherCity) {
  saveWeatherCity(city);
  renderWeatherWidget();
  renderWeatherDialog();
  try {
    weatherData = await fetchWeather(city);
    renderWeatherWidget();
    renderWeatherDialog();
  } catch (error) {
    weatherNow.textContent = "天气获取失败，请稍后重试。";
  }
}

function hideCityList() {
  weatherCityList.hidden = true;
  weatherCityList.innerHTML = "";
}

async function searchCities(query) {
  const q = query.trim();
  if (!q) {
    hideCityList();
    return;
  }
  const response = await fetch(`/api/weather/search?q=${encodeURIComponent(q)}`);
  if (!response.ok) return;
  const payload = await response.json();
  const cities = payload.cities || [];
  if (!cities.length) {
    weatherCityList.hidden = false;
    weatherCityList.innerHTML = `<li><button type="button" class="weather-city-item">没有找到城市</button></li>`;
    return;
  }
  weatherCityList.hidden = false;
  weatherCityList.innerHTML = cities.map((city, index) => `
    <li>
      <button type="button" class="weather-city-item" data-index="${index}">
        <span class="weather-city-name">${escapeHtml(city.name)}</span>
        <span class="weather-city-meta">${escapeHtml([city.admin, city.country].filter(Boolean).join(" · "))}</span>
      </button>
    </li>
  `).join("");
  weatherCityList.querySelectorAll(".weather-city-item").forEach((button, index) => {
    button.addEventListener("click", () => {
      hideCityList();
      weatherCityInput.value = "";
      loadWeather(cities[index]);
    });
  });
}

function bindWeather() {
  if (!weatherWidget) return;
  weatherWidget.addEventListener("click", () => {
    trackModule("weather");
    weatherDialog.showModal();
    renderWeatherDialog();
    weatherCityInput.focus();
  });
  weatherClose.addEventListener("click", () => weatherDialog.close());
  weatherCityInput.addEventListener("input", () => {
    clearTimeout(citySearchTimer);
    citySearchTimer = setTimeout(() => searchCities(weatherCityInput.value), 220);
  });
  weatherDialog.addEventListener("click", (event) => {
    if (event.target === weatherDialog) weatherDialog.close();
  });
  loadWeather();
}

bindWeather();

const holidayList = document.getElementById("holiday-list");
const LUNAR_INFO = [
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04bd7, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0
];
const LUNAR_BASE = new Date(2000, 1, 5);
const HOLIDAY_DEFS = [
  { name: "元旦", type: "solar", month: 1, day: 1, theme: "newyear", desc: "公历新年第一天，辞旧迎新，常见庆祝和假期安排。" },
  { name: "情人节", type: "solar", month: 2, day: 14, theme: "valentine", desc: "西方情人节，情侣互赠鲜花、巧克力，表达爱意。" },
  { name: "妇女节", type: "solar", month: 3, day: 8, theme: "women", desc: "国际劳动妇女节，致敬女性贡献，常有鲜花与关怀。" },
  { name: "劳动节", type: "solar", month: 5, day: 1, theme: "labor", desc: "国际劳动节，纪念劳动者，国内常有小长假出行。" },
  { name: "青年节", type: "solar", month: 5, day: 4, theme: "youth", desc: "纪念五四运动，鼓励青年求知进取、担当时代责任。" },
  { name: "儿童节", type: "solar", month: 6, day: 1, theme: "children", desc: "国际儿童节，孩子们的节日，常见游园、礼物和演出。" },
  { name: "建党节", type: "solar", month: 7, day: 1, theme: "party", desc: "中国共产党成立纪念日，举行庆祝与主题活动。" },
  { name: "建军节", type: "solar", month: 8, day: 1, theme: "army", desc: "中国人民解放军建军纪念日，致敬人民子弟兵。" },
  { name: "教师节", type: "solar", month: 9, day: 10, theme: "teacher", desc: "中国教师节，学生向老师致敬，表达感恩。" },
  { name: "国庆节", type: "solar", month: 10, day: 1, theme: "national", desc: "中华人民共和国成立纪念日，常见升旗、阅兵与黄金周。" },
  { name: "圣诞节", type: "solar", month: 12, day: 25, theme: "christmas", desc: "西方圣诞节，圣诞树、礼物与团聚，城市氛围浓厚。" },
  { name: "春节", type: "lunar", month: 1, day: 1, theme: "spring", desc: "农历新年，最重要的传统节日，回家团圆、拜年守岁。" },
  { name: "元宵节", type: "lunar", month: 1, day: 15, theme: "lantern", desc: "农历正月十五，赏花灯、吃汤圆，标志着年节收尾。" },
  { name: "端午节", type: "lunar", month: 5, day: 5, theme: "dragon", desc: "纪念屈原，吃粽子、赛龙舟，也有佩香囊的习俗。" },
  { name: "七夕", type: "lunar", month: 7, day: 7, theme: "qixi", desc: "牛郎织女相会之日，中国传统情人节，乞巧祈愿。" },
  { name: "中秋节", type: "lunar", month: 8, day: 15, theme: "midautumn", desc: "团圆佳节，赏月吃月饼，寄托对家人的思念。" },
  { name: "重阳节", type: "lunar", month: 9, day: 9, theme: "chongyang", desc: "登高赏菊、敬老孝亲，也有插茱萸的传统。" },
  { name: "清明节", type: "qingming", theme: "qingming", desc: "踏青祭祖的节日，缅怀先人，也是春天出游时节。" },
  { name: "除夕", type: "eve", theme: "eve", desc: "农历年最后一天，吃年夜饭、守岁，迎接新年到来。" },
  { name: "小寒", type: "term", term: 0, theme: "term-xiaohan", desc: "进入一年中最冷阶段，注意保暖防寒。" },
  { name: "大寒", type: "term", term: 1, theme: "term-dahan", desc: "全年最冷的时节，农闲蓄势，等待立春。" },
  { name: "立春", type: "term", term: 2, theme: "term-lichun", desc: "春季开始，万物复苏，常有咬春迎新的习俗。" },
  { name: "雨水", type: "term", term: 3, theme: "term-yushui", desc: "降雨渐增，冰雪融化，适宜准备春耕。" },
  { name: "惊蛰", type: "term", term: 4, theme: "term-jingzhe", desc: "春雷始鸣，蛰虫苏醒，农事渐渐繁忙。" },
  { name: "春分", type: "term", term: 5, theme: "term-chunfen", desc: "昼夜平分，春意正浓，适合踏青赏花。" },
  { name: "清明", type: "term", term: 6, theme: "term-qingmingqi", desc: "气清景明，既是节气，也是扫墓踏青时节。" },
  { name: "谷雨", type: "term", term: 7, theme: "term-guyu", desc: "雨生百谷，降水增多，利于作物生长。" },
  { name: "立夏", type: "term", term: 8, theme: "term-lixia", desc: "夏季开始，万物繁茂，注意防暑。" },
  { name: "小满", type: "term", term: 9, theme: "term-xiaoman", desc: "夏熟作物籽粒渐满，雨水也更充沛。" },
  { name: "芒种", type: "term", term: 10, theme: "term-mangzhong", desc: "有芒作物成熟可种，正值农忙时节。" },
  { name: "夏至", type: "term", term: 11, theme: "term-xiazhi", desc: "白昼最长，阳极而至，注意消暑。" },
  { name: "小暑", type: "term", term: 12, theme: "term-xiaoshu", desc: "天气渐热，盛夏将至，宜清淡饮食。" },
  { name: "大暑", type: "term", term: 13, theme: "term-dashu", desc: "一年中最热，做好防暑降温。" },
  { name: "立秋", type: "term", term: 14, theme: "term-liqiu", desc: "秋季开始，暑热未尽，有贴秋膘的习俗。" },
  { name: "处暑", type: "term", term: 15, theme: "term-chushu", desc: "暑气将消，天气由热转凉。" },
  { name: "白露", type: "term", term: 16, theme: "term-bailu", desc: "夜间露水增多，秋意渐浓。" },
  { name: "秋分", type: "term", term: 17, theme: "term-qiufen", desc: "昼夜再次平分，秋高气爽。" },
  { name: "寒露", type: "term", term: 18, theme: "term-hanlu", desc: "露水更凉，草木渐枯，注意添衣。" },
  { name: "霜降", type: "term", term: 19, theme: "term-shuangjiang", desc: "初霜出现，秋收进入尾声。" },
  { name: "立冬", type: "term", term: 20, theme: "term-lidong", desc: "冬季开始，万物收藏，传统进补时节。" },
  { name: "小雪", type: "term", term: 21, theme: "term-xiaoxue", desc: "开始降雪，天气更冷，宜防寒保暖。" },
  { name: "大雪", type: "term", term: 22, theme: "term-daxue", desc: "雪量增多，大地封冻，农事收藏。" },
  { name: "冬至", type: "term", term: 23, theme: "term-dongzhi", desc: "白昼最短，阳极之至，有吃饺子、汤圆的习俗。" }
];

const HOLIDAY_MARKS = {
  newyear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="#ffe082"/><path d="M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1l2.1-2.1M17 7l2.1-2.1" stroke="#ffe082" stroke-width="1.7" stroke-linecap="round"/></svg>',
  valentine: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.1A3.9 3.9 0 0 1 12 8.2 3.9 3.9 0 0 1 19 10.9C19 15.6 12 20 12 20z" fill="#ffd1dc"/></svg>',
  women: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9.2" r="3.4" fill="#f8bbd0"/><path d="M12 12.6v6.2M9.4 16.4h5.2" stroke="#f8bbd0" stroke-width="1.8" stroke-linecap="round"/></svg>',
  labor: '<svg viewBox="0 0 24 24"><path d="M8 14l6-6 3 3-6 6H8v-3z" fill="#ffe0b2"/><circle cx="16.5" cy="7.5" r="2.2" fill="none" stroke="#ffe0b2" stroke-width="1.8"/></svg>',
  youth: '<svg viewBox="0 0 24 24"><path d="M12 4l1.6 5.2H19l-4.3 3.1 1.6 5.2L12 14.4 7.7 17.5l1.6-5.2L5 9.2h5.4z" fill="#fff8e1"/></svg>',
  children: '<svg viewBox="0 0 24 24"><path d="M12 4c2.4 2.6 6 4.2 6 7.4A6 6 0 0 1 6 11.4C6 8.2 9.6 6.6 12 4z" fill="#b3e5fc"/><path d="M12 15v5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
  party: '<svg viewBox="0 0 24 24"><path d="M12 3.4l2.2 6.6H21l-5.4 3.9 2.1 6.5L12 16.6 6.3 20.4l2.1-6.5L3 10h6.8z" fill="#ffe082"/></svg>',
  army: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3.2v5.2c0 5.2-3.5 8.8-8 9.8-4.5-1-8-4.6-8-9.8V6.2z" fill="#a5d6a7"/><path d="M12 8l1.1 3.2H16l-2.5 1.8.9 3-2.4-1.7-2.4 1.7.9-3L8 11.2h2.9z" fill="#1b5e20"/></svg>',
  teacher: '<svg viewBox="0 0 24 24"><path d="M12 5c2.6 0 4.6 1.2 4.6 3.2 0 2.4-2.2 3.3-4.6 4.6-2.4-1.3-4.6-2.2-4.6-4.6C7.4 6.2 9.4 5 12 5z" fill="#ffcc80"/><rect x="11.2" y="13.2" width="1.6" height="6.2" rx="0.6" fill="#ffe0b2"/></svg>',
  national: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="10" rx="1.2" fill="#ffcdd2"/><path d="M8.4 7.2l.4 1.2h1.3l-1 0.8.4 1.2-1.1-.8-1.1.8.4-1.2-1-.8h1.3z" fill="#ffe082"/><path d="M7 15.2v4.2" stroke="#ffe082" stroke-width="1.8" stroke-linecap="round"/></svg>',
  christmas: '<svg viewBox="0 0 24 24"><path d="M12 4l4.8 6.4H15l4 5.4H5L9 10.4H7.2z" fill="#a5d6a7"/><rect x="11" y="16" width="2" height="3.4" fill="#ffe0b2"/><circle cx="12" cy="9" r="0.9" fill="#ef9a9a"/></svg>',
  spring: '<svg viewBox="0 0 24 24"><path d="M8 7h8a3 3 0 0 1 3 3v2H5v-2a3 3 0 0 1 3-3z" fill="#ffe082"/><rect x="6.4" y="12" width="11.2" height="6.4" rx="1.4" fill="#ffcdd2"/><path d="M12 7v11.4" stroke="#c62828" stroke-width="1.4"/></svg>',
  lantern: '<svg viewBox="0 0 24 24"><path d="M8.2 8.2h7.6c.6 2 .6 5.6 0 7.6H8.2c-.6-2-.6-5.6 0-7.6z" fill="#ffe082"/><path d="M10 6h4v2h-4zM11.2 16v3" stroke="#fff3e0" stroke-width="1.6" stroke-linecap="round"/></svg>',
  dragon: '<svg viewBox="0 0 24 24"><path d="M12 5l7 14H5z" fill="#c8e6c9"/><path d="M12 9.2l4.2 8.4H7.8z" fill="#81c784"/><path d="M12 5v14" stroke="#2e7d32" stroke-width="1.2"/></svg>',
  qixi: '<svg viewBox="0 0 24 24"><path d="M8.4 12.8s-3.4-2.1-3.4-4.4A1.9 1.9 0 0 1 8.4 6.8 1.9 1.9 0 0 1 11.8 8.4C11.8 10.7 8.4 12.8 8.4 12.8z" fill="#f8bbd0"/><path d="M15.6 12.8s-3.4-2.1-3.4-4.4A1.9 1.9 0 0 1 15.6 6.8 1.9 1.9 0 0 1 19 8.4C19 10.7 15.6 12.8 15.6 12.8z" fill="#e1bee7"/><path d="M8.8 14.6l6.4 4.2M15.2 14.6l-6.4 4.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
  midautumn: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#f3d39a"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#c48a3a" stroke-width="1.2"/><path d="M12 7.4c1.6 1.2 2.6 2.6 2.6 4.6S13.6 15.4 12 16.6C10.4 15.4 9.4 14 9.4 12S10.4 8.6 12 7.4z" fill="#e8b86a"/><circle cx="12" cy="12" r="1.6" fill="#c48a3a"/><path d="M12 8.2v7.6M8.2 12h7.6" stroke="#c48a3a" stroke-width="0.8"/></svg>',
  chongyang: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.2" fill="#ffe0b2"/><path d="M12 4.5l1.1 4.2 4.2-1.1-1.1 4.2 4.2 1.1-4.2 1.1 1.1 4.2-4.2-1.1-1.1 4.2-1.1-4.2-4.2 1.1 1.1-4.2-4.2-1.1 4.2-1.1-1.1-4.2 4.2 1.1z" fill="#ffcc80"/></svg>',
  qingming: '<svg viewBox="0 0 24 24"><path d="M12 4c3.4 3.6 7 6.2 7 11A7 7 0 0 1 5 15c0-4.8 3.6-7.4 7-11z" fill="#dcedc8"/><path d="M12 10v10" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  eve: '<svg viewBox="0 0 24 24"><rect x="10.2" y="8" width="3.6" height="10" rx="1.2" fill="#ffcdd2"/><path d="M12 4.6v3.2M9.4 6.4l1.8 1.6M14.6 6.4l-1.8 1.6" stroke="#ffe082" stroke-width="1.6" stroke-linecap="round"/></svg>',
  "term-xiaohan": '<svg viewBox="0 0 24 24"><path d="M12 5l2.2 5 5.2.4-4 3.4 1.2 5.2L12 16.2 7.4 19l1.2-5.2-4-3.4 5.2-.4z" fill="none" stroke="#bbdefb" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.2" fill="#e3f2fd"/></svg>',
  "term-dahan": '<svg viewBox="0 0 24 24"><path d="M12 4v16M6.2 7.4l11.6 9.2M17.8 7.4 6.2 16.6" stroke="#e3f2fd" stroke-width="1.6" stroke-linecap="round"/><path d="M12 8.2l1.4 3.2 3.4.2-2.6 2.2.8 3.4L12 15.4 8.8 17.2l.8-3.4-2.6-2.2 3.4-.2z" fill="#90caf9"/></svg>',
  "term-lichun": '<svg viewBox="0 0 24 24"><path d="M12 20V11" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M12 12c-2.6-2.2-5.2-1.4-6.2.6 2.4.2 4.4 1.6 6.2 4.2 1.8-2.6 3.8-4 6.2-4.2-1-2-3.6-2.8-6.2-.6z" fill="#c8e6c9"/></svg>',
  "term-yushui": '<svg viewBox="0 0 24 24"><path d="M8 7.2c1.4-2.4 4-2.4 4 0C12 9.8 8 13.6 8 13.6S4 9.8 4 7.2c0-2.4 2.6-2.4 4 0z" fill="#81d4fa"/><path d="M16.2 9.2c1.1-1.9 3.2-1.9 3.2 0 0 2.1-3.2 5.1-3.2 5.1s-3.2-3-3.2-5.1c0-1.9 2.1-1.9 3.2 0z" fill="#b3e5fc"/></svg>',
  "term-jingzhe": '<svg viewBox="0 0 24 24"><path d="M13.2 4 8 12.2h4.2L9.6 20 18 10.4h-4.4z" fill="#ffe082"/><circle cx="7.2" cy="17.6" r="1.6" fill="#c8e6c9"/><path d="M8.8 17.2c1.4-.2 2.4.4 2.8 1.4" stroke="#c8e6c9" stroke-width="1.3" stroke-linecap="round"/></svg>',
  "term-chunfen": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.2" fill="#ffe082"/><path d="M12 4.8v14.4A7.2 7.2 0 0 1 12 4.8z" fill="#37474f"/></svg>',
  "term-qingmingqi": '<svg viewBox="0 0 24 24"><path d="M7 19c2.4-5.4 5.2-8.2 9.6-10.2" fill="none" stroke="#dcedc8" stroke-width="1.6" stroke-linecap="round"/><path d="M11.2 10.4c1.8-1.2 3.6-1.6 5.6-1.6M10 13.4c1.6-.8 3.2-1.2 5-1.2M9.2 16.2c1.4-.6 2.8-.8 4.4-.8" stroke="#aed581" stroke-width="1.4" stroke-linecap="round"/></svg>',
  "term-guyu": '<svg viewBox="0 0 24 24"><path d="M8 18V8.2M12 18V7M16 18V8.2" stroke="#c8e6c9" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="7" r="1.5" fill="#ffe082"/><circle cx="12" cy="5.8" r="1.6" fill="#ffe082"/><circle cx="16" cy="7" r="1.5" fill="#ffe082"/><path d="M19.2 12.2c.7-1.2 2-1.2 2 0 0 1.3-2 3.2-2 3.2s-2-1.9-2-3.2c0-1.2 1.3-1.2 2 0z" fill="#81d4fa"/></svg>',
  "term-lixia": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.2" fill="#ffe082"/><path d="M12 5.2c1.6 2 3.4 3.2 5.4 3.4-2 1.2-3.4 3-3.8 5.4-1-2.2-2.8-3.8-5.2-4.4 2.2-.8 3.8-2.4 3.6-4.4z" fill="#ef9a9a"/><path d="M12 5.2c-1.6 2-3.4 3.2-5.4 3.4 2 1.2 3.4 3 3.8 5.4 1-2.2 2.8-3.8 5.2-4.4-2.2-.8-3.8-2.4-3.6-4.4z" fill="#f8bbd0"/></svg>',
  "term-xiaoman": '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="4.4" ry="6.4" fill="#ffe082"/><path d="M12 6.2v11.6M9.2 9.2h5.6M9.2 12h5.6M9.4 14.8h5.2" stroke="#c48a3a" stroke-width="1.1"/><path d="M12 18.6v2.2" stroke="#c8e6c9" stroke-width="1.5" stroke-linecap="round"/></svg>',
  "term-mangzhong": '<svg viewBox="0 0 24 24"><path d="M7.2 18.6 12 5.4l4.8 13.2" fill="none" stroke="#c8e6c9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 5.4 9 3.6M12 5.4l3-1.8M12 5.4 7.6 4.4M12 5.4l4.4-1" stroke="#ffe082" stroke-width="1.4" stroke-linecap="round"/></svg>',
  "term-xiazhi": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="#ffe082"/><path d="M12 2.8v2.6M12 18.6V21.2M2.8 12h2.6M18.6 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M5.2 18.8l1.9-1.9M16.9 7.1l1.9-1.9" stroke="#ffecb3" stroke-width="1.7" stroke-linecap="round"/></svg>',
  "term-xiaoshu": '<svg viewBox="0 0 24 24"><circle cx="12" cy="9.2" r="3.4" fill="#ffe082"/><path d="M7 16.2c1.4 1.4 2.8 1.4 4.2 0M12.8 16.2c1.4 1.4 2.8 1.4 4.2 0M7 19c1.4 1.4 2.8 1.4 4.2 0M12.8 19c1.4 1.4 2.8 1.4 4.2 0" fill="none" stroke="#ffcc80" stroke-width="1.5" stroke-linecap="round"/></svg>',
  "term-dashu": '<svg viewBox="0 0 24 24"><circle cx="9.2" cy="9.2" r="3.6" fill="#ffcc80"/><path d="M16.4 6.4v11.2c2.4 0 3.6-1.6 3.6-3.6S18.8 10.4 16.4 10.4" fill="none" stroke="#ef9a9a" stroke-width="1.7" stroke-linecap="round"/><path d="M16.4 14.8h3.2" stroke="#ef9a9a" stroke-width="1.5" stroke-linecap="round"/></svg>',
  "term-liqiu": '<svg viewBox="0 0 24 24"><path d="M12 5.2c3.4 1.2 6.4 4.2 6.6 8.2-2.2-.2-4.2.8-5.8 2.6-1.2-2.4-3.2-4.2-6.2-4.8 1.8-2.8 3.4-5 5.4-6z" fill="#ffcc80"/><path d="M12.4 14.2 9.6 20" stroke="#fff3e0" stroke-width="1.5" stroke-linecap="round"/></svg>',
  "term-chushu": '<svg viewBox="0 0 24 24"><path d="M4 16.6c2.8-1.6 5.4-2.2 8-2.2s5.2.6 8 2.2" fill="none" stroke="#ffcc80" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="10.4" r="3.4" fill="#ffe082"/><path d="M6.2 16.2h11.6" stroke="#ef9a9a" stroke-width="1.5" stroke-linecap="round"/></svg>',
  "term-bailu": '<svg viewBox="0 0 24 24"><path d="M5.6 8.4c4.2-1.2 8.6-.4 12.8 2.2" fill="none" stroke="#c8e6c9" stroke-width="1.6" stroke-linecap="round"/><path d="M14.6 8.8c1.4-2.4 4.2-2.4 4.2 0 0 2.6-4.2 6.4-4.2 6.4s-4.2-3.8-4.2-6.4c0-2.4 2.8-2.4 4.2 0z" fill="#e3f2fd"/></svg>',
  "term-qiufen": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.2" fill="#ffcc80"/><path d="M12 4.8v14.4A7.2 7.2 0 0 1 12 4.8z" fill="#5d4037"/></svg>',
  "term-hanlu": '<svg viewBox="0 0 24 24"><path d="M12 5.2c1.8-1.6 4.6-.6 4.8 1.8.2 2.4-2.4 4.2-4.8 6.8-2.4-2.6-5-4.4-4.8-6.8.2-2.4 3-3.4 4.8-1.8z" fill="#b3e5fc"/><path d="M8.2 16.6h7.6M9.6 19h4.8" stroke="#90caf9" stroke-width="1.5" stroke-linecap="round"/></svg>',
  "term-shuangjiang": '<svg viewBox="0 0 24 24"><path d="M6 16.8h12M7.6 19h8.8" stroke="#e3f2fd" stroke-width="1.5" stroke-linecap="round"/><path d="M8 8.2 12 4.4 16 8.2 12 12z" fill="#bbdefb"/><path d="M12 12v4.4" stroke="#90caf9" stroke-width="1.5" stroke-linecap="round"/><circle cx="7.2" cy="12.4" r="1.1" fill="#e3f2fd"/><circle cx="16.8" cy="12.4" r="1.1" fill="#e3f2fd"/></svg>',
  "term-lidong": '<svg viewBox="0 0 24 24"><path d="M12 20V9" stroke="#ffe0b2" stroke-width="1.7" stroke-linecap="round"/><path d="M12 10.2 7.2 6.4M12 11.6l5-3.4M12 13.4 8 16" stroke="#b0bec5" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="7.2" r="1.6" fill="#eceff1"/></svg>',
  "term-xiaoxue": '<svg viewBox="0 0 24 24"><path d="M9 6.4v6.4M6.4 8.2l5.2 3M11.6 8.2l-5.2 3" stroke="#e3f2fd" stroke-width="1.4" stroke-linecap="round"/><path d="M16.2 12.2v6.4M13.6 14l5.2 3M18.8 14l-5.2 3" stroke="#bbdefb" stroke-width="1.4" stroke-linecap="round"/></svg>',
  "term-daxue": '<svg viewBox="0 0 24 24"><path d="M12 3.6v16.8M5.6 7.2l12.8 9.6M18.4 7.2 5.6 16.8" stroke="#e3f2fd" stroke-width="1.7" stroke-linecap="round"/><circle cx="8.2" cy="6.4" r="1.2" fill="#bbdefb"/><circle cx="16.4" cy="18.2" r="1.2" fill="#bbdefb"/></svg>',
  "term-dongzhi": '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.2" r="6.4" fill="#ffe082"/><path d="M4.8 10.2c2.2-3.6 5.4-5.2 9.4-5.2 2.6 0 4.8.8 6.4 2.2C18.4 4.8 15.4 3.4 12 3.4 7.2 3.4 4 6.4 4 10.8c0 .8.2 1.6.8 2.4z" fill="#1a237e"/></svg>'
};

function lunarData(year) {
  return LUNAR_INFO[year - 2000] || 0;
}

function lunarLeapMonth(year) {
  return lunarData(year) & 0xf;
}

function lunarLeapDays(year) {
  if (!lunarLeapMonth(year)) return 0;
  return lunarData(year) & 0x10000 ? 30 : 29;
}

function lunarMonthDays(year, month) {
  return lunarData(year) & (0x10000 >> month) ? 30 : 29;
}

function lunarYearDays(year) {
  let sum = 348;
  const data = lunarData(year);
  for (let bit = 0x8000; bit > 0x8; bit >>= 1) {
    if (data & bit) sum += 1;
  }
  return sum + lunarLeapDays(year);
}

function lunarToSolar(year, month, day) {
  if (year < 2000 || year > 2040) return null;
  let offset = 0;
  for (let y = 2000; y < year; y += 1) offset += lunarYearDays(y);
  const leap = lunarLeapMonth(year);
  for (let m = 1; m < month; m += 1) {
    offset += lunarMonthDays(year, m);
    if (leap === m) offset += lunarLeapDays(year);
  }
  offset += day - 1;
  return new Date(LUNAR_BASE.getFullYear(), LUNAR_BASE.getMonth(), LUNAR_BASE.getDate() + offset);
}

const LUNAR_MONTHS = ["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "冬", "腊"];
const LUNAR_DAYS = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"];

function solarToLunar(date) {
  const solar = startOfLocalDay(date);
  const base = startOfLocalDay(LUNAR_BASE);
  let offset = Math.round((solar - base) / 86400000);
  if (offset < 0) return null;
  let year = 2000;
  while (year <= 2040) {
    const days = lunarYearDays(year);
    if (offset < days) break;
    offset -= days;
    year += 1;
  }
  if (year > 2040) return null;
  const leap = lunarLeapMonth(year);
  let month = 1;
  let isLeap = false;
  while (month <= 12) {
    const monthDays = lunarMonthDays(year, month);
    if (offset < monthDays) break;
    offset -= monthDays;
    if (leap === month) {
      const leapDays = lunarLeapDays(year);
      if (offset < leapDays) {
        isLeap = true;
        break;
      }
      offset -= leapDays;
    }
    month += 1;
  }
  return { year, month, day: offset + 1, isLeap };
}

function lunarText(info) {
  if (!info) return "";
  if (info.day === 1) return `${info.isLeap ? "闰" : ""}${LUNAR_MONTHS[info.month - 1]}月`;
  return LUNAR_DAYS[info.day - 1] || "";
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function holidayMapForRange(start, end) {
  const map = {};
  const years = new Set([start.getFullYear(), end.getFullYear(), start.getFullYear() - 1, end.getFullYear() + 1]);
  years.forEach((year) => {
    HOLIDAY_DEFS.forEach((def) => {
      const date = holidayDate(def, year);
      if (!date) return;
      const key = dateKey(date);
      if (!map[key]) map[key] = [];
      if (!map[key].includes(def.name)) map[key].push(def.name);
    });
  });
  return map;
}

const SOLAR_TERM_INFO = [
  0, 21208, 42467, 63836, 85337, 107014, 128867, 150921,
  173149, 195551, 218072, 240693, 263343, 285989, 308563,
  331033, 353350, 375494, 397447, 419210, 440795, 462224,
  483532, 504758
];

function solarTermDate(year, index) {
  const stamp = 31556925974.7 * (year - 1900) + SOLAR_TERM_INFO[index] * 60000 + Date.UTC(1900, 0, 6, 2, 5);
  const china = new Date(stamp + 8 * 3600000);
  return new Date(china.getUTCFullYear(), china.getUTCMonth(), china.getUTCDate());
}

function qingmingDate(year) {
  return solarTermDate(year, 6);
}

function holidayDate(def, year) {
  if (def.type === "solar") return new Date(year, def.month - 1, def.day);
  if (def.type === "lunar") return lunarToSolar(year, def.month, def.day);
  if (def.type === "qingming") return qingmingDate(year);
  if (def.type === "term") return solarTermDate(year, def.term);
  if (def.type === "eve") {
    const spring = lunarToSolar(year, 1, 1);
    if (!spring) return null;
    return new Date(spring.getFullYear(), spring.getMonth(), spring.getDate() - 1);
  }
  return null;
}

function startOfLocalDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysUntil(date, today) {
  return Math.round((startOfLocalDay(date) - startOfLocalDay(today)) / 86400000);
}

function holidayCountLabel(days) {
  if (days === 0) return "今天";
  if (days === 1) return "明天";
  if (days === 2) return "后天";
  return `${days}天后`;
}

function holidayRecord(def, date, today) {
  return {
    name: def.name,
    theme: def.theme,
    desc: def.desc,
    date,
    days: daysUntil(date, today),
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    weekday: date.getDay()
  };
}

function collectHolidays(today, yearCount) {
  const items = [];
  for (let offset = 0; offset < yearCount; offset += 1) {
    const year = today.getFullYear() + offset;
    HOLIDAY_DEFS.forEach((def) => {
      const date = holidayDate(def, year);
      if (!date) return;
      const item = holidayRecord(def, date, today);
      if (item.days < 0) return;
      items.push(item);
    });
  }
  items.sort((a, b) => a.days - b.days || a.name.localeCompare(b.name, "zh"));
  const unique = [];
  items.forEach((item) => {
    if (unique.some((seen) => seen.name === item.name && seen.days === item.days)) return;
    unique.push(item);
  });
  return unique;
}

function upcomingHolidays(today = new Date(), count = 3) {
  return collectHolidays(today, 2).slice(0, count);
}

function weekdayName(weekday) {
  return ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"][weekday] || "";
}

function formatHolidayFullDate(item) {
  return `${item.year}年${item.month}月${item.day}日 ${weekdayName(item.weekday)}`;
}

function renderHolidays() {
  if (!holidayList) return;
  const items = upcomingHolidays();
  holidayList.innerHTML = items.map((item) => `
    <li class="holiday-item theme-${item.theme}${item.days === 0 ? " today" : ""}">
      <span class="holiday-mark">${HOLIDAY_MARKS[item.theme] || ""}</span>
      <span class="holiday-body">
        <span class="holiday-name">${escapeHtml(item.name)}</span>
        <span class="holiday-date">${item.month}月${item.day}日</span>
      </span>
      <span class="holiday-count">${holidayCountLabel(item.days)}</span>
    </li>
  `).join("");
}

function renderHolidayPreview() {
  const list = document.getElementById("holiday-preview-list");
  if (!list) return;
  const items = collectHolidays(new Date(), 4);
  const end = new Date();
  end.setFullYear(end.getFullYear() + 3);
  const filtered = items.filter((item) => item.date <= end);
  list.innerHTML = filtered.map((item) => `
    <li class="holiday-preview-item holiday-item theme-${item.theme}">
      <span class="holiday-mark">${HOLIDAY_MARKS[item.theme] || ""}</span>
      <div class="holiday-preview-copy">
        <div class="holiday-preview-title">
          <span class="holiday-preview-name">${escapeHtml(item.name)}</span>
          <span class="holiday-preview-date">${formatHolidayFullDate(item)} ${holidayCountLabel(item.days)}</span>
        </div>
        <p class="holiday-preview-desc">${escapeHtml(item.desc || "")}</p>
      </div>
    </li>
  `).join("");
}

function bindHolidayPreview() {
  const previewBtn = document.getElementById("holiday-preview");
  const dialog = document.getElementById("holiday-dialog");
  const closeBtn = document.getElementById("holiday-preview-close");
  if (!previewBtn || !dialog) return;
  previewBtn.addEventListener("click", () => {
    trackModule("holiday");
    renderHolidayPreview();
    dialog.showModal();
  });
  closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function bindHolidayMin() {
  const widget = document.getElementById("holiday-widget");
  const minBtn = document.getElementById("holiday-min");
  const expandBtn = document.getElementById("holiday-expand");
  const head = widget && widget.querySelector(".holiday-head");
  if (!widget || !minBtn) return;
  const SNAP = 36;
  let collapsing = false;
  let drag = null;
  let lastToggle = 0;

  const point = (event) => {
    const touch = (event.touches && event.touches[0]) || (event.changedTouches && event.changedTouches[0]);
    if (touch) return { x: touch.clientX, y: touch.clientY };
    return { x: event.clientX, y: event.clientY };
  };

  const savePos = () => {
    try {
      localStorage.setItem("nav-holiday-pos", JSON.stringify({
        side: widget.classList.contains("is-left") ? "left" : "right",
        collapsed: widget.classList.contains("is-collapsed"),
        top: widget.style.top || "",
        left: widget.style.left || "",
        right: widget.style.right || ""
      }));
    } catch (error) {}
  };

  const applySide = (side) => {
    widget.classList.toggle("is-left", side === "left");
    widget.style.bottom = "auto";
    if (side === "left") {
      widget.style.left = "0px";
      widget.style.right = "auto";
    } else {
      widget.style.left = "auto";
      widget.style.right = "0px";
    }
  };

  const unlockIfAway = () => {
    if (collapsing || drag || widget.matches(":hover")) return;
    widget.classList.remove("is-locked");
  };

  const setCollapsed = (collapsed, side) => {
    const nextSide = side || (widget.classList.contains("is-left") ? "left" : "right");
    if (collapsed) {
      collapsing = true;
      widget.style.height = `${widget.offsetHeight}px`;
      applySide(nextSide);
      widget.classList.add("is-collapsed", "is-locked");
      minBtn.blur();
      minBtn.setAttribute("aria-label", "展开");
      minBtn.setAttribute("title", "展开");
      if (expandBtn) expandBtn.hidden = false;
    } else {
      collapsing = false;
      applySide(nextSide);
      widget.classList.remove("is-collapsed", "is-locked", "is-dragging");
      widget.style.height = "";
      minBtn.setAttribute("aria-label", "最小化");
      minBtn.setAttribute("title", "最小化");
      if (expandBtn) expandBtn.hidden = true;
    }
    lastToggle = Date.now();
    savePos();
  };

  const nearestSide = () => {
    const rect = widget.getBoundingClientRect();
    return rect.left <= window.innerWidth - rect.right ? "left" : "right";
  };

  try {
    const saved = JSON.parse(localStorage.getItem("nav-holiday-pos") || "null");
    if (saved) {
      if (saved.top) {
        widget.style.top = saved.top;
        widget.style.bottom = "auto";
      }
      applySide(saved.side === "left" ? "left" : "right");
      if (saved.collapsed) setCollapsed(true);
    }
  } catch (error) {}

  const collapseNow = () => {
    const rect = widget.getBoundingClientRect();
    widget.style.top = `${rect.top}px`;
    setCollapsed(true, nearestSide());
  };

  const toggleCollapsed = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (Date.now() - lastToggle < 280) return;
    if (widget.classList.contains("is-collapsed")) setCollapsed(false);
    else collapseNow();
  };

  minBtn.addEventListener("click", toggleCollapsed);
  minBtn.addEventListener("touchend", (event) => {
    if (drag && drag.moved) return;
    toggleCollapsed(event);
  }, { passive: false });
  if (expandBtn) {
    expandBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setCollapsed(false);
    });
    expandBtn.addEventListener("touchend", (event) => {
      if (drag && drag.moved) return;
      event.preventDefault();
      event.stopPropagation();
      setCollapsed(false);
    }, { passive: false });
  }

  const beginMove = (pt) => {
    if (!drag || drag.started) return;
    const rect = widget.getBoundingClientRect();
    drag.started = true;
    drag.dx = pt.x - rect.left;
    drag.dy = pt.y - rect.top;
    collapsing = false;
    widget.classList.add("is-dragging");
    widget.classList.remove("is-collapsed", "is-locked");
    widget.style.height = "";
    widget.style.left = `${rect.left}px`;
    widget.style.top = `${rect.top}px`;
    widget.style.right = "auto";
    widget.style.bottom = "auto";
    if (expandBtn) expandBtn.hidden = true;
  };

  const onMove = (event) => {
    if (!drag) return;
    const pt = point(event);
    if (Math.abs(pt.x - drag.startX) > 8 || Math.abs(pt.y - drag.startY) > 8) {
      drag.moved = true;
      beginMove(pt);
    }
    if (!drag.started) return;
    event.preventDefault();
    const maxX = Math.max(0, window.innerWidth - widget.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - widget.offsetHeight);
    const x = Math.min(Math.max(0, pt.x - drag.dx), maxX);
    const y = Math.min(Math.max(0, pt.y - drag.dy), maxY);
    widget.style.left = `${x}px`;
    widget.style.top = `${y}px`;
    widget.style.right = "auto";
    widget.style.bottom = "auto";
  };

  const stopListen = () => {
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onUp);
    document.removeEventListener("touchmove", onMove);
    document.removeEventListener("touchend", onUp);
    document.removeEventListener("touchcancel", onUp);
  };

  const onUp = (event) => {
    if (!drag) return;
    widget.classList.remove("is-dragging");
    const wasCollapsed = drag.fromCollapsed;
    const moved = drag.moved;
    const rect = widget.getBoundingClientRect();
    const leftDist = rect.left;
    const rightDist = window.innerWidth - rect.right;
    if (!moved && wasCollapsed) {
      setCollapsed(false);
    } else if (moved && (leftDist <= SNAP || rightDist <= SNAP)) {
      const side = leftDist <= rightDist ? "left" : "right";
      widget.style.top = `${rect.top}px`;
      setCollapsed(true, side);
    } else if (moved) {
      widget.classList.toggle("is-left", nearestSide() === "left");
      savePos();
    }
    drag = null;
    stopListen();
    if (event && event.cancelable && moved) event.preventDefault();
  };

  const startDrag = (event) => {
    if (event.type === "mousedown" && event.button !== 0) return;
    if (event.target.closest("button") && !event.target.closest("#holiday-expand")) return;
    const pt = point(event);
    drag = {
      startX: pt.x,
      startY: pt.y,
      dx: 0,
      dy: 0,
      moved: false,
      started: false,
      fromCollapsed: widget.classList.contains("is-collapsed")
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onUp, { passive: false });
    document.addEventListener("touchcancel", onUp);
  };

  if (head) {
    head.addEventListener("mousedown", startDrag);
    head.addEventListener("touchstart", startDrag, { passive: true });
  }
  widget.addEventListener("mousedown", (event) => {
    if (!widget.classList.contains("is-collapsed")) return;
    startDrag(event);
  });
  widget.addEventListener("touchstart", (event) => {
    if (!widget.classList.contains("is-collapsed")) return;
    startDrag(event);
  }, { passive: true });
  widget.addEventListener("mouseleave", unlockIfAway);
  widget.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "transform") return;
    collapsing = false;
    unlockIfAway();
  });
}

renderHolidays();
bindHolidayPreview();
bindHolidayMin();

const todoToggle = document.getElementById("todo-toggle");
const todoCount = document.getElementById("todo-count");
const todoDialog = document.getElementById("todo-dialog");
const todoList = document.getElementById("todo-list");
const todoClose = document.getElementById("todo-close");
const calendarToggle = document.getElementById("calendar-toggle");
const calendarDialog = document.getElementById("calendar-dialog");
const calendarClose = document.getElementById("calendar-close");
const calTitle = document.getElementById("cal-title");
const calPrev = document.getElementById("cal-prev");
const calNext = document.getElementById("cal-next");
const calWeekdays = document.getElementById("cal-weekdays");
const calGrid = document.getElementById("cal-grid");
const calDetail = document.getElementById("cal-detail");
const calForm = document.getElementById("cal-form");
const calFormTitle = document.getElementById("cal-form-title");
const calFormDate = document.getElementById("cal-form-date");
const calFormTime = document.getElementById("cal-form-time");
const calFormType = document.getElementById("cal-form-type");
const calFormDuration = document.getElementById("cal-form-duration");
const calFormRepeats = document.getElementById("cal-form-repeats");
const calDurationWrap = document.getElementById("cal-duration-wrap");
const calDurationHint = document.getElementById("cal-duration-hint");
const calFormName = document.getElementById("cal-form-name");
const calFormMessage = document.getElementById("cal-form-message");
const calFormError = document.getElementById("cal-form-error");
const calFormCancel = document.getElementById("cal-form-cancel");
const calFormSave = document.getElementById("cal-form-save");
const calCheckinBtn = document.getElementById("cal-checkin-btn");
const calCheckinStatus = document.getElementById("cal-checkin-status");
const calPoints = document.getElementById("cal-points");
const scheduleToast = document.getElementById("schedule-toast");

let calendarMonth = startOfLocalDay(new Date());
calendarMonth.setDate(1);
let selectedDate = startOfLocalDay(new Date());
let schedules = [];
let checkinDays = new Set();
let checkinPoints = 0;
let checkinBusy = false;
let checkinToday = "";
const firedScheduleIds = new Set();
let toastTimer = 0;
let calClockTimer = 0;
let lastCountdownTick = 0;
let editingScheduleId = null;

function parseDateKey(key) {
  const [y, m, d] = String(key || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

async function loadSchedules() {
  const response = await fetch("/api/schedules");
  if (!response.ok) throw new Error("schedules failed");
  const payload = await response.json();
  schedules = (payload.schedules || []).map(normalizeSchedule);
  updateTodoBadge();
}

async function saveSchedules() {
  const response = await fetch("/api/schedules", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ schedules })
  });
  if (!response.ok) throw new Error("save schedules failed");
  const payload = await response.json();
  schedules = (payload.schedules || []).map(normalizeSchedule);
  updateTodoBadge();
}

function clampNumber(value, low, high, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(low, Math.min(high, Math.round(number)));
}

function normalizeSchedule(item) {
  return {
    ...item,
    duration: clampNumber(item.duration, 1, 120, 3),
    repeats: clampNumber(item.repeats, 1, 30, 3),
    done: Boolean(item.done)
  };
}

function schedulesOn(date) {
  const key = dateKey(date);
  return schedules.filter((item) => item.date === key).sort((a, b) => a.time.localeCompare(b.time));
}

function pendingSchedules() {
  return schedules
    .filter((item) => scheduleStatus(item) === "pending")
    .sort((a, b) => {
      const left = `${a.date} ${a.time}`;
      const right = `${b.date} ${b.time}`;
      return left.localeCompare(right);
    });
}

function checkinTodayKey() {
  return checkinToday || dateKey(new Date());
}

function todayNeedsCheckin() {
  return !checkinDays.has(checkinTodayKey());
}

function todoItemCount() {
  return pendingSchedules().length + (todayNeedsCheckin() ? 1 : 0);
}

function updateTodoBadge() {
  if (!todoCount) return;
  const count = todoItemCount();
  todoCount.textContent = String(count);
  todoCount.hidden = false;
  if (todoToggle) todoToggle.title = count ? `待办 ${count}` : "待办";
}

function renderTodoList() {
  if (!todoList) return;
  const items = pendingSchedules();
  const rows = [];
  if (todayNeedsCheckin()) {
    rows.push(`
      <li class="todo-item is-checkin">
        <strong>今日签到</strong>
        <span>今天还没有签到，完成后可获得 1 积分</span>
        <button type="button" class="btn primary todo-checkin-btn" id="todo-checkin-btn">立即签到 +1</button>
      </li>
    `);
  }
  items.forEach((item) => {
    const count = countdownLabel(item);
    const kind = item.type === "broadcast" ? "播报" : "闹钟";
    rows.push(`
      <li class="todo-item">
        <strong>${escapeHtml(item.date)} ${escapeHtml(item.time)} ${kind} ${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.message || "无备注")} · ${item.repeats}遍${count ? ` · ${count}` : ""}</span>
      </li>
    `);
  });
  if (!rows.length) {
    todoList.innerHTML = `<li class="todo-empty">暂时没有待办事项。</li>`;
    return;
  }
  todoList.innerHTML = rows.join("");
  const checkinBtn = document.getElementById("todo-checkin-btn");
  if (checkinBtn) {
    checkinBtn.disabled = checkinBusy;
    checkinBtn.addEventListener("click", async () => {
      const parts = checkinTodayKey().split("-").map(Number);
      if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
        selectedDate = new Date(parts[0], parts[1] - 1, parts[2]);
      } else {
        selectedDate = startOfLocalDay(new Date());
      }
      await doCheckin();
      updateTodoBadge();
      renderTodoList();
    });
  }
}

function showScheduleToast(html) {
  if (!scheduleToast) return;
  scheduleToast.innerHTML = html;
  scheduleToast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    scheduleToast.hidden = true;
  }, 12000);
}

function speakText(text, cancel = true) {
  if (!window.speechSynthesis || !text) return Promise.resolve();
  return new Promise((resolve) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-CN";
    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    if (cancel) window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  });
}

function playAlarmTone(seconds = 0.7) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + Math.max(0.4, Math.min(seconds, 2)));
  } catch (error) {}
}

function spokenClock(date = new Date()) {
  return `现在是${date.getHours()}点${String(date.getMinutes()).padStart(2, "0")}分`;
}

function itemStart(item) {
  const date = parseDateKey(item.date);
  return scheduleDateTime(date, item.time);
}

function itemEnd(item) {
  const start = itemStart(item);
  if (!start) return null;
  const minutes = item.type === "alarm" ? clampNumber(item.duration, 1, 120, 3) : 1;
  return new Date(start.getTime() + minutes * 60000);
}

function scheduleStatus(item, now = new Date()) {
  if (item.done) return "done";
  const start = itemStart(item);
  const end = itemEnd(item);
  if (!start || !end) return "expired";
  if (now < start) return "pending";
  if (now <= end) return "running";
  return "expired";
}

function statusLabel(status) {
  if (status === "pending") return "未开始";
  if (status === "running") return "进行中";
  if (status === "done") return "已完成";
  return "已过期";
}

function dayCompletion(events) {
  const total = events.length;
  if (!total) return "";
  const done = events.filter((item) => item.done).length;
  const rate = Math.round((done / total) * 100);
  return `完成率 ${done}/${total}（${rate}%）`;
}

function countdownLabel(item, now = new Date()) {
  const start = itemStart(item);
  if (!start) return "";
  const remain = start.getTime() - now.getTime();
  if (remain <= 0) return "";
  const totalSec = Math.ceil(remain / 1000);
  if (totalSec <= 60) return `${totalSec}秒后开始`;
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  if (hours > 0) return `${hours}时${minutes}分后开始`;
  return `${minutes}分后开始`;
}

function addMinutes(time, minutes) {
  const date = scheduleDateTime(selectedDate || new Date(), time);
  if (!date) return "--";
  date.setMinutes(date.getMinutes() + minutes);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function updateDurationHint() {
  if (!calDurationHint || !calFormTime) return;
  const duration = clampNumber(calFormDuration?.value, 1, 120, 3);
  const start = calFormTime.value || defaultScheduleTime(selectedDate);
  calDurationHint.textContent = `结束时间：${addMinutes(start, duration)}`;
}

function updateFormTypeFields() {
  const alarm = calFormType.value === "alarm";
  if (calDurationWrap) calDurationWrap.hidden = !alarm;
  if (calDurationHint) calDurationHint.hidden = !alarm;
  if (alarm) updateDurationHint();
}

async function speakRepeated(text, repeats) {
  const times = clampNumber(repeats, 1, 30, 3);
  for (let i = 0; i < times; i += 1) {
    await speakText(text, i === 0);
  }
}

function fireSchedule(item) {
  if (item.done || firedScheduleIds.has(item.id)) return;
  firedScheduleIds.add(item.id);
  const title = escapeHtml(item.title);
  const message = escapeHtml(item.message || "");
  const repeats = clampNumber(item.repeats, 1, 30, 3);
  if (item.type === "broadcast") {
    showScheduleToast(`<strong>播报：${title}</strong>${message ? `<div>${message}</div>` : ""}`);
    speakRepeated(`${spokenClock()}。${item.title}。${item.message || ""}`, repeats);
    return;
  }
  showScheduleToast(`<strong>闹钟：${title}</strong>${message ? `<div>${message}</div>` : ""}`);
  playAlarmTone(1);
  speakRepeated(`闹钟时间到。${spokenClock()}。${item.title}。${item.message || ""}`, repeats);
}

function checkSchedules() {
  const now = new Date();
  schedules.forEach((item) => {
    const status = scheduleStatus(item, now);
    if (status === "expired") {
      firedScheduleIds.add(item.id);
      return;
    }
    if (status === "running") fireSchedule(item);
  });
  const prev = Number(todoCount?.textContent || 0);
  updateTodoBadge();
  if (todoDialog?.open && todoItemCount() !== prev) renderTodoList();
}

function hideCalForm() {
  if (!calForm) return;
  calForm.hidden = true;
  editingScheduleId = null;
  if (calFormSave) calFormSave.textContent = "保存日程";
  if (calFormError) {
    calFormError.hidden = true;
    calFormError.textContent = "";
  }
}

function nextMinuteValue() {
  const now = new Date(Date.now() + 60000);
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function scheduleDateTime(date, time) {
  const [hour, minute] = String(time || "").split(":").map(Number);
  if (!date || Number.isNaN(hour) || Number.isNaN(minute)) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute, 0, 0);
}

function isFutureSchedule(date, time) {
  const when = scheduleDateTime(date, time);
  return Boolean(when && when.getTime() > Date.now());
}

function isPastDay(date) {
  return startOfLocalDay(date) < startOfLocalDay(new Date());
}

function defaultScheduleTime(date) {
  if (dateKey(date) === dateKey(new Date())) return nextMinuteValue();
  return "09:00";
}

function showCalForm(date, item) {
  if (!calForm) return;
  selectedDate = startOfLocalDay(date);
  if (isPastDay(selectedDate)) {
    hideCalForm();
    renderCalDetail();
    return;
  }
  if (item && scheduleStatus(item) !== "pending") {
    hideCalForm();
    renderCalDetail();
    return;
  }
  calForm.hidden = false;
  calFormDate.value = dateKey(selectedDate);
  calFormTime.min = dateKey(selectedDate) === dateKey(new Date()) ? nextMinuteValue() : "";
  if (item) {
    editingScheduleId = item.id;
    calFormTitle.textContent = `修改日程 ${dateKey(selectedDate)}`;
    calFormTime.value = item.time;
    calFormType.value = item.type === "broadcast" ? "broadcast" : "alarm";
    if (calFormDuration) calFormDuration.value = String(clampNumber(item.duration, 1, 120, 3));
    if (calFormRepeats) calFormRepeats.value = String(clampNumber(item.repeats, 1, 30, 3));
    calFormName.value = item.title || "";
    calFormMessage.value = item.message || "";
    if (calFormSave) calFormSave.textContent = "保存日程";
  } else {
    editingScheduleId = null;
    calFormTitle.textContent = `添加日程 ${dateKey(selectedDate)}`;
    calFormTime.value = defaultScheduleTime(selectedDate);
    calFormType.value = "alarm";
    if (calFormDuration) calFormDuration.value = "3";
    if (calFormRepeats) calFormRepeats.value = "3";
    calFormName.value = "";
    calFormMessage.value = "";
    if (calFormSave) calFormSave.textContent = "保存日程";
  }
  updateFormTypeFields();
  if (calFormError) {
    calFormError.hidden = true;
    calFormError.textContent = "";
  }
  calFormName.focus();
}

function renderCalDetail() {
  if (!calDetail) return;
  const lunar = solarToLunar(selectedDate);
  const holidays = holidayMapForRange(selectedDate, selectedDate)[dateKey(selectedDate)] || [];
  const events = schedulesOn(selectedDate);
  const lunarLabel = lunar
    ? `${lunar.year}年农历${lunar.isLeap ? "闰" : ""}${LUNAR_MONTHS[lunar.month - 1]}月${LUNAR_DAYS[lunar.day - 1]}`
    : "农历超出可显示范围";
  const completion = dayCompletion(events);
  calDetail.innerHTML = `
    <h3>${dateKey(selectedDate)} ${weekdayName(selectedDate.getDay())}</h3>
    <p>${lunarLabel}${holidays.length ? ` · ${holidays.join("、")}` : ""}</p>
    ${completion ? `<p class="cal-rate">${completion}</p>` : ""}
    ${events.length ? `<ul class="cal-event-list">${events.map((item) => {
      const status = scheduleStatus(item);
      const count = countdownLabel(item);
      const end = itemEnd(item);
      const endText = item.type === "alarm" && end ? ` 至 ${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}` : "";
      const started = status === "running" || status === "expired";
      return `
      <li class="cal-event${item.done ? " is-done" : ""}">
        <div class="cal-event-copy">
          <strong>${item.time}${endText} ${item.type === "broadcast" ? "播报" : "闹钟"} ${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.message || "无备注")} · ${item.repeats}遍</span>
          <span class="cal-event-status ${status}">${statusLabel(status)}${count ? ` · <span data-countdown="${escapeHtml(item.id)}">${count}</span>` : ""}</span>
        </div>
        <div class="cal-event-actions">
          ${status === "pending" ? `<button type="button" class="cal-event-edit" data-id="${escapeHtml(item.id)}">修改</button>` : ""}
          ${started ? `<button type="button" class="cal-event-done" data-id="${escapeHtml(item.id)}">已完成</button>` : ""}
          <button type="button" class="cal-event-del" data-id="${escapeHtml(item.id)}">删除</button>
        </div>
      </li>`;
    }).join("")}</ul>` : `<p>这一天还没有日程。</p>`}
    ${isPastDay(selectedDate) ? `<p>过去的时间不能添加日程。</p>` : `<button type="button" class="btn primary cal-add-btn" id="cal-add-btn">添加日程</button>`}
  `;
  calDetail.querySelectorAll(".cal-event-edit").forEach((button) => {
    button.addEventListener("click", () => {
      const item = schedules.find((entry) => entry.id === button.dataset.id);
      if (!item || scheduleStatus(item) !== "pending") return;
      showCalForm(selectedDate, item);
    });
  });
  calDetail.querySelectorAll(".cal-event-done").forEach((button) => {
    button.addEventListener("click", async () => {
      const item = schedules.find((entry) => entry.id === button.dataset.id);
      if (!item || item.done) return;
      const status = scheduleStatus(item);
      if (status === "pending") return;
      item.done = true;
      firedScheduleIds.add(item.id);
      await saveSchedules();
      renderCalendar();
    });
  });
  calDetail.querySelectorAll(".cal-event-del").forEach((button) => {
    button.addEventListener("click", async () => {
      schedules = schedules.filter((item) => item.id !== button.dataset.id);
      await saveSchedules();
      renderCalendar();
    });
  });
  const addBtn = document.getElementById("cal-add-btn");
  if (addBtn) addBtn.addEventListener("click", () => showCalForm(selectedDate));
}

function renderCalendar() {
  if (!calGrid || !calTitle) return;
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  calTitle.textContent = `${year}年${month + 1}月`;
  if (calWeekdays && !calWeekdays.children.length) {
    calWeekdays.innerHTML = ["日", "一", "二", "三", "四", "五", "六"].map((name) => `<span>${name}</span>`).join("");
  }
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 41);
  const holidays = holidayMapForRange(start, end);
  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selectedDate);
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const key = dateKey(date);
    const lunar = solarToLunar(date);
    const names = holidays[key] || [];
    const dayCount = schedules.filter((item) => item.date === key).length;
    const classes = ["cal-cell"];
    if (date.getMonth() !== month) classes.push("muted");
    if (key === todayKey) classes.push("today");
    if (key === selectedKey) classes.push("selected");
    if (checkinDays.has(key)) classes.push("checked");
    if (names.length) classes.push("holiday");
    cells.push(`
      <button type="button" class="${classes.join(" ")}" data-date="${key}" title="${dayCount ? `${dayCount}个日程` : ""}">
        <span class="cal-solar">${date.getDate()}</span>
        <span class="cal-lunar">${lunarText(lunar)}</span>
        ${names[0] ? `<span class="cal-holiday-name">${names[0]}</span>` : ""}
        ${dayCount ? `<span class="cal-dot"></span><span class="cal-event-count">${dayCount}个日程</span>` : ""}
      </button>
    `);
  }
  calGrid.innerHTML = cells.join("");
  renderCheckin();
  renderCalDetail();
}

function applyCalSelection(key) {
  const date = parseDateKey(key);
  if (!date) return false;
  selectedDate = date;
  calGrid.querySelectorAll(".cal-cell").forEach((cell) => {
    cell.classList.toggle("selected", cell.dataset.date === key);
  });
  renderCheckin();
  renderCalDetail();
  return true;
}

function cellFromEvent(event) {
  return event.target.closest(".cal-cell");
}

let lastCalClick = { key: "", at: 0 };

function bindTodo() {
  if (!todoToggle || !todoDialog) return;
  todoToggle.addEventListener("click", async () => {
    trackModule("todo");
    try {
      await Promise.all([loadSchedules(), loadCheckins()]);
    } catch (error) {}
    renderTodoList();
    todoDialog.showModal();
  });
  if (todoClose) todoClose.addEventListener("click", () => todoDialog.close());
  todoDialog.addEventListener("click", (event) => {
    if (event.target === todoDialog) todoDialog.close();
  });
}

function renderCheckin() {
  const todayKey = checkinTodayKey();
  const selectedKey = dateKey(selectedDate);
  const isToday = selectedKey === todayKey;
  const checkedSelected = checkinDays.has(selectedKey);
  if (calPoints) calPoints.textContent = String(checkinPoints);
  if (calCheckinStatus) {
    if (checkedSelected) {
      calCheckinStatus.textContent = isToday ? "今日已签到" : "当天已签到";
    } else if (!isToday) {
      calCheckinStatus.textContent = "只有当天可以签到";
    } else {
      calCheckinStatus.textContent = "今日未签到";
    }
    calCheckinStatus.classList.toggle("is-done", checkedSelected);
    calCheckinStatus.classList.toggle("is-blocked", !checkedSelected && !isToday);
  }
  if (calCheckinBtn) {
    calCheckinBtn.disabled = checkedSelected || !isToday || checkinBusy;
    if (checkedSelected) calCheckinBtn.textContent = "已签到";
    else if (!isToday) calCheckinBtn.textContent = "不可签到";
    else calCheckinBtn.textContent = checkinBusy ? "签到中..." : "签到 +1";
  }
}

function applyCheckinState(data) {
  if (!data || !Array.isArray(data.days)) return;
  checkinDays = new Set(data.days);
  checkinPoints = Number(data.points) || data.days.length;
  if (data.today) checkinToday = data.today;
  renderCheckin();
}

async function loadCheckins() {
  try {
    const response = await fetch("/api/checkin", { cache: "no-store" });
    if (!response.ok) throw new Error("bad status");
    applyCheckinState(await response.json());
  } catch (error) {
    console.warn("checkin load failed", error);
  }
}

async function doCheckin() {
  const todayKey = checkinTodayKey();
  if (dateKey(selectedDate) !== todayKey) {
    if (calCheckinStatus) calCheckinStatus.textContent = "只有当天可以签到";
    return;
  }
  if (checkinBusy || checkinDays.has(todayKey)) return;
  checkinBusy = true;
  renderCheckin();
  try {
    const response = await fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day: todayKey })
    });
    if (!response.ok) {
      let message = "签到失败，请稍后重试";
      try {
        const err = await response.json();
        if (err && err.error === "only today can check in") message = "只有当天可以签到";
      } catch (parseError) {}
      throw new Error(message);
    }
    const data = await response.json();
    applyCheckinState(data);
    if (data && data.created) trackModule("checkin");
    renderCalendar();
    updateTodoBadge();
    if (todoDialog?.open) renderTodoList();
  } catch (error) {
    if (calCheckinStatus) calCheckinStatus.textContent = error.message || "签到失败，请确认服务已启动";
  } finally {
    checkinBusy = false;
    renderCheckin();
  }
}

function bindCalendar() {
  if (!calendarToggle || !calendarDialog) return;
  calendarToggle.addEventListener("click", async () => {
    trackModule("calendar");
    calendarMonth = startOfLocalDay(new Date());
    calendarMonth.setDate(1);
    selectedDate = startOfLocalDay(new Date());
    hideCalForm();
    try {
      await Promise.all([loadSchedules(), loadCheckins()]);
    } catch (error) {}
    renderCalendar();
    calendarDialog.showModal();
  });
  calendarClose.addEventListener("click", () => calendarDialog.close());
  calendarDialog.addEventListener("click", (event) => {
    if (event.target === calendarDialog) calendarDialog.close();
  });
  calPrev.addEventListener("click", () => {
    calendarMonth.setMonth(calendarMonth.getMonth() - 1);
    hideCalForm();
    renderCalendar();
  });
  calNext.addEventListener("click", () => {
    calendarMonth.setMonth(calendarMonth.getMonth() + 1);
    hideCalForm();
    renderCalendar();
  });
  calGrid.addEventListener("click", (event) => {
    const cell = cellFromEvent(event);
    if (!cell) return;
    event.preventDefault();
    const key = cell.dataset.date;
    const now = Date.now();
    const isDouble = lastCalClick.key === key && now - lastCalClick.at < 500;
    lastCalClick = { key, at: now };
    if (!applyCalSelection(key)) return;
    if (isDouble) {
      if (isPastDay(selectedDate)) hideCalForm();
      else showCalForm(selectedDate);
    } else {
      hideCalForm();
    }
  });
  calFormType.addEventListener("change", updateFormTypeFields);
  calFormTime.addEventListener("input", updateDurationHint);
  calFormDuration.addEventListener("input", updateDurationHint);
  calFormCancel.addEventListener("click", hideCalForm);
  if (calCheckinBtn) calCheckinBtn.addEventListener("click", doCheckin);
  calForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = calFormName.value.trim();
    const time = calFormTime.value;
    const duration = clampNumber(calFormDuration.value, 1, 120, 3);
    const repeats = clampNumber(calFormRepeats.value, 1, 30, 3);
    if (!title || !time) {
      calFormError.hidden = false;
      calFormError.textContent = "请填写标题和时间。";
      return;
    }
    if (!isFutureSchedule(selectedDate, time)) {
      calFormError.hidden = false;
      calFormError.textContent = "只能设置为未来的时间。";
      return;
    }
    if (calFormType.value === "alarm" && (duration < 1 || duration > 120)) {
      calFormError.hidden = false;
      calFormError.textContent = "闹钟持续时长为 1 到 120 分钟。";
      return;
    }
    if (repeats < 1 || repeats > 30) {
      calFormError.hidden = false;
      calFormError.textContent = "重复遍数为 1 到 30 遍。";
      return;
    }
    const payload = {
      date: dateKey(selectedDate),
      time,
      type: calFormType.value,
      title,
      message: calFormMessage.value.trim(),
      duration: calFormType.value === "alarm" ? duration : 1,
      repeats
    };
    if (editingScheduleId) {
      const existing = schedules.find((entry) => entry.id === editingScheduleId);
      if (!existing || scheduleStatus(existing) !== "pending") {
        calFormError.hidden = false;
        calFormError.textContent = "只能修改还未开始的日程。";
        return;
      }
      Object.assign(existing, payload);
    } else {
      schedules.push({
        id: `s${Date.now()}`,
        ...payload,
        done: false
      });
    }
    try {
      await saveSchedules();
      hideCalForm();
      renderCalendar();
    } catch (error) {
      calFormError.hidden = false;
      calFormError.textContent = "保存失败，请稍后重试。";
    }
  });
  Promise.all([loadSchedules(), loadCheckins()]).then(() => {
    updateTodoBadge();
    checkSchedules();
  }).catch(() => {});
  setInterval(checkSchedules, 15000);
  startCalClock();
}

function refreshCountdowns() {
  if (!calendarDialog?.open) return;
  const now = new Date();
  const nearMinute = schedules.some((item) => {
    const start = itemStart(item);
    return start && start - now > 0 && start - now <= 60000;
  });
  const shouldTick = nearMinute || now.getSeconds() % 30 === 0 || now.getTime() - lastCountdownTick >= 30000;
  if (!shouldTick) return;
  lastCountdownTick = now.getTime();
  calDetail.querySelectorAll("[data-countdown]").forEach((node) => {
    const item = schedules.find((entry) => entry.id === node.dataset.countdown);
    if (!item) return;
    const label = countdownLabel(item, now);
    const status = scheduleStatus(item, now);
    node.textContent = label;
    const badge = node.closest(".cal-event-status");
    if (badge) {
      badge.className = `cal-event-status ${status}`;
      badge.innerHTML = `${statusLabel(status)}${label ? ` · <span data-countdown="${item.id}">${label}</span>` : ""}`;
    }
  });
}

function startCalClock() {
  if (calClockTimer) return;
  calClockTimer = setInterval(() => {
    checkSchedules();
    refreshCountdowns();
  }, 1000);
}

const musicToggle = document.getElementById("music-toggle");
const musicDialog = document.getElementById("music-dialog");
const musicInput = document.getElementById("music-input");
const musicPick = document.getElementById("music-pick");
const musicListEl = document.getElementById("music-list");
const musicEmpty = document.getElementById("music-empty");
const musicNoMatch = document.getElementById("music-no-match");
const musicSearch = document.getElementById("music-search");
const musicError = document.getElementById("music-error");
const musicPlayer = document.getElementById("music-player");
const musicNowName = document.getElementById("music-now-name");
const musicNowTime = document.getElementById("music-now-time");
const musicSeek = document.getElementById("music-seek");
const musicPlayBtn = document.getElementById("music-play");
const musicPrevBtn = document.getElementById("music-prev");
const musicNextBtn = document.getElementById("music-next");
const musicLoopBtn = document.getElementById("music-loop");
const musicVolume = document.getElementById("music-volume");
const musicClear = document.getElementById("music-clear");
const musicClose = document.getElementById("music-close");
const musicClonePanel = document.getElementById("music-clone");
const musicCloneSrcName = document.getElementById("music-clone-src-name");
const musicCloneSrcLyrics = document.getElementById("music-clone-src-lyrics");
const musicCloneName = document.getElementById("music-clone-name");
const musicCloneLyrics = document.getElementById("music-clone-lyrics");
const musicCloneCancel = document.getElementById("music-clone-cancel");
const musicCloneRun = document.getElementById("music-clone-run");
const musicCloneStatus = document.getElementById("music-clone-status");
const musicLyricsPanel = document.getElementById("music-lyrics");
const musicLyricsName = document.getElementById("music-lyrics-name");
const musicLyricsText = document.getElementById("music-lyrics-text");
const musicLyricsTools = document.getElementById("music-lyrics-tools");
const musicLyricsExtract = document.getElementById("music-lyrics-extract");
const musicLyricsSearch = document.getElementById("music-lyrics-search");
const musicLyricsCancel = document.getElementById("music-lyrics-cancel");
const musicLyricsSave = document.getElementById("music-lyrics-save");
const musicLyricsStatus = document.getElementById("music-lyrics-status");

const MUSIC_DB_NAME = "nav-music";
const MUSIC_STORE = "tracks";
let musicTracks = [];
let musicIndex = -1;
let musicMode = "list";
let musicAudio = null;
let musicSession = null;
let lastListenPost = 0;
let musicFilter = "";
let musicCloneIndex = -1;
let musicCloneBusy = false;
let musicLyricsIndex = -1;
let musicLyricsBusy = false;

function decodeId3Payload(bytes, encoding) {
  if (!bytes || !bytes.length) return "";
  let text = "";
  try {
    if (encoding === 0) text = new TextDecoder("windows-1252").decode(bytes);
    else if (encoding === 1) text = new TextDecoder("utf-16").decode(bytes);
    else if (encoding === 2) text = new TextDecoder("utf-16be").decode(bytes);
    else text = new TextDecoder("utf-8").decode(bytes);
  } catch (error) {
    return "";
  }
  return text.replace(/\0/g, "\n").replace(/\n+$/g, "").trim();
}

function decodeId3Text(bytes) {
  if (!bytes || !bytes.length) return "";
  return decodeId3Payload(bytes.subarray(1), bytes[0]).replace(/\n/g, " ").trim();
}

function skipId3Terminated(bytes, offset, encoding) {
  if (encoding === 1 || encoding === 2) {
    while (offset + 1 < bytes.length && (bytes[offset] || bytes[offset + 1])) offset += 2;
    return offset + 2;
  }
  while (offset < bytes.length && bytes[offset]) offset += 1;
  return offset + 1;
}

function decodeId3Lyrics(bytes, version) {
  if (!bytes || bytes.length < 4) return "";
  const encoding = bytes[0];
  let offset = version === 2 ? 1 : 4;
  if (offset >= bytes.length) return "";
  offset = skipId3Terminated(bytes, offset, encoding);
  return decodeId3Payload(bytes.subarray(Math.min(offset, bytes.length)), encoding);
}

function deunsync(bytes) {
  const out = new Uint8Array(bytes.length);
  let j = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    out[j++] = bytes[i];
    if (bytes[i] === 0xff && bytes[i + 1] === 0x00) i += 1;
  }
  return out.subarray(0, j);
}

async function readMusicTags(file) {
  const result = { title: "", artist: "", lyrics: "" };
  try {
    const head = new Uint8Array(await file.slice(0, 10).arrayBuffer());
    if (head[0] !== 0x49 || head[1] !== 0x44 || head[2] !== 0x33) return result;
    const version = head[3];
    const flags = head[5];
    const size = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9];
    if (size <= 0) return result;
    let tag = new Uint8Array(await file.slice(10, 10 + size).arrayBuffer());
    if (flags & 0x80) tag = deunsync(tag);
    const idLen = version === 2 ? 3 : 4;
    const headerLen = version === 2 ? 6 : 10;
    let offset = 0;
    while (offset + headerLen <= tag.length) {
      let id = "";
      for (let i = 0; i < idLen; i += 1) id += String.fromCharCode(tag[offset + i]);
      if (!/^[A-Z0-9]+$/.test(id)) break;
      let frameSize;
      if (version === 2) {
        frameSize = (tag[offset + 3] << 16) | (tag[offset + 4] << 8) | tag[offset + 5];
      } else if (version === 4) {
        frameSize = (tag[offset + 4] << 21) | (tag[offset + 5] << 14) | (tag[offset + 6] << 7) | tag[offset + 7];
      } else {
        frameSize = (tag[offset + 4] << 24) | (tag[offset + 5] << 16) | (tag[offset + 6] << 8) | tag[offset + 7];
      }
      if (frameSize <= 0 || offset + headerLen + frameSize > tag.length) break;
      const frameBody = tag.subarray(offset + headerLen, offset + headerLen + frameSize);
      if (id === "TIT2" || id === "TT2") result.title = decodeId3Text(frameBody);
      else if (id === "TPE1" || id === "TP1") result.artist = decodeId3Text(frameBody);
      else if ((id === "USLT" || id === "ULT") && !result.lyrics) result.lyrics = decodeId3Lyrics(frameBody, version);
      else if ((id === "SYLT" || id === "SLT") && !result.lyrics) result.lyrics = decodeId3Lyrics(frameBody, version);
      offset += headerLen + frameSize;
      if (result.title && result.artist && result.lyrics) break;
    }
  } catch (error) {
    return result;
  }
  return result;
}

function parseMusicFilename(filename) {
  const base = String(filename || "").replace(/\.[^.]+$/, "").trim();
  const parts = base.split(/\s+-\s+/);
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() || base };
  }
  return { artist: "", title: base };
}

function musicDisplayName(track) {
  const title = track.title || track.name || "音乐";
  return track.artist ? `${title} - ${track.artist}` : title;
}

function postMusicEvent(id, index, percent) {
  const track = musicTracks[index];
  if (!track) return Promise.resolve(null);
  const title = track.title || track.name || "音乐";
  const artist = track.artist || "";
  const body = {
    day: localDay(),
    time: localTime(),
    at: new Date().toISOString(),
    kind: "music",
    key: `music::${artist}::${title}`.toLowerCase(),
    name: title,
    artist,
    percent
  };
  if (id) body.id = id;
  return fetch("/api/usage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify(body)
  }).then((response) => (response.ok ? response.json() : null)).catch((error) => {
    console.warn("music track failed", error);
    return null;
  });
}

function currentListenPercent(completed) {
  if (completed) return 100;
  if (!musicSession) return 0;
  const duration = musicAudio && Number.isFinite(musicAudio.duration) ? musicAudio.duration : 0;
  if (duration <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((musicSession.listened / duration) * 100)));
}

function createListenRecord() {
  if (!musicSession || musicSession.id) return;
  const index = musicSession.index;
  postMusicEvent(null, index, currentListenPercent(false)).then((data) => {
    if (data && typeof data.id === "number" && musicSession && musicSession.index === index) {
      musicSession.id = data.id;
    }
  });
}

function maybeUpdateListenRecord() {
  if (!musicSession || !musicSession.id) return;
  const now = Date.now();
  if (now - lastListenPost < 5000) return;
  lastListenPost = now;
  postMusicEvent(musicSession.id, musicSession.index, currentListenPercent(false));
}

function finalizeListenSession(completed) {
  const session = musicSession;
  musicSession = null;
  if (!session) return;
  const track = musicTracks[session.index];
  if (!track) return;
  const duration = musicAudio && Number.isFinite(musicAudio.duration) ? musicAudio.duration : 0;
  const percent = completed ? 100 : (duration > 0 ? Math.max(0, Math.min(100, Math.round((session.listened / duration) * 100))) : 0);
  if (session.id) {
    postMusicEvent(session.id, session.index, percent);
  } else if (completed || session.listened >= 3) {
    postMusicEvent(null, session.index, percent);
  }
}

function startListenSession(index) {
  musicSession = {
    id: null,
    index,
    listened: 0,
    lastTime: musicAudio ? musicAudio.currentTime : 0
  };
}

function musicFormatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function openMusicDb() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("当前浏览器不支持本地音乐存储"));
      return;
    }
    const request = indexedDB.open(MUSIC_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MUSIC_STORE)) {
        db.createObjectStore(MUSIC_STORE, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function musicDbOp(mode, run) {
  const db = await openMusicDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MUSIC_STORE, mode);
    const request = run(tx.objectStore(MUSIC_STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function showMusicError(message) {
  if (!musicError) return;
  if (message) {
    musicError.textContent = message;
    musicError.hidden = false;
  } else {
    musicError.hidden = true;
  }
}

function setFunPlaying() {
  const funToggle = document.getElementById("fun-toggle");
  if (!funToggle) return;
  const musicOn = Boolean(musicAudio) && !musicAudio.paused;
  const videoOn = Boolean(videoEl) && !videoEl.paused;
  funToggle.classList.toggle("is-playing", musicOn || videoOn || bookSpeaking);
}

function setMusicIcon() {
  if (musicToggle) musicToggle.classList.toggle("is-playing", Boolean(musicAudio) && !musicAudio.paused);
  setFunPlaying();
}

function setPlayButton(playing) {
  if (musicPlayBtn) {
    musicPlayBtn.classList.toggle("is-playing", playing);
    musicPlayBtn.setAttribute("aria-label", playing ? "暂停" : "播放");
  }
  setMusicIcon();
}

function updateMusicProgress() {
  if (!musicAudio) return;
  if (!musicAudio.paused && musicIndex >= 0) {
    if (!musicSession || musicSession.index !== musicIndex) startListenSession(musicIndex);
    const now = musicAudio.currentTime;
    const delta = now - musicSession.lastTime;
    if (delta > 0 && delta <= 1.5) musicSession.listened += delta;
    musicSession.lastTime = now;
    maybeUpdateListenRecord();
  }
  if (!musicSeek) return;
  const duration = musicAudio.duration;
  if (Number.isFinite(duration) && duration > 0) {
    musicSeek.value = String(Math.round((musicAudio.currentTime / duration) * 1000));
    if (musicNowTime) musicNowTime.textContent = `${musicFormatTime(musicAudio.currentTime)} / ${musicFormatTime(duration)}`;
  } else {
    musicSeek.value = "0";
    if (musicNowTime) musicNowTime.textContent = `${musicFormatTime(musicAudio.currentTime)} / 0:00`;
  }
}

function renderMusicList() {
  if (!musicListEl) return;
  musicListEl.innerHTML = "";
  const query = musicFilter.trim().toLowerCase();
  let shown = 0;
  musicTracks.forEach((track, index) => {
    const label = musicDisplayName(track);
    if (query && !label.toLowerCase().includes(query)) return;
    shown += 1;
    const li = document.createElement("li");
    li.className = "music-item" + (index === musicIndex ? " is-current" : "");
    const nameEl = document.createElement("span");
    nameEl.className = "music-item-name";
    nameEl.textContent = label;
    nameEl.title = label;
    nameEl.addEventListener("click", () => playMusic(index, true));
    const actions = document.createElement("span");
    actions.className = "music-item-actions";
    const lyricsBtn = document.createElement("button");
    lyricsBtn.type = "button";
    lyricsBtn.className = "music-item-lyrics";
    lyricsBtn.textContent = "歌词";
    lyricsBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      openMusicLyrics(index);
    });
    const cloneBtn = document.createElement("button");
    cloneBtn.type = "button";
    cloneBtn.className = "music-item-clone";
    cloneBtn.textContent = "制作同款";
    cloneBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      openMusicClone(index);
    });
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "music-item-del";
    delBtn.textContent = "移除";
    delBtn.addEventListener("click", () => removeMusicTrack(index));
    actions.append(lyricsBtn, cloneBtn, delBtn);
    li.append(nameEl, actions);
    musicListEl.appendChild(li);
  });
  if (musicEmpty) musicEmpty.hidden = musicTracks.length > 0;
  if (musicNoMatch) musicNoMatch.hidden = !(musicTracks.length > 0 && shown === 0);
  if (musicPlayer) musicPlayer.hidden = musicTracks.length === 0;
}

function playMusic(index, autoplay = true) {
  if (!musicAudio || index < 0 || index >= musicTracks.length) return;
  if (musicSession) finalizeListenSession(false);
  showMusicError("");
  const track = musicTracks[index];
  musicIndex = index;
  musicAudio.src = track.url;
  musicAudio.load();
  startListenSession(index);
  createListenRecord();
  if (musicNowName) musicNowName.textContent = musicDisplayName(track);
  updateMusicProgress();
  renderMusicList();
  if (autoplay) {
    musicAudio.play().catch(() => {
      showMusicError("无法播放该音乐，请检查文件格式");
      setPlayButton(false);
    });
  }
}

function stepMusic(delta) {
  if (!musicTracks.length) return;
  const base = musicIndex < 0 ? (delta > 0 ? -1 : 0) : musicIndex;
  const next = (base + delta + musicTracks.length) % musicTracks.length;
  playMusic(next, true);
}

function handleMusicEnded() {
  const finishedIndex = musicIndex;
  finalizeListenSession(true);
  if (musicMode === "one" && finishedIndex >= 0) {
    playMusic(finishedIndex, true);
    return;
  }
  stepMusic(1);
}

function ensureMusicAudio() {
  if (musicAudio) return;
  musicAudio = new Audio();
  musicAudio.preload = "metadata";
  musicAudio.volume = musicVolume ? Number(musicVolume.value) : 0.8;
  musicAudio.addEventListener("timeupdate", updateMusicProgress);
  musicAudio.addEventListener("loadedmetadata", updateMusicProgress);
  musicAudio.addEventListener("play", () => {
    if (musicIndex >= 0 && (!musicSession || musicSession.index !== musicIndex)) startListenSession(musicIndex);
    createListenRecord();
    setPlayButton(true);
  });
  musicAudio.addEventListener("pause", () => {
    if (musicSession && musicSession.id) {
      lastListenPost = Date.now();
      postMusicEvent(musicSession.id, musicSession.index, currentListenPercent(false));
    }
    setPlayButton(false);
  });
  musicAudio.addEventListener("ended", handleMusicEnded);
  musicAudio.addEventListener("error", () => {
    if (musicAudio && musicAudio.getAttribute("src")) {
      showMusicError("无法播放该音乐，请检查文件格式");
      setPlayButton(false);
    }
  });
}

function updateMusicModeButton() {
  if (!musicLoopBtn) return;
  if (musicMode === "one") {
    musicLoopBtn.textContent = "单曲循环";
    musicLoopBtn.title = "循环模式：单曲循环";
  } else {
    musicLoopBtn.textContent = "列表循环";
    musicLoopBtn.title = "循环模式：列表循环";
  }
}

function cycleMusicMode() {
  musicMode = musicMode === "one" ? "list" : "one";
  try {
    localStorage.setItem("nav-music-mode", musicMode);
  } catch (error) {}
  updateMusicModeButton();
}

async function loadMusicLibrary() {
  try {
    const records = await musicDbOp("readonly", (store) => store.getAll());
    musicTracks = (records || []).map((record) => ({
      id: record.id,
      name: record.name,
      title: record.title || "",
      artist: record.artist || "",
      lyrics: record.lyrics || "",
      url: URL.createObjectURL(record.blob)
    }));
    showMusicError("");
  } catch (error) {
    musicTracks = [];
    showMusicError("读取本地音乐失败，本次可重新选择文件");
  }
  renderMusicList();
}

async function addMusicFiles(fileList) {
  const files = Array.from(fileList || []).filter((file) => file && file.type && file.type.startsWith("audio/"));
  if (!files.length) {
    showMusicError("请选择音频文件");
    return;
  }
  showMusicError("");
  for (const file of files) {
    try {
      const tags = await readMusicTags(file);
      let title = tags.title;
      let artist = tags.artist;
      if (!title) {
        const guess = parseMusicFilename(file.name);
        title = guess.title;
        if (!artist) artist = guess.artist;
      }
      const lyrics = tags.lyrics || "";
      const id = await musicDbOp("readwrite", (store) => store.add({
        name: file.name,
        blob: file,
        title,
        artist,
        lyrics
      }));
      musicTracks.push({ id, name: file.name, title, artist, lyrics, url: URL.createObjectURL(file) });
    } catch (error) {
      showMusicError("保存音乐失败");
    }
  }
  renderMusicList();
}

async function removeMusicTrack(index) {
  const track = musicTracks[index];
  if (!track) return;
  if (index === musicIndex) finalizeListenSession(false);
  try {
    await musicDbOp("readwrite", (store) => store.delete(track.id));
  } catch (error) {}
  URL.revokeObjectURL(track.url);
  const wasCurrent = index === musicIndex;
  musicTracks.splice(index, 1);
  if (wasCurrent) {
    if (musicAudio) {
      musicAudio.pause();
      musicAudio.removeAttribute("src");
    }
    musicIndex = -1;
    if (musicNowName) musicNowName.textContent = "未播放";
    if (musicNowTime) musicNowTime.textContent = "0:00 / 0:00";
    setPlayButton(false);
  } else if (index < musicIndex) {
    musicIndex -= 1;
  }
  if (index === musicCloneIndex) closeMusicClone();
  else if (index < musicCloneIndex) musicCloneIndex -= 1;
  if (index === musicLyricsIndex) closeMusicLyrics();
  else if (index < musicLyricsIndex) musicLyricsIndex -= 1;
  renderMusicList();
}

async function clearMusicLibrary() {
  if (!musicTracks.length) return;
  const ok = await confirmAction("清空音乐列表", "确定清空全部本地音乐吗？此操作不可恢复。", "确认清空");
  if (!ok) return;
  trackModule("music-clear");
  finalizeListenSession(false);
  try {
    await musicDbOp("readwrite", (store) => store.clear());
  } catch (error) {}
  musicTracks.forEach((track) => URL.revokeObjectURL(track.url));
  musicTracks = [];
  musicIndex = -1;
  closeMusicClone();
  closeMusicLyrics();
  if (musicAudio) {
    musicAudio.pause();
    musicAudio.removeAttribute("src");
  }
  if (musicNowName) musicNowName.textContent = "未播放";
  if (musicNowTime) musicNowTime.textContent = "0:00 / 0:00";
  setPlayButton(false);
  renderMusicList();
}

function toggleMusicPlay() {
  if (!musicAudio || !musicTracks.length) return;
  if (musicIndex < 0) {
    playMusic(0, true);
    return;
  }
  if (musicAudio.paused) {
    musicAudio.play().catch(() => showMusicError("无法播放该音乐，请检查文件格式"));
  } else {
    musicAudio.pause();
  }
}

function makeDialogDraggable(dialog, handle) {
  if (!dialog || !handle) return;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let baseX = 0;
  let baseY = 0;
  const readOffset = () => {
    const match = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(dialog.style.transform || "");
    return match ? { x: parseFloat(match[1]), y: parseFloat(match[2]) } : { x: 0, y: 0 };
  };
  handle.classList.add("dialog-drag-handle");
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (event.target.closest("input, button, a, select, textarea, video")) return;
    const offset = readOffset();
    baseX = offset.x;
    baseY = offset.y;
    startX = event.clientX;
    startY = event.clientY;
    dragging = true;
    handle.setPointerCapture(event.pointerId);
    handle.classList.add("is-dragging");
    event.preventDefault();
  });
  handle.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    dialog.style.transform = `translate(${baseX + dx}px, ${baseY + dy}px)`;
  });
  const stopDrag = (event) => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove("is-dragging");
    try {
      handle.releasePointerCapture(event.pointerId);
    } catch (error) {}
  };
  handle.addEventListener("pointerup", stopDrag);
  handle.addEventListener("pointercancel", stopDrag);
  dialog.addEventListener("close", () => {
    dialog.style.transform = "";
  });
}

function setMusicCloneStatus(message) {
  if (!musicCloneStatus) return;
  if (message) {
    musicCloneStatus.textContent = message;
    musicCloneStatus.hidden = false;
  } else {
    musicCloneStatus.hidden = true;
    musicCloneStatus.textContent = "";
  }
}

function closeMusicClone() {
  musicCloneIndex = -1;
  musicCloneBusy = false;
  if (musicClonePanel) musicClonePanel.hidden = true;
  if (musicCloneName) musicCloneName.value = "";
  if (musicCloneLyrics) musicCloneLyrics.value = "";
  if (musicCloneRun) musicCloneRun.disabled = false;
  setMusicCloneStatus("");
}

function setMusicLyricsStatus(message) {
  if (!musicLyricsStatus) return;
  if (message) {
    musicLyricsStatus.textContent = message;
    musicLyricsStatus.hidden = false;
  } else {
    musicLyricsStatus.hidden = true;
    musicLyricsStatus.textContent = "";
  }
}

function looksLikeLyricsText(text) {
  const value = String(text || "").replace(/\r/g, "").trim();
  if (value.length < 12) return false;
  const lines = value.split("\n").map((line) => line.trim()).filter(Boolean);
  return lines.length >= 2;
}

function isInstrumentalTrack(track) {
  const blob = `${track.title || ""} ${track.name || ""} ${track.artist || ""}`.toLowerCase();
  return /(纯音乐|轻音乐|instrumental|\binstr\b|\bkg\b|karaoke|伴奏|off vocal)/i.test(blob);
}

function setMusicLyricsBusy(busy) {
  musicLyricsBusy = busy;
  [musicLyricsExtract, musicLyricsSearch, musicLyricsSave].forEach((btn) => {
    if (btn) btn.disabled = busy;
  });
}

function closeMusicLyrics() {
  musicLyricsIndex = -1;
  musicLyricsBusy = false;
  if (musicLyricsPanel) musicLyricsPanel.hidden = true;
  if (musicLyricsText) musicLyricsText.value = "";
  if (musicLyricsTools) musicLyricsTools.hidden = false;
  setMusicLyricsBusy(false);
  setMusicLyricsStatus("");
}

function fillMusicLyricsText(text) {
  if (!musicLyricsText) return;
  musicLyricsText.value = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
}

async function openMusicLyrics(index) {
  const track = musicTracks[index];
  if (!track || !musicLyricsPanel) return;
  closeMusicClone();
  musicLyricsIndex = index;
  if (musicLyricsName) musicLyricsName.textContent = musicDisplayName(track);
  fillMusicLyricsText(track.lyrics || "");
  const instrumental = isInstrumentalTrack(track);
  if (musicLyricsTools) musicLyricsTools.hidden = Boolean(track.lyrics) || instrumental;
  musicLyricsPanel.hidden = false;
  if (track.lyrics) setMusicLyricsStatus("");
  else if (instrumental) setMusicLyricsStatus("这首像纯音乐，可直接粘贴歌词后保存");
  else setMusicLyricsStatus("未检测到歌词，可提取、搜索或粘贴后保存");
  musicLyricsPanel.scrollIntoView({ block: "nearest" });
}

async function saveMusicTrackLyrics(index, lyrics) {
  const track = musicTracks[index];
  if (!track) return false;
  const value = String(lyrics || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  try {
    const record = await musicDbOp("readonly", (store) => store.get(track.id));
    if (!record) return false;
    record.lyrics = value;
    await musicDbOp("readwrite", (store) => store.put(record));
    track.lyrics = value;
    if (index === musicCloneIndex && musicCloneSrcLyrics) {
      musicCloneSrcLyrics.textContent = value || "未检测到歌词";
    }
    return true;
  } catch (error) {
    return false;
  }
}

async function extractLyricsFromTrack(track) {
  const blob = await fetch(track.url).then((response) => response.blob());
  const tags = await readMusicTags(blob);
  if (looksLikeLyricsText(tags.lyrics)) return tags.lyrics;
  const head = blob.slice(0, Math.min(blob.size, 512 * 1024));
  const text = await head.text();
  const matches = [];
  const uslt = /USLT[\s\S]{0,80}([\u4e00-\u9fff][\u4e00-\u9fff\s，。！？,.!?\n]{20,})/g;
  let found = uslt.exec(text);
  while (found) {
    matches.push(found[1]);
    found = uslt.exec(text);
  }
  const lrc = text.match(/(\[\d{1,2}:\d{2}(?:\.\d{1,3})?\].+\n?){4,}/);
  if (lrc) {
    const cleaned = lrc[0].replace(/\[(\d{1,2}:\d{2}(?:\.\d{1,3})?)\]/g, "").trim();
    if (looksLikeLyricsText(cleaned)) return cleaned;
  }
  const best = matches.sort((a, b) => b.length - a.length)[0] || "";
  return looksLikeLyricsText(best) ? best.trim() : "";
}

async function runMusicLyricsExtract() {
  if (musicLyricsBusy) return;
  const track = musicTracks[musicLyricsIndex];
  if (!track) {
    setMusicLyricsStatus("请先选择一首音乐");
    return;
  }
  setMusicLyricsBusy(true);
  setMusicLyricsStatus("正在从歌曲文件提取歌词...");
  try {
    const lyrics = await extractLyricsFromTrack(track);
    if (!looksLikeLyricsText(lyrics)) {
      setMusicLyricsStatus("文件里没有歌词，可全网搜索或粘贴后保存");
      return;
    }
    fillMusicLyricsText(lyrics);
    setMusicLyricsStatus("已提取歌词，确认后点保存");
  } catch (error) {
    setMusicLyricsStatus("提取失败，可全网搜索或粘贴歌词");
  } finally {
    setMusicLyricsBusy(false);
  }
}

async function runMusicLyricsSearch() {
  if (musicLyricsBusy) return;
  const track = musicTracks[musicLyricsIndex];
  if (!track) {
    setMusicLyricsStatus("请先选择一首音乐");
    return;
  }
  const title = track.title || parseMusicFilename(track.name).title;
  if (!title) {
    setMusicLyricsStatus("缺少歌曲名，无法搜索");
    return;
  }
  setMusicLyricsBusy(true);
  setMusicLyricsStatus("正在全网搜索歌词...");
  try {
    const query = new URLSearchParams({ title, artist: track.artist || "" });
    const response = await fetch(`/api/lyrics/search?${query.toString()}`);
    const payload = await response.json();
    const lyrics = payload && payload.lyrics ? String(payload.lyrics) : "";
    if (!looksLikeLyricsText(lyrics)) {
      setMusicLyricsStatus("未搜到歌词，可粘贴后保存");
      return;
    }
    fillMusicLyricsText(lyrics);
    setMusicLyricsStatus("已搜到歌词，确认后点保存");
  } catch (error) {
    setMusicLyricsStatus("搜索失败，可粘贴歌词后保存");
  } finally {
    setMusicLyricsBusy(false);
  }
}

async function runMusicLyricsSave() {
  if (musicLyricsBusy) return;
  const track = musicTracks[musicLyricsIndex];
  if (!track) {
    setMusicLyricsStatus("请先选择一首音乐");
    return;
  }
  const lyrics = musicLyricsText ? musicLyricsText.value.trim() : "";
  if (!lyrics) {
    setMusicLyricsStatus("请先粘贴或获取歌词");
    return;
  }
  setMusicLyricsBusy(true);
  setMusicLyricsStatus("正在保存歌词...");
  const ok = await saveMusicTrackLyrics(musicLyricsIndex, lyrics);
  setMusicLyricsBusy(false);
  if (!ok) {
    setMusicLyricsStatus("保存失败，请重试");
    return;
  }
  trackModule("music-lyrics");
  if (musicLyricsTools) musicLyricsTools.hidden = true;
  setMusicLyricsStatus("歌词已保存到本机");
  renderMusicList();
}

async function openMusicClone(index) {
  const track = musicTracks[index];
  if (!track || !musicClonePanel) return;
  closeMusicLyrics();
  musicCloneIndex = index;
  if (musicCloneSrcName) musicCloneSrcName.textContent = musicDisplayName(track);
  let lyrics = track.lyrics || "";
  if (!lyrics) {
    try {
      const blob = await fetch(track.url).then((response) => response.blob());
      const tags = await readMusicTags(blob);
      lyrics = tags.lyrics || "";
      track.lyrics = lyrics;
    } catch (error) {
      lyrics = "";
    }
  }
  if (musicCloneSrcLyrics) musicCloneSrcLyrics.textContent = lyrics || "未检测到歌词";
  if (musicCloneName) musicCloneName.value = "";
  if (musicCloneLyrics) musicCloneLyrics.value = "";
  musicClonePanel.hidden = false;
  setMusicCloneStatus("");
  musicClonePanel.scrollIntoView({ block: "nearest" });
}

function waitTick() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function downmixBuffer(audio) {
  const length = audio.length;
  const out = new Float32Array(length);
  const channels = audio.numberOfChannels;
  for (let c = 0; c < channels; c += 1) {
    const data = audio.getChannelData(c);
    for (let i = 0; i < length; i += 1) out[i] += data[i] / channels;
  }
  return out;
}

function lowpassMono(samples, sampleRate, cutoff) {
  const out = new Float32Array(samples.length);
  const a = 1 - Math.exp(-2 * Math.PI * cutoff / sampleRate);
  let y = 0;
  for (let i = 0; i < samples.length; i += 1) {
    y += a * (samples[i] - y);
    out[i] = y;
  }
  return out;
}

function highpassMono(samples, sampleRate, cutoff) {
  const out = new Float32Array(samples.length);
  const rc = 1 / (2 * Math.PI * cutoff);
  const dt = 1 / sampleRate;
  const a = rc / (rc + dt);
  let y = 0;
  let x0 = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const x = samples[i];
    y = a * (y + x - x0);
    x0 = x;
    out[i] = y;
  }
  return out;
}

function extractAccompaniment(audio) {
  const length = audio.length;
  const rate = audio.sampleRate;
  const out = new Float32Array(length);
  if (audio.numberOfChannels < 2) {
    const mono = downmixBuffer(audio);
    const voice = lowpassMono(highpassMono(mono, rate, 180), rate, 3800);
    for (let i = 0; i < length; i += 1) out[i] = (mono[i] - voice[i] * 0.55) * 0.85;
    return out;
  }
  const left = audio.getChannelData(0);
  const right = audio.getChannelData(1);
  const mid = new Float32Array(length);
  const side = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    mid[i] = (left[i] + right[i]) * 0.5;
    side[i] = left[i] - right[i];
  }
  const bass = lowpassMono(mid, rate, 160);
  const voice = lowpassMono(highpassMono(mid, rate, 180), rate, 3800);
  for (let i = 0; i < length; i += 1) {
    out[i] = side[i] * 0.7 + bass[i] * 0.55 + (mid[i] - voice[i]) * 0.22;
  }
  return out;
}

function detectPitchAt(samples, sampleRate, index) {
  const win = 1024;
  const start = Math.max(0, Math.min(samples.length - win, index | 0));
  const minLag = Math.max(16, Math.floor(sampleRate / 480));
  const maxLag = Math.min(win - 2, Math.floor(sampleRate / 130));
  let energy = 0;
  for (let i = 0; i < win; i += 2) {
    const s = samples[start + i];
    energy += s * s;
  }
  if (energy < 0.003 * win) return 0;
  let bestLag = 0;
  let bestCorr = 0;
  for (let lag = minLag; lag <= maxLag; lag += 2) {
    let corr = 0;
    const limit = win - lag;
    for (let i = 0; i < limit; i += 2) corr += samples[start + i] * samples[start + i + lag];
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }
  if (!bestLag || bestCorr * 2 < energy * 0.12) return 0;
  return sampleRate / bestLag;
}

function splitLyricParts(text) {
  return String(text || "")
    .replace(/([，。！？,.!?;；、])/g, "$1\n")
    .split(/[\n\r]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function normalizePeak(samples, target) {
  let peak = 0.001;
  for (let i = 0; i < samples.length; i += 1) {
    const abs = samples[i] < 0 ? -samples[i] : samples[i];
    if (abs > peak) peak = abs;
  }
  const gain = target / peak;
  for (let i = 0; i < samples.length; i += 1) samples[i] *= gain;
  return samples;
}

async function buildVocalTrack(samples, sampleRate, lyrics) {
  const vocal = new Float32Array(samples.length);
  const parts = splitLyricParts(lyrics);
  if (!parts.length) return vocal;
  const chars = [];
  parts.forEach((part) => {
    Array.from(part.replace(/\s/g, "")).forEach((ch) => chars.push(ch));
  });
  if (!chars.length) return vocal;
  const hop = Math.max(256, Math.floor(sampleRate * 0.04));
  const frames = Math.ceil(samples.length / hop);
  const pitch = new Float32Array(frames);
  const energy = new Float32Array(frames);
  const pitchSrc = lowpassMono(highpassMono(samples, sampleRate, 120), sampleRate, 1000);
  let lastFreq = 220;
  for (let p = 0; p < frames; p += 1) {
    const i = p * hop;
    const detected = detectPitchAt(pitchSrc, sampleRate, i);
    if (detected) {
      let freq = detected;
      if (freq < 140) freq *= 2;
      if (freq > 420) freq /= 2;
      if (freq >= 140 && freq <= 420) lastFreq = lastFreq * 0.88 + freq * 0.12;
    }
    pitch[p] = lastFreq;
    let e = 0;
    const end = Math.min(samples.length, i + hop);
    for (let n = i; n < end; n += 1) e += samples[n] * samples[n];
    energy[p] = Math.sqrt(e / Math.max(1, end - i));
    if (p % 16 === 0) await waitTick();
  }
  for (let p = 1; p < frames - 1; p += 1) {
    pitch[p] = pitch[p - 1] * 0.3 + pitch[p] * 0.4 + pitch[p + 1] * 0.3;
  }
  let phase = 0;
  let env = 0;
  const envA = 1 - Math.exp(-1 / (sampleRate * 0.04));
  const envR = 1 - Math.exp(-1 / (sampleRate * 0.16));
  const duration = samples.length / sampleRate;
  const usable = Math.max(0.5, duration - 0.2);
  const sylDur = usable / chars.length;
  const fade = Math.max(24, Math.floor(sampleRate * 0.02));
  for (let n = 0; n < vocal.length; n += 1) {
    const p = Math.min(frames - 1, (n / hop) | 0);
    const p1 = Math.min(frames - 1, p + 1);
    const frac = (n - p * hop) / hop;
    const freq = pitch[p] + (pitch[p1] - pitch[p]) * frac;
    const e = energy[p] + (energy[p1] - energy[p]) * frac;
    const t = n / sampleRate;
    const ci = Math.min(chars.length - 1, Math.max(0, ((t - 0.08) / sylDur) | 0));
    const local = t - 0.08 - ci * sylDur;
    let gate = 0;
    if (local >= 0 && local <= sylDur * 0.92) {
      const pos = local / (sylDur * 0.92);
      if (pos < 0.1) gate = pos / 0.1;
      else if (pos > 0.88) gate = (1 - pos) / 0.12;
      else gate = 1;
    }
    const target = Math.max(0.58, Math.min(1, e * 5.5)) * gate;
    env += (target > env ? envA : envR) * (target - env);
    phase += 2 * Math.PI * freq / sampleRate;
    if (phase > Math.PI * 2) phase -= Math.PI * 2;
    let sample = Math.sin(phase) * 0.86 + Math.sin(phase * 2) * 0.12;
    if (n < fade) sample *= n / fade;
    const tail = vocal.length - n;
    if (tail < fade) sample *= tail / fade;
    vocal[n] = sample * env;
    if (n % (hop * 48) === 0) await waitTick();
  }
  return normalizePeak(vocal, 0.82);
}

function mixTuneAndVocal(tune, vocal) {
  const out = new Float32Array(tune.length);
  let peak = 0.001;
  for (let i = 0; i < tune.length; i += 1) {
    const sample = tune[i] * 0.48 + vocal[i] * 1.22;
    out[i] = sample;
    const abs = sample < 0 ? -sample : sample;
    if (abs > peak) peak = abs;
  }
  const gain = peak > 0.88 ? 0.88 / peak : 1;
  for (let i = 0; i < out.length; i += 1) {
    let s = out[i] * gain;
    if (s > 0.94) s = 0.94;
    else if (s < -0.94) s = -0.94;
    out[i] = s;
  }
  return out;
}

function utf16leBytes(text) {
  const out = [0xff, 0xfe];
  const value = String(text || "");
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    out.push(code & 0xff, (code >> 8) & 0xff);
  }
  return out;
}

function id3Frame(id, body) {
  const size = body.length;
  return [
    id.charCodeAt(0), id.charCodeAt(1), id.charCodeAt(2), id.charCodeAt(3),
    (size >> 24) & 0xff, (size >> 16) & 0xff, (size >> 8) & 0xff, size & 0xff,
    0, 0,
    ...body
  ];
}

function buildId3Tag(title, lyrics) {
  const frames = [
    ...id3Frame("TIT2", [1, ...utf16leBytes(title)]),
    ...id3Frame("USLT", [1, 0x63, 0x68, 0x69, 0xff, 0xfe, 0, 0, ...utf16leBytes(lyrics)])
  ];
  const size = frames.length;
  return new Uint8Array([
    0x49, 0x44, 0x33, 3, 0, 0,
    (size >> 21) & 0x7f, (size >> 14) & 0x7f, (size >> 7) & 0x7f, size & 0x7f,
    ...frames
  ]);
}

function resampleMono(samples, fromRate, toRate) {
  if (fromRate === toRate) return samples;
  const ratio = fromRate / toRate;
  const length = Math.max(1, Math.floor(samples.length / ratio));
  const out = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const t = pos - i0;
    out[i] = samples[i0] * (1 - t) + samples[i1] * t;
  }
  return out;
}

function pickMp3SampleRate(rate) {
  const allowed = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];
  let best = 44100;
  let diff = Math.abs(rate - best);
  allowed.forEach((item) => {
    const d = Math.abs(rate - item);
    if (d < diff) {
      best = item;
      diff = d;
    }
  });
  return best;
}

function copyMp3Chunk(buf) {
  if (!buf || !buf.length) return null;
  const out = new Int8Array(buf.length);
  out.set(buf);
  return out;
}

function floatToPcm16(samples) {
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    let s = samples[i];
    if (s > 1) s = 1;
    else if (s < -1) s = -1;
    pcm[i] = Math.round(s * 32767);
  }
  return pcm;
}

async function encodePcmToMp3(samples, sampleRate, title, lyrics) {
  const Encoder = window.lamejs && window.lamejs.Mp3Encoder;
  if (!Encoder) throw new Error("MP3 编码器未加载");
  const outRate = pickMp3SampleRate(sampleRate);
  if (outRate !== sampleRate) samples = resampleMono(samples, sampleRate, outRate);
  const frame = 1152;
  const encoder = new Encoder(1, outRate, 128);
  const pcm = floatToPcm16(samples);
  const chunks = [buildId3Tag(title, lyrics)];
  for (let i = 0; i < pcm.length; i += frame) {
    const slice = pcm.subarray(i, Math.min(i + frame, pcm.length));
    const buf = copyMp3Chunk(encoder.encodeBuffer(slice));
    if (buf) chunks.push(buf);
    if ((i / frame) % 24 === 0) await waitTick();
  }
  const end = copyMp3Chunk(encoder.flush());
  if (end) chunks.push(end);
  return new Blob(chunks, { type: "audio/mpeg" });
}

async function runMusicClone() {
  if (musicCloneBusy) return;
  const track = musicTracks[musicCloneIndex];
  const title = musicCloneName ? musicCloneName.value.trim() : "";
  const lyrics = musicCloneLyrics ? musicCloneLyrics.value.trim() : "";
  if (!track) {
    setMusicCloneStatus("请先选择一首音乐");
    return;
  }
  if (!title) {
    setMusicCloneStatus("请输入新的音乐名称");
    return;
  }
  if (!lyrics) {
    setMusicCloneStatus("请输入新的歌词");
    return;
  }
  musicCloneBusy = true;
  if (musicCloneRun) musicCloneRun.disabled = true;
  showMusicError("");
  try {
    setMusicCloneStatus("正在分析原曲曲调...");
    await waitTick();
    const source = await fetch(track.url).then((response) => response.arrayBuffer());
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    let audio;
    try {
      audio = await ctx.decodeAudioData(source.slice(0));
    } finally {
      try {
        await ctx.close();
      } catch (error) {}
    }
    const tune = extractAccompaniment(audio);
    setMusicCloneStatus("正在按新歌词生成同款...");
    await waitTick();
    const vocal = await buildVocalTrack(downmixBuffer(audio), audio.sampleRate, lyrics);
    const mixed = mixTuneAndVocal(tune, vocal);
    setMusicCloneStatus("正在导出 MP3...");
    const blob = await encodePcmToMp3(mixed, audio.sampleRate, title, lyrics);
    const filename = `${title}.mp3`;
    const id = await musicDbOp("readwrite", (store) => store.add({
      name: filename,
      blob,
      title,
      artist: track.artist || "",
      lyrics
    }));
    musicTracks.push({
      id,
      name: filename,
      title,
      artist: track.artist || "",
      lyrics,
      url: URL.createObjectURL(blob)
    });
    trackModule("music-clone");
    renderMusicList();
    closeMusicClone();
    showMusicError("");
    playMusic(musicTracks.length - 1, false);
  } catch (error) {
    console.warn("music clone failed", error);
    setMusicCloneStatus("制作失败，请换一首可解码的音乐再试");
  } finally {
    musicCloneBusy = false;
    if (musicCloneRun) musicCloneRun.disabled = false;
  }
}

function bindMusic() {
  if (!musicToggle || !musicDialog) return;
  ensureMusicAudio();
  try {
    const savedVolume = localStorage.getItem("nav-music-volume");
    if (savedVolume !== null && musicVolume) {
      musicVolume.value = savedVolume;
      musicAudio.volume = Number(savedVolume);
    }
    const savedMode = localStorage.getItem("nav-music-mode");
    if (savedMode === "one" || savedMode === "list") musicMode = savedMode;
  } catch (error) {}
  updateMusicModeButton();
  loadMusicLibrary();
  makeDialogDraggable(musicDialog, musicDialog.querySelector("h2"));

  musicToggle.addEventListener("click", () => {
    closeFunMenu();
    trackModule("music");
    musicDialog.showModal();
  });
  if (musicClose) musicClose.addEventListener("click", () => musicDialog.close());
  musicDialog.addEventListener("click", (event) => {
    if (event.target === musicDialog) musicDialog.close();
  });
  musicDialog.addEventListener("close", () => {
    finalizeListenSession(false);
    if (musicSearch) musicSearch.value = "";
    musicFilter = "";
    closeMusicClone();
    closeMusicLyrics();
    renderMusicList();
  });
  window.addEventListener("beforeunload", () => finalizeListenSession(false));

  if (musicPick && musicInput) {
    musicPick.addEventListener("click", () => musicInput.click());
    musicInput.addEventListener("change", () => {
      addMusicFiles(musicInput.files);
      musicInput.value = "";
    });
  }

  if (musicPlayBtn) musicPlayBtn.addEventListener("click", toggleMusicPlay);
  if (musicPrevBtn) musicPrevBtn.addEventListener("click", () => stepMusic(-1));
  if (musicNextBtn) musicNextBtn.addEventListener("click", () => stepMusic(1));
  if (musicLoopBtn) musicLoopBtn.addEventListener("click", cycleMusicMode);
  if (musicClear) musicClear.addEventListener("click", clearMusicLibrary);
  if (musicSearch) {
    musicSearch.addEventListener("input", () => {
      musicFilter = musicSearch.value;
      renderMusicList();
    });
  }

  if (musicSeek) {
    musicSeek.addEventListener("input", () => {
      if (!musicAudio || !Number.isFinite(musicAudio.duration) || musicAudio.duration <= 0) return;
      musicAudio.currentTime = (Number(musicSeek.value) / 1000) * musicAudio.duration;
    });
  }
  if (musicVolume) {
    musicVolume.addEventListener("input", () => {
      const value = Number(musicVolume.value);
      if (musicAudio) musicAudio.volume = value;
      try {
        localStorage.setItem("nav-music-volume", String(value));
      } catch (error) {}
    });
  }
  if (musicCloneCancel) musicCloneCancel.addEventListener("click", closeMusicClone);
  if (musicCloneRun) musicCloneRun.addEventListener("click", runMusicClone);
  if (musicLyricsCancel) musicLyricsCancel.addEventListener("click", closeMusicLyrics);
  if (musicLyricsExtract) musicLyricsExtract.addEventListener("click", runMusicLyricsExtract);
  if (musicLyricsSearch) musicLyricsSearch.addEventListener("click", runMusicLyricsSearch);
  if (musicLyricsSave) musicLyricsSave.addEventListener("click", runMusicLyricsSave);
}

const videoToggle = document.getElementById("video-toggle");
const videoDialog = document.getElementById("video-dialog");
const videoInput = document.getElementById("video-input");
const videoPick = document.getElementById("video-pick");
const videoListEl = document.getElementById("video-list");
const videoEmpty = document.getElementById("video-empty");
const videoNoMatch = document.getElementById("video-no-match");
const videoSearch = document.getElementById("video-search");
const videoError = document.getElementById("video-error");
const videoPlayer = document.getElementById("video-player");
const videoEl = document.getElementById("video-el");
const videoNowName = document.getElementById("video-now-name");
const videoPrevBtn = document.getElementById("video-prev");
const videoNextBtn = document.getElementById("video-next");
const videoClear = document.getElementById("video-clear");
const videoClose = document.getElementById("video-close");

const VIDEO_DB_NAME = "nav-video";
const VIDEO_STORE = "videos";
let videoTracks = [];
let videoIndex = -1;
let videoFilter = "";

function showVideoError(message) {
  if (!videoError) return;
  if (message) {
    videoError.textContent = message;
    videoError.hidden = false;
  } else {
    videoError.hidden = true;
  }
}

function setVideoIcon() {
  if (videoToggle) videoToggle.classList.toggle("is-playing", Boolean(videoEl) && !videoEl.paused);
  setFunPlaying();
}

function renderVideoList() {
  if (!videoListEl) return;
  videoListEl.innerHTML = "";
  const query = videoFilter.trim().toLowerCase();
  let shown = 0;
  videoTracks.forEach((track, index) => {
    const label = track.title || track.name;
    if (query && !label.toLowerCase().includes(query)) return;
    shown += 1;
    const li = document.createElement("li");
    li.className = "music-item" + (index === videoIndex ? " is-current" : "");
    const nameEl = document.createElement("span");
    nameEl.className = "music-item-name";
    nameEl.textContent = label;
    nameEl.title = label;
    nameEl.addEventListener("click", () => playVideo(index));
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "music-item-del";
    delBtn.textContent = "移除";
    delBtn.addEventListener("click", () => removeVideoTrack(index));
    li.append(nameEl, delBtn);
    videoListEl.appendChild(li);
  });
  if (videoEmpty) videoEmpty.hidden = videoTracks.length > 0;
  if (videoNoMatch) videoNoMatch.hidden = !(videoTracks.length > 0 && shown === 0);
  if (videoPlayer) videoPlayer.hidden = videoTracks.length === 0;
}

function playVideo(index) {
  if (!videoEl || index < 0 || index >= videoTracks.length) return;
  showVideoError("");
  const track = videoTracks[index];
  videoIndex = index;
  videoEl.src = track.url;
  videoEl.load();
  if (videoNowName) videoNowName.textContent = track.title || track.name;
  renderVideoList();
  videoEl.play().catch(() => {
    showVideoError("无法播放该视频，请检查文件格式");
  });
}

function stepVideo(delta) {
  if (!videoTracks.length) return;
  const base = videoIndex < 0 ? (delta > 0 ? -1 : 0) : videoIndex;
  const next = (base + delta + videoTracks.length) % videoTracks.length;
  playVideo(next);
}

async function loadVideoLibrary() {
  try {
    const records = await videoDbOp("readonly", (store) => store.getAll());
    videoTracks = (records || []).map((record) => ({
      id: record.id,
      name: record.name,
      title: record.title || record.name,
      url: URL.createObjectURL(record.blob)
    }));
    showVideoError("");
  } catch (error) {
    videoTracks = [];
    showVideoError("读取本地视频失败，本次可重新选择文件");
  }
  renderVideoList();
}

async function addVideoFiles(fileList) {
  const files = Array.from(fileList || []).filter((file) => file && file.type && file.type.startsWith("video/"));
  if (!files.length) {
    showVideoError("请选择视频文件");
    return;
  }
  showVideoError("");
  for (const file of files) {
    try {
      const id = await videoDbOp("readwrite", (store) => store.add({
        name: file.name,
        blob: file,
        title: file.name
      }));
      videoTracks.push({ id, name: file.name, title: file.name, url: URL.createObjectURL(file) });
    } catch (error) {
      showVideoError("保存视频失败");
    }
  }
  renderVideoList();
}

async function removeVideoTrack(index) {
  const track = videoTracks[index];
  if (!track) return;
  const wasCurrent = index === videoIndex;
  try {
    await videoDbOp("readwrite", (store) => store.delete(track.id));
  } catch (error) {}
  URL.revokeObjectURL(track.url);
  videoTracks.splice(index, 1);
  if (wasCurrent) {
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute("src");
      videoEl.load();
    }
    videoIndex = -1;
    if (videoNowName) videoNowName.textContent = "";
    setVideoIcon();
  } else if (index < videoIndex) {
    videoIndex -= 1;
  }
  renderVideoList();
}

async function clearVideoLibrary() {
  if (!videoTracks.length) return;
  const ok = await confirmAction("清空视频列表", "确定清空全部本地视频吗？此操作不可恢复。", "确认清空");
  if (!ok) return;
  trackModule("video-clear");
  try {
    await videoDbOp("readwrite", (store) => store.clear());
  } catch (error) {}
  videoTracks.forEach((track) => URL.revokeObjectURL(track.url));
  videoTracks = [];
  videoIndex = -1;
  if (videoEl) {
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
  }
  if (videoNowName) videoNowName.textContent = "";
  setVideoIcon();
  renderVideoList();
}

function videoDbOp(mode, run) {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("当前浏览器不支持本地视频存储"));
      return;
    }
    const request = indexedDB.open(VIDEO_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(VIDEO_STORE, mode);
      const req = run(tx.objectStore(VIDEO_STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
    request.onerror = () => reject(request.error);
  });
}

function bindVideo() {
  if (!videoToggle || !videoDialog) return;
  loadVideoLibrary();
  makeDialogDraggable(videoDialog, videoDialog.querySelector("h2"));

  videoToggle.addEventListener("click", () => {
    closeFunMenu();
    trackModule("video");
    videoDialog.showModal();
  });
  if (videoClose) videoClose.addEventListener("click", () => videoDialog.close());
  videoDialog.addEventListener("click", (event) => {
    if (event.target === videoDialog) videoDialog.close();
  });
  videoDialog.addEventListener("close", () => {
    if (videoSearch) videoSearch.value = "";
    videoFilter = "";
    renderVideoList();
  });

  if (videoPick && videoInput) {
    videoPick.addEventListener("click", () => videoInput.click());
    videoInput.addEventListener("change", () => {
      addVideoFiles(videoInput.files);
      videoInput.value = "";
    });
  }
  if (videoPrevBtn) videoPrevBtn.addEventListener("click", () => stepVideo(-1));
  if (videoNextBtn) videoNextBtn.addEventListener("click", () => stepVideo(1));
  if (videoClear) videoClear.addEventListener("click", clearVideoLibrary);
  if (videoSearch) {
    videoSearch.addEventListener("input", () => {
      videoFilter = videoSearch.value;
      renderVideoList();
    });
  }

  if (videoEl) {
    videoEl.addEventListener("play", setVideoIcon);
    videoEl.addEventListener("pause", setVideoIcon);
    videoEl.addEventListener("ended", () => stepVideo(1));
    videoEl.addEventListener("error", () => {
      if (videoEl.getAttribute("src")) showVideoError("无法播放该视频，请检查文件格式");
    });
  }
}

const diaryToggle = document.getElementById("diary-toggle");
const diaryDialog = document.getElementById("diary-dialog");
const diaryClose = document.getElementById("diary-close");
const diaryContent = document.getElementById("diary-content");
const diaryCount = document.getElementById("diary-count");
const diaryImageInput = document.getElementById("diary-image-input");
const diaryImageBtn = document.getElementById("diary-image-btn");
const diaryImageList = document.getElementById("diary-image-list");
const diaryMoods = document.getElementById("diary-moods");
const diaryStatuses = document.getElementById("diary-statuses");
const diaryCity = document.getElementById("diary-city");
const diaryWeather = document.getElementById("diary-weather");
const diaryRefresh = document.getElementById("diary-refresh");
const diaryError = document.getElementById("diary-error");
const diaryPublish = document.getElementById("diary-publish");
const diaryListEl = document.getElementById("diary-list");
const diaryEmpty = document.getElementById("diary-empty");

const DIARY_MAX_IMAGES = 9;
const DIARY_IMAGE_LIMIT = 5 * 1024 * 1024;
const DIARY_MOODS = [
  "😄 开心", "😊 微笑", "😍 心动", "🥰 幸福",
  "😎 得意", "🤔 思考", "😐 平静", "😴 疲惫",
  "😢 难过", "😭 委屈", "😡 生气", "🤯 崩溃",
  "🥳 庆祝", "😇 安心", "🥺 期待", "😅 无奈"
];
const DIARY_STATUSES = [
  "在线", "忙碌", "摸鱼中", "加班中", "学习中", "运动中",
  "旅行中", "出差中", "休息中", "失眠中", "追剧中", "听歌中", "宅家", "想出门"
];

let diaryImages = [];
let diaryMood = "";
let diaryStatus = "";
let diaryEnv = { city: "", weather: "", temp: null, tempMax: null, tempMin: null, locating: false };
let diaryEntries = [];
let diaryBusy = false;

function showDiaryError(message) {
  if (!diaryError) return;
  if (message) {
    diaryError.textContent = message;
    diaryError.hidden = false;
  } else {
    diaryError.hidden = true;
  }
}

function renderDiaryImages() {
  if (!diaryImageList) return;
  diaryImageList.innerHTML = "";
  diaryImages.forEach((image, index) => {
    const li = document.createElement("li");
    li.className = "diary-image-item";
    const img = document.createElement("img");
    img.src = image.dataUrl;
    img.alt = image.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "diary-image-remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "移除图片");
    remove.addEventListener("click", () => {
      diaryImages.splice(index, 1);
      renderDiaryImages();
    });
    li.append(img, remove);
    diaryImageList.appendChild(li);
  });
}

function buildDiaryChips() {
  if (diaryMoods) {
    diaryMoods.innerHTML = "";
    DIARY_MOODS.forEach((mood) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "diary-chip";
      button.textContent = mood;
      button.dataset.value = mood;
      button.addEventListener("click", () => {
        diaryMood = diaryMood === mood ? "" : mood;
        renderDiaryChipSelection();
      });
      diaryMoods.appendChild(button);
    });
  }
  if (diaryStatuses) {
    diaryStatuses.innerHTML = "";
    DIARY_STATUSES.forEach((status) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "diary-chip";
      button.textContent = status;
      button.dataset.value = status;
      button.addEventListener("click", () => {
        diaryStatus = diaryStatus === status ? "" : status;
        renderDiaryChipSelection();
      });
      diaryStatuses.appendChild(button);
    });
  }
}

function renderDiaryChipSelection() {
  if (diaryMoods) {
    diaryMoods.querySelectorAll(".diary-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.value === diaryMood);
    });
  }
  if (diaryStatuses) {
    diaryStatuses.querySelectorAll(".diary-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.value === diaryStatus);
    });
  }
}

function renderDiaryEnv() {
  if (diaryCity) {
    diaryCity.textContent = diaryEnv.locating
      ? "正在定位..."
      : diaryEnv.city
        ? `发布地址：${diaryEnv.city}`
        : "未获取到定位，将使用默认城市";
  }
  if (diaryWeather) {
    if (diaryEnv.locating) {
      diaryWeather.textContent = "正在获取天气...";
    } else if (diaryEnv.temp == null && !diaryEnv.weather) {
      diaryWeather.textContent = "暂未获取到天气";
    } else {
      const parts = [];
      if (diaryEnv.weather) parts.push(diaryEnv.weather);
      if (diaryEnv.temp != null) parts.push(`${Math.round(diaryEnv.temp)}°`);
      let text = parts.join(" ");
      if (diaryEnv.tempMax != null && diaryEnv.tempMin != null) {
        text += ` · 最高 ${Math.round(diaryEnv.tempMax)}° / 最低 ${Math.round(diaryEnv.tempMin)}°`;
      }
      diaryWeather.textContent = text.trim();
    }
  }
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("no geolocation"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 8000,
      maximumAge: 10 * 60 * 1000
    });
  });
}

async function resolveDiaryEnv() {
  diaryEnv = { city: "", weather: "", temp: null, tempMax: null, tempMin: null, locating: true };
  renderDiaryEnv();
  let lat = null;
  let lon = null;
  let cityName = "";
  try {
    const position = await getCurrentPosition();
    lat = position.coords.latitude;
    lon = position.coords.longitude;
    try {
      const response = await fetch(`/api/geo/reverse?lat=${lat}&lon=${lon}`, { cache: "no-store" });
      if (response.ok) {
        const geo = await response.json();
        cityName = String(geo.city || geo.admin || "").trim();
      }
    } catch (error) {
      console.warn("reverse geocode failed", error);
    }
  } catch (error) {
    console.warn("geolocation unavailable", error);
  }
  if (lat == null || lon == null) {
    lat = weatherCity.lat;
    lon = weatherCity.lon;
    cityName = cityTitle(weatherCity);
  }
  let code = null;
  try {
    const response = await fetch(`/api/weather?lat=${lat}&lon=${lon}`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      const current = data.current || {};
      const today = (data.days || [])[0] || {};
      diaryEnv.temp = current.temp == null ? null : Number(current.temp);
      code = current.code == null ? today.code : current.code;
      diaryEnv.tempMax = today.high == null ? null : Number(today.high);
      diaryEnv.tempMin = today.low == null ? null : Number(today.low);
    }
  } catch (error) {
    console.warn("diary weather failed", error);
  }
  diaryEnv.city = cityName;
  diaryEnv.weather = code == null ? "" : weatherLabel(code);
  diaryEnv.locating = false;
  renderDiaryEnv();
}

async function loadDiaryEntries() {
  try {
    const response = await fetch("/api/diary", { cache: "no-store" });
    if (!response.ok) throw new Error("bad status");
    const data = await response.json();
    diaryEntries = Array.isArray(data.entries) ? data.entries : [];
  } catch (error) {
    console.warn("diary load failed", error);
  }
  renderDiaryEntries();
}

function renderDiaryEntries() {
  if (!diaryListEl) return;
  diaryListEl.innerHTML = "";
  diaryEntries.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "diary-entry";
    const meta = [];
    if (entry.city) meta.push(entry.city);
    if (entry.weather) meta.push(entry.weather);
    if (entry.temp != null) meta.push(`${Math.round(entry.temp)}°`);
    if (entry.temp_max != null && entry.temp_min != null) {
      meta.push(`最高 ${Math.round(entry.temp_max)}° / 最低 ${Math.round(entry.temp_min)}°`);
    }
    const tags = meta.map((text) => `<span class="diary-tag">${escapeHtml(text)}</span>`);
    if (entry.mood) tags.push(`<span class="diary-tag mood">${escapeHtml(entry.mood)}</span>`);
    if (entry.status) tags.push(`<span class="diary-tag">${escapeHtml(entry.status)}</span>`);
    const images = (entry.images || []).map((url) =>
      `<img src="${escapeHtml(url)}" alt="日记图片" loading="lazy">`
    ).join("");
    li.innerHTML = `
      <div class="diary-entry-head">
        <span class="diary-entry-time">${escapeHtml(entry.day)} ${escapeHtml(entry.time)}</span>
        <button type="button" class="diary-entry-del" data-id="${entry.id}">删除</button>
      </div>
      <div class="diary-entry-meta">${tags.join("")}</div>
      <p class="diary-entry-text">${escapeHtml(entry.content)}</p>
      ${images ? `<div class="diary-entry-images">${images}</div>` : ""}
    `;
    diaryListEl.appendChild(li);
  });
  diaryListEl.querySelectorAll(".diary-entry-del").forEach((button) => {
    button.addEventListener("click", () => deleteDiaryEntry(Number(button.dataset.id)));
  });
  if (diaryEmpty) diaryEmpty.hidden = diaryEntries.length > 0;
}

async function deleteDiaryEntry(id) {
  if (!id) return;
  const ok = await confirmAction("删除日记", "确定删除这篇日记吗？此操作不可恢复。", "确认删除");
  if (!ok) return;
  trackModule("diary-delete");
  try {
    const response = await fetch(`/api/diary?id=${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("bad status");
    diaryEntries = diaryEntries.filter((entry) => entry.id !== id);
    renderDiaryEntries();
  } catch (error) {
    showDiaryError("删除失败，请稍后重试");
  }
}

function readDiaryImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function addDiaryImages(fileList) {
  const files = Array.from(fileList || []).filter((file) => file && file.type.startsWith("image/"));
  if (!files.length) return;
  showDiaryError("");
  for (const file of files) {
    if (diaryImages.length >= DIARY_MAX_IMAGES) {
      showDiaryError(`最多添加 ${DIARY_MAX_IMAGES} 张图片`);
      break;
    }
    if (file.size > DIARY_IMAGE_LIMIT) {
      showDiaryError("单张图片不能超过 5MB");
      continue;
    }
    try {
      const dataUrl = await readDiaryImage(file);
      diaryImages.push({ name: file.name, dataUrl });
    } catch (error) {
      showDiaryError("读取图片失败");
    }
  }
  renderDiaryImages();
}

function resetDiaryForm() {
  diaryImages = [];
  diaryMood = "";
  diaryStatus = "";
  if (diaryContent) diaryContent.value = "";
  if (diaryCount) diaryCount.textContent = "0";
  renderDiaryImages();
  renderDiaryChipSelection();
  showDiaryError("");
}

async function publishDiary() {
  if (diaryBusy) return;
  const content = (diaryContent?.value || "").trim();
  if (!content) {
    showDiaryError("写点什么再发表吧");
    diaryContent?.focus();
    return;
  }
  if (content.length > 1000) {
    showDiaryError("日记最多 1000 字");
    return;
  }
  diaryBusy = true;
  if (diaryPublish) {
    diaryPublish.disabled = true;
    diaryPublish.textContent = "发表中...";
  }
  showDiaryError("");
  try {
    const response = await fetch("/api/diary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        city: diaryEnv.city,
        weather: diaryEnv.weather,
        temp: diaryEnv.temp,
        temp_max: diaryEnv.tempMax,
        temp_min: diaryEnv.tempMin,
        mood: diaryMood,
        status: diaryStatus,
        images: diaryImages.map((image) => image.dataUrl)
      })
    });
    if (!response.ok) throw new Error("bad status");
    const entry = await response.json();
    diaryEntries.unshift(entry);
    renderDiaryEntries();
    resetDiaryForm();
  } catch (error) {
    showDiaryError("发表失败，请确认服务已启动");
  } finally {
    diaryBusy = false;
    if (diaryPublish) {
      diaryPublish.disabled = false;
      diaryPublish.textContent = "发表";
    }
  }
}

function bindDiary() {
  if (!diaryToggle || !diaryDialog) return;
  buildDiaryChips();
  renderDiaryEnv();
  makeDialogDraggable(diaryDialog, diaryDialog.querySelector("h2"));

  diaryToggle.addEventListener("click", () => {
    closeLifeMenu();
    trackModule("diary");
    diaryDialog.showModal();
    resolveDiaryEnv();
    loadDiaryEntries();
  });
  if (diaryClose) diaryClose.addEventListener("click", () => diaryDialog.close());
  diaryDialog.addEventListener("click", (event) => {
    if (event.target === diaryDialog) diaryDialog.close();
  });
  if (diaryContent) {
    diaryContent.addEventListener("input", () => {
      if (diaryCount) diaryCount.textContent = String(diaryContent.value.length);
    });
  }
  if (diaryImageBtn && diaryImageInput) {
    diaryImageBtn.addEventListener("click", () => diaryImageInput.click());
    diaryImageInput.addEventListener("change", () => {
      addDiaryImages(diaryImageInput.files);
      diaryImageInput.value = "";
    });
  }
  if (diaryRefresh) diaryRefresh.addEventListener("click", resolveDiaryEnv);
  if (diaryPublish) diaryPublish.addEventListener("click", publishDiary);
}

const bookToggle = document.getElementById("book-toggle");
const bookDialog = document.getElementById("book-dialog");
const bookInput = document.getElementById("book-input");
const bookPick = document.getElementById("book-pick");
const bookSearch = document.getElementById("book-search");
const bookListEl = document.getElementById("book-list");
const bookEmpty = document.getElementById("book-empty");
const bookNoMatch = document.getElementById("book-no-match");
const bookError = document.getElementById("book-error");
const bookReader = document.getElementById("book-reader");
const bookNowTitle = document.getElementById("book-now-title");
const bookChapter = document.getElementById("book-chapter");
const bookText = document.getElementById("book-text");
const bookSpeakBtn = document.getElementById("book-speak");
const bookPrevCh = document.getElementById("book-prev-ch");
const bookNextCh = document.getElementById("book-next-ch");
const bookRate = document.getElementById("book-rate");
const bookRateText = document.getElementById("book-rate-text");
const bookClear = document.getElementById("book-clear");
const bookClose = document.getElementById("book-close");

const BOOK_DB_NAME = "nav-book";
const BOOK_STORE = "books";
const BOOK_CHAPTER_RE = /^(第[零〇一二三四五六七八九十百千万0-9]+[章节回部卷集].{0,80}|Chapter\s+\d+[.:：\- ].{0,80}|CHAPTER\s+\d+[.:：\- ].{0,80}|楔子.{0,40}|序章.{0,40}|前言.{0,40}|后记.{0,40})$/;
let bookRecords = [];
let bookFilter = "";
let bookIndex = -1;
let bookChapters = [];
let bookChapterIndex = 0;
let bookSpeakIndex = 0;
let bookSpeaking = false;
let bookUtterance = null;
let bookRateValue = 1;
let bookSpeakTimer = 0;
let bookSpeakGen = 0;

function showBookError(message) {
  if (!bookError) return;
  if (message) {
    bookError.textContent = message;
    bookError.hidden = false;
  } else {
    bookError.hidden = true;
  }
}

function setBookIcon() {
  if (bookToggle) bookToggle.classList.toggle("is-playing", bookSpeaking);
  if (bookSpeakBtn) {
    bookSpeakBtn.classList.toggle("is-playing", bookSpeaking);
    bookSpeakBtn.setAttribute("aria-label", bookSpeaking ? "暂停朗读" : "朗读");
  }
  setFunPlaying();
}

function bookDb() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("当前浏览器不支持本地书架"));
      return;
    }
    const request = indexedDB.open(BOOK_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(BOOK_STORE)) {
        db.createObjectStore(BOOK_STORE, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function bookDbOp(mode, run) {
  return bookDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(BOOK_STORE, mode);
    const request = run(tx.objectStore(BOOK_STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}

function decodeBookBuffer(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  const bad = (utf8.match(/\uFFFD/g) || []).length;
  if (bad < Math.max(8, utf8.length * 0.02)) return utf8.replace(/^\uFEFF/, "");
  try {
    return new TextDecoder("gb18030").decode(bytes).replace(/^\uFEFF/, "");
  } catch (error) {
    return utf8.replace(/^\uFEFF/, "");
  }
}

function splitSpeakChunks(text) {
  const block = String(text || "").replace(/\s+/g, " ").trim();
  if (!block) return [];
  if (block.length <= 160) return [block];
  const parts = block.split(/(?<=[。！？!?；;])/);
  const chunks = [];
  let buf = "";
  parts.forEach((part) => {
    if ((buf + part).length > 160 && buf) {
      chunks.push(buf.trim());
      buf = part;
    } else {
      buf += part;
    }
  });
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

function splitBookParagraphs(text) {
  const raw = String(text || "").replace(/\r\n/g, "\n");
  const blocks = raw.split(/\n{2,}|\n(?=[　\t ]{2,})/).map((part) => part.replace(/\n/g, "").trim()).filter(Boolean);
  const source = blocks.length ? blocks : raw.split("\n").map((part) => part.trim()).filter(Boolean);
  const paragraphs = [];
  source.forEach((block) => {
    splitSpeakChunks(block).forEach((chunk) => paragraphs.push(chunk));
  });
  return paragraphs;
}

function splitBookChapters(text) {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const chapters = [];
  let current = { title: "正文", lines: [] };
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && BOOK_CHAPTER_RE.test(trimmed)) {
      if (current.lines.join("").trim()) {
        chapters.push(current);
        current = { title: trimmed.slice(0, 80), lines: [] };
      } else {
        current.title = trimmed.slice(0, 80);
      }
      return;
    }
    current.lines.push(line);
  });
  if (current.lines.join("").trim() || !chapters.length) chapters.push(current);
  return chapters.map((chapter, index) => ({
    title: chapter.title || `第${index + 1}章`,
    paragraphs: splitBookParagraphs(chapter.lines.join("\n"))
  })).filter((chapter) => chapter.paragraphs.length);
}

function findZipEocd(bytes) {
  const min = Math.max(0, bytes.length - 22 - 65535);
  for (let i = bytes.length - 22; i >= min; i -= 1) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) return i;
  }
  throw new Error("不是有效的 EPUB");
}

async function inflateZipRaw(data) {
  if (typeof DecompressionStream === "undefined") throw new Error("当前浏览器无法解压 EPUB");
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzipBookFiles(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocd = findZipEocd(bytes);
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const files = {};
  for (let i = 0; i < count; i += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localOff = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLen)).replace(/\\/g, "/");
    const localNameLen = view.getUint16(localOff + 26, true);
    const localExtraLen = view.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + localNameLen + localExtraLen;
    const compressed = bytes.subarray(dataStart, dataStart + compSize);
    let data = compressed;
    if (method === 8) data = await inflateZipRaw(compressed);
    else if (method !== 0) {
      offset += 46 + nameLen + extraLen + commentLen;
      continue;
    }
    files[name] = data;
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

function getUnzippedFile(files, path) {
  const target = String(path || "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (files[target]) return files[target];
  const lower = target.toLowerCase();
  const key = Object.keys(files).find((name) => name.toLowerCase() === lower || name.toLowerCase().endsWith("/" + lower));
  return key ? files[key] : null;
}

function joinBookPath(baseDir, href) {
  const raw = `${baseDir}${href || ""}`.replace(/\\/g, "/");
  const parts = [];
  raw.split("/").forEach((part) => {
    if (!part || part === ".") return;
    if (part === "..") parts.pop();
    else parts.push(part);
  });
  return parts.join("/");
}

function htmlToBookText(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style").forEach((el) => el.remove());
  const heading = ((doc.querySelector("h1,h2,h3") || {}).textContent || "").trim();
  const text = ((doc.body ? doc.body.innerText : doc.documentElement.textContent) || "").replace(/\u00a0/g, " ").trim();
  if (heading && text && !text.startsWith(heading)) return `${heading}\n\n${text}`;
  return text;
}

async function parseEpub(file) {
  const files = await unzipBookFiles(await file.arrayBuffer());
  const containerBytes = getUnzippedFile(files, "META-INF/container.xml");
  let htmlPaths = [];
  if (containerBytes) {
    const container = new DOMParser().parseFromString(decodeBookBuffer(containerBytes), "application/xml");
    const rootEl = container.getElementsByTagName("rootfile")[0];
    const rootPath = (rootEl && rootEl.getAttribute("full-path")) || "";
    const opfBytes = getUnzippedFile(files, rootPath);
    if (opfBytes) {
      const opf = new DOMParser().parseFromString(decodeBookBuffer(opfBytes), "application/xml");
      const baseDir = rootPath.replace(/[^/]+$/, "");
      const hrefById = {};
      Array.from(opf.getElementsByTagName("item")).forEach((item) => {
        hrefById[item.getAttribute("id") || ""] = item.getAttribute("href") || "";
      });
      Array.from(opf.getElementsByTagName("itemref")).forEach((ref) => {
        const href = hrefById[ref.getAttribute("idref") || ""];
        if (href && /\.(xhtml|html|htm)$/i.test(href)) htmlPaths.push(joinBookPath(baseDir, href));
      });
    }
  }
  if (!htmlPaths.length) {
    htmlPaths = Object.keys(files).filter((name) => /\.(xhtml|html|htm)$/i.test(name)).sort();
  }
  const parts = [];
  htmlPaths.forEach((path) => {
    const data = getUnzippedFile(files, path);
    if (!data) return;
    const text = htmlToBookText(decodeBookBuffer(data));
    if (text) parts.push(text);
  });
  return parts.join("\n\n");
}

function stopBookSpeakKeepAlive() {
  if (bookSpeakTimer) {
    clearTimeout(bookSpeakTimer);
    bookSpeakTimer = 0;
  }
}

function keepBookSpeakAlive() {
  stopBookSpeakKeepAlive();
  if (!bookSpeaking || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.pause();
    window.speechSynthesis.resume();
  } catch (error) {}
  bookSpeakTimer = setTimeout(keepBookSpeakAlive, 8000);
}

function stopBookSpeak() {
  bookSpeakGen += 1;
  bookSpeaking = false;
  bookUtterance = null;
  stopBookSpeakKeepAlive();
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  setBookIcon();
  if (bookText) bookText.querySelectorAll(".is-speaking").forEach((el) => el.classList.remove("is-speaking"));
}

function renderBookList() {
  if (!bookListEl) return;
  bookListEl.innerHTML = "";
  const query = bookFilter.trim().toLowerCase();
  let shown = 0;
  bookRecords.forEach((book, index) => {
    if (query && !String(book.title || "").toLowerCase().includes(query)) return;
    shown += 1;
    const li = document.createElement("li");
    li.className = "music-item" + (index === bookIndex ? " is-current" : "");
    const nameEl = document.createElement("span");
    nameEl.className = "music-item-name";
    nameEl.textContent = book.title;
    nameEl.title = book.title;
    nameEl.addEventListener("click", () => openBook(index, 0));
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "music-item-del";
    delBtn.textContent = "移除";
    delBtn.addEventListener("click", () => removeBook(index));
    li.append(nameEl, delBtn);
    bookListEl.appendChild(li);
  });
  if (bookEmpty) bookEmpty.hidden = bookRecords.length > 0;
  if (bookNoMatch) bookNoMatch.hidden = !(bookRecords.length > 0 && shown === 0);
}

function renderBookChapter() {
  if (!bookText) return;
  const chapter = bookChapters[bookChapterIndex];
  if (!chapter) {
    bookText.innerHTML = "";
    return;
  }
  bookText.innerHTML = chapter.paragraphs.map((para, index) =>
    `<p class="book-para" data-index="${index}">${escapeHtml(para)}</p>`
  ).join("");
  bookText.querySelectorAll(".book-para").forEach((el) => {
    el.addEventListener("click", () => {
      bookSpeakIndex = Number(el.dataset.index) || 0;
      stopBookSpeak();
      speakCurrentParagraph();
    });
  });
  if (bookNowTitle && bookRecords[bookIndex]) {
    bookNowTitle.textContent = `${bookRecords[bookIndex].title} · ${chapter.title}`;
  }
  if (bookChapter) bookChapter.value = String(bookChapterIndex);
  bookSpeakIndex = 0;
  try {
    localStorage.setItem("nav-book-progress", JSON.stringify({
      id: bookRecords[bookIndex] ? bookRecords[bookIndex].id : 0,
      chapter: bookChapterIndex
    }));
  } catch (error) {}
}

function fillChapterSelect() {
  if (!bookChapter) return;
  bookChapter.innerHTML = bookChapters.map((chapter, index) =>
    `<option value="${index}">${escapeHtml(chapter.title)}</option>`
  ).join("");
  bookChapter.value = String(bookChapterIndex);
}

function openBook(index, chapterIndex) {
  const book = bookRecords[index];
  if (!book) return;
  stopBookSpeak();
  bookIndex = index;
  bookChapters = splitBookChapters(book.text);
  bookChapterIndex = Math.max(0, Math.min(bookChapters.length - 1, chapterIndex || 0));
  if (bookReader) bookReader.hidden = false;
  fillChapterSelect();
  renderBookChapter();
  renderBookList();
}

function speakCurrentParagraph() {
  if (!window.speechSynthesis) {
    showBookError("当前浏览器不支持朗读");
    return;
  }
  const gen = bookSpeakGen;
  const chapter = bookChapters[bookChapterIndex];
  if (!chapter) return;
  if (bookSpeakIndex >= chapter.paragraphs.length) {
    if (bookChapterIndex < bookChapters.length - 1) {
      bookChapterIndex += 1;
      renderBookChapter();
      fillChapterSelect();
      bookSpeakIndex = 0;
    } else {
      stopBookSpeak();
      return;
    }
  }
  const chapterNow = bookChapters[bookChapterIndex];
  const text = chapterNow.paragraphs[bookSpeakIndex] || "";
  if (bookText) {
    bookText.querySelectorAll(".is-speaking").forEach((el) => el.classList.remove("is-speaking"));
    const current = bookText.querySelector(`.book-para[data-index="${bookSpeakIndex}"]`);
    if (current) {
      current.classList.add("is-speaking");
      current.scrollIntoView({ block: "nearest" });
    }
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = /[\u4e00-\u9fff]/.test(text) ? "zh-CN" : "en-US";
  utterance.rate = bookRateValue;
  utterance.onend = () => {
    if (!bookSpeaking || gen !== bookSpeakGen) return;
    bookSpeakIndex += 1;
    speakCurrentParagraph();
  };
  utterance.onerror = () => {
    if (gen !== bookSpeakGen) return;
    stopBookSpeak();
  };
  bookUtterance = utterance;
  bookSpeaking = true;
  setBookIcon();
  window.speechSynthesis.speak(utterance);
  keepBookSpeakAlive();
}

function toggleBookSpeak() {
  if (!bookChapters.length) return;
  if (!window.speechSynthesis) {
    showBookError("当前浏览器不支持朗读");
    return;
  }
  if (bookSpeaking) {
    stopBookSpeak();
    return;
  }
  speakCurrentParagraph();
}

async function loadBookLibrary() {
  try {
    const records = await bookDbOp("readonly", (store) => store.getAll());
    bookRecords = records || [];
    showBookError("");
  } catch (error) {
    bookRecords = [];
    showBookError("读取本地书架失败，本次可重新选择文件");
  }
  renderBookList();
  try {
    const saved = JSON.parse(localStorage.getItem("nav-book-progress") || "null");
    if (saved && saved.id) {
      const index = bookRecords.findIndex((book) => book.id === saved.id);
      if (index >= 0) openBook(index, Number(saved.chapter) || 0);
    }
  } catch (error) {}
}

async function addBookFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  showBookError("");
  let added = -1;
  for (const file of files) {
    const lower = file.name.toLowerCase();
    try {
      if (file.size > 20 * 1024 * 1024) {
        showBookError("电子书过大，请选择 20MB 以内的 TXT 或 EPUB");
        continue;
      }
      let text = "";
      if (lower.endsWith(".epub") || file.type === "application/epub+zip") {
        text = await parseEpub(file);
      } else {
        text = decodeBookBuffer(await file.arrayBuffer());
      }
      text = String(text || "").trim();
      if (!text) {
        showBookError("电子书内容为空或无法解析");
        continue;
      }
      const title = file.name.replace(/\.(txt|epub|md)$/i, "");
      const id = await bookDbOp("readwrite", (store) => store.add({ title, name: file.name, text }));
      bookRecords.push({ id, title, name: file.name, text });
      added = bookRecords.length - 1;
    } catch (error) {
      showBookError("解析电子书失败，请使用 TXT 或 EPUB");
    }
  }
  renderBookList();
  if (added >= 0) openBook(added, 0);
}

async function removeBook(index) {
  const book = bookRecords[index];
  if (!book) return;
  try {
    await bookDbOp("readwrite", (store) => store.delete(book.id));
  } catch (error) {}
  if (index === bookIndex) {
    stopBookSpeak();
    bookIndex = -1;
    bookChapters = [];
    if (bookReader) bookReader.hidden = true;
  } else if (index < bookIndex) {
    bookIndex -= 1;
  }
  bookRecords.splice(index, 1);
  renderBookList();
}

async function clearBookLibrary() {
  if (!bookRecords.length) return;
  const ok = await confirmAction("清空书架", "确定清空全部电子书吗？此操作不可恢复。", "确认清空");
  if (!ok) return;
  trackModule("book-clear");
  stopBookSpeak();
  try {
    await bookDbOp("readwrite", (store) => store.clear());
  } catch (error) {}
  bookRecords = [];
  bookIndex = -1;
  bookChapters = [];
  if (bookReader) bookReader.hidden = true;
  renderBookList();
}

function bindBook() {
  if (!bookToggle || !bookDialog) return;
  loadBookLibrary();
  makeDialogDraggable(bookDialog, bookDialog.querySelector("h2"));
  bookToggle.addEventListener("click", () => {
    closeFunMenu();
    trackModule("book");
    bookDialog.showModal();
  });
  if (bookClose) bookClose.addEventListener("click", () => bookDialog.close());
  bookDialog.addEventListener("click", (event) => {
    if (event.target === bookDialog) bookDialog.close();
  });
  bookDialog.addEventListener("close", () => {
    stopBookSpeak();
    if (bookSearch) bookSearch.value = "";
    bookFilter = "";
    renderBookList();
  });
  if (bookPick && bookInput) {
    bookPick.addEventListener("click", () => bookInput.click());
    bookInput.addEventListener("change", () => {
      addBookFiles(bookInput.files);
      bookInput.value = "";
    });
  }
  if (bookSearch) {
    bookSearch.addEventListener("input", () => {
      bookFilter = bookSearch.value;
      renderBookList();
    });
  }
  if (bookChapter) {
    bookChapter.addEventListener("change", () => {
      stopBookSpeak();
      bookChapterIndex = Number(bookChapter.value) || 0;
      renderBookChapter();
    });
  }
  if (bookPrevCh) {
    bookPrevCh.addEventListener("click", () => {
      if (!bookChapters.length) return;
      stopBookSpeak();
      bookChapterIndex = (bookChapterIndex - 1 + bookChapters.length) % bookChapters.length;
      fillChapterSelect();
      renderBookChapter();
    });
  }
  if (bookNextCh) {
    bookNextCh.addEventListener("click", () => {
      if (!bookChapters.length) return;
      stopBookSpeak();
      bookChapterIndex = (bookChapterIndex + 1) % bookChapters.length;
      fillChapterSelect();
      renderBookChapter();
    });
  }
  if (bookSpeakBtn) bookSpeakBtn.addEventListener("click", toggleBookSpeak);
  if (bookClear) bookClear.addEventListener("click", clearBookLibrary);
  if (bookRate) {
    bookRate.addEventListener("input", () => {
      bookRateValue = Number(bookRate.value) || 1;
      if (bookRateText) bookRateText.textContent = `${bookRateValue.toFixed(1)}x`;
    });
  }
}

const ledgerToggle = document.getElementById("ledger-toggle");
const ledgerDialog = document.getElementById("ledger-dialog");
const ledgerClose = document.getElementById("ledger-close");
const ledgerCancel = document.getElementById("ledger-cancel");
const ledgerSave = document.getElementById("ledger-save");
const ledgerForm = document.getElementById("ledger-form");
const ledgerMonth = document.getElementById("ledger-month");
const ledgerPrevMonth = document.getElementById("ledger-prev-month");
const ledgerNextMonth = document.getElementById("ledger-next-month");
const ledgerIncome = document.getElementById("ledger-income");
const ledgerExpense = document.getElementById("ledger-expense");
const ledgerBalance = document.getElementById("ledger-balance");
const ledgerChannelBars = document.getElementById("ledger-channel-bars");
const ledgerKinds = document.getElementById("ledger-kinds");
const ledgerAmount = document.getElementById("ledger-amount");
const ledgerChannels = document.getElementById("ledger-channels");
const ledgerCategories = document.getElementById("ledger-categories");
const ledgerDay = document.getElementById("ledger-day");
const ledgerNote = document.getElementById("ledger-note");
const ledgerError = document.getElementById("ledger-error");
const ledgerSearch = document.getElementById("ledger-search");
const ledgerListEl = document.getElementById("ledger-list");
const ledgerEmpty = document.getElementById("ledger-empty");
const ledgerNoMatch = document.getElementById("ledger-no-match");
const ledgerAddChannelRow = document.getElementById("ledger-add-channel-row");
const ledgerAddChannel = document.getElementById("ledger-add-channel");
const ledgerAddChannelOk = document.getElementById("ledger-add-channel-ok");
const ledgerAddCategoryRow = document.getElementById("ledger-add-category-row");
const ledgerAddCategory = document.getElementById("ledger-add-category");
const ledgerAddCategoryOk = document.getElementById("ledger-add-category-ok");

const LEDGER_KIND_LABELS = { expense: "支出", income: "收入" };
const LEDGER_CHANNEL_DEFAULTS = {
  alipay: "支付宝",
  wechat: "微信",
  bank: "银行储蓄卡",
  credit: "信用卡",
  cash: "现金",
  other: "其他"
};
const LEDGER_EXPENSE_DEFAULTS = {
  food: "餐饮",
  transport: "交通",
  shopping: "购物",
  housing: "住房",
  medical: "医疗",
  education: "教育",
  fun: "娱乐",
  gift: "人情",
  other: "其他"
};
const LEDGER_INCOME_DEFAULTS = {
  salary: "工资",
  bonus: "奖金",
  refund: "报销",
  invest: "理财",
  gift: "红包",
  other: "其他"
};

let ledgerKind = "expense";
let ledgerChannel = "alipay";
let ledgerCategory = "food";
let ledgerMonthValue = "";
let ledgerEntries = [];
let ledgerSummary = { income: 0, expense: 0, balance: 0, by_channel: [] };
let ledgerFilter = "";
let ledgerBusy = false;
let ledgerEditId = 0;
let ledgerEditTime = "";
let ledgerChannelDict = { ...LEDGER_CHANNEL_DEFAULTS };
let ledgerExpenseDict = { ...LEDGER_EXPENSE_DEFAULTS };
let ledgerIncomeDict = { ...LEDGER_INCOME_DEFAULTS };

function currentMonthValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(value, delta) {
  const [year, month] = String(value || currentMonthValue()).split("-").map(Number);
  const dateObj = new Date(year, month - 1 + delta, 1);
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}`;
}

function monthLastDay(year, month) {
  return new Date(year, month, 0).getDate();
}

function padDatePart(value) {
  return String(value).padStart(2, "0");
}

function syncLedgerDay(monthValue) {
  if (!ledgerDay) return;
  const month = String(monthValue || currentMonthValue());
  const parts = month.split("-").map(Number);
  const year = parts[0];
  const monthNum = parts[1];
  if (!year || !monthNum) return;
  const last = monthLastDay(year, monthNum);
  const start = `${year}-${padDatePart(monthNum)}-01`;
  const end = `${year}-${padDatePart(monthNum)}-${padDatePart(last)}`;
  ledgerDay.min = start;
  ledgerDay.max = end;
  const today = localDay();
  const current = String(ledgerDay.value || "");
  if (current.slice(0, 7) === month) return;
  if (today.slice(0, 7) === month) {
    ledgerDay.value = today;
    return;
  }
  const keepDay = Math.min(parseInt(current.split("-")[2] || "1", 10) || 1, last);
  ledgerDay.value = `${year}-${padDatePart(monthNum)}-${padDatePart(keepDay)}`;
}

function formatYuan(cents) {
  const value = Number(cents || 0) / 100;
  const abs = Math.abs(value).toFixed(2);
  return value < 0 ? `-¥${abs}` : `¥${abs}`;
}

function showLedgerError(message) {
  if (!ledgerError) return;
  if (message) {
    ledgerError.textContent = message;
    ledgerError.hidden = false;
  } else {
    ledgerError.hidden = true;
  }
}

function ledgerCats() {
  return ledgerKind === "income" ? ledgerIncomeDict : ledgerExpenseDict;
}

function firstDictKey(items, preferred) {
  if (preferred && items[preferred]) return preferred;
  return Object.keys(items)[0] || "";
}

function applyLedgerDicts(data) {
  if (!data) return;
  if (data.channels) ledgerChannelDict = data.channels;
  if (data.expense_categories) ledgerExpenseDict = data.expense_categories;
  if (data.income_categories) ledgerIncomeDict = data.income_categories;
  ledgerChannel = firstDictKey(ledgerChannelDict, ledgerChannel);
  ledgerCategory = firstDictKey(ledgerCats(), ledgerCategory);
}

function renderLedgerChips(container, items, selected, onPick, addKind) {
  if (!container) return;
  container.innerHTML = "";
  Object.entries(items).forEach(([key, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "diary-chip" + (key === selected ? " is-active" : "");
    button.textContent = label;
    button.addEventListener("click", () => onPick(key));
    container.appendChild(button);
  });
  if (!addKind) return;
  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "diary-chip ledger-add-chip";
  addBtn.textContent = "+";
  addBtn.setAttribute("aria-label", addKind === "channel" ? "添加渠道" : "添加分类");
  addBtn.addEventListener("click", () => toggleLedgerAddRow(addKind));
  container.appendChild(addBtn);
}

function hideLedgerAddRows() {
  if (ledgerAddChannelRow) ledgerAddChannelRow.hidden = true;
  if (ledgerAddCategoryRow) ledgerAddCategoryRow.hidden = true;
  if (ledgerAddChannel) ledgerAddChannel.value = "";
  if (ledgerAddCategory) ledgerAddCategory.value = "";
}

function toggleLedgerAddRow(kind) {
  const row = kind === "channel" ? ledgerAddChannelRow : ledgerAddCategoryRow;
  const input = kind === "channel" ? ledgerAddChannel : ledgerAddCategory;
  if (!row) return;
  const open = row.hidden;
  hideLedgerAddRows();
  if (open) {
    row.hidden = false;
    if (input) input.focus();
  }
}

function renderLedgerFormChips() {
  renderLedgerChips(ledgerKinds, LEDGER_KIND_LABELS, ledgerKind, (key) => {
    ledgerKind = key;
    ledgerCategory = firstDictKey(ledgerCats(), ledgerCategory);
    hideLedgerAddRows();
    renderLedgerFormChips();
  });
  renderLedgerChips(ledgerChannels, ledgerChannelDict, ledgerChannel, (key) => {
    ledgerChannel = key;
    renderLedgerFormChips();
  }, "channel");
  renderLedgerChips(ledgerCategories, ledgerCats(), ledgerCategory, (key) => {
    ledgerCategory = key;
    renderLedgerFormChips();
  }, "category");
}

function setLedgerEditMode(entry) {
  if (entry) {
    ledgerEditId = entry.id;
    ledgerEditTime = entry.time || "";
    ledgerKind = entry.kind === "income" ? "income" : "expense";
    ledgerChannel = firstDictKey(ledgerChannelDict, entry.channel);
    ledgerCategory = firstDictKey(ledgerCats(), entry.category);
    if (ledgerAmount) ledgerAmount.value = (Number(entry.amount || 0) / 100).toFixed(2);
    if (ledgerNote) ledgerNote.value = entry.note || "";
    if (ledgerDay && entry.day) {
      const month = entry.day.slice(0, 7);
      syncLedgerDay(month);
      ledgerDay.value = entry.day;
      if (month !== ledgerMonthValue) {
        ledgerMonthValue = month;
        loadLedger(month).then(() => {
          if (ledgerEditId === entry.id && ledgerDay) ledgerDay.value = entry.day;
        });
      }
    }
    if (ledgerSave) ledgerSave.textContent = "保存修改";
    if (ledgerCancel) ledgerCancel.hidden = false;
  } else {
    ledgerEditId = 0;
    ledgerEditTime = "";
    if (ledgerAmount) ledgerAmount.value = "";
    if (ledgerNote) ledgerNote.value = "";
    if (ledgerSave) ledgerSave.textContent = "记一笔";
    if (ledgerCancel) ledgerCancel.hidden = true;
    syncLedgerDay(ledgerMonthValue);
  }
  hideLedgerAddRows();
  renderLedgerFormChips();
  renderLedgerList();
}

function renderLedgerSummary() {
  if (ledgerIncome) ledgerIncome.textContent = formatYuan(ledgerSummary.income);
  if (ledgerExpense) ledgerExpense.textContent = formatYuan(ledgerSummary.expense);
  if (ledgerBalance) ledgerBalance.textContent = formatYuan(ledgerSummary.balance);
  if (!ledgerChannelBars) return;
  ledgerChannelBars.innerHTML = "";
  (ledgerSummary.by_channel || []).forEach((item) => {
    const tag = document.createElement("span");
    tag.className = "ledger-channel-tag";
    const parts = [];
    if (item.expense) parts.push(`支 ${formatYuan(item.expense)}`);
    if (item.income) parts.push(`收 ${formatYuan(item.income)}`);
    tag.textContent = `${item.name} ${parts.join(" / ")}`;
    ledgerChannelBars.appendChild(tag);
  });
}

function renderLedgerList() {
  if (!ledgerListEl) return;
  ledgerListEl.innerHTML = "";
  const query = ledgerFilter.trim().toLowerCase();
  let shown = 0;
  ledgerEntries.forEach((entry) => {
    const hay = `${entry.note || ""} ${entry.category_name || ""} ${entry.channel_name || ""} ${LEDGER_KIND_LABELS[entry.kind] || ""}`.toLowerCase();
    if (query && !hay.includes(query)) return;
    shown += 1;
    const li = document.createElement("li");
    li.className = "ledger-item";
    const main = document.createElement("div");
    main.className = "ledger-item-main";
    const title = document.createElement("p");
    title.className = "ledger-item-title";
    title.textContent = entry.note || entry.category_name || LEDGER_KIND_LABELS[entry.kind];
    const meta = document.createElement("p");
    meta.className = "ledger-item-meta";
    meta.textContent = `${entry.day} ${String(entry.time || "").slice(0, 5)} · ${LEDGER_KIND_LABELS[entry.kind]} · ${entry.channel_name} · ${entry.category_name}`;
    main.append(title, meta);
    const amount = document.createElement("span");
    amount.className = "ledger-item-amount " + entry.kind;
    amount.textContent = (entry.kind === "income" ? "+" : "-") + formatYuan(entry.amount).replace("¥", "¥");
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "ledger-item-edit";
    edit.textContent = "编辑";
    edit.addEventListener("click", () => setLedgerEditMode(entry));
    const del = document.createElement("button");
    del.type = "button";
    del.className = "ledger-item-del";
    del.textContent = "删除";
    del.addEventListener("click", () => deleteLedgerEntry(entry.id));
    if (entry.id === ledgerEditId) li.classList.add("is-editing");
    li.append(main, amount, edit, del);
    ledgerListEl.appendChild(li);
  });
  if (ledgerEmpty) ledgerEmpty.hidden = ledgerEntries.length > 0;
  if (ledgerNoMatch) ledgerNoMatch.hidden = !(ledgerEntries.length > 0 && shown === 0);
}

async function loadLedger(month) {
  const target = month || ledgerMonthValue || currentMonthValue();
  ledgerMonthValue = target;
  if (ledgerMonth) ledgerMonth.value = target;
  syncLedgerDay(target);
  try {
    const res = await fetch(`/api/ledger?month=${encodeURIComponent(target)}`);
    if (!res.ok) throw new Error("load failed");
    const data = await res.json();
    ledgerEntries = data.entries || [];
    ledgerSummary = data.summary || { income: 0, expense: 0, balance: 0, by_channel: [] };
    applyLedgerDicts(data);
    renderLedgerFormChips();
    showLedgerError("");
  } catch (error) {
    ledgerEntries = [];
    ledgerSummary = { income: 0, expense: 0, balance: 0, by_channel: [] };
    showLedgerError("记账数据加载失败，请确认服务已运行");
  }
  renderLedgerSummary();
  renderLedgerList();
}

async function saveLedgerEntry(event) {
  event.preventDefault();
  if (ledgerBusy) return;
  const amount = Number(ledgerAmount && ledgerAmount.value);
  if (!(amount > 0)) {
    showLedgerError("请输入大于 0 的金额");
    return;
  }
  ledgerBusy = true;
  showLedgerError("");
  try {
    const payload = {
      kind: ledgerKind,
      amount,
      channel: ledgerChannel,
      category: ledgerCategory,
      day: ledgerDay ? ledgerDay.value : localDay(),
      time: ledgerEditId ? (ledgerEditTime || localTime()) : localTime(),
      note: ledgerNote ? ledgerNote.value.trim() : ""
    };
    if (ledgerEditId) payload.id = ledgerEditId;
    const res = await fetch("/api/ledger", {
      method: ledgerEditId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("save failed");
    const day = ledgerDay ? ledgerDay.value : "";
    if (day && day.slice(0, 7) !== ledgerMonthValue) {
      ledgerMonthValue = day.slice(0, 7);
    }
    setLedgerEditMode(null);
    await loadLedger(ledgerMonthValue);
  } catch (error) {
    showLedgerError("保存失败，请检查金额、渠道和分类");
  }
  ledgerBusy = false;
}

async function deleteLedgerEntry(id) {
  if (!id || ledgerBusy) return;
  const ok = await confirmAction("删除账单", "确定删除这条账单吗？此操作不可恢复。", "确认删除");
  if (!ok) return;
  trackModule("ledger-delete");
  ledgerBusy = true;
  try {
    const res = await fetch(`/api/ledger?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) throw new Error("delete failed");
    if (ledgerEditId === id) setLedgerEditMode(null);
    await loadLedger(ledgerMonthValue);
  } catch (error) {
    showLedgerError("删除失败");
  }
  ledgerBusy = false;
}

async function addLedgerDict(kind, name) {
  const text = String(name || "").trim();
  if (!text) {
    showLedgerError("请输入名称");
    return;
  }
  if (ledgerBusy) return;
  ledgerBusy = true;
  showLedgerError("");
  try {
    const res = await fetch("/api/ledger/dict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name: text })
    });
    if (!res.ok) throw new Error("add dict failed");
    const data = await res.json();
    applyLedgerDicts(data.dicts);
    if (kind === "channel") ledgerChannel = data.key;
    else ledgerCategory = data.key;
    hideLedgerAddRows();
    renderLedgerFormChips();
  } catch (error) {
    showLedgerError("添加失败，名称可能重复或已达上限");
  }
  ledgerBusy = false;
}

function bindLedger() {
  if (!ledgerToggle || !ledgerDialog) return;
  ledgerMonthValue = currentMonthValue();
  if (ledgerMonth) ledgerMonth.value = ledgerMonthValue;
  syncLedgerDay(ledgerMonthValue);
  renderLedgerFormChips();
  makeDialogDraggable(ledgerDialog, ledgerDialog.querySelector("h2"));
  ledgerToggle.addEventListener("click", () => {
    closeLifeMenu();
    trackModule("ledger");
    syncLedgerDay(ledgerMonthValue);
    loadLedger(ledgerMonthValue);
    ledgerDialog.showModal();
  });
  if (ledgerClose) ledgerClose.addEventListener("click", () => ledgerDialog.close());
  ledgerDialog.addEventListener("click", (event) => {
    if (event.target === ledgerDialog) ledgerDialog.close();
  });
  ledgerDialog.addEventListener("close", () => {
    if (ledgerSearch) ledgerSearch.value = "";
    ledgerFilter = "";
    showLedgerError("");
    setLedgerEditMode(null);
  });
  if (ledgerForm) ledgerForm.addEventListener("submit", saveLedgerEntry);
  if (ledgerCancel) ledgerCancel.addEventListener("click", () => setLedgerEditMode(null));
  if (ledgerAddChannelOk) {
    ledgerAddChannelOk.addEventListener("click", () => addLedgerDict("channel", ledgerAddChannel && ledgerAddChannel.value));
  }
  if (ledgerAddChannel) {
    ledgerAddChannel.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        addLedgerDict("channel", ledgerAddChannel.value);
      }
    });
  }
  if (ledgerAddCategoryOk) {
    ledgerAddCategoryOk.addEventListener("click", () => {
      const kind = ledgerKind === "income" ? "income" : "expense";
      addLedgerDict(kind, ledgerAddCategory && ledgerAddCategory.value);
    });
  }
  if (ledgerAddCategory) {
    ledgerAddCategory.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        const kind = ledgerKind === "income" ? "income" : "expense";
        addLedgerDict(kind, ledgerAddCategory.value);
      }
    });
  }
  if (ledgerMonth) {
    ledgerMonth.addEventListener("change", () => {
      ledgerMonthValue = ledgerMonth.value || currentMonthValue();
      loadLedger(ledgerMonthValue);
    });
  }
  if (ledgerPrevMonth) {
    ledgerPrevMonth.addEventListener("click", () => loadLedger(shiftMonth(ledgerMonthValue, -1)));
  }
  if (ledgerNextMonth) {
    ledgerNextMonth.addEventListener("click", () => loadLedger(shiftMonth(ledgerMonthValue, 1)));
  }
  if (ledgerSearch) {
    ledgerSearch.addEventListener("input", () => {
      ledgerFilter = ledgerSearch.value;
      renderLedgerList();
    });
  }
}

function closeToolMenu(prefix) {
  const menu = document.getElementById(prefix + "-menu");
  const list = document.getElementById(prefix + "-menu-list");
  const toggle = document.getElementById(prefix + "-toggle");
  if (list) list.hidden = true;
  if (menu) menu.classList.remove("is-open");
  if (toggle) toggle.setAttribute("aria-expanded", "false");
}

function closeFunMenu() {
  closeToolMenu("fun");
}

function closeLifeMenu() {
  closeToolMenu("life");
}

function closeSettingsMenu() {
  closeToolMenu("settings");
}

function closeToolsMenu() {
  closeToolMenu("tools");
}

function closeAllToolMenus() {
  closeFunMenu();
  closeLifeMenu();
  closeToolsMenu();
  closeSettingsMenu();
}

function bindToolMenu(prefix, trackKey) {
  const menu = document.getElementById(prefix + "-menu");
  const list = document.getElementById(prefix + "-menu-list");
  const toggle = document.getElementById(prefix + "-toggle");
  if (!menu || !list || !toggle) return;
  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = list.hidden;
    closeAllToolMenus();
    if (open) {
      list.hidden = false;
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      trackModule(trackKey);
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) closeToolMenu(prefix);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeToolMenu(prefix);
  });
}

const assetToggle = document.getElementById("asset-toggle");
const assetDialog = document.getElementById("asset-dialog");
const assetClose = document.getElementById("asset-close");
const assetCancel = document.getElementById("asset-cancel");
const assetSave = document.getElementById("asset-save");
const assetForm = document.getElementById("asset-form");
const assetTotal = document.getElementById("asset-total");
const assetDebt = document.getElementById("asset-debt");
const assetNet = document.getElementById("asset-net");
const assetKindBars = document.getElementById("asset-kind-bars");
const assetKinds = document.getElementById("asset-kinds");
const assetName = document.getElementById("asset-name");
const assetAmount = document.getElementById("asset-amount");
const assetNote = document.getElementById("asset-note");
const assetError = document.getElementById("asset-error");
const assetSearch = document.getElementById("asset-search");
const assetListEl = document.getElementById("asset-list");
const assetEmpty = document.getElementById("asset-empty");
const assetNoMatch = document.getElementById("asset-no-match");

const ASSET_KIND_LABELS = {
  house: "房子",
  car: "车子",
  deposit: "存款",
  cash: "现金",
  debt: "负债",
  item: "物品",
  other: "其他"
};

let assetKind = "house";
let assetEntries = [];
let assetSummary = { assets: 0, debt: 0, net: 0, by_kind: [] };
let assetFilter = "";
let assetBusy = false;
let assetEditId = 0;

function showAssetError(message) {
  if (!assetError) return;
  if (message) {
    assetError.textContent = message;
    assetError.hidden = false;
  } else {
    assetError.hidden = true;
  }
}

function renderAssetKinds() {
  if (!assetKinds) return;
  assetKinds.innerHTML = "";
  Object.entries(ASSET_KIND_LABELS).forEach(([key, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "diary-chip" + (key === assetKind ? " is-active" : "");
    button.textContent = label;
    button.addEventListener("click", () => {
      assetKind = key;
      renderAssetKinds();
    });
    assetKinds.appendChild(button);
  });
}

function setAssetEditMode(entry) {
  if (entry) {
    assetEditId = entry.id;
    assetKind = ASSET_KIND_LABELS[entry.kind] ? entry.kind : "other";
    if (assetName) assetName.value = entry.name || "";
    if (assetAmount) assetAmount.value = (Number(entry.amount || 0) / 100).toFixed(2);
    if (assetNote) assetNote.value = entry.note || "";
    if (assetSave) assetSave.textContent = "保存修改";
    if (assetCancel) assetCancel.hidden = false;
  } else {
    assetEditId = 0;
    if (assetName) assetName.value = "";
    if (assetAmount) assetAmount.value = "";
    if (assetNote) assetNote.value = "";
    if (assetSave) assetSave.textContent = "记一笔";
    if (assetCancel) assetCancel.hidden = true;
  }
  renderAssetKinds();
  renderAssetList();
}

function renderAssetSummary() {
  if (assetTotal) assetTotal.textContent = formatYuan(assetSummary.assets);
  if (assetDebt) assetDebt.textContent = formatYuan(assetSummary.debt);
  if (assetNet) assetNet.textContent = formatYuan(assetSummary.net);
  if (!assetKindBars) return;
  assetKindBars.innerHTML = "";
  (assetSummary.by_kind || []).forEach((item) => {
    const tag = document.createElement("span");
    tag.className = "ledger-channel-tag";
    tag.textContent = `${item.name} ${formatYuan(item.amount)}`;
    assetKindBars.appendChild(tag);
  });
}

function renderAssetList() {
  if (!assetListEl) return;
  assetListEl.innerHTML = "";
  const query = assetFilter.trim().toLowerCase();
  let shown = 0;
  assetEntries.forEach((entry) => {
    const hay = `${entry.name || ""} ${entry.note || ""} ${entry.kind_name || ASSET_KIND_LABELS[entry.kind] || ""}`.toLowerCase();
    if (query && !hay.includes(query)) return;
    shown += 1;
    const li = document.createElement("li");
    li.className = "ledger-item";
    const main = document.createElement("div");
    main.className = "ledger-item-main";
    const title = document.createElement("p");
    title.className = "ledger-item-title";
    title.textContent = entry.name || entry.kind_name || ASSET_KIND_LABELS[entry.kind];
    const meta = document.createElement("p");
    meta.className = "ledger-item-meta";
    meta.textContent = `${entry.kind_name || ASSET_KIND_LABELS[entry.kind] || ""}${entry.note ? " · " + entry.note : ""}`;
    main.append(title, meta);
    const amount = document.createElement("span");
    amount.className = "ledger-item-amount asset-item-amount " + (entry.kind === "debt" ? "debt" : "asset");
    amount.textContent = (entry.kind === "debt" ? "-" : "") + formatYuan(entry.amount);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "ledger-item-edit";
    edit.textContent = "编辑";
    edit.addEventListener("click", () => setAssetEditMode(entry));
    const del = document.createElement("button");
    del.type = "button";
    del.className = "ledger-item-del";
    del.textContent = "删除";
    del.addEventListener("click", () => deleteAssetEntry(entry.id));
    if (entry.id === assetEditId) li.classList.add("is-editing");
    li.append(main, amount, edit, del);
    assetListEl.appendChild(li);
  });
  if (assetEmpty) assetEmpty.hidden = assetEntries.length > 0;
  if (assetNoMatch) assetNoMatch.hidden = !(assetEntries.length > 0 && shown === 0);
}

async function loadAssets() {
  try {
    const res = await fetch("/api/assets");
    if (!res.ok) throw new Error("load failed");
    const data = await res.json();
    assetEntries = data.entries || [];
    assetSummary = data.summary || { assets: 0, debt: 0, net: 0, by_kind: [] };
    showAssetError("");
  } catch (error) {
    assetEntries = [];
    assetSummary = { assets: 0, debt: 0, net: 0, by_kind: [] };
    showAssetError("资产数据加载失败，请确认服务已运行");
  }
  renderAssetSummary();
  renderAssetList();
}

async function saveAssetEntry(event) {
  event.preventDefault();
  if (assetBusy) return;
  const name = assetName ? assetName.value.trim() : "";
  const amount = Number(assetAmount && assetAmount.value);
  if (!name) {
    showAssetError("请输入资产名称");
    return;
  }
  if (!(amount > 0)) {
    showAssetError("请输入大于 0 的金额");
    return;
  }
  if (assetKind === "item" && amount < 100) {
    showAssetError("物品请记录价格超过 100 元的");
    return;
  }
  assetBusy = true;
  showAssetError("");
  try {
    const payload = {
      kind: assetKind,
      name,
      amount,
      note: assetNote ? assetNote.value.trim() : ""
    };
    if (assetEditId) payload.id = assetEditId;
    const res = await fetch("/api/assets", {
      method: assetEditId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("save failed");
    setAssetEditMode(null);
    await loadAssets();
  } catch (error) {
    showAssetError("保存失败，请检查名称、类型和金额");
  }
  assetBusy = false;
}

async function deleteAssetEntry(id) {
  if (!id || assetBusy) return;
  const ok = await confirmAction("删除资产", "确定删除这条资产吗？此操作不可恢复。", "确认删除");
  if (!ok) return;
  trackModule("asset-delete");
  assetBusy = true;
  try {
    const res = await fetch(`/api/assets?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) throw new Error("delete failed");
    if (assetEditId === id) setAssetEditMode(null);
    await loadAssets();
  } catch (error) {
    showAssetError("删除失败，请稍后重试");
  }
  assetBusy = false;
}

function bindAsset() {
  if (!assetToggle || !assetDialog) return;
  renderAssetKinds();
  makeDialogDraggable(assetDialog, assetDialog.querySelector("h2"));
  assetToggle.addEventListener("click", () => {
    closeLifeMenu();
    trackModule("asset");
    loadAssets();
    assetDialog.showModal();
  });
  if (assetClose) assetClose.addEventListener("click", () => assetDialog.close());
  assetDialog.addEventListener("click", (event) => {
    if (event.target === assetDialog) assetDialog.close();
  });
  assetDialog.addEventListener("close", () => {
    if (assetSearch) assetSearch.value = "";
    assetFilter = "";
    showAssetError("");
    setAssetEditMode(null);
  });
  if (assetForm) assetForm.addEventListener("submit", saveAssetEntry);
  if (assetCancel) assetCancel.addEventListener("click", () => setAssetEditMode(null));
  if (assetSearch) {
    assetSearch.addEventListener("input", () => {
      assetFilter = assetSearch.value;
      renderAssetList();
    });
  }
}

function createPeopleModule(config) {
  const els = {
    toggle: document.getElementById(config.prefix + "-toggle"),
    dialog: document.getElementById(config.prefix + "-dialog"),
    close: document.getElementById(config.prefix + "-close"),
    cancel: document.getElementById(config.prefix + "-cancel"),
    save: document.getElementById(config.prefix + "-save"),
    form: document.getElementById(config.prefix + "-form"),
    relations: document.getElementById(config.prefix + "-relations"),
    name: document.getElementById(config.prefix + "-name"),
    phone: document.getElementById(config.prefix + "-phone"),
    birthday: document.getElementById(config.prefix + "-birthday"),
    note: document.getElementById(config.prefix + "-note"),
    error: document.getElementById(config.prefix + "-error"),
    search: document.getElementById(config.prefix + "-search"),
    list: document.getElementById(config.prefix + "-list"),
    empty: document.getElementById(config.prefix + "-empty"),
    noMatch: document.getElementById(config.prefix + "-no-match")
  };
  const state = {
    relation: Object.keys(config.relations)[0],
    entries: [],
    filter: "",
    busy: false,
    editId: 0
  };

  function showError(message) {
    if (!els.error) return;
    if (message) {
      els.error.textContent = message;
      els.error.hidden = false;
    } else {
      els.error.hidden = true;
    }
  }

  function renderRelations() {
    if (!els.relations) return;
    els.relations.innerHTML = "";
    Object.entries(config.relations).forEach(([key, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "diary-chip" + (key === state.relation ? " is-active" : "");
      button.textContent = label;
      button.addEventListener("click", () => {
        state.relation = key;
        renderRelations();
      });
      els.relations.appendChild(button);
    });
  }

  function setEditMode(entry) {
    if (entry) {
      state.editId = entry.id;
      state.relation = config.relations[entry.relation] ? entry.relation : Object.keys(config.relations)[0];
      if (els.name) els.name.value = entry.name || "";
      if (els.phone) els.phone.value = entry.phone || "";
      if (els.birthday) els.birthday.value = entry.birthday || "";
      if (els.note) els.note.value = entry.note || "";
      if (els.save) els.save.textContent = "保存修改";
      if (els.cancel) els.cancel.hidden = false;
    } else {
      state.editId = 0;
      if (els.name) els.name.value = "";
      if (els.phone) els.phone.value = "";
      if (els.birthday) els.birthday.value = "";
      if (els.note) els.note.value = "";
      if (els.save) els.save.textContent = config.addLabel;
      if (els.cancel) els.cancel.hidden = true;
    }
    renderRelations();
    renderList();
  }

  function renderList() {
    if (!els.list) return;
    els.list.innerHTML = "";
    const query = state.filter.trim().toLowerCase();
    let shown = 0;
    state.entries.forEach((entry) => {
      const hay = `${entry.name || ""} ${entry.relation_name || ""} ${entry.phone || ""} ${entry.note || ""}`.toLowerCase();
      if (query && !hay.includes(query)) return;
      shown += 1;
      const li = document.createElement("li");
      li.className = "ledger-item";
      const main = document.createElement("div");
      main.className = "ledger-item-main";
      const title = document.createElement("p");
      title.className = "ledger-item-title";
      title.textContent = entry.name;
      const meta = document.createElement("p");
      meta.className = "ledger-item-meta";
      const bits = [entry.relation_name];
      if (entry.phone) bits.push(entry.phone);
      if (entry.birthday) bits.push("生日 " + entry.birthday);
      if (entry.note) bits.push(entry.note);
      meta.textContent = bits.join(" · ");
      main.append(title, meta);
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "ledger-item-edit";
      edit.textContent = "编辑";
      edit.addEventListener("click", () => setEditMode(entry));
      const del = document.createElement("button");
      del.type = "button";
      del.className = "ledger-item-del";
      del.textContent = "删除";
      del.addEventListener("click", () => removeEntry(entry.id));
      if (entry.id === state.editId) li.classList.add("is-editing");
      li.append(main, edit, del);
      els.list.appendChild(li);
    });
    if (els.empty) els.empty.hidden = state.entries.length > 0;
    if (els.noMatch) els.noMatch.hidden = !(state.entries.length > 0 && shown === 0);
  }

  async function load() {
    try {
      const res = await fetch(config.api);
      if (!res.ok) throw new Error("load failed");
      const data = await res.json();
      state.entries = data.entries || [];
      showError("");
    } catch (error) {
      state.entries = [];
      showError(config.loadError);
    }
    renderList();
  }

  async function save(event) {
    event.preventDefault();
    if (state.busy) return;
    const name = els.name ? els.name.value.trim() : "";
    if (!name) {
      showError("请输入姓名");
      return;
    }
    state.busy = true;
    showError("");
    try {
      const payload = {
        name,
        relation: state.relation,
        phone: els.phone ? els.phone.value.trim() : "",
        birthday: els.birthday ? els.birthday.value : "",
        note: els.note ? els.note.value.trim() : ""
      };
      if (state.editId) payload.id = state.editId;
      const res = await fetch(config.api, {
        method: state.editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("save failed");
      setEditMode(null);
      await load();
      if (config.onChanged) config.onChanged();
    } catch (error) {
      showError("保存失败，请检查姓名和关系");
    }
    state.busy = false;
  }

  async function removeEntry(id) {
    if (!id || state.busy) return;
    const ok = await confirmAction(config.deleteTitle, config.deleteMessage, "确认删除");
    if (!ok) return;
    trackModule(config.deleteKey);
    state.busy = true;
    try {
      const res = await fetch(`${config.api}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
      if (state.editId === id) setEditMode(null);
      await load();
      if (config.onChanged) config.onChanged();
    } catch (error) {
      showError("删除失败，请稍后重试");
    }
    state.busy = false;
  }

  function bind() {
    if (!els.toggle || !els.dialog) return;
    renderRelations();
    makeDialogDraggable(els.dialog, els.dialog.querySelector("h2"));
    els.toggle.addEventListener("click", () => {
      closeLifeMenu();
      trackModule(config.trackKey);
      load();
      els.dialog.showModal();
    });
    if (els.close) els.close.addEventListener("click", () => els.dialog.close());
    els.dialog.addEventListener("click", (event) => {
      if (event.target === els.dialog) els.dialog.close();
    });
    els.dialog.addEventListener("close", () => {
      if (els.search) els.search.value = "";
      state.filter = "";
      showError("");
      setEditMode(null);
    });
    if (els.form) els.form.addEventListener("submit", save);
    if (els.cancel) els.cancel.addEventListener("click", () => setEditMode(null));
    if (els.search) {
      els.search.addEventListener("input", () => {
        state.filter = els.search.value;
        renderList();
      });
    }
  }

  return { bind, load };
}

const FAMILY_RELATIONS = {
  self: "本人",
  spouse: "配偶",
  father: "父亲",
  mother: "母亲",
  son: "儿子",
  daughter: "女儿",
  grandpa: "爷爷",
  grandma: "奶奶",
  other: "其他"
};
const RELATIVE_RELATIONS = {
  relative: "亲戚",
  friend: "朋友",
  classmate: "同学",
  colleague: "同事",
  neighbor: "邻居",
  other: "其他"
};
const CHORE_KIND_LABELS = {
  sweep: "扫地",
  mop: "拖地",
  dishes: "洗碗",
  grocery: "买菜",
  trash: "倒垃圾",
  laundry: "洗衣",
  cook: "做饭",
  other: "其他"
};

const choreToggle = document.getElementById("chore-toggle");
const choreDialog = document.getElementById("chore-dialog");
const choreClose = document.getElementById("chore-close");
const choreCancel = document.getElementById("chore-cancel");
const choreSave = document.getElementById("chore-save");
const choreForm = document.getElementById("chore-form");
const choreTotal = document.getElementById("chore-total");
const chorePending = document.getElementById("chore-pending");
const choreDoneCount = document.getElementById("chore-done");
const choreKinds = document.getElementById("chore-kinds");
const choreTitle = document.getElementById("chore-title");
const choreMember = document.getElementById("chore-member");
const choreDay = document.getElementById("chore-day");
const choreNote = document.getElementById("chore-note");
const choreError = document.getElementById("chore-error");
const choreSearch = document.getElementById("chore-search");
const choreListEl = document.getElementById("chore-list");
const choreEmpty = document.getElementById("chore-empty");
const choreNoMatch = document.getElementById("chore-no-match");

let choreKind = "sweep";
let choreEntries = [];
let choreMembers = [];
let choreSummary = { total: 0, pending: 0, done: 0, today_pending: 0 };
let choreFilter = "";
let choreBusy = false;
let choreEditId = 0;

function showChoreError(message) {
  if (!choreError) return;
  if (message) {
    choreError.textContent = message;
    choreError.hidden = false;
  } else {
    choreError.hidden = true;
  }
}

function renderChoreKinds() {
  if (!choreKinds) return;
  choreKinds.innerHTML = "";
  Object.entries(CHORE_KIND_LABELS).forEach(([key, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "diary-chip" + (key === choreKind ? " is-active" : "");
    button.textContent = label;
    button.addEventListener("click", () => {
      choreKind = key;
      renderChoreKinds();
    });
    choreKinds.appendChild(button);
  });
}

function renderChoreMembers(preferred) {
  if (!choreMember) return;
  const current = preferred == null ? choreMember.value : String(preferred);
  choreMember.innerHTML = "";
  const empty = document.createElement("option");
  empty.value = "0";
  empty.textContent = choreMembers.length ? "未指定" : "请先添加家人";
  choreMember.appendChild(empty);
  choreMembers.forEach((member) => {
    const option = document.createElement("option");
    option.value = String(member.id);
    option.textContent = member.name;
    choreMember.appendChild(option);
  });
  choreMember.value = current && Array.from(choreMember.options).some((item) => item.value === current) ? current : "0";
}

function setChoreEditMode(entry) {
  if (entry) {
    choreEditId = entry.id;
    choreKind = CHORE_KIND_LABELS[entry.kind] ? entry.kind : "other";
    if (choreTitle) choreTitle.value = entry.title || "";
    if (choreDay) choreDay.value = entry.day || localDay();
    if (choreNote) choreNote.value = entry.note || "";
    renderChoreMembers(entry.member_id || 0);
    if (choreSave) choreSave.textContent = "保存修改";
    if (choreCancel) choreCancel.hidden = false;
  } else {
    choreEditId = 0;
    if (choreTitle) choreTitle.value = "";
    if (choreDay) choreDay.value = localDay();
    if (choreNote) choreNote.value = "";
    renderChoreMembers(0);
    if (choreSave) choreSave.textContent = "布置家务";
    if (choreCancel) choreCancel.hidden = true;
  }
  renderChoreKinds();
  renderChoreList();
}

function renderChoreSummary() {
  if (choreTotal) choreTotal.textContent = String(choreSummary.total || 0);
  if (chorePending) chorePending.textContent = String(choreSummary.pending || 0);
  if (choreDoneCount) choreDoneCount.textContent = String(choreSummary.done || 0);
}

function renderChoreList() {
  if (!choreListEl) return;
  choreListEl.innerHTML = "";
  const query = choreFilter.trim().toLowerCase();
  let shown = 0;
  choreEntries.forEach((entry) => {
    const hay = `${entry.title || ""} ${entry.kind_name || ""} ${entry.member_name || ""} ${entry.note || ""}`.toLowerCase();
    if (query && !hay.includes(query)) return;
    shown += 1;
    const li = document.createElement("li");
    li.className = "ledger-item chore-item" + (entry.done ? " is-done" : "");
    const main = document.createElement("div");
    main.className = "ledger-item-main";
    const title = document.createElement("p");
    title.className = "ledger-item-title";
    title.textContent = entry.title || entry.kind_name;
    const meta = document.createElement("p");
    meta.className = "ledger-item-meta";
    const bits = [entry.kind_name, entry.day];
    bits.push(entry.member_name || "未指定");
    if (entry.note) bits.push(entry.note);
    meta.textContent = bits.join(" · ");
    main.append(title, meta);
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "chore-item-done";
    doneBtn.textContent = entry.done ? "取消完成" : "完成";
    doneBtn.addEventListener("click", () => toggleChoreDone(entry));
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "ledger-item-edit";
    edit.textContent = "编辑";
    edit.addEventListener("click", () => setChoreEditMode(entry));
    const del = document.createElement("button");
    del.type = "button";
    del.className = "ledger-item-del";
    del.textContent = "删除";
    del.addEventListener("click", () => deleteChoreEntry(entry.id));
    if (entry.id === choreEditId) li.classList.add("is-editing");
    li.append(main, doneBtn, edit, del);
    choreListEl.appendChild(li);
  });
  if (choreEmpty) choreEmpty.hidden = choreEntries.length > 0;
  if (choreNoMatch) choreNoMatch.hidden = !(choreEntries.length > 0 && shown === 0);
}

async function loadChores() {
  try {
    const res = await fetch("/api/chores");
    if (!res.ok) throw new Error("load failed");
    const data = await res.json();
    choreEntries = data.entries || [];
    choreMembers = data.members || [];
    choreSummary = data.summary || { total: 0, pending: 0, done: 0, today_pending: 0 };
    showChoreError("");
  } catch (error) {
    choreEntries = [];
    choreMembers = [];
    choreSummary = { total: 0, pending: 0, done: 0, today_pending: 0 };
    showChoreError("家务数据加载失败，请确认服务已运行");
  }
  renderChoreMembers(choreMember ? choreMember.value : 0);
  renderChoreSummary();
  renderChoreList();
}

async function saveChoreEntry(event) {
  event.preventDefault();
  if (choreBusy) return;
  choreBusy = true;
  showChoreError("");
  try {
    const payload = {
      kind: choreKind,
      title: choreTitle ? choreTitle.value.trim() : "",
      member_id: Number(choreMember && choreMember.value) || 0,
      day: choreDay && choreDay.value ? choreDay.value : localDay(),
      note: choreNote ? choreNote.value.trim() : "",
      done: 0
    };
    if (choreEditId) {
      const current = choreEntries.find((item) => item.id === choreEditId);
      payload.id = choreEditId;
      payload.done = current && current.done ? 1 : 0;
    }
    const res = await fetch("/api/chores", {
      method: choreEditId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("save failed");
    setChoreEditMode(null);
    await loadChores();
  } catch (error) {
    showChoreError("保存失败，请检查家务类型和日期");
  }
  choreBusy = false;
}

async function toggleChoreDone(entry) {
  if (!entry || choreBusy) return;
  choreBusy = true;
  try {
    const res = await fetch("/api/chores", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: entry.id,
        kind: entry.kind,
        title: entry.title,
        member_id: entry.member_id || 0,
        day: entry.day,
        note: entry.note || "",
        done: entry.done ? 0 : 1
      })
    });
    if (!res.ok) throw new Error("save failed");
    await loadChores();
  } catch (error) {
    showChoreError("更新状态失败，请稍后重试");
  }
  choreBusy = false;
}

async function deleteChoreEntry(id) {
  if (!id || choreBusy) return;
  const ok = await confirmAction("删除家务", "确定删除这条家务吗？此操作不可恢复。", "确认删除");
  if (!ok) return;
  trackModule("chore-delete");
  choreBusy = true;
  try {
    const res = await fetch(`/api/chores?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) throw new Error("delete failed");
    if (choreEditId === id) setChoreEditMode(null);
    await loadChores();
  } catch (error) {
    showChoreError("删除失败，请稍后重试");
  }
  choreBusy = false;
}

function bindChore() {
  if (!choreToggle || !choreDialog) return;
  renderChoreKinds();
  if (choreDay) choreDay.value = localDay();
  makeDialogDraggable(choreDialog, choreDialog.querySelector("h2"));
  choreToggle.addEventListener("click", () => {
    closeLifeMenu();
    trackModule("chore");
    loadChores();
    choreDialog.showModal();
  });
  if (choreClose) choreClose.addEventListener("click", () => choreDialog.close());
  choreDialog.addEventListener("click", (event) => {
    if (event.target === choreDialog) choreDialog.close();
  });
  choreDialog.addEventListener("close", () => {
    if (choreSearch) choreSearch.value = "";
    choreFilter = "";
    showChoreError("");
    setChoreEditMode(null);
  });
  if (choreForm) choreForm.addEventListener("submit", saveChoreEntry);
  if (choreCancel) choreCancel.addEventListener("click", () => setChoreEditMode(null));
  if (choreSearch) {
    choreSearch.addEventListener("input", () => {
      choreFilter = choreSearch.value;
      renderChoreList();
    });
  }
}

const familyModule = createPeopleModule({
  prefix: "family",
  api: "/api/family",
  relations: FAMILY_RELATIONS,
  addLabel: "添加家人",
  trackKey: "family",
  deleteKey: "family-delete",
  deleteTitle: "删除家人",
  deleteMessage: "确定删除这位家人吗？已布置给 TA 的家务会变成未指定。",
  loadError: "家人数据加载失败，请确认服务已运行",
  onChanged: loadChores
});
const relativeModule = createPeopleModule({
  prefix: "relative",
  api: "/api/relatives",
  relations: RELATIVE_RELATIONS,
  addLabel: "添加亲友",
  trackKey: "relative",
  deleteKey: "relative-delete",
  deleteTitle: "删除亲友",
  deleteMessage: "确定删除这位亲友吗？此操作不可恢复。",
  loadError: "亲友数据加载失败，请确认服务已运行"
});

const SKINS = [
  { id: "classic", name: "默认", desc: "原来的暖纸蓝按钮", colors: ["#f4efe6", "#1565c0", "#6b4e2e"] },
  { id: "guofeng", name: "国风", desc: "水墨山水，朱红点缀", colors: ["#efe6d4", "#b23a2f", "#4d463c"] },
  { id: "scifi", name: "科幻", desc: "冷蓝界面，霓虹描边", colors: ["#e8eef5", "#00acc1", "#0277bd"] },
  { id: "anime", name: "二次元", desc: "粉紫高饱和，少女感", colors: ["#fff0f5", "#ec407a", "#ab47bc"] },
  { id: "ocean", name: "海盐", desc: "青绿清爽，海岸风", colors: ["#eef6f4", "#00897b", "#0277bd"] }
];

function currentSkin() {
  const value = document.documentElement.dataset.skin;
  return SKINS.some((item) => item.id === value) ? value : "classic";
}

function applySkin(skinId) {
  const skin = SKINS.some((item) => item.id === skinId) ? skinId : "classic";
  document.documentElement.dataset.skin = skin;
  try {
    localStorage.setItem("nav-skin", skin);
  } catch (error) {}
}

function renderSkinList() {
  const list = document.getElementById("skin-list");
  if (!list) return;
  const active = currentSkin();
  list.innerHTML = "";
  SKINS.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "skin-item" + (item.id === active ? " is-active" : "");
    button.innerHTML = `<span class="skin-item-copy"><span class="skin-item-name">${item.name}</span><span class="skin-item-desc">${item.desc}</span></span><span class="skin-swatches">${item.colors.map((color) => `<span class="skin-swatch" style="background:${color}"></span>`).join("")}</span>`;
    button.addEventListener("click", () => {
      applySkin(item.id);
      renderSkinList();
    });
    list.appendChild(button);
  });
}

function bindSkin() {
  const skinToggle = document.getElementById("skin-toggle");
  const skinDialog = document.getElementById("skin-dialog");
  const skinClose = document.getElementById("skin-close");
  applySkin(currentSkin());
  if (!skinToggle || !skinDialog) return;
  skinToggle.addEventListener("click", () => {
    closeSettingsMenu();
    trackModule("skin");
    renderSkinList();
    skinDialog.showModal();
  });
  if (skinClose) skinClose.addEventListener("click", () => skinDialog.close());
  skinDialog.addEventListener("click", (event) => {
    if (event.target === skinDialog) skinDialog.close();
  });
}

const CALC_HISTORY_KEY = "nav-calc-history";
const CALC_HISTORY_MAX = 200;
const CALC_OP_LABEL = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function bindCalc() {
  const calcToggle = document.getElementById("calc-toggle");
  const calcDialog = document.getElementById("calc-dialog");
  const calcClose = document.getElementById("calc-close");
  const calcPad = document.getElementById("calc-pad");
  const calcExpr = document.getElementById("calc-expr");
  const calcDisplay = document.getElementById("calc-display");
  const calcHistoryList = document.getElementById("calc-history-list");
  const calcHistoryEmpty = document.getElementById("calc-history-empty");
  const calcHistoryClear = document.getElementById("calc-history-clear");
  const calcBasic = document.getElementById("calc-basic");
  const loanPanel = document.getElementById("calc-loan");
  const loanAmount = document.getElementById("loan-amount");
  const loanRate = document.getElementById("loan-rate");
  const loanYears = document.getElementById("loan-years");
  const loanMethod = document.getElementById("loan-method");
  const loanCalcBtn = document.getElementById("loan-calc");
  const loanResetBtn = document.getElementById("loan-reset");
  const loanError = document.getElementById("loan-error");
  const loanResult = document.getElementById("loan-result");
  const loanSummary = document.getElementById("loan-summary");
  const loanSchedule = document.getElementById("loan-schedule");
  if (!calcToggle || !calcDialog) return;

  let current = "0";
  let stored = null;
  let op = "";
  let fresh = true;
  let exprText = "";

  function loadHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(CALC_HISTORY_KEY) || "[]");
      return Array.isArray(raw) ? raw.slice(0, CALC_HISTORY_MAX) : [];
    } catch (error) {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      localStorage.setItem(CALC_HISTORY_KEY, JSON.stringify(items.slice(0, CALC_HISTORY_MAX)));
    } catch (error) {}
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) return "错误";
    const text = String(Number(value.toPrecision(12)));
    return text;
  }

  function renderDisplay() {
    if (calcDisplay) calcDisplay.textContent = current;
    if (calcExpr) calcExpr.textContent = exprText;
  }

  function renderHistory() {
    const items = loadHistory();
    if (calcHistoryList) {
      calcHistoryList.innerHTML = "";
      items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "calc-history-item";
        const exprEl = document.createElement("span");
        exprEl.className = "calc-history-expr";
        exprEl.textContent = item.expr;
        const resultEl = document.createElement("span");
        resultEl.className = "calc-history-result";
        resultEl.textContent = item.result;
        button.append(exprEl, resultEl);
        button.addEventListener("click", () => {
          current = String(item.result);
          stored = null;
          op = "";
          fresh = true;
          exprText = item.expr;
          renderDisplay();
        });
        calcHistoryList.appendChild(button);
      });
    }
    if (calcHistoryEmpty) calcHistoryEmpty.hidden = items.length > 0;
  }

  function pushHistory(expr, result) {
    const items = loadHistory();
    items.unshift({ expr, result, at: Date.now() });
    saveHistory(items.slice(0, CALC_HISTORY_MAX));
    renderHistory();
  }

  function compute(a, operator, b) {
    if (operator === "+") return a + b;
    if (operator === "-") return a - b;
    if (operator === "*") return a * b;
    if (operator === "/") return b === 0 ? NaN : a / b;
    return b;
  }

  function inputDigit(digit) {
    if (fresh || current === "0" || current === "错误") {
      current = digit;
      fresh = false;
    } else if (current.replace("-", "").replace(".", "").length < 16) {
      current += digit;
    }
    renderDisplay();
  }

  function inputDot() {
    if (fresh || current === "错误") {
      current = "0.";
      fresh = false;
    } else if (!current.includes(".")) {
      current += ".";
    }
    renderDisplay();
  }

  function inputOp(nextOp) {
    const value = Number(current);
    if (stored !== null && op && !fresh) {
      const result = compute(stored, op, value);
      current = formatNumber(result);
      stored = Number(current);
    } else {
      stored = Number.isFinite(value) ? value : stored;
    }
    op = nextOp;
    fresh = true;
    exprText = `${formatNumber(stored)} ${CALC_OP_LABEL[nextOp] || nextOp}`;
    renderDisplay();
  }

  function inputEq() {
    if (stored === null || !op) return;
    const value = Number(current);
    const left = formatNumber(stored);
    const right = formatNumber(value);
    const result = compute(stored, op, value);
    const text = formatNumber(result);
    const full = `${left} ${CALC_OP_LABEL[op] || op} ${right}`;
    current = text;
    exprText = full;
    if (Number.isFinite(result)) pushHistory(full, text);
    stored = null;
    op = "";
    fresh = true;
    renderDisplay();
  }

  function inputClear() {
    current = "0";
    stored = null;
    op = "";
    fresh = true;
    exprText = "";
    renderDisplay();
  }

  function inputBack() {
    if (fresh || current === "错误") return;
    current = current.length <= 1 || (current.length === 2 && current.startsWith("-")) ? "0" : current.slice(0, -1);
    if (current === "-0") current = "0";
    renderDisplay();
  }

  function inputSign() {
    if (current === "0" || current === "错误") return;
    current = current.startsWith("-") ? current.slice(1) : "-" + current;
    renderDisplay();
  }

  function inputPercent() {
    const value = Number(current);
    if (!Number.isFinite(value)) return;
    current = formatNumber(value / 100);
    fresh = true;
    renderDisplay();
  }

  if (calcPad) {
    calcPad.addEventListener("click", (event) => {
      const key = event.target.closest("[data-calc]");
      if (!key) return;
      const action = key.dataset.calc;
      if (action === "digit") inputDigit(key.dataset.digit);
      else if (action === "dot") inputDot();
      else if (action === "op") inputOp(key.dataset.op);
      else if (action === "eq") inputEq();
      else if (action === "clear") inputClear();
      else if (action === "back") inputBack();
      else if (action === "sign") inputSign();
      else if (action === "percent") inputPercent();
    });
  }

  const loanMoneyFmt = new Intl.NumberFormat("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function loanMoney(value) {
    return "¥" + loanMoneyFmt.format(value);
  }

  function switchCalcTab(view) {
    const isLoan = view === "loan";
    calcDialog.querySelectorAll("[data-calc-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.calcTab === view);
    });
    if (calcBasic) calcBasic.hidden = isLoan;
    if (loanPanel) loanPanel.hidden = !isLoan;
  }

  function setLoanError(text) {
    if (!loanError) return;
    loanError.hidden = !text;
    loanError.textContent = text || "";
  }

  function renderLoan(principal, rows, totalInterest, method) {
    if (!loanResult || !loanSummary || !loanSchedule) return;
    const totalPay = principal + totalInterest;
    const first = rows[0];
    const last = rows[rows.length - 1];
    const cards = [["贷款金额", loanMoney(principal)]];
    if (method === "equal") {
      cards.push(["每月月供", loanMoney(first.pay)]);
    } else {
      cards.push(["首月月供", loanMoney(first.pay)], ["末月月供", loanMoney(last.pay)]);
    }
    cards.push(["总利息", loanMoney(totalInterest)], ["还款总额", loanMoney(totalPay)], ["还款期数", `${rows.length} 期`]);
    loanSummary.replaceChildren();
    cards.forEach(([label, value]) => {
      const box = document.createElement("div");
      box.className = "loan-card";
      const name = document.createElement("span");
      name.textContent = label;
      const val = document.createElement("strong");
      val.textContent = value;
      box.append(name, val);
      loanSummary.appendChild(box);
    });
    loanSchedule.replaceChildren();
    const frag = document.createDocumentFragment();
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      [String(row.i), loanMoney(row.pay), loanMoney(row.principalPart), loanMoney(row.interest), loanMoney(row.remain)].forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });
      frag.appendChild(tr);
    });
    loanSchedule.appendChild(frag);
    loanResult.hidden = false;
  }

  function calcLoan() {
    const amountWan = Number(String(loanAmount && loanAmount.value || "").replace(/[,，\s]/g, ""));
    const annualRate = Number(String(loanRate && loanRate.value || "").replace(/[,，%\s]/g, ""));
    const years = Number(String(loanYears && loanYears.value || "").replace(/[,，\s]/g, ""));
    const method = loanMethod && loanMethod.value === "principal" ? "principal" : "equal";
    if (!(amountWan > 0)) {
      setLoanError("请输入大于 0 的贷款金额");
      return;
    }
    if (!(annualRate >= 0)) {
      setLoanError("请输入有效的年利率");
      return;
    }
    if (!(years > 0)) {
      setLoanError("请输入大于 0 的贷款期限");
      return;
    }
    const months = Math.round(years * 12);
    if (months < 1) {
      setLoanError("贷款期限至少 1 个月");
      return;
    }
    if (months > 1200) {
      setLoanError("贷款期限过长，请控制在 100 年以内");
      return;
    }
    setLoanError("");
    const principal = amountWan * 10000;
    const monthlyRate = annualRate / 100 / 12;
    const rows = [];
    let totalInterest = 0;
    if (method === "equal") {
      const factor = Math.pow(1 + monthlyRate, months);
      const payment = monthlyRate === 0 ? principal / months : (principal * monthlyRate * factor) / (factor - 1);
      let remain = principal;
      for (let i = 1; i <= months; i += 1) {
        const interest = remain * monthlyRate;
        let principalPart = payment - interest;
        if (i === months) principalPart = remain;
        const pay = principalPart + interest;
        remain = Math.max(0, remain - principalPart);
        totalInterest += interest;
        rows.push({ i, pay, principalPart, interest, remain });
      }
    } else {
      const principalPart = principal / months;
      let remain = principal;
      for (let i = 1; i <= months; i += 1) {
        const interest = remain * monthlyRate;
        const pay = principalPart + interest;
        remain = Math.max(0, remain - principalPart);
        totalInterest += interest;
        rows.push({ i, pay, principalPart, interest, remain });
      }
    }
    renderLoan(principal, rows, totalInterest, method);
    trackModule("calc-loan");
  }

  function resetLoan() {
    if (loanAmount) loanAmount.value = "";
    if (loanRate) loanRate.value = "";
    if (loanYears) loanYears.value = "";
    if (loanMethod) loanMethod.value = "equal";
    if (loanResult) loanResult.hidden = true;
    if (loanSchedule) loanSchedule.replaceChildren();
    if (loanSummary) loanSummary.replaceChildren();
    setLoanError("");
  }

  calcDialog.addEventListener("click", (event) => {
    const tabBtn = event.target.closest("[data-calc-tab]");
    if (tabBtn) switchCalcTab(tabBtn.dataset.calcTab);
  });
  if (loanCalcBtn) loanCalcBtn.addEventListener("click", calcLoan);
  if (loanResetBtn) loanResetBtn.addEventListener("click", resetLoan);
  [loanAmount, loanRate, loanYears].forEach((el) => {
    if (!el) return;
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        calcLoan();
      }
    });
  });

  calcDialog.addEventListener("keydown", (event) => {
    if (!calcDialog.open) return;
    if (event.target && event.target.closest && event.target.closest("input, select, textarea")) return;
    if (loanPanel && !loanPanel.hidden) return;
    const key = event.key;
    if (key >= "0" && key <= "9") {
      event.preventDefault();
      inputDigit(key);
    } else if (key === ".") {
      event.preventDefault();
      inputDot();
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      event.preventDefault();
      inputOp(key);
    } else if (key === "Enter" || key === "=") {
      event.preventDefault();
      inputEq();
    } else if (key === "Backspace") {
      event.preventDefault();
      inputBack();
    } else if (key === "Delete" || key === "c" || key === "C") {
      event.preventDefault();
      inputClear();
    } else if (key === "%") {
      event.preventDefault();
      inputPercent();
    }
  });

  calcToggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("calc");
    renderHistory();
    renderDisplay();
    calcDialog.showModal();
  });
  if (calcClose) calcClose.addEventListener("click", () => calcDialog.close());
  calcDialog.addEventListener("click", (event) => {
    if (event.target === calcDialog) calcDialog.close();
  });
  if (calcHistoryClear) {
    calcHistoryClear.addEventListener("click", async () => {
      const ok = await confirmAction("清空计算历史", "确定清空全部计算历史吗？此操作不可恢复。", "清空");
      if (!ok) return;
      saveHistory([]);
      renderHistory();
      trackModule("calc-clear");
    });
  }
  makeDialogDraggable(calcDialog, calcDialog.querySelector("h2"));
  renderHistory();
  renderDisplay();
}

const UNIT_CATS = [
  {
    id: "volume",
    name: "体积",
    units: [
      { id: "m3", name: "立方米 m³", toBase: 1 },
      { id: "dm3", name: "立方分米 dm³", toBase: 0.001 },
      { id: "cm3", name: "立方厘米 cm³", toBase: 1e-6 },
      { id: "mm3", name: "立方毫米 mm³", toBase: 1e-9 },
      { id: "l", name: "升 L", toBase: 0.001 },
      { id: "dl", name: "分升 dL", toBase: 0.0001 },
      { id: "ml", name: "毫升 mL", toBase: 1e-6 },
      { id: "ul", name: "微升 μL", toBase: 1e-9 },
      { id: "hl", name: "百升 hL", toBase: 0.1 },
      { id: "gal_us", name: "美制加仑 gal", toBase: 0.003785411784 },
      { id: "gal_uk", name: "英制加仑 gal", toBase: 0.00454609 },
      { id: "qt", name: "夸脱 qt", toBase: 0.000946352946 },
      { id: "pt", name: "品脱 pt", toBase: 0.000473176473 },
      { id: "cup", name: "杯 cup", toBase: 0.0002365882365 },
      { id: "floz", name: "液盎司 fl oz", toBase: 2.95735295625e-5 },
      { id: "tbsp", name: "汤匙 tbsp", toBase: 1.478676478125e-5 },
      { id: "tsp", name: "茶匙 tsp", toBase: 4.92892159375e-6 }
    ]
  },
  {
    id: "length",
    name: "长度",
    units: [
      { id: "km", name: "千米 km", toBase: 1000 },
      { id: "m", name: "米 m", toBase: 1 },
      { id: "dm", name: "分米 dm", toBase: 0.1 },
      { id: "cm", name: "厘米 cm", toBase: 0.01 },
      { id: "mm", name: "毫米 mm", toBase: 0.001 },
      { id: "um", name: "微米 μm", toBase: 1e-6 },
      { id: "nm", name: "纳米 nm", toBase: 1e-9 },
      { id: "mi", name: "英里 mi", toBase: 1609.344 },
      { id: "yd", name: "码 yd", toBase: 0.9144 },
      { id: "ft", name: "英尺 ft", toBase: 0.3048 },
      { id: "in", name: "英寸 in", toBase: 0.0254 },
      { id: "nmi", name: "海里 nmi", toBase: 1852 },
      { id: "ly", name: "光年 ly", toBase: 9.4607304725808e15 },
      { id: "au", name: "天文单位 au", toBase: 149597870700 }
    ]
  },
  {
    id: "area",
    name: "面积",
    units: [
      { id: "km2", name: "平方千米 km²", toBase: 1e6 },
      { id: "ha", name: "公顷 ha", toBase: 10000 },
      { id: "are", name: "公亩 a", toBase: 100 },
      { id: "m2", name: "平方米 m²", toBase: 1 },
      { id: "dm2", name: "平方分米 dm²", toBase: 0.01 },
      { id: "cm2", name: "平方厘米 cm²", toBase: 0.0001 },
      { id: "mm2", name: "平方毫米 mm²", toBase: 1e-6 },
      { id: "mu", name: "亩", toBase: 666.6666666667 },
      { id: "acre", name: "英亩 acre", toBase: 4046.8564224 },
      { id: "mi2", name: "平方英里 mi²", toBase: 2589988.110336 },
      { id: "yd2", name: "平方码 yd²", toBase: 0.83612736 },
      { id: "ft2", name: "平方英尺 ft²", toBase: 0.09290304 },
      { id: "in2", name: "平方英寸 in²", toBase: 0.00064516 }
    ]
  },
  {
    id: "time",
    name: "时间",
    units: [
      { id: "y", name: "年", toBase: 31557600 },
      { id: "mo", name: "月", toBase: 2629800 },
      { id: "w", name: "周", toBase: 604800 },
      { id: "d", name: "天", toBase: 86400 },
      { id: "h", name: "小时 h", toBase: 3600 },
      { id: "min", name: "分钟 min", toBase: 60 },
      { id: "s", name: "秒 s", toBase: 1 },
      { id: "ms", name: "毫秒 ms", toBase: 0.001 },
      { id: "us", name: "微秒 μs", toBase: 1e-6 },
      { id: "ns", name: "纳秒 ns", toBase: 1e-9 }
    ]
  },
  {
    id: "angle",
    name: "角度",
    units: [
      { id: "deg", name: "度 °", toBase: 1 },
      { id: "rad", name: "弧度 rad", toBase: 180 / Math.PI },
      { id: "gon", name: "百分度 gon", toBase: 0.9 },
      { id: "turn", name: "圈 turn", toBase: 360 },
      { id: "arcmin", name: "角分 ′", toBase: 1 / 60 },
      { id: "arcsec", name: "角秒 ″", toBase: 1 / 3600 },
      { id: "mrad", name: "毫弧度 mrad", toBase: 0.18 / Math.PI }
    ]
  },
  {
    id: "speed",
    name: "速度",
    units: [
      { id: "mps", name: "米/秒 m/s", toBase: 1 },
      { id: "kph", name: "千米/时 km/h", toBase: 1 / 3.6 },
      { id: "mph", name: "英里/时 mph", toBase: 0.44704 },
      { id: "fps", name: "英尺/秒 ft/s", toBase: 0.3048 },
      { id: "kn", name: "节 kn", toBase: 0.514444444 },
      { id: "c", name: "光速 c", toBase: 299792458 },
      { id: "mach", name: "马赫 Mach", toBase: 340.29 }
    ]
  },
  {
    id: "temp",
    name: "温度",
    units: [
      { id: "c", name: "摄氏度 °C" },
      { id: "f", name: "华氏度 °F" },
      { id: "k", name: "开尔文 K" },
      { id: "r", name: "兰氏度 °R" },
      { id: "re", name: "列氏度 °Re" }
    ]
  },
  {
    id: "pressure",
    name: "压力",
    units: [
      { id: "pa", name: "帕斯卡 Pa", toBase: 1 },
      { id: "kpa", name: "千帕 kPa", toBase: 1000 },
      { id: "mpa", name: "兆帕 MPa", toBase: 1e6 },
      { id: "bar", name: "巴 bar", toBase: 100000 },
      { id: "mbar", name: "毫巴 mbar", toBase: 100 },
      { id: "atm", name: "标准大气压 atm", toBase: 101325 },
      { id: "mmhg", name: "毫米汞柱 mmHg", toBase: 133.322387415 },
      { id: "torr", name: "托 Torr", toBase: 133.322368421 },
      { id: "psi", name: "磅力/英寸² psi", toBase: 6894.757293168 },
      { id: "kgfcm2", name: "千克力/厘米²", toBase: 98066.5 }
    ]
  },
  {
    id: "heat",
    name: "热量",
    units: [
      { id: "j", name: "焦耳 J", toBase: 1 },
      { id: "kj", name: "千焦 kJ", toBase: 1000 },
      { id: "mj", name: "兆焦 MJ", toBase: 1e6 },
      { id: "cal", name: "卡路里 cal", toBase: 4.184 },
      { id: "kcal", name: "千卡 kcal", toBase: 4184 },
      { id: "wh", name: "瓦时 Wh", toBase: 3600 },
      { id: "kwh", name: "千瓦时 kWh", toBase: 3.6e6 },
      { id: "btu", name: "英热单位 BTU", toBase: 1055.05585262 },
      { id: "thm", name: "撒姆 therm", toBase: 1.05505585262e8 }
    ]
  },
  {
    id: "power",
    name: "功率",
    units: [
      { id: "w", name: "瓦特 W", toBase: 1 },
      { id: "kw", name: "千瓦 kW", toBase: 1000 },
      { id: "mw", name: "兆瓦 MW", toBase: 1e6 },
      { id: "hp", name: "英制马力 hp", toBase: 745.699871582 },
      { id: "ps", name: "米制马力 PS", toBase: 735.49875 },
      { id: "btuh", name: "英热单位/时 BTU/h", toBase: 0.29307107017 },
      { id: "kcalh", name: "千卡/时 kcal/h", toBase: 1.163 },
      { id: "ftlb", name: "英尺磅/秒 ft·lb/s", toBase: 1.35581794833 }
    ]
  },
  {
    id: "weight",
    name: "重量",
    units: [
      { id: "t", name: "吨 t", toBase: 1000 },
      { id: "kg", name: "千克 kg", toBase: 1 },
      { id: "g", name: "克 g", toBase: 0.001 },
      { id: "mg", name: "毫克 mg", toBase: 1e-6 },
      { id: "ug", name: "微克 μg", toBase: 1e-9 },
      { id: "jin", name: "市斤", toBase: 0.5 },
      { id: "liang", name: "两", toBase: 0.05 },
      { id: "lb", name: "磅 lb", toBase: 0.45359237 },
      { id: "oz", name: "盎司 oz", toBase: 0.028349523125 },
      { id: "st", name: "英石 st", toBase: 6.35029318 },
      { id: "ct", name: "克拉 ct", toBase: 0.0002 }
    ]
  },
  {
    id: "data",
    name: "字节",
    units: [
      { id: "bit", name: "比特 bit", toBase: 1 },
      { id: "B", name: "字节 Byte", toBase: 8 },
      { id: "KB", name: "KB", toBase: 8 * 1024 },
      { id: "MB", name: "MB", toBase: 8 * 1024 ** 2 },
      { id: "GB", name: "GB", toBase: 8 * 1024 ** 3 },
      { id: "TB", name: "TB", toBase: 8 * 1024 ** 4 },
      { id: "PB", name: "PB", toBase: 8 * 1024 ** 5 },
      { id: "EB", name: "EB", toBase: 8 * 1024 ** 6 }
    ]
  }
];

function tempToKelvin(value, id) {
  if (id === "c") return value + 273.15;
  if (id === "f") return (value + 459.67) * (5 / 9);
  if (id === "k") return value;
  if (id === "r") return value * (5 / 9);
  if (id === "re") return value * 1.25 + 273.15;
  return NaN;
}

function tempFromKelvin(value, id) {
  if (id === "c") return value - 273.15;
  if (id === "f") return value * (9 / 5) - 459.67;
  if (id === "k") return value;
  if (id === "r") return value * (9 / 5);
  if (id === "re") return (value - 273.15) * 0.8;
  return NaN;
}

function formatUnitNumber(value) {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e10 || abs < 1e-6)) return value.toExponential(6).replace(/\.?0+e/, "e");
  const text = value.toPrecision(12).replace(/\.?0+$/, "");
  return text === "-0" ? "0" : text;
}

function convertUnitValue(cat, fromId, toId, value) {
  if (!Number.isFinite(value)) return NaN;
  if (cat.id === "temp") return tempFromKelvin(tempToKelvin(value, fromId), toId);
  const from = cat.units.find((item) => item.id === fromId);
  const to = cat.units.find((item) => item.id === toId);
  if (!from || !to) return NaN;
  return value * from.toBase / to.toBase;
}

function bindUnit() {
  const toggle = document.getElementById("unit-toggle");
  const dialog = document.getElementById("unit-dialog");
  const closeBtn = document.getElementById("unit-close");
  const catsEl = document.getElementById("unit-cats");
  const valueEl = document.getElementById("unit-value");
  const fromEl = document.getElementById("unit-from");
  const toEl = document.getElementById("unit-to");
  const outputEl = document.getElementById("unit-output");
  const allEl = document.getElementById("unit-all-list");
  if (!toggle || !dialog || !catsEl || !valueEl || !fromEl || !toEl) return;

  let catId = UNIT_CATS[0].id;

  function currentCat() {
    return UNIT_CATS.find((item) => item.id === catId) || UNIT_CATS[0];
  }

  function fillSelects() {
    const cat = currentCat();
    const fromKeep = fromEl.value;
    const toKeep = toEl.value;
    fromEl.innerHTML = cat.units.map((item) => `<option value="${item.id}">${item.name}</option>`).join("");
    toEl.innerHTML = cat.units.map((item) => `<option value="${item.id}">${item.name}</option>`).join("");
    fromEl.value = cat.units.some((item) => item.id === fromKeep) ? fromKeep : cat.units[0].id;
    toEl.value = cat.units.some((item) => item.id === toKeep) && toKeep !== fromEl.value
      ? toKeep
      : (cat.units[1] || cat.units[0]).id;
  }

  function parseInput() {
    const raw = String(valueEl.value || "").trim().replace(/,/g, "");
    if (!raw) return NaN;
    const num = Number(raw);
    return Number.isFinite(num) ? num : NaN;
  }

  function render() {
    catsEl.querySelectorAll("[data-unit-cat]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.unitCat === catId);
    });
    const cat = currentCat();
    const value = parseInput();
    const result = convertUnitValue(cat, fromEl.value, toEl.value, value);
    const toUnit = cat.units.find((item) => item.id === toEl.value);
    outputEl.textContent = Number.isFinite(result)
      ? `${formatUnitNumber(result)} ${toUnit ? toUnit.name : ""}`
      : "—";
    allEl.innerHTML = "";
    cat.units.forEach((item) => {
      const converted = convertUnitValue(cat, fromEl.value, item.id, value);
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.className = "unit-all-name";
      name.textContent = item.name;
      const val = document.createElement("span");
      val.className = "unit-all-value";
      val.textContent = formatUnitNumber(converted);
      li.append(name, val);
      allEl.appendChild(li);
    });
  }

  catsEl.innerHTML = UNIT_CATS.map((item) =>
    `<button type="button" class="unit-cat" data-unit-cat="${item.id}">${item.name}</button>`
  ).join("");
  catsEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-unit-cat]");
    if (!btn) return;
    catId = btn.dataset.unitCat;
    fillSelects();
    render();
  });
  valueEl.addEventListener("input", render);
  fromEl.addEventListener("change", render);
  toEl.addEventListener("change", render);
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("unit");
    fillSelects();
    render();
    dialog.showModal();
    valueEl.focus();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
  fillSelects();
  render();
}

function bindQr() {
  const toggle = document.getElementById("qr-toggle");
  const dialog = document.getElementById("qr-dialog");
  const closeBtn = document.getElementById("qr-close");
  const textEl = document.getElementById("qr-text");
  const levelEl = document.getElementById("qr-level");
  const sizeEl = document.getElementById("qr-size");
  const imageEl = document.getElementById("qr-image");
  const emptyEl = document.getElementById("qr-empty");
  const errorEl = document.getElementById("qr-error");
  const downloadBtn = document.getElementById("qr-download");
  if (!toggle || !dialog || !textEl || !imageEl) return;

  let lastUrl = "";
  let timer = 0;

  function setError(message) {
    if (!errorEl) return;
    errorEl.hidden = !message;
    errorEl.textContent = message || "";
  }

  function clearPreview() {
    lastUrl = "";
    imageEl.removeAttribute("src");
    imageEl.hidden = true;
    if (emptyEl) emptyEl.hidden = false;
    if (downloadBtn) downloadBtn.disabled = true;
  }

  function makeQr() {
    const text = String(textEl.value || "").trim();
    if (!text) {
      setError("");
      clearPreview();
      return;
    }
    if (typeof qrcode !== "function") {
      setError("二维码库未加载");
      clearPreview();
      return;
    }
    try {
      if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) {
        qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      }
      const qr = qrcode(0, levelEl.value || "M");
      qr.addData(text);
      qr.make();
      const cell = Number(sizeEl.value) || 6;
      lastUrl = qr.createDataURL(cell, cell);
      imageEl.src = lastUrl;
      imageEl.hidden = false;
      if (emptyEl) emptyEl.hidden = true;
      if (downloadBtn) downloadBtn.disabled = false;
      setError("");
    } catch (error) {
      setError("内容过长或无法生成，请缩短后再试");
      clearPreview();
    }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(makeQr, 160);
  }

  textEl.addEventListener("input", schedule);
  levelEl.addEventListener("change", makeQr);
  sizeEl.addEventListener("change", makeQr);
  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (!lastUrl) return;
      const link = document.createElement("a");
      link.href = lastUrl;
      link.download = "qrcode.png";
      link.click();
    });
  }
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("qr");
    dialog.showModal();
    textEl.focus();
    makeQr();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
}

const TIMER_MAX = 5;

function formatTimerMs(ms) {
  const value = Math.max(0, Math.floor(ms));
  const h = Math.floor(value / 3600000);
  const m = Math.floor((value % 3600000) / 60000);
  const s = Math.floor((value % 60000) / 1000);
  const milli = value % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(milli).padStart(3, "0")}`;
}

function bindTimer() {
  const toggle = document.getElementById("timer-toggle");
  const dialog = document.getElementById("timer-dialog");
  const closeBtn = document.getElementById("timer-close");
  const stopwatchList = document.getElementById("stopwatch-list");
  const stopwatchEmpty = document.getElementById("stopwatch-empty");
  const stopwatchAdd = document.getElementById("stopwatch-add");
  const countdownList = document.getElementById("countdown-list");
  const countdownEmpty = document.getElementById("countdown-empty");
  const countdownAdd = document.getElementById("countdown-add");
  const hourEl = document.getElementById("countdown-h");
  const minEl = document.getElementById("countdown-m");
  const secEl = document.getElementById("countdown-s");
  const msEl = document.getElementById("countdown-ms");
  if (!toggle || !dialog || !stopwatchList || !countdownList) return;

  let seq = 1;
  const stopwatches = [];
  const countdowns = [];
  let tickId = 0;

  function nowMs() {
    return Date.now();
  }

  function elapsed(item) {
    return item.acc + (item.running ? nowMs() - item.startedAt : 0);
  }

  function remaining(item) {
    if (item.done) return 0;
    const left = item.duration - elapsed(item);
    return left > 0 ? left : 0;
  }

  function ensureTick() {
    const busy = stopwatches.some((item) => item.running) || countdowns.some((item) => item.running && !item.done);
    if (busy && !tickId) tickId = setInterval(onTick, 32);
    if (!busy && tickId) {
      clearInterval(tickId);
      tickId = 0;
    }
  }

  function onTick() {
    let changed = false;
    countdowns.forEach((item) => {
      if (!item.running || item.done) return;
      if (remaining(item) <= 0) {
        item.running = false;
        item.done = true;
        item.acc = item.duration;
        changed = true;
        playAlarmTone(1.2);
        showScheduleToast(`<strong>倒计时结束</strong><div>${item.name}</div>`);
        speakText(`${item.name}时间到`, false);
      }
    });
    if (changed) render();
    else updateTimes();
    ensureTick();
  }

  function updateTimes() {
    stopwatches.forEach((item) => {
      const el = stopwatchList.querySelector(`[data-timer-id="${item.id}"] .timer-time`);
      if (el) el.textContent = formatTimerMs(elapsed(item));
    });
    countdowns.forEach((item) => {
      const el = countdownList.querySelector(`[data-timer-id="${item.id}"] .timer-time`);
      if (el) el.textContent = item.done ? "00:00:00.000" : formatTimerMs(remaining(item));
    });
  }

  function renderStopwatches() {
    stopwatchList.innerHTML = "";
    stopwatches.forEach((item) => {
      const li = document.createElement("li");
      li.className = "timer-item";
      li.dataset.timerId = String(item.id);
      const meta = document.createElement("div");
      meta.className = "timer-meta";
      const name = document.createElement("span");
      name.className = "timer-name";
      name.textContent = item.name;
      const time = document.createElement("span");
      time.className = "timer-time";
      time.textContent = formatTimerMs(elapsed(item));
      meta.append(name, time);
      const actions = document.createElement("div");
      actions.className = "timer-item-actions";
      const startBtn = document.createElement("button");
      startBtn.type = "button";
      startBtn.className = "btn primary";
      startBtn.dataset.timerAct = "toggle";
      startBtn.textContent = item.running ? "暂停" : item.acc ? "继续" : "开始";
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn ghost";
      resetBtn.dataset.timerAct = "reset";
      resetBtn.textContent = "复位";
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn ghost";
      removeBtn.dataset.timerAct = "remove";
      removeBtn.textContent = "删除";
      actions.append(startBtn, resetBtn, removeBtn);
      li.append(meta, actions);
      stopwatchList.appendChild(li);
    });
    if (stopwatchEmpty) stopwatchEmpty.hidden = stopwatches.length > 0;
    if (stopwatchAdd) stopwatchAdd.disabled = stopwatches.length >= TIMER_MAX;
  }

  function renderCountdowns() {
    countdownList.innerHTML = "";
    countdowns.forEach((item) => {
      const li = document.createElement("li");
      li.className = "timer-item" + (item.done ? " is-done" : "");
      li.dataset.timerId = String(item.id);
      const meta = document.createElement("div");
      meta.className = "timer-meta";
      const name = document.createElement("span");
      name.className = "timer-name";
      name.textContent = item.name;
      const time = document.createElement("span");
      time.className = "timer-time";
      time.textContent = item.done ? "00:00:00.000" : formatTimerMs(remaining(item));
      meta.append(name, time);
      const actions = document.createElement("div");
      actions.className = "timer-item-actions";
      const startBtn = document.createElement("button");
      startBtn.type = "button";
      startBtn.className = "btn primary";
      startBtn.dataset.timerAct = "toggle";
      startBtn.textContent = item.done ? "已结束" : item.running ? "暂停" : item.acc ? "继续" : "开始";
      startBtn.disabled = item.done;
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn ghost";
      resetBtn.dataset.timerAct = "reset";
      resetBtn.textContent = "复位";
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn ghost";
      removeBtn.dataset.timerAct = "remove";
      removeBtn.textContent = "删除";
      actions.append(startBtn, resetBtn, removeBtn);
      li.append(meta, actions);
      countdownList.appendChild(li);
    });
    if (countdownEmpty) countdownEmpty.hidden = countdowns.length > 0;
    if (countdownAdd) countdownAdd.disabled = countdowns.length >= TIMER_MAX;
  }

  function render() {
    renderStopwatches();
    renderCountdowns();
  }

  function handleTimerAction(list, items, event) {
    const btn = event.target.closest("[data-timer-act]");
    const row = event.target.closest("[data-timer-id]");
    if (!btn || !row || !list.contains(row)) return;
    const item = items.find((entry) => String(entry.id) === row.dataset.timerId);
    if (!item) return;
    const act = btn.dataset.timerAct;
    if (act === "toggle") {
      if (item.done) return;
      if (item.running) {
        item.acc = elapsed(item);
        item.running = false;
      } else {
        item.startedAt = nowMs();
        item.running = true;
      }
    } else if (act === "reset") {
      item.running = false;
      item.done = false;
      item.acc = 0;
    } else if (act === "remove") {
      const idx = items.indexOf(item);
      if (idx >= 0) items.splice(idx, 1);
    } else {
      return;
    }
    render();
    ensureTick();
  }

  stopwatchList.addEventListener("click", (event) => handleTimerAction(stopwatchList, stopwatches, event));
  countdownList.addEventListener("click", (event) => handleTimerAction(countdownList, countdowns, event));

  if (stopwatchAdd) {
    stopwatchAdd.addEventListener("click", () => {
      if (stopwatches.length >= TIMER_MAX) return;
      stopwatches.push({
        id: seq++,
        name: `计时器 ${stopwatches.length + 1}`,
        running: false,
        acc: 0,
        startedAt: 0
      });
      render();
    });
  }
  if (countdownAdd) {
    countdownAdd.addEventListener("click", () => {
      if (countdowns.length >= TIMER_MAX) return;
      const h = Math.max(0, Math.min(99, Number(hourEl.value) || 0));
      const m = Math.max(0, Math.min(59, Number(minEl.value) || 0));
      const s = Math.max(0, Math.min(59, Number(secEl.value) || 0));
      const milli = Math.max(0, Math.min(999, Number(msEl && msEl.value) || 0));
      const duration = ((h * 60 + m) * 60 + s) * 1000 + milli;
      if (duration <= 0) return;
      countdowns.push({
        id: seq++,
        name: `倒计时 ${formatTimerMs(duration)}`,
        duration,
        running: false,
        done: false,
        acc: 0,
        startedAt: 0
      });
      render();
    });
  }
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("timer");
    render();
    dialog.showModal();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
  render();
}

const COIN_SOUND_KEY = "nav-coin-sound";
const COIN_HISTORY_KEY = "nav-coin-history";
const COIN_HISTORY_LIMIT = 100;
const COIN_SOUND_SRC = "sounds/coin-flip.mp3";
let coinAudio = null;

function playCoinSound() {
  try {
    if (!coinAudio) {
      coinAudio = new Audio(COIN_SOUND_SRC);
      coinAudio.preload = "auto";
    }
    coinAudio.pause();
    coinAudio.currentTime = 0;
    const play = coinAudio.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  } catch (error) {}
}

function loadCoinHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(COIN_HISTORY_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => item === "heads" || item === "tails").slice(-COIN_HISTORY_LIMIT);
  } catch (error) {
    return [];
  }
}

function saveCoinHistory(list) {
  try {
    localStorage.setItem(COIN_HISTORY_KEY, JSON.stringify(list.slice(-COIN_HISTORY_LIMIT)));
  } catch (error) {}
}

function bindCoin() {
  const toggle = document.getElementById("coin-toggle");
  const dialog = document.getElementById("coin-dialog");
  const closeBtn = document.getElementById("coin-close");
  const flipBtn = document.getElementById("coin-flip");
  const coin = document.getElementById("coin");
  const resultEl = document.getElementById("coin-result");
  const soundEl = document.getElementById("coin-sound");
  const historyEl = document.getElementById("coin-history");
  const oddsEl = document.getElementById("coin-odds");
  if (!toggle || !dialog || !coin || !flipBtn) return;

  let flipping = false;
  let history = loadCoinHistory();
  try {
    if (soundEl) soundEl.checked = localStorage.getItem(COIN_SOUND_KEY) !== "off";
  } catch (error) {}

  function renderStats() {
    const total = history.length;
    const heads = history.filter((item) => item === "heads").length;
    const tails = total - heads;
    if (historyEl) {
      historyEl.replaceChildren();
      if (!total) {
        historyEl.textContent = "还没有记录";
      } else {
        history.forEach((face, index) => {
          const chip = document.createElement("span");
          chip.className = `coin-chip ${face === "heads" ? "is-heads" : "is-tails"}`;
          chip.textContent = face === "heads" ? "正" : "反";
          chip.title = `第 ${index + 1} 次`;
          historyEl.appendChild(chip);
        });
      }
    }
    if (oddsEl) {
      const headsPct = total ? Math.round((heads / total) * 100) : 0;
      const tailsPct = total ? 100 - headsPct : 0;
      oddsEl.textContent = `近 ${total || COIN_HISTORY_LIMIT} 次：正面 ${heads}（${headsPct}%） 反面 ${tails}（${tailsPct}%）`;
    }
  }

  function flip() {
    if (flipping) return;
    flipping = true;
    flipBtn.disabled = true;
    if (resultEl) resultEl.textContent = "抛出中...";
    const wantHeads = Math.random() < 0.5;
    coin.classList.remove("is-flipping-heads", "is-flipping-tails");
    void coin.offsetWidth;
    coin.classList.add(wantHeads ? "is-flipping-heads" : "is-flipping-tails");
    if (soundEl && soundEl.checked) playCoinSound();
    const finish = () => {
      coin.removeEventListener("animationend", finish);
      coin.classList.remove("is-flipping-heads", "is-flipping-tails");
      coin.dataset.face = wantHeads ? "heads" : "tails";
      flipping = false;
      flipBtn.disabled = false;
      if (resultEl) resultEl.textContent = wantHeads ? "正面" : "反面";
      history.push(wantHeads ? "heads" : "tails");
      if (history.length > COIN_HISTORY_LIMIT) history = history.slice(-COIN_HISTORY_LIMIT);
      saveCoinHistory(history);
      renderStats();
    };
    coin.addEventListener("animationend", finish);
  }

  if (soundEl) {
    soundEl.addEventListener("change", () => {
      try {
        localStorage.setItem(COIN_SOUND_KEY, soundEl.checked ? "on" : "off");
      } catch (error) {}
    });
  }
  flipBtn.addEventListener("click", flip);
  coin.addEventListener("click", flip);
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("coin");
    renderStats();
    dialog.showModal();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
  renderStats();
}

const IDIOM_NAME_KEY = "nav-idiom-name";
const IDIOM_RANK_KEY = "nav-idiom-rank";
const IDIOM_COUNT_KEY = "nav-idiom-count";
const IDIOM_TIME_KEY = "nav-idiom-time";
const IDIOM_COUNT_OPTIONS = [10, 20, 30, 50, 100];
const IDIOM_TIME_OPTIONS = [1, 2, 3, 5, 10, 15, 30, 60];
const IDIOM_TONE_MAP = {
  ā: "a", á: "a", ǎ: "a", à: "a",
  ē: "e", é: "e", ě: "e", è: "e",
  ī: "i", í: "i", ǐ: "i", ì: "i",
  ō: "o", ó: "o", ǒ: "o", ò: "o",
  ū: "u", ú: "u", ǔ: "u", ù: "u",
  ǖ: "v", ǘ: "v", ǚ: "v", ǜ: "v", ü: "v"
};

function idiomPlain(text) {
  return String(text || "").toLowerCase().replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, (ch) => IDIOM_TONE_MAP[ch] || ch);
}

function emptyIdiomRanks() {
  return {
    count: Object.fromEntries(IDIOM_COUNT_OPTIONS.map((n) => [String(n), []])),
    time: Object.fromEntries(IDIOM_TIME_OPTIONS.map((n) => [String(n), []]))
  };
}

function loadIdiomRanks() {
  const empty = emptyIdiomRanks();
  try {
    const raw = JSON.parse(localStorage.getItem(IDIOM_RANK_KEY) || "{}");
    if (Array.isArray(raw.count)) {
      empty.count["20"] = raw.count.slice(0, 10);
    } else if (raw.count && typeof raw.count === "object") {
      IDIOM_COUNT_OPTIONS.forEach((n) => {
        const key = String(n);
        empty.count[key] = Array.isArray(raw.count[key]) ? raw.count[key].slice(0, 10) : [];
      });
    }
    if (Array.isArray(raw.time)) {
      empty.time["1"] = raw.time.slice(0, 10);
    } else if (raw.time && typeof raw.time === "object") {
      IDIOM_TIME_OPTIONS.forEach((n) => {
        const key = String(n);
        empty.time[key] = Array.isArray(raw.time[key]) ? raw.time[key].slice(0, 10) : [];
      });
    }
    return empty;
  } catch (error) {
    return empty;
  }
}

function saveIdiomRanks(ranks) {
  try {
    const payload = emptyIdiomRanks();
    IDIOM_COUNT_OPTIONS.forEach((n) => {
      const key = String(n);
      payload.count[key] = (ranks.count[key] || []).slice(0, 10);
    });
    IDIOM_TIME_OPTIONS.forEach((n) => {
      const key = String(n);
      payload.time[key] = (ranks.time[key] || []).slice(0, 10);
    });
    localStorage.setItem(IDIOM_RANK_KEY, JSON.stringify(payload));
  } catch (error) {}
}

function formatIdiomMs(ms) {
  const sec = Math.max(0, ms) / 1000;
  if (sec >= 60) {
    const minutes = Math.floor(sec / 60);
    const rest = (sec % 60).toFixed(1);
    return `${minutes} 分 ${rest} 秒`;
  }
  return sec.toFixed(1) + " 秒";
}

function idiomTimeLabel(minutes) {
  return Number(minutes) === 60 ? "1 小时" : `${minutes} 分钟`;
}

function bindIdiom() {
  const toggle = document.getElementById("idiom-toggle");
  const dialog = document.getElementById("idiom-dialog");
  const closeBtn = document.getElementById("idiom-close");
  const rankCloseBtn = document.getElementById("idiom-rank-close");
  const startBtn = document.getElementById("idiom-start");
  const submitBtn = document.getElementById("idiom-submit");
  const skipBtn = document.getElementById("idiom-skip");
  const endBtn = document.getElementById("idiom-end");
  const inputEl = document.getElementById("idiom-input");
  const nameEl = document.getElementById("idiom-name");
  const statusEl = document.getElementById("idiom-status");
  const currentEl = document.getElementById("idiom-current");
  const errorEl = document.getElementById("idiom-error");
  const chainEl = document.getElementById("idiom-chain");
  const playEl = document.getElementById("idiom-play");
  const rankEl = document.getElementById("idiom-rank");
  const searchEl = document.getElementById("idiom-search");
  const showEl = document.getElementById("idiom-show");
  const rankCountEl = document.getElementById("idiom-rank-count");
  const rankTimeEl = document.getElementById("idiom-rank-time");
  const countSelect = document.getElementById("idiom-count-select");
  const timeSelect = document.getElementById("idiom-time-select");
  const rankCountSelect = document.getElementById("idiom-rank-count-select");
  const rankTimeSelect = document.getElementById("idiom-rank-time-select");
  const qEl = document.getElementById("idiom-q");
  const searchStatusEl = document.getElementById("idiom-search-status");
  const searchListEl = document.getElementById("idiom-search-list");
  const showStartEl = document.getElementById("idiom-show-start");
  const showStatusEl = document.getElementById("idiom-show-status");
  const showCurrentEl = document.getElementById("idiom-show-current");
  const showChainEl = document.getElementById("idiom-show-chain");
  const showStartBtn = document.getElementById("idiom-show-start-btn");
  const showStopBtn = document.getElementById("idiom-show-stop");
  const showCloseBtn = document.getElementById("idiom-show-close");
  if (!toggle || !dialog) return;

  let tab = "play";
  let mode = "practice";
  let countTarget = 20;
  let timeMinutes = 1;
  let running = false;
  let items = [];
  let byWord = new Map();
  let byFirst = new Map();
  let starters = [];
  let loading = null;
  let current = null;
  let used = new Set();
  let chain = [];
  let startedAt = 0;
  let tickId = 0;
  let timeEndsAt = 0;
  let showing = false;
  let showToken = 0;
  let searchTimer = 0;

  try {
    if (nameEl) nameEl.value = localStorage.getItem(IDIOM_NAME_KEY) || "玩家";
  } catch (error) {
    if (nameEl) nameEl.value = "玩家";
  }

  function readStoredOption(key, options, fallback) {
    try {
      const value = Number(localStorage.getItem(key));
      return options.includes(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStoredOption(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch (error) {}
  }

  function setSelectValue(el, value) {
    if (el) el.value = String(value);
  }

  countTarget = readStoredOption(IDIOM_COUNT_KEY, IDIOM_COUNT_OPTIONS, 20);
  timeMinutes = readStoredOption(IDIOM_TIME_KEY, IDIOM_TIME_OPTIONS, 1);
  setSelectValue(countSelect, countTarget);
  setSelectValue(timeSelect, timeMinutes);
  setSelectValue(rankCountSelect, countTarget);
  setSelectValue(rankTimeSelect, timeMinutes);

  function currentCountTarget() {
    const value = Number(countSelect && countSelect.value);
    return IDIOM_COUNT_OPTIONS.includes(value) ? value : countTarget;
  }

  function currentTimeMinutes() {
    const value = Number(timeSelect && timeSelect.value);
    return IDIOM_TIME_OPTIONS.includes(value) ? value : timeMinutes;
  }

  function playerName() {
    const name = String(nameEl && nameEl.value || "").trim().slice(0, 12);
    return name || "玩家";
  }

  function setError(text) {
    if (!errorEl) return;
    errorEl.hidden = !text;
    errorEl.textContent = text || "";
  }

  function fillIdiomCard(el, item, shine) {
    if (!el) return;
    const word = el.querySelector(".idiom-word");
    const py = el.querySelector(".idiom-py");
    const expl = el.querySelector(".idiom-expl");
    if (word) word.textContent = item ? item.word : "—";
    if (py) py.textContent = item ? item.pinyin : "";
    if (expl) expl.textContent = item ? item.expl : "";
    el.classList.remove("is-shine");
    if (shine && item) {
      void el.offsetWidth;
      el.classList.add("is-shine");
    }
  }

  function showCurrent(item) {
    fillIdiomCard(currentEl, item, false);
  }

  function waitMs(ms, token) {
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(token === showToken), ms);
    });
  }

  function speakIdiom(item, token) {
    if (!item) return Promise.resolve(false);
    return speakText(item.word, true).then(() => token === showToken);
  }

  function pickNext(from, seen) {
    const pool = (byFirst.get(from.last) || []).filter((row) => !seen.has(row.word));
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function renderShowChain(list, activeWord) {
    if (!showChainEl) return;
    showChainEl.replaceChildren();
    list.forEach((item, index) => {
      const chip = document.createElement("span");
      chip.className = "idiom-chip" + (item.word === activeWord ? " is-live" : "");
      chip.title = `${item.pinyin} ${item.expl}`;
      chip.textContent = `${index + 1}. ${item.word}`;
      showChainEl.appendChild(chip);
    });
    showChainEl.scrollTop = showChainEl.scrollHeight;
  }

  function stopShow() {
    showing = false;
    showToken += 1;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (showStartBtn) showStartBtn.hidden = false;
    if (showStopBtn) showStopBtn.hidden = true;
    if (showCurrentEl) showCurrentEl.classList.remove("is-shine");
  }

  async function runShow(start) {
    const token = ++showToken;
    showing = true;
    if (showStartBtn) showStartBtn.hidden = true;
    if (showStopBtn) showStopBtn.hidden = false;
    const seen = new Set([start.word]);
    const list = [start];
    let cursor = start;
    fillIdiomCard(showCurrentEl, start, true);
    renderShowChain(list, start.word);
    if (showStatusEl) showStatusEl.textContent = "表演中…";
    if (!(await speakIdiom(start, token))) return;
    if (!(await waitMs(260, token))) return;
    for (let i = 0; i < 19; i += 1) {
      if (token !== showToken) return;
      const next = pickNext(cursor, seen);
      if (!next) break;
      seen.add(next.word);
      list.push(next);
      cursor = next;
      fillIdiomCard(showCurrentEl, next, true);
      renderShowChain(list, next.word);
      if (!(await speakIdiom(next, token))) return;
      if (!(await waitMs(260, token))) return;
    }
    if (token !== showToken) return;
    showing = false;
    if (showStartBtn) showStartBtn.hidden = false;
    if (showStopBtn) showStopBtn.hidden = true;
    if (showStatusEl) showStatusEl.textContent = `表演结束，共 ${list.length} 条`;
  }

  function searchQuery() {
    const raw = String(qEl && qEl.value || "").trim();
    if (!searchListEl) return;
    searchListEl.replaceChildren();
    if (!raw) {
      if (searchStatusEl) searchStatusEl.textContent = "输入成语或拼音，支持谐音拼写";
      return;
    }
    if (!items.length) {
      if (searchStatusEl) searchStatusEl.textContent = "词库加载中…";
      return;
    }
    const compact = idiomPlain(raw).replace(/\s+/g, "");
    const hits = [];
    for (let i = 0; i < items.length && hits.length < 40; i += 1) {
      const item = items[i];
      const pyCompact = idiomPlain(item.pinyin).replace(/\s+/g, "");
      if (item.word.includes(raw) || pyCompact.includes(compact) || compact.includes(pyCompact)) {
        hits.push(item);
      }
    }
    if (!hits.length) {
      if (searchStatusEl) searchStatusEl.textContent = "没有匹配的成语";
      return;
    }
    if (searchStatusEl) searchStatusEl.textContent = `找到 ${hits.length} 条`;
    hits.forEach((item) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "idiom-search-item";
      const title = document.createElement("strong");
      title.textContent = item.word;
      const py = document.createElement("span");
      py.textContent = item.pinyin;
      const expl = document.createElement("em");
      expl.textContent = item.expl;
      row.append(title, py, expl);
      row.addEventListener("click", () => {
        if (showStartEl) showStartEl.value = item.word;
        tab = "show";
        renderTab();
      });
      searchListEl.appendChild(row);
    });
  }

  function renderChain() {
    if (!chainEl) return;
    chainEl.replaceChildren();
    chain.forEach((item, index) => {
      const chip = document.createElement("span");
      chip.className = "idiom-chip";
      chip.title = `${item.pinyin} ${item.expl}`;
      chip.textContent = `${index + 1}. ${item.word}`;
      chainEl.appendChild(chip);
    });
  }

  function setActive(selector, value, attr) {
    dialog.querySelectorAll(selector).forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset[attr] === value);
    });
  }

  function renderRankList(el, rows, kind) {
    if (!el) return;
    el.replaceChildren();
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "还没有成绩";
      el.appendChild(li);
      return;
    }
    rows.forEach((row) => {
      const li = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = row.name || "玩家";
      const score = document.createElement("span");
      score.textContent = kind === "count" ? formatIdiomMs(row.ms) : `${row.n} 个`;
      li.append(name, document.createTextNode(" · "), score);
      el.appendChild(li);
    });
  }

  function renderRanks() {
    const ranks = loadIdiomRanks();
    const countKey = String(Number(rankCountSelect && rankCountSelect.value) || countTarget);
    const timeKey = String(Number(rankTimeSelect && rankTimeSelect.value) || timeMinutes);
    renderRankList(rankCountEl, ranks.count[countKey] || [], "count");
    renderRankList(rankTimeEl, ranks.time[timeKey] || [], "time");
  }

  function addRank(kind, record) {
    const ranks = loadIdiomRanks();
    if (kind === "count") {
      const key = String(record.target || countTarget);
      const list = ranks.count[key] || [];
      list.push(record);
      list.sort((a, b) => a.ms - b.ms || a.at - b.at);
      ranks.count[key] = list.slice(0, 10);
    } else {
      const key = String(record.minutes || timeMinutes);
      const list = ranks.time[key] || [];
      list.push(record);
      list.sort((a, b) => b.n - a.n || a.at - b.at);
      ranks.time[key] = list.slice(0, 10);
    }
    saveIdiomRanks(ranks);
    if (kind === "count" && rankCountSelect) rankCountSelect.value = String(record.target || countTarget);
    if (kind === "time" && rankTimeSelect) rankTimeSelect.value = String(record.minutes || timeMinutes);
    renderRanks();
  }

  function updateStatus() {
    if (!statusEl) return;
    const target = currentCountTarget();
    const minutes = currentTimeMinutes();
    if (!running) {
      if (mode === "count") statusEl.textContent = `限量模式：接满 ${target} 个成语，总反应时间越短越好`;
      else if (mode === "time") statusEl.textContent = `限时模式：${idiomTimeLabel(minutes)}内接得越多越好`;
      else statusEl.textContent = "练习模式：谐音可接，查看拼音和解释";
      return;
    }
    const n = Math.max(0, chain.length - 1);
    if (mode === "count") {
      statusEl.textContent = `已接 ${n} / ${target} · 用时 ${formatIdiomMs(Date.now() - startedAt)}`;
    } else if (mode === "time") {
      const left = Math.max(0, timeEndsAt - Date.now());
      statusEl.textContent = `剩余 ${formatIdiomMs(left)} · 已接 ${n} 个`;
    } else {
      statusEl.textContent = `已接 ${n} 个 · 下一音：${current ? current.last : ""}`;
    }
  }

  function parseItem(row) {
    const word = row[0];
    const pinyin = row[1];
    const expl = row[2] || "";
    const parts = idiomPlain(pinyin).split(/\s+/).filter(Boolean);
    if (parts.length !== 4) return null;
    return { word, pinyin, expl, first: parts[0], last: parts[3] };
  }

  function ensureData() {
    if (items.length) return Promise.resolve();
    if (loading) return loading;
    if (statusEl) statusEl.textContent = "正在加载成语库…";
    loading = fetch("idioms.json").then((res) => {
      if (!res.ok) throw new Error("load fail");
      return res.json();
    }).then((rows) => {
      const next = [];
      const map = new Map();
      const firstMap = new Map();
      rows.forEach((row) => {
        const item = parseItem(row);
        if (!item || map.has(item.word)) return;
        map.set(item.word, item);
        next.push(item);
        const list = firstMap.get(item.first) || [];
        list.push(item);
        firstMap.set(item.first, list);
      });
      items = next;
      byWord = map;
      byFirst = firstMap;
      starters = items.filter((item) => (byFirst.get(item.last) || []).length > 1);
      loading = null;
    }).catch(() => {
      loading = null;
      if (statusEl) statusEl.textContent = "成语库加载失败，请刷新后重试";
    });
    return loading;
  }

  function pickStart() {
    const pool = starters.length ? starters : items;
    for (let i = 0; i < 40; i += 1) {
      const item = pool[Math.floor(Math.random() * pool.length)];
      if (!item) return null;
      const follows = (byFirst.get(item.last) || []).filter((row) => row.word !== item.word);
      if (follows.length) return item;
    }
    return pool[0] || null;
  }

  function stopTick() {
    if (tickId) window.clearInterval(tickId);
    tickId = 0;
  }

  function finish(reason) {
    if (!running) return;
    running = false;
    stopTick();
    const n = Math.max(0, chain.length - 1);
    const ms = Date.now() - startedAt;
    const target = currentCountTarget();
    const minutes = currentTimeMinutes();
    if (submitBtn) submitBtn.hidden = true;
    if (startBtn) startBtn.hidden = false;
    if (endBtn) endBtn.hidden = true;
    if (inputEl) inputEl.disabled = true;
    if (countSelect) countSelect.disabled = false;
    if (timeSelect) timeSelect.disabled = false;
    if (mode === "count" && n >= target) {
      addRank("count", { name: playerName(), ms, n, target, at: Date.now() });
      if (statusEl) statusEl.textContent = `完成 ${target} 个，总时间 ${formatIdiomMs(ms)}，已记入排行`;
    } else if (mode === "time") {
      addRank("time", { name: playerName(), n, ms, minutes, at: Date.now() });
      if (statusEl) statusEl.textContent = `${reason || "时间到"}：接了 ${n} 个，已记入排行`;
    } else if (statusEl) {
      statusEl.textContent = reason || `本轮结束，共接 ${n} 个`;
    }
  }

  function begin() {
    const start = pickStart();
    if (!start) {
      if (statusEl) statusEl.textContent = "词库还没准备好";
      return;
    }
    running = true;
    current = start;
    used = new Set([start.word]);
    chain = [start];
    startedAt = Date.now();
    timeEndsAt = startedAt + currentTimeMinutes() * 60000;
    if (countSelect) countSelect.disabled = true;
    if (timeSelect) timeSelect.disabled = true;
    showCurrent(start);
    renderChain();
    setError("");
    if (inputEl) {
      inputEl.disabled = false;
      inputEl.value = "";
      inputEl.focus();
    }
    if (startBtn) startBtn.hidden = true;
    if (submitBtn) submitBtn.hidden = false;
    if (endBtn) endBtn.hidden = mode === "practice";
    stopTick();
    tickId = window.setInterval(() => {
      if (!running) return;
      if (mode === "time" && Date.now() >= timeEndsAt) {
        finish("时间到");
        return;
      }
      updateStatus();
    }, 100);
    updateStatus();
  }

  function submit() {
    if (!running || !current) return;
    if (mode === "time" && Date.now() >= timeEndsAt) {
      finish("时间到");
      return;
    }
    const word = String(inputEl && inputEl.value || "").trim().replace(/\s+/g, "");
    if (word.length !== 4) {
      setError("请输入四字成语");
      return;
    }
    const hit = byWord.get(word);
    if (!hit) {
      setError("词库里没有这条成语");
      return;
    }
    if (used.has(hit.word)) {
      setError("这一轮已经用过了");
      return;
    }
    if (hit.first !== current.last) {
      setError(`需要接「${current.last}」音，这条是「${hit.first}」`);
      return;
    }
    used.add(hit.word);
    chain.push(hit);
    current = hit;
    showCurrent(hit);
    renderChain();
    setError("");
    if (inputEl) {
      inputEl.value = "";
      inputEl.focus();
    }
    const n = chain.length - 1;
    if (mode === "count" && n >= currentCountTarget()) {
      finish("完成");
      return;
    }
    updateStatus();
  }

  function renderTab() {
    setActive("[data-idiom-tab]", tab, "idiomTab");
    setActive("[data-idiom-mode]", mode, "idiomMode");
    if (playEl) playEl.hidden = tab !== "play";
    if (rankEl) rankEl.hidden = tab !== "rank";
    if (searchEl) searchEl.hidden = tab !== "search";
    if (showEl) showEl.hidden = tab !== "show";
    if (tab === "rank") renderRanks();
    else if (tab === "play") updateStatus();
    else if (tab === "search") searchQuery();
  }

  if (nameEl) {
    nameEl.addEventListener("change", () => {
      try {
        localStorage.setItem(IDIOM_NAME_KEY, playerName());
      } catch (error) {}
    });
  }
  function bindPlayOption(el, kind) {
    if (!el) return;
    el.addEventListener("mousedown", () => {
      if (running) return;
      mode = kind;
      renderTab();
    });
    el.addEventListener("change", () => {
      if (running) {
        setSelectValue(el, kind === "count" ? countTarget : timeMinutes);
        return;
      }
      if (kind === "count") {
        countTarget = currentCountTarget();
        writeStoredOption(IDIOM_COUNT_KEY, countTarget);
        if (rankCountSelect) rankCountSelect.value = String(countTarget);
      } else {
        timeMinutes = currentTimeMinutes();
        writeStoredOption(IDIOM_TIME_KEY, timeMinutes);
        if (rankTimeSelect) rankTimeSelect.value = String(timeMinutes);
      }
      mode = kind;
      renderTab();
    });
  }
  bindPlayOption(countSelect, "count");
  bindPlayOption(timeSelect, "time");
  if (rankCountSelect) rankCountSelect.addEventListener("change", renderRanks);
  if (rankTimeSelect) rankTimeSelect.addEventListener("change", renderRanks);
  dialog.addEventListener("click", (event) => {
    const tabBtn = event.target.closest("[data-idiom-tab]");
    if (tabBtn) {
      if (showing && tabBtn.dataset.idiomTab !== "show") stopShow();
      tab = tabBtn.dataset.idiomTab;
      renderTab();
      return;
    }
    const modeBtn = event.target.closest("[data-idiom-mode]");
    if (modeBtn && !running && !showing) {
      mode = modeBtn.dataset.idiomMode;
      renderTab();
    }
  });
  if (qEl) {
    qEl.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(searchQuery, 180);
    });
  }
  if (showStartBtn) {
    showStartBtn.addEventListener("click", () => {
      ensureData().then(() => {
        const word = String(showStartEl && showStartEl.value || "").trim().replace(/\s+/g, "");
        const hit = byWord.get(word);
        if (!hit) {
          if (showStatusEl) showStatusEl.textContent = "请先输入词库中的四字成语";
          return;
        }
        runShow(hit);
      });
    });
  }
  if (showStopBtn) showStopBtn.addEventListener("click", () => {
    stopShow();
    if (showStatusEl) showStatusEl.textContent = "已停止";
  });
  if (startBtn) startBtn.addEventListener("click", () => {
    ensureData().then(() => begin());
  });
  if (submitBtn) submitBtn.addEventListener("click", submit);
  if (skipBtn) skipBtn.addEventListener("click", () => {
    if (running && mode !== "practice") return;
    ensureData().then(() => begin());
  });
  if (endBtn) endBtn.addEventListener("click", () => finish("手动结束"));
  if (inputEl) {
    inputEl.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        submit();
      }
    });
  }
  function closeDialog() {
    if (running && mode !== "practice") finish("关闭结束");
    else if (running) {
      running = false;
      stopTick();
    }
    if (countSelect) countSelect.disabled = false;
    if (timeSelect) timeSelect.disabled = false;
    if (showing) stopShow();
    dialog.close();
  }
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("idiom");
    renderTab();
    ensureData().then(() => {
      if (tab === "search") searchQuery();
      else if (tab === "play") updateStatus();
    });
    dialog.showModal();
  });
  if (closeBtn) closeBtn.addEventListener("click", closeDialog);
  if (rankCloseBtn) rankCloseBtn.addEventListener("click", closeDialog);
  if (showCloseBtn) showCloseBtn.addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
  renderTab();
}

const ZODIAC_ANIMALS = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];

function chinaYearNow() {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Shanghai",
      year: "numeric"
    }).formatToParts(new Date());
    const year = Number((parts.find((item) => item.type === "year") || {}).value);
    if (year) return year;
  } catch (error) {}
  return new Date().getFullYear();
}

function zodiacOfYear(year) {
  return ZODIAC_ANIMALS[((year - 4) % 12 + 12) % 12];
}

function agesFromYear(year, nowYear) {
  const shi = nowYear - year;
  return { xu: shi + 1, shi, zhou: shi };
}

function yearFromAge(age, kind, nowYear) {
  if (kind === "xu") return nowYear - age + 1;
  return nowYear - age;
}

function bindZodiac() {
  const toggle = document.getElementById("zodiac-toggle");
  const dialog = document.getElementById("zodiac-dialog");
  const closeBtn = document.getElementById("zodiac-close");
  const queryBtn = document.getElementById("zodiac-query");
  const yearEl = document.getElementById("zodiac-year");
  const ageEl = document.getElementById("zodiac-age");
  const yearField = document.getElementById("zodiac-year-field");
  const ageWrap = document.getElementById("zodiac-age-wrap");
  const forwardEl = document.getElementById("zodiac-forward");
  const reverseEl = document.getElementById("zodiac-reverse");
  const keysEl = document.getElementById("zodiac-keys");
  const resultEl = document.getElementById("zodiac-result");
  if (!toggle || !dialog || !resultEl) return;

  let mode = "forward";
  let by = "year";
  let ageKind = "xu";
  let reverseAnimal = "";

  function setActive(selector, value, attr) {
    dialog.querySelectorAll(selector).forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset[attr] === value);
    });
  }

  function writeResult(nodes) {
    resultEl.replaceChildren();
    nodes.forEach((node) => resultEl.appendChild(node));
  }

  function line(text, strong) {
    const p = document.createElement("p");
    if (strong) {
      const b = document.createElement("strong");
      b.textContent = strong;
      p.append(b, document.createTextNode(text));
    } else {
      p.textContent = text;
    }
    return p;
  }

  function renderForward() {
    const nowYear = chinaYearNow();
    let year = 0;
    if (by === "year") {
      year = Number(yearEl && yearEl.value);
    } else {
      const age = Number(ageEl && ageEl.value);
      if (!Number.isInteger(age) || age < 0 || age > 150) {
        writeResult([line("请输入 0–150 的年龄整数")]);
        return;
      }
      year = yearFromAge(age, ageKind, nowYear);
    }
    if (!Number.isInteger(year) || year < 1900 || year > nowYear + 1) {
      writeResult([line(`请输入 1900–${nowYear + 1} 的出生年份`)]);
      return;
    }
    if (year > nowYear) {
      writeResult([line("出生年份还没到，无法计算当前年龄")]);
      return;
    }
    const ages = agesFromYear(year, nowYear);
    const animal = zodiacOfYear(year);
    writeResult([
      line(`：${animal}`, "生肖"),
      line(`：${year} 年`, "出生年份"),
      line(`：${ages.xu} 岁（出生即 1 岁，过公历新年加 1）`, "虚龄"),
      line(`：${ages.shi} 岁（今年减出生年）`, "实龄"),
      line(`：${ages.zhou} 岁（只按年份；过生日后才满周岁）`, "周岁")
    ]);
  }

  function renderReverse() {
    const nowYear = chinaYearNow();
    if (!reverseAnimal) {
      writeResult([line("点上面的生肖，查看对应年份")]);
      return;
    }
    const nodes = [line(`属${reverseAnimal}的近年出生年份（按公历年）`)];
    let count = 0;
    for (let year = nowYear; year >= 1900 && count < 12; year -= 1) {
      if (zodiacOfYear(year) !== reverseAnimal) continue;
      const ages = agesFromYear(year, nowYear);
      nodes.push(line(`${year} 年 · 虚龄 ${ages.xu} 岁 · 实龄 ${ages.shi} 岁 · 周岁 ${ages.zhou} 岁`));
      count += 1;
    }
    writeResult(nodes);
  }

  function render() {
    setActive("[data-zodiac-mode]", mode, "zodiacMode");
    setActive("[data-zodiac-by]", by, "zodiacBy");
    setActive("[data-zodiac-age-kind]", ageKind, "zodiacAgeKind");
    if (forwardEl) forwardEl.hidden = mode !== "forward";
    if (reverseEl) reverseEl.hidden = mode !== "reverse";
    if (yearField) yearField.hidden = by !== "year";
    if (ageWrap) ageWrap.hidden = by !== "age";
    if (queryBtn) queryBtn.hidden = mode !== "forward";
    if (mode === "reverse") renderReverse();
    else renderForward();
  }

  if (keysEl) {
    keysEl.replaceChildren();
    ZODIAC_ANIMALS.forEach((name) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kinship-key";
      btn.dataset.zodiacAnimal = name;
      btn.textContent = name;
      keysEl.appendChild(btn);
    });
    keysEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-zodiac-animal]");
      if (!btn) return;
      reverseAnimal = btn.dataset.zodiacAnimal;
      keysEl.querySelectorAll("[data-zodiac-animal]").forEach((item) => {
        item.classList.toggle("is-active", item === btn);
      });
      renderReverse();
    });
  }

  dialog.addEventListener("click", (event) => {
    const modeBtn = event.target.closest("[data-zodiac-mode]");
    if (modeBtn) {
      mode = modeBtn.dataset.zodiacMode;
      render();
      return;
    }
    const byBtn = event.target.closest("[data-zodiac-by]");
    if (byBtn) {
      by = byBtn.dataset.zodiacBy;
      render();
      return;
    }
    const kindBtn = event.target.closest("[data-zodiac-age-kind]");
    if (kindBtn) {
      ageKind = kindBtn.dataset.zodiacAgeKind;
      render();
    }
  });
  if (yearEl) yearEl.addEventListener("input", () => { if (mode === "forward") renderForward(); });
  if (ageEl) ageEl.addEventListener("input", () => { if (mode === "forward") renderForward(); });
  if (queryBtn) queryBtn.addEventListener("click", renderForward);
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("zodiac");
    if (yearEl && !yearEl.value) yearEl.value = String(chinaYearNow() - 18);
    render();
    dialog.showModal();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
}

const KINSHIP_KEYS = [
  { id: "f", label: "爸爸" },
  { id: "m", label: "妈妈" },
  { id: "h", label: "老公" },
  { id: "w", label: "老婆" },
  { id: "ob", label: "哥哥" },
  { id: "lb", label: "弟弟" },
  { id: "os", label: "姐姐" },
  { id: "ls", label: "妹妹" },
  { id: "s", label: "儿子" },
  { id: "d", label: "女儿" }
];

const KINSHIP_DATA = {
  "": { call: { m: "自己", f: "自己" }, back: { m: "自己", f: "自己" } },
  "f": { call: { m: "爸爸", f: "爸爸" }, back: { m: "儿子", f: "女儿" } },
  "m": { call: { m: "妈妈", f: "妈妈" }, back: { m: "儿子", f: "女儿" } },
  "h": { call: { m: "老公", f: "老公" }, back: { m: "老婆", f: "老婆" } },
  "w": { call: { m: "老婆", f: "老婆" }, back: { m: "老公", f: "老公" } },
  "ob": { call: { m: "哥哥", f: "哥哥" }, back: { m: "弟弟", f: "妹妹" } },
  "lb": { call: { m: "弟弟", f: "弟弟" }, back: { m: "哥哥", f: "姐姐" } },
  "os": { call: { m: "姐姐", f: "姐姐" }, back: { m: "弟弟", f: "妹妹" } },
  "ls": { call: { m: "妹妹", f: "妹妹" }, back: { m: "哥哥", f: "姐姐" } },
  "s": { call: { m: "儿子", f: "儿子" }, back: { m: "爸爸", f: "妈妈" } },
  "d": { call: { m: "女儿", f: "女儿" }, back: { m: "爸爸", f: "妈妈" } },
  "f,f": { call: { m: "爷爷", f: "爷爷" }, back: { m: "孙子", f: "孙女" } },
  "f,m": { call: { m: "奶奶", f: "奶奶" }, back: { m: "孙子", f: "孙女" } },
  "m,f": { call: { m: "外公", f: "外公" }, back: { m: "外孙", f: "外孙女" } },
  "m,m": { call: { m: "外婆", f: "外婆" }, back: { m: "外孙", f: "外孙女" } },
  "f,ob": { call: { m: "伯父", f: "伯父" }, back: { m: "侄子", f: "侄女" } },
  "f,lb": { call: { m: "叔叔", f: "叔叔" }, back: { m: "侄子", f: "侄女" } },
  "f,os": { call: { m: "姑妈", f: "姑妈" }, back: { m: "侄子", f: "侄女" } },
  "f,ls": { call: { m: "姑妈", f: "姑妈" }, back: { m: "侄子", f: "侄女" } },
  "m,ob": { call: { m: "舅舅", f: "舅舅" }, back: { m: "外甥", f: "外甥女" } },
  "m,lb": { call: { m: "舅舅", f: "舅舅" }, back: { m: "外甥", f: "外甥女" } },
  "m,os": { call: { m: "姨妈", f: "姨妈" }, back: { m: "外甥", f: "外甥女" } },
  "m,ls": { call: { m: "姨妈", f: "姨妈" }, back: { m: "外甥", f: "外甥女" } },
  "f,ob,w": { call: { m: "伯母", f: "伯母" }, back: { m: "侄子", f: "侄女" } },
  "f,lb,w": { call: { m: "婶婶", f: "婶婶" }, back: { m: "侄子", f: "侄女" } },
  "f,os,h": { call: { m: "姑父", f: "姑父" }, back: { m: "内侄", f: "内侄女" } },
  "f,ls,h": { call: { m: "姑父", f: "姑父" }, back: { m: "内侄", f: "内侄女" } },
  "m,ob,w": { call: { m: "舅妈", f: "舅妈" }, back: { m: "外甥", f: "外甥女" } },
  "m,lb,w": { call: { m: "舅妈", f: "舅妈" }, back: { m: "外甥", f: "外甥女" } },
  "m,os,h": { call: { m: "姨父", f: "姨父" }, back: { m: "姨甥", f: "姨甥女" } },
  "m,ls,h": { call: { m: "姨父", f: "姨父" }, back: { m: "姨甥", f: "姨甥女" } },
  "f,ob,s": { call: { m: "堂哥/堂弟", f: "堂哥/堂弟" }, back: { m: "堂弟/堂哥", f: "堂妹/堂姐" } },
  "f,ob,d": { call: { m: "堂姐/堂妹", f: "堂姐/堂妹" }, back: { m: "堂弟/堂哥", f: "堂妹/堂姐" } },
  "f,lb,s": { call: { m: "堂弟", f: "堂弟" }, back: { m: "堂哥", f: "堂姐" } },
  "f,lb,d": { call: { m: "堂妹", f: "堂妹" }, back: { m: "堂哥", f: "堂姐" } },
  "f,os,s": { call: { m: "表哥/表弟", f: "表哥/表弟" }, back: { m: "表弟/表哥", f: "表妹/表姐" } },
  "f,os,d": { call: { m: "表姐/表妹", f: "表姐/表妹" }, back: { m: "表弟/表哥", f: "表妹/表姐" } },
  "f,ls,s": { call: { m: "表弟", f: "表弟" }, back: { m: "表哥", f: "表姐" } },
  "f,ls,d": { call: { m: "表妹", f: "表妹" }, back: { m: "表哥", f: "表姐" } },
  "m,ob,s": { call: { m: "表哥/表弟", f: "表哥/表弟" }, back: { m: "表弟/表哥", f: "表妹/表姐" } },
  "m,ob,d": { call: { m: "表姐/表妹", f: "表姐/表妹" }, back: { m: "表弟/表哥", f: "表妹/表姐" } },
  "m,lb,s": { call: { m: "表弟", f: "表弟" }, back: { m: "表哥", f: "表姐" } },
  "m,lb,d": { call: { m: "表妹", f: "表妹" }, back: { m: "表哥", f: "表姐" } },
  "m,os,s": { call: { m: "表哥/表弟", f: "表哥/表弟" }, back: { m: "表弟/表哥", f: "表妹/表姐" } },
  "m,os,d": { call: { m: "表姐/表妹", f: "表姐/表妹" }, back: { m: "表弟/表哥", f: "表妹/表姐" } },
  "m,ls,s": { call: { m: "表弟", f: "表弟" }, back: { m: "表哥", f: "表姐" } },
  "m,ls,d": { call: { m: "表妹", f: "表妹" }, back: { m: "表哥", f: "表姐" } },
  "ob,s": { call: { m: "侄子", f: "侄子" }, back: { m: "叔叔", f: "姑姑" } },
  "ob,d": { call: { m: "侄女", f: "侄女" }, back: { m: "叔叔", f: "姑姑" } },
  "lb,s": { call: { m: "侄子", f: "侄子" }, back: { m: "伯伯", f: "姑姑" } },
  "lb,d": { call: { m: "侄女", f: "侄女" }, back: { m: "伯伯", f: "姑姑" } },
  "os,s": { call: { m: "外甥", f: "外甥" }, back: { m: "舅舅", f: "姨妈" } },
  "os,d": { call: { m: "外甥女", f: "外甥女" }, back: { m: "舅舅", f: "姨妈" } },
  "ls,s": { call: { m: "外甥", f: "外甥" }, back: { m: "舅舅", f: "姨妈" } },
  "ls,d": { call: { m: "外甥女", f: "外甥女" }, back: { m: "舅舅", f: "姨妈" } },
  "s,s": { call: { m: "孙子", f: "孙子" }, back: { m: "爷爷", f: "奶奶" } },
  "s,d": { call: { m: "孙女", f: "孙女" }, back: { m: "爷爷", f: "奶奶" } },
  "d,s": { call: { m: "外孙", f: "外孙" }, back: { m: "外公", f: "外婆" } },
  "d,d": { call: { m: "外孙女", f: "外孙女" }, back: { m: "外公", f: "外婆" } },
  "s,w": { call: { m: "儿媳", f: "儿媳" }, back: { m: "公公", f: "婆婆" } },
  "d,h": { call: { m: "女婿", f: "女婿" }, back: { m: "岳父", f: "岳母" } },
  "ob,w": { call: { m: "嫂子", f: "嫂子" }, back: { m: "小叔子", f: "小姑子" } },
  "lb,w": { call: { m: "弟媳", f: "弟媳" }, back: { m: "大伯子", f: "大姑子" } },
  "os,h": { call: { m: "姐夫", f: "姐夫" }, back: { m: "内弟", f: "内妹" } },
  "ls,h": { call: { m: "妹夫", f: "妹夫" }, back: { m: "内兄", f: "内姐" } },
  "h,f": { call: { m: "公公", f: "公公" }, back: { m: "儿媳", f: "儿媳" } },
  "h,m": { call: { m: "婆婆", f: "婆婆" }, back: { m: "儿媳", f: "儿媳" } },
  "w,f": { call: { m: "岳父", f: "岳父" }, back: { m: "女婿", f: "女婿" } },
  "w,m": { call: { m: "岳母", f: "岳母" }, back: { m: "女婿", f: "女婿" } },
  "h,ob": { call: { m: "大伯子", f: "大伯子" }, back: { m: "弟妹", f: "弟妹" } },
  "h,lb": { call: { m: "小叔子", f: "小叔子" }, back: { m: "嫂子", f: "嫂子" } },
  "h,os": { call: { m: "大姑子", f: "大姑子" }, back: { m: "弟妹", f: "弟妹" } },
  "h,ls": { call: { m: "小姑子", f: "小姑子" }, back: { m: "嫂子", f: "嫂子" } },
  "w,ob": { call: { m: "大舅子", f: "大舅子" }, back: { m: "妹夫", f: "妹夫" } },
  "w,lb": { call: { m: "小舅子", f: "小舅子" }, back: { m: "姐夫", f: "姐夫" } },
  "w,os": { call: { m: "大姨子", f: "大姨子" }, back: { m: "妹夫", f: "妹夫" } },
  "w,ls": { call: { m: "小姨子", f: "小姨子" }, back: { m: "姐夫", f: "姐夫" } },
  "f,f,f": { call: { m: "曾祖父", f: "曾祖父" }, back: { m: "曾孙", f: "曾孙女" } },
  "f,f,m": { call: { m: "曾祖母", f: "曾祖母" }, back: { m: "曾孙", f: "曾孙女" } },
  "f,m,f": { call: { m: "曾外祖父", f: "曾外祖父" }, back: { m: "曾外孙", f: "曾外孙女" } },
  "f,m,m": { call: { m: "曾外祖母", f: "曾外祖母" }, back: { m: "曾外孙", f: "曾外孙女" } },
  "m,f,f": { call: { m: "外曾祖父", f: "外曾祖父" }, back: { m: "曾外孙", f: "曾外孙女" } },
  "m,f,m": { call: { m: "外曾祖母", f: "外曾祖母" }, back: { m: "曾外孙", f: "曾外孙女" } },
  "s,s,s": { call: { m: "曾孙", f: "曾孙" }, back: { m: "曾祖父", f: "曾祖母" } },
  "s,s,d": { call: { m: "曾孙女", f: "曾孙女" }, back: { m: "曾祖父", f: "曾祖母" } },
  "d,s,s": { call: { m: "外曾孙", f: "外曾孙" }, back: { m: "外曾祖父", f: "外曾祖母" } },
  "d,d,d": { call: { m: "外曾孙女", f: "外曾孙女" }, back: { m: "外曾祖父", f: "外曾祖母" } }
};

function kinshipKey(path) {
  return path.join(",");
}

function kinshipLabel(id) {
  return (KINSHIP_KEYS.find((item) => item.id === id) || {}).label || id;
}

function bindKinship() {
  const toggle = document.getElementById("kinship-toggle");
  const dialog = document.getElementById("kinship-dialog");
  const closeBtn = document.getElementById("kinship-close");
  const keysEl = document.getElementById("kinship-keys");
  const pathEl = document.getElementById("kinship-path");
  const callEl = document.getElementById("kinship-call");
  const backEl = document.getElementById("kinship-backcall");
  const backBtn = document.getElementById("kinship-back");
  const resetBtn = document.getElementById("kinship-reset");
  if (!toggle || !dialog || !keysEl) return;

  let sex = "m";
  let path = [];

  function current() {
    return KINSHIP_DATA[kinshipKey(path)] || null;
  }

  function render() {
    pathEl.textContent = path.length ? "我的" + path.map(kinshipLabel).join("的") : "我";
    const hit = current();
    callEl.textContent = hit ? hit.call[sex] : "暂无对应称呼";
    backEl.textContent = hit ? hit.back[sex] : "暂无对应称呼";
    dialog.querySelectorAll("[data-kin-sex]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.kinSex === sex);
    });
  }

  keysEl.innerHTML = KINSHIP_KEYS.map((item) =>
    `<button type="button" class="kinship-key" data-kin-rel="${item.id}">${item.label}</button>`
  ).join("");
  keysEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-kin-rel]");
    if (!btn) return;
    const next = path.concat(btn.dataset.kinRel);
    if (!KINSHIP_DATA[kinshipKey(next)]) return;
    path = next;
    render();
  });
  dialog.querySelectorAll("[data-kin-sex]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sex = btn.dataset.kinSex;
      render();
    });
  });
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      path = path.slice(0, -1);
      render();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      path = [];
      render();
    });
  }
  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("kinship");
    render();
    dialog.showModal();
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
  render();
}

function bindWhiteboard() {
  const toggle = document.getElementById("whiteboard-toggle");
  const dialog = document.getElementById("whiteboard-dialog");
  const closeBtn = document.getElementById("whiteboard-close");
  const canvas = document.getElementById("whiteboard-canvas");
  const stage = document.getElementById("whiteboard-stage");
  const textInput = document.getElementById("whiteboard-text");
  const textBar = document.getElementById("whiteboard-text-bar");
  const hint = document.getElementById("whiteboard-hint");
  const undoBtn = document.getElementById("whiteboard-undo");
  const clearBtn = document.getElementById("whiteboard-clear");
  if (!toggle || !dialog || !canvas || !stage) return;

  const ctx = canvas.getContext("2d");
  const items = [];
  const undoStack = [];
  let tool = "text";
  let color = "#1f2937";
  let drawing = false;
  let start = null;
  let currentStroke = null;
  let preview = null;
  let dpr = 1;
  let eraserMoved = false;
  let eraserDirty = false;
  let lastPt = null;
  const ERASER_R = 16;
  const TEXT_FONT = "18px 'Avenir Next','PingFang SC','Noto Sans SC',sans-serif";

  const PEN = {
    "pen-fine": { width: 2.2, alpha: 1 },
    "pen-marker": { width: 8, alpha: 1 },
    "pen-highlight": { width: 18, alpha: 0.35 }
  };
  const SHAPES = ["triangle", "square", "rect", "circle", "ellipse"];

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = rect.width + "px";
    canvas.style.height = rect.height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function setTool(next) {
    tool = next;
    dialog.querySelectorAll("[data-wb-tool]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.wbTool === next);
    });
    canvas.style.cursor = next === "eraser" ? "cell" : next === "text" ? "text" : "crosshair";
    hideTextInput();
    updateHint();
    if (next === "text" && textBar) textBar.focus();
    redraw();
  }

  function setColor(next) {
    color = next;
    dialog.querySelectorAll("[data-wb-color]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.wbColor === next);
    });
  }

  let offscreen = null;

  function getOffscreen() {
    if (!offscreen) offscreen = document.createElement("canvas");
    if (offscreen.width !== canvas.width || offscreen.height !== canvas.height) {
      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
    }
    return offscreen;
  }

  function paintItem(target, item, ghost) {
    target.save();
    target.globalAlpha = ghost ? 0.55 : 1;
    if (item.kind === "stroke") {
      const pen = PEN[item.pen] || PEN["pen-fine"];
      target.globalAlpha *= pen.alpha;
      target.strokeStyle = item.color;
      target.lineWidth = pen.width;
      target.lineCap = "round";
      target.lineJoin = "round";
      target.beginPath();
      item.points.forEach((pt, index) => {
        if (index === 0) target.moveTo(pt.x, pt.y);
        else target.lineTo(pt.x, pt.y);
      });
      target.stroke();
    } else if (item.kind === "shape") {
      target.strokeStyle = item.color;
      target.lineWidth = 2.4;
      target.lineJoin = "round";
      target.beginPath();
      const { x, y, w, h, shape } = item;
      if (shape === "rect") target.rect(x, y, w, h);
      else if (shape === "square") {
        const side = Math.min(Math.abs(w), Math.abs(h)) || 1;
        target.rect(x, y, w < 0 ? -side : side, h < 0 ? -side : side);
      } else if (shape === "circle") {
        const r = Math.min(Math.abs(w), Math.abs(h)) / 2;
        target.arc(x + w / 2, y + h / 2, Math.max(r, 1), 0, Math.PI * 2);
      } else if (shape === "ellipse") {
        const rx = Math.max(Math.abs(w) / 2, 1);
        const ry = Math.max(Math.abs(h) / 2, 1);
        target.ellipse(x + w / 2, y + h / 2, rx, ry, 0, 0, Math.PI * 2);
      } else if (shape === "triangle") {
        target.moveTo(x + w / 2, y);
        target.lineTo(x + w, y + h);
        target.lineTo(x, y + h);
        target.closePath();
      }
      target.stroke();
    } else if (item.kind === "text") {
      target.fillStyle = item.color;
      target.font = TEXT_FONT;
      target.textBaseline = "alphabetic";
      target.fillText(item.text, item.x, item.y);
    }
    target.restore();
  }

  function drawItem(item, ghost) {
    const holes = item.holes || [];
    if (!holes.length) {
      paintItem(ctx, item, ghost);
      return;
    }
    const off = getOffscreen();
    const octx = off.getContext("2d");
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, off.width, off.height);
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintItem(octx, item, ghost);
    octx.globalCompositeOperation = "destination-out";
    holes.forEach((hole) => {
      octx.beginPath();
      octx.arc(hole.x, hole.y, hole.r, 0, Math.PI * 2);
      octx.fill();
    });
    octx.globalCompositeOperation = "source-over";
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(off, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function normalizeShape(item) {
    if (item.kind !== "shape") return item;
    let { x, y, w, h, shape } = item;
    if (shape === "square") {
      const side = Math.min(Math.abs(w), Math.abs(h)) || 1;
      w = w < 0 ? -side : side;
      h = h < 0 ? -side : side;
    }
    if (shape === "circle") {
      const side = Math.min(Math.abs(w), Math.abs(h)) || 1;
      w = w < 0 ? -side : side;
      h = h < 0 ? -side : side;
    }
    return { ...item, w, h };
  }

  function snapshot() {
    undoStack.push(JSON.stringify(items));
    if (undoStack.length > 80) undoStack.shift();
  }

  function restoreSnapshot() {
    if (!undoStack.length) return;
    const raw = undoStack.pop();
    items.length = 0;
    JSON.parse(raw).forEach((item) => items.push(item));
    redraw();
  }

  function redraw() {
    const rect = stage.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    items.forEach((item) => drawItem(item));
    if (preview) drawItem(preview, true);
    if (tool === "eraser" && lastPt) {
      ctx.save();
      ctx.strokeStyle = "rgba(138, 106, 59, 0.7)";
      ctx.fillStyle = "rgba(255, 253, 248, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, ERASER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function distToSeg(pt, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / len2));
    return Math.hypot(pt.x - (a.x + t * dx), pt.y - (a.y + t * dy));
  }

  function textBox(item) {
    ctx.font = TEXT_FONT;
    return {
      x: item.x - 2,
      y: item.y - 16,
      w: ctx.measureText(item.text).width + 4,
      h: 22
    };
  }

  function shapeBox(item) {
    const x1 = Math.min(item.x, item.x + item.w);
    const y1 = Math.min(item.y, item.y + item.h);
    return {
      x: x1,
      y: y1,
      w: Math.abs(item.w),
      h: Math.abs(item.h)
    };
  }

  function itemHit(item, pt, pad) {
    if (item.kind === "text") {
      const box = textBox(item);
      return pt.x >= box.x - pad && pt.x <= box.x + box.w + pad && pt.y >= box.y - pad && pt.y <= box.y + box.h + pad;
    }
    if (item.kind === "shape") {
      const box = shapeBox(item);
      return pt.x >= box.x - pad && pt.x <= box.x + box.w + pad && pt.y >= box.y - pad && pt.y <= box.y + box.h + pad;
    }
    const pen = PEN[item.pen] || PEN["pen-fine"];
    const r = Math.max(pad, pen.width / 2 + 4);
    for (let i = 1; i < item.points.length; i += 1) {
      if (distToSeg(pt, item.points[i - 1], item.points[i]) <= r) return true;
    }
    return item.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) <= r);
  }

  function hitTest(pt) {
    for (let i = items.length - 1; i >= 0; i -= 1) {
      if (itemHit(items[i], pt, 8)) return i;
    }
    return -1;
  }

  function splitStroke(item, pt, radius) {
    const kept = [];
    let chunk = [];
    const far = (p) => Math.hypot(p.x - pt.x, p.y - pt.y) > radius;
    item.points.forEach((p) => {
      if (far(p)) chunk.push(p);
      else if (chunk.length) {
        kept.push(chunk);
        chunk = [];
      }
    });
    if (chunk.length) kept.push(chunk);
    return kept
      .filter((points) => points.length > 1)
      .map((points) => ({ kind: "stroke", pen: item.pen, color: item.color, points, holes: [] }));
  }

  function punchHole(item, pt) {
    if (!item.holes) item.holes = [];
    item.holes.push({ x: pt.x, y: pt.y, r: ERASER_R });
  }

  function erasePart(pt) {
    const next = [];
    let changed = false;
    items.forEach((item) => {
      if (!itemHit(item, pt, ERASER_R)) {
        next.push(item);
        return;
      }
      changed = true;
      if (item.kind === "stroke") {
        splitStroke(item, pt, ERASER_R).forEach((part) => next.push(part));
      } else {
        punchHole(item, pt);
        next.push(item);
      }
    });
    if (changed) {
      if (!eraserDirty) {
        snapshot();
        eraserDirty = true;
      }
      items.length = 0;
      next.forEach((item) => items.push(item));
    }
    return changed;
  }

  function eraseWhole(pt) {
    const index = hitTest(pt);
    if (index < 0) return false;
    snapshot();
    items.splice(index, 1);
    return true;
  }

  function pendingText() {
    return ((textBar && textBar.value) || "").trim().slice(0, 80);
  }

  function updateHint() {
    if (!hint) return;
    hint.hidden = !(tool === "text" && pendingText());
    hint.textContent = pendingText() ? "点白板放置文字" : "";
  }

  function hideTextInput() {
    if (!textInput) return;
    textInput.hidden = true;
    textInput.value = "";
  }

  function placeText(pt, value) {
    const text = (value || "").trim().slice(0, 80);
    if (!text) return false;
    snapshot();
    items.push({ kind: "text", text, x: pt.x, y: pt.y + 6, color, holes: [] });
    redraw();
    return true;
  }

  function commitInlineText() {
    if (!textInput || textInput.hidden) return;
    const value = textInput.value.trim();
    const x = Number(textInput.dataset.x || 0);
    const y = Number(textInput.dataset.y || 0);
    hideTextInput();
    if (!value) return;
    placeText({ x, y }, value);
  }

  function showTextInput(pt) {
    if (!textInput) return;
    textInput.hidden = false;
    textInput.style.left = Math.max(8, pt.x) + "px";
    textInput.style.top = Math.max(8, pt.y - 16) + "px";
    textInput.dataset.x = String(pt.x);
    textInput.dataset.y = String(pt.y);
    textInput.value = pendingText();
    textInput.focus();
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const pt = pointFromEvent(event);
    lastPt = pt;
    if (tool === "text") {
      commitInlineText();
      const value = pendingText();
      if (value) {
        placeText(pt, value);
        if (textBar) textBar.value = "";
        updateHint();
      } else {
        showTextInput(pt);
      }
      return;
    }
    drawing = true;
    start = pt;
    eraserMoved = false;
    eraserDirty = false;
    canvas.setPointerCapture(event.pointerId);
    if (tool === "eraser") return;
    if (PEN[tool]) {
      currentStroke = { kind: "stroke", pen: tool, color, points: [pt], holes: [] };
      preview = currentStroke;
    } else if (SHAPES.includes(tool)) {
      preview = { kind: "shape", shape: tool, color, x: pt.x, y: pt.y, w: 0, h: 0, holes: [] };
    }
    redraw();
  });

  canvas.addEventListener("pointermove", (event) => {
    const pt = pointFromEvent(event);
    lastPt = pt;
    if (tool === "eraser" && !drawing) {
      redraw();
      return;
    }
    if (!drawing || !start) return;
    if (tool === "eraser") {
      if (Math.hypot(pt.x - start.x, pt.y - start.y) > 3) eraserMoved = true;
      if (eraserMoved) erasePart(pt);
      redraw();
      return;
    }
    if (currentStroke) {
      currentStroke.points.push(pt);
      preview = currentStroke;
    } else if (preview && preview.kind === "shape") {
      preview.w = pt.x - start.x;
      preview.h = pt.y - start.y;
      preview = normalizeShape(preview);
    }
    redraw();
  });

  const stopDraw = (event) => {
    if (!drawing) return;
    drawing = false;
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch (error) {}
    if (tool === "eraser") {
      if (!eraserMoved) eraseWhole(lastPt || start);
      eraserMoved = false;
    } else if (currentStroke && currentStroke.points.length > 1) {
      snapshot();
      items.push(currentStroke);
    } else if (preview && preview.kind === "shape" && (Math.abs(preview.w) > 4 || Math.abs(preview.h) > 4)) {
      snapshot();
      items.push(normalizeShape(preview));
    }
    currentStroke = null;
    preview = null;
    start = null;
    redraw();
  };
  canvas.addEventListener("pointerup", stopDraw);
  canvas.addEventListener("pointercancel", stopDraw);
  canvas.addEventListener("pointerleave", () => {
    if (tool === "eraser" && !drawing) {
      lastPt = null;
      redraw();
    }
  });

  dialog.querySelectorAll("[data-wb-tool]").forEach((btn) => {
    btn.addEventListener("click", () => setTool(btn.dataset.wbTool));
  });
  dialog.querySelectorAll("[data-wb-color]").forEach((btn) => {
    btn.addEventListener("click", () => setColor(btn.dataset.wbColor));
  });
  if (textBar) {
    textBar.addEventListener("input", () => {
      if (tool !== "text") setTool("text");
      else updateHint();
    });
    textBar.addEventListener("focus", () => {
      if (tool !== "text") setTool("text");
    });
  }
  if (textInput) {
    textInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitInlineText();
      } else if (event.key === "Escape") {
        hideTextInput();
      }
    });
    textInput.addEventListener("blur", commitInlineText);
  }
  if (undoBtn) {
    undoBtn.addEventListener("click", restoreSnapshot);
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      const ok = await confirmAction("清空白板", "确定清空当前白板内容吗？此操作不可恢复。", "清空");
      if (!ok) return;
      snapshot();
      items.length = 0;
      hideTextInput();
      redraw();
      trackModule("whiteboard-clear");
    });
  }

  toggle.addEventListener("click", () => {
    closeToolsMenu();
    trackModule("whiteboard");
    dialog.showModal();
    requestAnimationFrame(() => {
      resizeCanvas();
      if (textBar) textBar.focus();
      updateHint();
    });
  });
  if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", hideTextInput);
  window.addEventListener("resize", () => {
    if (dialog.open) resizeCanvas();
  });
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => {
      if (dialog.open) resizeCanvas();
    });
    observer.observe(stage);
  }
  makeDialogDraggable(dialog, dialog.querySelector("h2"));
}

function bindHelp() {
  const helpToggle = document.getElementById("help-toggle");
  const helpDialog = document.getElementById("help-dialog");
  const helpClose = document.getElementById("help-close");
  const helpLog = document.getElementById("help-log");
  if (helpLog) {
    helpLog.replaceChildren();
    APP_CHANGELOG.slice(0, 10).forEach((item) => {
      const li = document.createElement("li");
      const ver = document.createElement("strong");
      ver.textContent = item.ver;
      li.append(ver, document.createTextNode(" " + item.note));
      helpLog.appendChild(li);
    });
  }
  if (!helpToggle || !helpDialog) return;
  helpToggle.addEventListener("click", () => {
    closeSettingsMenu();
    trackModule("help");
    helpDialog.showModal();
  });
  if (helpClose) helpClose.addEventListener("click", () => helpDialog.close());
  helpDialog.addEventListener("click", (event) => {
    if (event.target === helpDialog) helpDialog.close();
  });
  makeDialogDraggable(helpDialog, helpDialog.querySelector("h2"));
}

function bindAbout() {
  const aboutToggle = document.getElementById("about-toggle");
  const aboutDialog = document.getElementById("about-dialog");
  const aboutClose = document.getElementById("about-close");
  const aboutVersion = document.getElementById("about-version");
  if (aboutVersion) aboutVersion.textContent = APP_VERSION;
  if (!aboutToggle || !aboutDialog) return;
  aboutToggle.addEventListener("click", () => {
    closeSettingsMenu();
    trackModule("about");
    aboutDialog.showModal();
  });
  if (aboutClose) aboutClose.addEventListener("click", () => aboutDialog.close());
  aboutDialog.addEventListener("click", (event) => {
    if (event.target === aboutDialog) aboutDialog.close();
  });
}

bindTodo();
bindCalendar();
bindToolMenu("fun", "fun");
bindToolMenu("life", "life");
bindToolMenu("tools", "tools");
bindToolMenu("settings", "settings");
bindSkin();
bindHelp();
bindAbout();
bindCalc();
bindUnit();
bindTimer();
bindCoin();
bindIdiom();
bindZodiac();
bindQr();
bindKinship();
bindWhiteboard();
bindMusic();
bindVideo();
bindDiary();
bindBook();
bindLedger();
bindAsset();
bindChore();
familyModule.bind();
relativeModule.bind();

loadState().then(() => {
  render();
  renderSearch();
}).catch(() => {
  board.innerHTML = `<p class="empty">数据加载失败，请刷新页面。</p>`;
});
