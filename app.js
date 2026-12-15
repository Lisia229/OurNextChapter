const $ = (s) => document.querySelector(s),
  key = "our-next-chapter-v1";
const paths = {
  logo: "M13 7C5 0 -3 14 6 19C13 23 20 13 13 7ZM11 17C19 24 27 10 18 5C11 1 4 11 11 17ZM8 3 6 1M4 5 2 4M16 21l2 2",
  home: "M3 10 12 2l9 8v10q0 1-1 1h-6v-7h-4v7H4q-1 0-1-1Z",
  tasks: "M10 5h11M10 12h11M10 19h11M2 5l2 2 3-4M2 12l2 2 3-4M2 19l2 2 3-4",
  costs: "M20 8H5a2 2 0 0 1 0-4h13v4M3 6v13q0 2 2 2h15V8M21 12h-5v5h5Z",
  guests:
    "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21q0-7 8-7t8 7M17 4q6 4 0 8M19 15q3 1 3 6",
  tables:
    "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 2h4M10 22h4M2 10v4M22 10v4M4 5l1-1M19 4l1 1M4 19l1 1M19 20l1-1",
  settings:
    "M9 3l1-2h4l1 3 3 1 3 0 2 4-3 2v3l2 2-2 4-3-1-3 2-1 2H9l-1-3-3-2-2 1-2-4 2-2v-3L1 8l2-4 3 1Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  calendar: "M3 5h18v16H3ZM3 10h18M8 3v4M16 3v4",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  heart: "M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z",
  plus: "M12 5v14M5 12h14",
  next: "M9 5l7 7-7 7",
  prev: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M6 18 18 6",
  check: "M4 12l5 5 11-11",
  edit: "M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20ZM14 6l4 4",
  arrow: "M4 12h16M14 6l6 6-6 6",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const pad = (n) => String(n).padStart(2, "0"),
  iso = (d) =>
    [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const shift = (s, n) => {
  let d = new Date(s + "T12:00");
  d.setDate(d.getDate() + n);
  return iso(d);
};
const today = () => iso(new Date()),
  money = (n) => "NT$ " + n.toLocaleString("en-US");
const pages = {
  home: "總覽",
  tasks: "待辦清單",
  costs: "預算管理",
  guests: "賓客名單",
  tables: "桌次安排",
};
const types = { tasks: "待辦", costs: "支出", guests: "賓客", tables: "桌次" };
const statuses = ["已確認", "待回覆", "不出席"];
function sample() {
  const date = shift(today(), 168);
  const names = [
    "確認婚宴場地與日期",
    "挑選婚禮攝影師",
    "預約婚紗試穿",
    "整理初步賓客名單",
    "確認喜餅試吃時間",
    "與婚企討論婚禮流程",
    "挑選結婚對戒",
    "寄送喜帖",
    "確認桌次與餐點",
    "婚禮彩排",
  ];
  return {
    a: "Lisia",
    b: "Zachary",
    date,
    venue: "台北美福大飯店",
    budget: 600000,
    demo: true,
    tasks: names.map((name, i) => ({
      name,
      date: shift(
        date,
        [-190, -180, -167, -165, -162, -158, -153, -60, -14, -1][i],
      ),
      done: i < 2,
      category: [
        "場地",
        "攝影",
        "婚紗",
        "賓客",
        "喜餅",
        "流程",
        "婚戒",
        "喜帖",
        "賓客",
        "流程",
      ][i],
    })),
    costs: ["婚宴場地", "婚紗攝影", "新娘秘書", "婚禮佈置"].map((name, i) => ({
      name,
      amount: [300000, 58000, 22000, 40000][i],
      paid: [120000, 29000, 6000, 10000][i],
    })),
    guests:
      "陳怡安 林子晴 黃偉廷 李雅婷 吳佳穎 張家豪 王心瑜 劉品妤 趙柏宇 周思涵 許欣怡 郭建宏"
        .split(" ")
        .map((name, i) => ({
          name,
          status: statuses[i < 7 ? 0 : i < 11 ? 1 : 2],
          count: (i % 2) + 1,
          meal: i === 4 ? "素食" : "一般",
          table: i < 4 ? "主桌" : "",
          note: "",
        })),
    tables: [
      { name: "主桌", capacity: 10 },
      { name: "好友桌", capacity: 10 },
    ],
  };
}
let data = JSON.parse(localStorage.getItem(key) || "null") || sample(),
  page = "home",
  month = today().slice(0, 7),
  filter = "",
  query = "",
  timer;
function notify(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    notify("儲存失敗，請立即匯出備份");
  }
  render();
}
const btn = (action, label, cls = "", title = "") =>
  `<button type="button" class="${cls}" data-act="${action}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${label}</button>`;
const go = (p, label, cls = "") => btn("go:" + p, label, cls);
const sum = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
const sorted = () =>
  [...data.tasks].sort(
    (a, b) => a.done - b.done || a.date.localeCompare(b.date),
  );
function stats() {
  const { tasks, costs, guests, budget } = data,
    total = tasks.length,
    done = tasks.filter((t) => t.done).length,
    pct = total ? Math.round((done / total) * 100) : 0;
  const paid = sum(costs, "paid"),
    amount = sum(costs, "amount"),
    counts = statuses.map((s) =>
      sum(
        guests.filter((g) => g.status === s),
        "count",
      ),
    ),
    all = sum(guests, "count");
  const card = (p, body) =>
    go(
      p,
      `<span class="line"><i>${icon(p)}</i>${pages[p]}${icon("next")}</span>${body}`,
      "card " + p,
    );
  return {
    tasks: card(
      "tasks",
      `<span class="ring" style="--pct:${pct}%"><b>${pct}%</b></span><strong>${done} <small>/ ${total} 項</small></strong><small>已完成・剩餘 ${total - done} 項</small>`,
    ),
    costs: card(
      "costs",
      `<strong>${money(paid)} <small>已付</small></strong><span class="bar"><b style="width:${Math.min(100, (paid / (budget || 1)) * 100)}%"></b></span><small>總預算 ${money(budget)}</small>`,
    ),
    guests: card(
      "guests",
      `<strong>${counts[0]} <small>/ ${all} 人已確認</small></strong><span class="bar">${counts.map((c) => `<b style="width:${(c / (all || 1)) * 100}%"></b>`).join("")}</span><small>${statuses.map((s, i) => `<em></em>${s} ${counts[i]}`).join("　")}</small>`,
    ),
    amount,
    paid,
    counts,
  };
}
function hero() {
  const { a, b, date, venue } = data,
    days = Math.round((Date.parse(date) - Date.parse(today())) / 86400000);
  return `<section class="hero">${btn("settings", icon("edit"), "round", "編輯婚禮")}<div class="eyebrow">OUR WEDDING${data.demo ? " · 範例資料" : ""}</div><h1>${esc(a)} <span>&amp;</span> ${esc(b)}</h1>
 <div class="info">${icon("calendar")}${date.replaceAll("-", " . ")}　${icon("pin")}${esc(venue || "地點待定")}</div>
 <div class="count">${icon("heart")} ${days === 0 ? "今天是婚禮日" : (days > 0 ? "距離婚禮還有" : "結婚至今") + " <b>" + Math.abs(days) + "</b> 天"}</div></section>`;
}
function calendar() {
  let first = new Date(month + "-01T12:00"),
    n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return `<section class="panel"><div class="line"><h2>婚禮行事曆</h2><aside>${btn("month:-1", icon("prev"), "", "上個月")}${month.replace("-", " 年 ")} 月${btn("month:1", icon("next"), "", "下個月")}</aside></div>
 <div class="grid">${[..."日一二三四五六"].map((x) => "<small>" + x + "</small>").join("")}${"<span></span>".repeat(first.getDay())}
 ${Array.from({ length: n }, (_, i) => {
   let d = month + "-" + pad(i + 1);
   return btn(
     "day:" + d,
     i + 1,
     [
       d === today() ? "today" : "",
       data.tasks.some((t) => t.date === d) ? "dot" : "",
       data.date === d ? "wed" : "",
     ].join(" "),
     d,
   );
 }).join(
   "",
 )}</div><small><em></em>待辦事項　<span class="red">♥</span> 婚禮日</small></section>`;
}
function row(p, r) {
  const i = data[p].indexOf(r),
    edit = "edit:" + p + ":" + i;
  if (p === "tasks")
    return `<div class="row ${r.done ? "done" : ""}">${btn("toggle:" + i, r.done ? icon("check") : "", "box", r.done ? "取消完成" : "完成")}${btn(edit, `<span>${esc(r.name)}</span><mark>${esc(r.category)}</mark><small class="${!r.done && r.date < today() ? "red" : ""}">${r.date.slice(page === "home" ? 5 : 0).replaceAll("-", "/")}</small>`, "item")}</div>`;
  let detail = "",
    end = "";
  if (p === "costs") {
    detail = "已付 " + money(r.paid) + " · 待付 " + money(r.amount - r.paid);
    end = money(r.amount);
  }
  if (p === "guests") {
    detail = [r.count + " 人", r.meal, r.table || "未排桌", r.note]
      .filter(Boolean)
      .join(" · ");
    end = r.status;
  }
  if (p === "tables") {
    let gs = data.guests.filter((g) => g.table === r.name);
    detail =
      gs.map((g) => g.name + " × " + g.count).join("、") || "尚未安排賓客";
    end = sum(gs, "count") + " / " + r.capacity + " 位";
  }
  return btn(
    edit,
    `<span>${esc(r.name)}<small>${esc(detail)}</small></span><b>${end}</b>${icon("edit")}`,
    "row",
  );
}
const rows = (p, list) =>
  list.map((r) => row(p, r)).join("") || "<p>目前沒有符合的項目</p>";
function render() {
  const s = stats();
  $("#top").innerHTML =
    go("home", icon("logo") + "Our Next Chapter", "brand") +
    "<nav>" +
    Object.keys(pages)
      .map((p) => go(p, icon(p) + pages[p], page === p ? "active" : ""))
      .join("") +
    "</nav>" +
    btn("settings", icon("settings"), "", "婚禮設定與備份") +
    btn(
      "settings",
      esc(Array.from(data.a)[0] + " & " + Array.from(data.b)[0]),
      "avatar",
      "新人資料",
    );
  $("main").innerHTML =
    (page === "home"
      ? hero() +
        `<div class="stats">${s.tasks + s.costs + s.guests}</div>
 <div class="columns"><section class="panel"><div class="line"><h2>近期待辦</h2>${go("tasks", "查看全部 " + icon("arrow"), "red")}</div>
 ${rows(
   "tasks",
   sorted()
     .filter((t) => !t.done)
     .slice(0, 5),
 )}${btn("edit:tasks", icon("plus") + "新增待辦", "add")}</section>${calendar()}</div>`
      : management(s)) +
    `<footer>${data.demo ? btn("settings", "目前含範例資料 · 設定我的婚禮", "red") : ""}資料僅存於此瀏覽器 ${btn("export", "匯出備份", "red")}</footer>`;
}
function management(s) {
  let extra = "",
    options = [];
  if (page === "tasks") options = ["未完成", "已完成"];
  if (page === "guests") options = statuses;
  if (page === "costs")
    extra =
      btn("settings", "總預算 " + money(data.budget) + "　" + icon("edit")) +
      "<p>已付 " +
      money(s.paid) +
      "　待付 " +
      money(s.amount - s.paid) +
      "　" +
      (s.amount > data.budget ? "超支 " : "可用 ") +
      money(Math.abs(data.budget - s.amount)) +
      "</p>";
  if (page === "tables")
    extra =
      "<p>已確認但尚未排桌的賓客</p>" +
      rows(
        "guests",
        data.guests.filter((g) => g.status === statuses[0] && !g.table),
      ) +
      go("guests", "從賓客名單調整桌次 →", "red");
  return `<div class="line heading"><h2>${pages[page]}</h2>${btn("edit:" + page, icon("plus") + "新增" + types[page], "primary")}</div><section class="panel">
 ${page === "tables" ? "" : extra}<div class="line search"><input placeholder="搜尋${types[page]}" value="${esc(query)}" id="search">${options.length ? '<select id="filter">' + ["全部", ...options].map((v) => `<option ${v === filter ? "selected" : ""}>${v}</option>`).join("") + "</select>" : ""}</div>
 <div id="list">${list()}</div>${page === "tables" ? extra : ""}</section>`;
}
function list() {
  return rows(
    page,
    (page === "tasks" ? sorted() : data[page]).filter(
      (r) =>
        Object.values(r)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (!filter ||
          filter === "全部" ||
          (page === "tasks" ? (r.done ? "已完成" : "未完成") : r.status) ===
            filter),
    ),
  );
}
const dialog = $("dialog"),
  form = $("form");
function modal(title, body, submit) {
  form.innerHTML =
    `<div class="line"><h2>${esc(title)}</h2>${btn("close", icon("close"), "", "關閉")}</div>${body}<div role="alert" class="red"></div>` +
    (submit ? '<button class="primary">儲存</button>' : "");
  form.onsubmit = (e) => {
    e.preventDefault();
    try {
      submit();
      dialog.close();
      save();
    } catch (err) {
      $("[role=alert]").textContent = err.message;
    }
  };
  if (!dialog.open) dialog.showModal();
}
function edit(p, i, date) {
  const settings = p === "settings",
    old = settings ? data : data[p][i],
    r = old || {
      date: date || today(),
      count: 1,
      capacity: 10,
      category: "其他",
      paid: 0,
      status: statuses[1],
    };
  const input = (k, label, type = "text", min = 0) =>
    `<label>${label}<input type="${type}" name="${k}" value="${esc(r[k] ?? "")}" ${["note", "venue"].includes(k) ? "" : "required"} ${type === "number" ? 'min="' + min + '" max="999999999"' : type === "date" ? 'min="1900-01-01" max="9999-12-31"' : 'maxlength="80"'}></label>`;
  const pick = (k, label, opts) =>
    `<label>${label}<select name="${k}">${opts.map((v) => `<option value="${esc(v)}" ${v === r[k] ? "selected" : ""}>${esc(v || "未排桌")}</option>`).join("")}</select></label>`;
  let body = settings
    ? input("a", "新人一") +
      input("b", "新人二") +
      input("date", "婚禮日期", "date") +
      input("venue", "婚宴地點") +
      input("budget", "總預算（NT$）", "number") +
      '<label class="inline"><input type="checkbox" name="move">依婚期變動天數平移所有待辦</label><div class="line">' +
      btn("export", "匯出備份") +
      '<label class="red">還原備份<input hidden id="import" type="file" accept=".json"></label></div>' +
      (data.demo ? btn("reset", "開始我的婚禮（重建清單）", "red") : "")
    : input("name", types[p] + "名稱");
  if (p === "tasks")
    body += input("date", "截止日期", "date") + input("category", "分類");
  if (p === "costs")
    body +=
      input("amount", "總金額（NT$）", "number") +
      input("paid", "已付款（NT$）", "number");
  if (p === "guests")
    body +=
      pick("status", "出席狀態", statuses) +
      input("count", "人數（含本人）", "number", 1) +
      pick("meal", "餐點", ["一般", "素食", "其他"]) +
      pick("table", "桌次（限已確認）", [
        "",
        ...data.tables.map((t) => t.name),
      ]) +
      input("note", "備註");
  if (p === "tables") body += input("capacity", "座位數", "number", 1);
  if (old && !settings)
    body += btn("delete:" + p + ":" + i, "刪除" + types[p], "red");
  modal(
    settings ? "婚禮設定" : (old ? "編輯" : "新增") + types[p],
    body,
    () => {
      const v = {};
      for (let [k, val] of new FormData(form)) {
        if (k === "move") continue;
        if (form.elements.namedItem(k).required && !val.trim())
          throw Error("請填寫完整資料");
        v[k] =
          form.elements.namedItem(k).type === "number"
            ? Number(val)
            : val.trim();
      }
      if (settings) {
        if (form.elements.move.checked) {
          const diff = (Date.parse(v.date) - Date.parse(data.date)) / 86400000;
          data.tasks = data.tasks.map((t) => ({
            ...t,
            date: shift(t.date, diff),
          }));
        }
        Object.assign(data, v);
        return;
      }
      if (p === "costs" && v.paid > v.amount)
        throw Error("已付款不能超過總金額");
      if (p === "guests" && v.status !== statuses[0]) v.table = "";
      if (
        p === "tables" &&
        data.tables.some((t) => t !== old && t.name === v.name)
      )
        throw Error("桌名重複");
      if (p === "tables" || (p === "guests" && v.table)) {
        const table =
          p === "tables" ? old : data.tables.find((t) => t.name === v.table);
        const seated = data.guests.filter(
          (g) => g !== old && g.table === table?.name,
        );
        if (
          sum(seated, "count") + (v.count || 0) >
          (v.capacity || table.capacity)
        )
          throw Error("座位不足，請調整桌次或座位數");
        if (p === "tables") seated.forEach((g) => (g.table = v.name));
      }
      if (old) Object.assign(old, v);
      else {
        if (p === "tasks") v.done = false;
        data[p].push(v);
        query = filter = "";
      }
    },
  );
  if (p === "guests") {
    const update = () =>
      (form.elements.table.disabled =
        form.elements.status.value !== statuses[0]);
    form.elements.status.onchange = update;
    update();
  }
}
document.addEventListener("click", (e) => {
  const action = e.target.closest("button")?.dataset.act;
  if (!action) return;
  const [cmd, p, i, date] = action.split(":");
  switch (cmd) {
    case "go":
      page = p;
      filter = query = "";
      render();
      window.scrollTo(0, 0);
      break;
    case "toggle":
      dialog.close();
      data.tasks[p].done = !data.tasks[p].done;
      save();
      break;
    case "month": {
      let d = new Date(month + "-01T12:00");
      d.setMonth(d.getMonth() + Number(p));
      month = iso(d).slice(0, 7);
      render();
      break;
    }
    case "day":
      modal(
        p + (p === data.date ? " ♥ 婚禮日" : ""),
        rows(
          "tasks",
          data.tasks.filter((t) => t.date === p),
        ) + btn("edit:tasks::" + p, "新增待辦", "primary"),
      );
      break;
    case "close":
      dialog.close();
      break;
    case "settings":
      edit("settings");
      break;
    case "edit":
      edit(p, i, date);
      break;
    case "delete":
      if (
        confirm(
          "確定刪除此項目？" +
            (p === "tables" ? "這桌的賓客將改為未排桌。" : ""),
        )
      ) {
        if (p === "tables")
          data.guests.forEach((g) => {
            if (g.table === data.tables[i].name) g.table = "";
          });
        data[p].splice(i, 1);
        dialog.close();
        save();
      }
      break;
    case "reset":
      if (!form.reportValidity()) break;
      if (
        !confirm(
          "將清除目前全部清單（含自行新增的資料），並依表單婚期產生 10 項待辦。確定儲存並開始？",
        )
      )
        break;
      form.elements.move.checked = false;
      form.requestSubmit();
      if (dialog.open) break;
      for (const k of ["guests", "tables", "costs"]) data[k] = [];
      const template = sample();
      data.tasks = template.tasks.map((t) => ({
        ...t,
        done: false,
        date: shift(
          data.date,
          (Date.parse(t.date) - Date.parse(template.date)) / 86400000,
        ),
      }));
      data.demo = false;
      query = filter = "";
      page = "home";
      save();
      break;
    case "export": {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      link.download = "wedding-" + today() + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    }
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search" || e.target.id === "filter") {
    query = $("#search").value;
    filter = $("#filter")?.value || "";
    $("#list").innerHTML = list();
  }
});
document.addEventListener("change", async (e) => {
  if (e.target.id !== "import" || !e.target.files.length) return;
  try {
    const d = JSON.parse(await e.target.files[0].text()),
      template = sample();
    const matches = (v, t) =>
      v &&
      Object.keys(t).every(
        (k) =>
          typeof v[k] === typeof t[k] &&
          (typeof t[k] !== "number" ||
            (Number.isSafeInteger(v[k]) && v[k] >= 0)),
      );
    const validDate = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && shift(s, 0) === s;
    if (
      !matches(d, template) ||
      !validDate(d.date) ||
      !Object.keys(types).every(
        (k) =>
          Array.isArray(d[k]) && d[k].every((r) => matches(r, template[k][0])),
      ) ||
      d.tasks.some((t) => !validDate(t.date)) ||
      d.guests.some((g) => !statuses.includes(g.status))
    )
      throw Error();
    if (confirm("還原將覆蓋目前所有資料，確定繼續？")) {
      data = d;
      dialog.close();
      save();
    }
  } catch {
    $("[role=alert]").textContent = "無法讀取，請選擇本 App 匯出的 JSON 備份";
  }
  e.target.value = "";
});
save();
