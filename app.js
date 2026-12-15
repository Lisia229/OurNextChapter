const $ = (s) => document.querySelector(s),
    key = "our-next-chapter-v2" + (window.privatePlan ? "-private" : "");
const paths = {
    logo: "M13 7C5 0 -3 14 6 19C13 23 20 13 13 7ZM11 17C19 24 27 10 18 5C11 1 4 11 11 17ZM8 3 6 1M4 5 2 4M16 21l2 2",
    home: "M3 10 12 2l9 8v10q0 1-1 1h-6v-7h-4v7H4q-1 0-1-1Z",
    tasks: "M10 5h11M10 12h11M10 19h11M2 5l2 2 3-4M2 12l2 2 3-4M2 19l2 2 3-4",
    costs: "M20 8H5a2 2 0 0 1 0-4h13v4M3 6v13q0 2 2 2h15V8M21 12h-5v5h5Z",
    guests: "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21q0-7 8-7t8 7M17 4q6 4 0 8M19 15q3 1 3 6",
    tables: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 2h4M10 22h4M2 10v4M22 10v4M4 5l1-1M19 4l1 1M4 19l1 1M19 20l1-1",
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
function notify(msg) {
    $("#toast").textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function save() {
    if ($("#workspace")) {
        render();
        window.savePlan();
        return;
    }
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
             data.registration === d || chosen()?.date === d ? "wed" : "",
         ].join(" "),
         d,
     );
 }).join(
     "",
 )}</div><small><em></em>待辦事項　<span class="accent">♥</span> 登記或婚宴</small></section>`;
}
const dialog = $("dialog"),
    form = $("dialog form");
function modal(title, body, submit) {
    form.innerHTML =
        `<div class="line"><h2>${esc(title)}</h2>${btn("close", icon("close"), "", "關閉")}</div>${body}<div role="alert" class="warning"></div>` +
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
const pages = {
    home: "總覽",
    tasks: "待辦清單",
    costs: "預算管理",
    guests: "賓客名單",
    more: "更多",
    dates: "婚期候選",
    vendors: "場地與廠商",
    tables: "桌次安排",
    docs: "登記準備",
    offices: "戶政所候選",
};
paths.more = "M4 12h1M11 12h1M18 12h1";
paths.dates = paths.calendar;
paths.vendors = paths.pin;
paths.docs = paths.heart;
paths.offices = paths.pin;
const types = {
    tasks: "待辦",
    costs: "支出",
    guests: "賓客",
    tables: "桌次",
    dates: "候選日",
    vendors: "廠商",
    docs: "準備項目",
    offices: "戶政所",
};
const statuses = ["已確認", "待回覆", "不出席", "待核對"],
    categories = ["婚宴場地", "新娘秘書", "宴客婚攝", "婚紗", "喜餅", "其他"];

function groupPicker(current) {
    const presets = [
        ...new Set(
            data.guestGroupOptions ??
                window.privatePlan?.guestGroupOptions ??
                [],
        ),
    ];
    const existing = [...new Set(data.guests.map((g) => g.group))].filter(
        (g) => !presets.includes(g),
    );
    const section = (label, names) =>
        names.length
            ? `<optgroup label="${label}">${names.map((name) => `<option value="${esc(name)}" ${name === current ? "selected" : ""}>${esc(name)}</option>`).join("")}</optgroup>`
            : "";
    return `<div><label>親友群組
        <select name="group" required>
            <option value="" disabled ${current ? "" : "selected"}>請選擇親友群組</option>
            ${section("預設群組", presets)}
            ${section("其他現有群組", existing)}
        </select></label>
        <label hidden>自訂親友群組<input name="customGroup" maxlength="500" disabled required></label>
        <button type="button" class="accent" id="customGroupToggle">＋ 自訂群組</button></div>`;
}
const initial = () =>
    window.privatePlan
        ? structuredClone(window.privatePlan)
        : {
              version: 2,
              a: "Lisia",
              b: "Zachary",
              registration: "",
              booking: "",
              venue: "場地未定",
              budget: 0,
              seats: 10,
              plan: "日期規劃中",
              family: "",
              estimate: "待確認",
              inquiry: "待確認",
              dates: [],
              tasks: [],
              docs: [],
              offices: [],
              vendors: [],
              costs: [],
              tables: [],
              guests: [],
          };
let data = initial(),
    page = "home",
    month = today().slice(0, 7),
    query = "",
    filter = "",
    timer;
const chosen = () => data.dates.find((d) => d.decision === "已選定");
const pretty = (d) =>
    !d
        ? "日期規劃中"
        : d.replaceAll("-", "/") +
          "（" +
          "日一二三四五六"[new Date(d + "T12:00").getDay()] +
          "）";
const count = (g) => 1 + g.plus + g.kids;
const people = (gs) => gs.reduce((n, g) => n + count(g), 0);
const seats = (table) => data.guests.filter((g) => g.table === table);
const add = (p) =>
    btn("edit:" + p, icon("plus") + "新增" + types[p], "primary");
const fields = () => ({
    settings: {
        a: ["新人一"],
        b: ["新人二"],
        registration: ["預計登記日", "date"],
        booking: ["嘗試預約時間（台灣時間）", "datetime-local"],
        estimate: ["初估人數（含單位）"],
        inquiry: ["詢價桌數（含單位）"],
        plan: ["婚宴規劃"],
        family: ["家人擇日備註", "optional"],
        venue: ["婚宴地點"],
        budget: ["總預算（NT$）", "number"],
        seats: ["估算每桌人數", "positive"],
    },
    dates: {
        date: ["候選日", "date"],
        availability: ["場地檔期", "optional"],
        opinion: ["家人意見", "optional"],
        note: ["生肖沖煞備註（僅供參考）", "optional"],
        decision: ["決定狀態", ["候選", "已選定", "不考慮"]],
    },
    tasks: {
        name: ["事項"],
        date: ["截止日", "date"],
        owner: ["負責人", [data.a, data.b, "一起", "待分配"]],
        category: ["分類"],
    },
    vendors: {
        category: ["類型", categories],
        name: ["名稱"],
        quote: ["報價（NT$）", "amount"],
        deposit: ["訂金報價（NT$）", "amount"],
        availability: ["檔期", "optional"],
        contact: ["聯絡方式", "optional"],
        note: ["備註", "optional"],
        status: ["進度", ["考慮中", "已詢價", "已簽約", "不考慮"]],
    },
    costs: {
        name: ["項目"],
        planned: ["預算（NT$）", "number"],
        actual: ["實際支出總額（含待付）", "number"],
        deposit: ["已付訂金", "number"],
        paid: ["其他已付款（不含訂金）", "number"],
    },
    guests: {
        name: ["姓名"],
        group: ["親友群組", "group"],
        side: ["所屬", ["未分類", "女方", "男方", "共同"]],
        status: ["出席狀態", statuses],
        plus: ["攜伴人數（不含小孩）", "number"],
        kids: ["小孩人數", "number"],
        meal: ["飲食需求", "optional"],
        table: [
            "實際桌次（限已確認）",
            ["", ...data.tables.map((t) => t.name)],
        ],
        note: ["備註", "optional"],
    },
    tables: { name: ["桌名"], capacity: ["座位數", "positive"] },
    docs: { name: ["項目"], note: ["備註", "optional"] },
    offices: {
        name: ["戶政所"],
        contact: ["聯絡方式", "optional"],
        status: ["狀態", ["候選", "已選定", "不考慮"]],
        note: ["備註", "optional"],
    },
});
function summary() {
    const { tasks, costs, guests, budget } = data;
    const total = tasks.length,
        done = tasks.filter((t) => t.done).length,
        pct = total ? Math.round((100 * done) / total) : 0;
    const planned = sum(costs, "planned"),
        actual = sum(costs, "actual"),
        deposit = sum(costs, "deposit"),
        paid = deposit + sum(costs, "paid");
    const [yes, waiting, no, review] = statuses.map((s) =>
        people(guests.filter((g) => g.status === s)),
    );
    const estimate = yes + waiting,
        tableCount = Math.ceil(estimate / data.seats);
    const card = (p, body) =>
        go(
            p,
            `<span class="line"><i>${icon(p)}</i>${pages[p]}${icon("next")}</span>${body}`,
            "card " + p,
        );
    return {
        cards:
            card(
                "tasks",
                `<span class="ring" style="--pct:${pct}%"><b>${pct}%</b></span><strong>${done} <small>/ ${total} 項</small></strong><small>已完成・剩餘 ${total - done} 項</small>`,
            ) +
            card(
                "costs",
                `<strong>${money(paid)} <small>已付</small></strong><span class="bar"><b style="width:${Math.min(100, (paid / (budget || 1)) * 100)}%"></b></span><small>初估預算 ${money(budget)}</small>`,
            ) +
            card(
                "guests",
                `<strong>${yes} <small>人已確認</small></strong><span class="bar"><b style="width:${(100 * yes) / (estimate || 1)}%"></b></span><small>初估 ${esc(data.estimate)}　詢價 ${esc(data.inquiry)}</small>`,
            ),
        planned,
        actual,
        deposit,
        paid,
        estimate,
        yes,
        waiting,
        tableCount,
    };
}
function hero() {
    const d = chosen()?.date;
    const countdown = (date) => {
        if (!date) return "待設定";
        const days = (Date.parse(date) - Date.parse(today())) / 86400000;
        return days === 0
            ? "就是今天"
            : days > 0
              ? "倒數 " + days + " 天"
              : "已過 " + -days + " 天";
    };
    return `<section class="hero">${btn("settings", icon("edit"), "round", "編輯婚禮")}<div class="eyebrow">OUR WEDDING</div><h1>${esc(data.a)} <span>&amp;</span> ${esc(data.b)}</h1>
 ${go("docs", icon("heart") + "預計登記　" + pretty(data.registration) + "<b>" + countdown(data.registration) + "</b>", "event")}
 ${go("dates", icon("calendar") + "婚宴　" + (d ? pretty(d) + "<b>" + countdown(d) + "</b>" : "<b>日期規劃中</b>") + icon("next"), "event")}
 </section>`;
}
function row(p, r) {
    const idx = data[p].indexOf(r),
        action = "edit:" + p + ":" + idx;
    const cost = (n) => (n === "" ? "待報價" : money(n));
    let name = r.name,
        detail = r.note,
        end = "";
    switch (p) {
        case "tasks":
            detail = r.owner + " · " + r.category;
            end = r.date.slice(5).replace("-", "/");
            break;
        case "dates":
            name = pretty(r.date);
            detail = [
                "檔期 " + (r.availability || "待詢問"),
                "家人 " + (r.opinion || "待討論"),
                r.note,
            ].join(" ｜ ");
            end = r.decision;
            break;
        case "offices":
            detail = [r.contact, r.note].filter(Boolean).join(" · ");
            end = r.status;
            break;
        case "vendors":
            detail = [
                "訂金 " + cost(r.deposit),
                r.availability,
                r.contact,
                r.note,
                r.status,
            ]
                .filter(Boolean)
                .join(" · ");
            end = cost(r.quote);
            break;
        case "costs":
            detail =
                "預算 " +
                money(r.planned) +
                " · 訂金 " +
                money(r.deposit) +
                " · 待付 " +
                money(r.actual - r.paid - r.deposit);
            end = money(r.actual);
            break;
        case "guests":
            detail = [
                r.side,
                "攜伴 " + r.plus,
                "小孩 " + r.kids,
                r.meal,
                r.table,
                r.note,
            ]
                .filter(Boolean)
                .join(" · ");
            end = r.status;
            break;
        case "tables":
            detail =
                seats(name)
                    .map((g) => g.name + " × " + count(g))
                    .join("、") || "尚無賓客";
            end = people(seats(name)) + " / " + r.capacity;
            break;
    }
    const check = ["tasks", "docs"].includes(p)
        ? btn(
              "toggle:" + p + ":" + idx,
              r.done ? icon("check") : "",
              "box",
              r.done ? "取消完成" : "完成",
          )
        : "";
    return `<div class="row ${r.done ? "done" : ""}">${check}${btn(action, `<span>${esc(name)}<small>${esc(detail)}</small></span><small class="${p === "tasks" && !r.done && r.date < today() ? "warning" : ""}">${esc(end)}</small>${icon("next")}`, "item")}</div>`;
}
const rows = (p, list) =>
    list.map((r) => row(p, r)).join("") || "<p>目前沒有項目</p>";
// Keep disclosure preferences on this device, separate from the shared plan.
const foldedGroups = new Set();
const foldedMatches = new Set();
const folded = () => (query || filter ? foldedMatches : foldedGroups);

function guestSections(result) {
    const sections = new Map();
    for (const guest of result) {
        if (!sections.has(guest.group)) sections.set(guest.group, []);
        sections.get(guest.group).push(guest);
    }
    const allClosed = [...sections.keys()].every((name) => folded().has(name));
    const bar = `<div class="group-tools"><small>${sections.size} 個群組 · ${result.length} 筆</small>
        ${btn("fold-all", allClosed ? "全部展開" : "全部收合", "group-all")}</div>`;
    return (
        bar +
        [...sections]
            .map(([name, members], index) => {
                const open = !folded().has(name);
                const id = "guest-list-" + index;
                return `<section class="guest-section">
            <h3><button type="button" data-act="fold" data-group="${esc(name)}"
                aria-expanded="${open}" aria-controls="${id}">
                <span>${esc(name)}</span><small>${members.length} 筆</small>${icon("next")}
            </button></h3>
            <div id="${id}" ${open ? "" : "hidden"}>${rows("guests", members)}</div>
        </section>`;
            })
            .join("")
    );
}

function toggleGroups(button) {
    const controls = [
        ...document.querySelectorAll(".guest-section [data-act=fold]"),
    ];
    const all = button.dataset.act === "fold-all";
    const isOpen = (control) =>
        control.getAttribute("aria-expanded") === "true";
    const expand = all ? !controls.some(isOpen) : !isOpen(button);
    for (const control of all ? controls : [button]) {
        const name = control.dataset.group;
        if (expand) folded().delete(name);
        else folded().add(name);
        control.setAttribute("aria-expanded", String(expand));
        document.getElementById(control.getAttribute("aria-controls")).hidden =
            !expand;
    }
    $(".group-all").textContent = controls.some(isOpen)
        ? "全部收合"
        : "全部展開";
}

function list() {
    const source =
        page === "tasks"
            ? [...data.tasks].sort((a, b) => a.date.localeCompare(b.date))
            : data[page];
    const result = source.filter(
        (r) =>
            (!filter ||
                (page === "tasks"
                    ? r.done
                        ? "已完成"
                        : "未完成"
                    : page === "vendors"
                      ? r.category
                      : r.status) === filter) &&
            Object.values(r)
                .join(" ")
                .toLowerCase()
                .includes(query.toLowerCase()),
    );
    if (page === "guests" && result.length) return guestSections(result);
    const groupBy = {
        tasks: (r) => r.date.slice(0, 7),
        vendors: (r) => r.category,
    }[page];
    if (!groupBy || !result.length) return rows(page, result);
    return [...new Set(result.map(groupBy))]
        .map((k) => {
            const part = result.filter((r) => groupBy(r) === k);
            return (
                "<h3>" +
                esc(k) +
                " · " +
                part.length +
                " 筆</h3>" +
                rows(page, part)
            );
        })
        .join("");
}
function metrics(items) {
    return (
        '<div class="metrics">' +
        items
            .map(
                ([k, v]) =>
                    "<div><small>" + k + "</small><b>" + v + "</b></div>",
            )
            .join("") +
        "</div>"
    );
}
function overview(s) {
    const edit = btn("settings", icon("edit") + "調整設定", "accent");
    switch (page) {
        case "costs":
            return (
                metrics([
                    ["目標預算", money(data.budget)],
                    ["分項預算", money(s.planned)],
                    ["實際支出", money(s.actual)],
                    ["已付訂金", money(s.deposit)],
                    ["已付合計", money(s.paid)],
                    ["待付款", money(s.actual - s.paid)],
                    [
                        s.actual > data.budget ? "超支" : "剩餘預算",
                        money(Math.abs(data.budget - s.actual)),
                    ],
                ]) +
                edit +
                "<p>剩餘預算以目標扣除實際支出（含待付）。廠商報價需另行登錄為支出。</p>"
            );
        case "guests":
            return (
                metrics([
                    ["原始初估", esc(data.estimate)],
                    ["名單試算", s.estimate + " 人"],
                    ["已確認", s.yes + " 人"],
                    ["試算桌數", s.tableCount + " 桌"],
                ]) +
                `<p>${new Set(data.guests.map((g) => g.group)).size} 個親友群組 · ${data.guests.length} 筆資料 · ${data.guests.filter((g) => g.status === "待核對").length} 筆待核對。試算含已確認、待回覆與其攜伴、小孩，每桌 ${data.seats} 人。另列的親友請勿重複填入攜伴。詢價可先抓 ${esc(data.inquiry)}。</p>` +
                go("tables", icon("tables") + "安排實際桌次", "accent") +
                edit
            );
        case "tables":
            return (
                go("guests", "← 賓客名單", "accent") +
                "<p>群組與桌次分開管理。點選下方未排桌賓客，或從名單指派座位。</p>"
            );
        case "dates":
            return (
                "<p>" +
                esc(data.plan) +
                "　" +
                esc(data.venue) +
                "</p><p>" +
                esc(data.family) +
                "</p><small>農民曆宜忌及沖煞只供初步參考，尚未核實。</small>" +
                edit
            );
        case "vendors":
            return (
                "<p>" +
                esc(data.venue) +
                "　報價與訂金供比較，不自動計入支出。</p>"
            );
        case "docs":
            if (!data.registration || !data.booking)
                return edit + go("offices", "戶政所候選 →", "accent");
            return (
                "<p>預計 " +
                pretty(data.registration) +
                " 兩人親自登記 · " +
                esc(
                    data.offices.find((o) => o.status === "已選定")?.name ||
                        "戶政所未定",
                ) +
                "</p><p>預計 " +
                data.booking.replace("T", " ") +
                "（台灣時間）嘗試預約。屆時請重新確認官方規則與應備文件。</p>" +
                btn("ics", "下載預約提醒", "accent") +
                edit +
                go("offices", "戶政所候選 →", "accent")
            );
        case "offices":
            return go("docs", "← 登記準備", "accent");
        case "tasks":
            return "<p>依截止月份排列，可點項目調整建議日期與負責人。</p>";
    }
}
function management(s) {
    const opts = {
        guests: statuses,
        tasks: ["未完成", "已完成"],
        vendors: categories,
    }[page];
    return `<div class="line heading"><h2>${pages[page]}</h2>${add(page)}</div><section class="panel">${overview(s)}
 <div class="line search"><input id="search" type="search" placeholder="搜尋${types[page]}" value="${esc(query)}">${opts ? '<select aria-label="篩選" id="filter"><option value="">全部</option>' + opts.map((v) => `<option ${v === filter ? "selected" : ""}>${v}</option>`).join("") + "</select>" : ""}</div>
 <div id="list">${list()}</div>${
     page === "tables"
         ? "<h3>已確認 · 未排桌</h3>" +
           rows(
               "guests",
               data.guests.filter((g) => g.status === "已確認" && !g.table),
           )
         : ""
 }</section>`;
}
const shortcuts = () =>
    '<div class="links">' +
    ["dates", "vendors", "docs", "tables"]
        .map((k) => go(k, icon(k) + pages[k] + icon("next")))
        .join("") +
    "</div>";
function render() {
    const s = summary();
    const nav = ["home", "tasks", "costs", "guests", "more"];
    $("#top").innerHTML =
        go("home", icon("logo") + "Our Next Chapter", "brand") +
        "<nav>" +
        nav
            .map((p) =>
                go(
                    p,
                    icon(p) + pages[p],
                    (nav.includes(page) ? page : "more") === p ? "active" : "",
                ),
            )
            .join("") +
        "</nav>" +
        btn("settings", icon("settings"), "", "婚禮設定與備份") +
        btn(
            "settings",
            esc([...data.a][0] + " & " + [...data.b][0]),
            "avatar",
            "新人資料",
        );
    $("main").innerHTML =
        (page === "home"
            ? hero() +
              (!data.registration
                  ? "<p>首次使用請先" +
                    btn("import", "還原備份", "accent") +
                    "或" +
                    btn("settings", "設定婚禮", "accent") +
                    "</p>"
                  : "") +
              shortcuts() +
              `<div class="stats">${s.cards}</div>
 <div class="columns"><section class="panel"><div class="line"><h2>近期待辦</h2>${go("tasks", "查看全部 " + icon("arrow"), "accent")}</div>
 ${rows(
     "tasks",
     sorted()
         .filter((t) => !t.done)
         .slice(0, 5),
 )}${btn("edit:tasks", icon("plus") + "新增待辦", "add")}</section>${calendar()}</div>`
            : page === "more"
              ? '<h2 class="heading">婚禮規劃</h2>' +
                shortcuts() +
                btn("settings", "婚禮設定與備份", "primary")
              : management(s)) +
        "<footer>" +
        ($("#workspace")
            ? "兩人共用 · 備份含私人資料，請妥善保管。"
            : "僅儲存於此瀏覽器，換裝置前請備份。") +
        btn("export", "匯出完整備份", "accent") +
        btn("import", "還原備份", "accent") +
        "</footer>";
}
function validate(d) {
    const schema = fields();
    const requireValue = (v, msg = "資料格式不符，請檢查內容") => {
        if (!v) throw Error(msg);
    };
    requireValue(d.version === 2);
    if (d.guestGroupOptions !== undefined) {
        requireValue(
            Array.isArray(d.guestGroupOptions) &&
                d.guestGroupOptions.every(
                    (g) => typeof g === "string" && g.trim().length > 0,
                ),
        );
    }
    for (const [p, defs] of Object.entries(schema)) {
        const items = p === "settings" ? [d] : d[p];
        requireValue(Array.isArray(items));
        for (const r of items) {
            for (const [k, [label, type]] of Object.entries(defs)) {
                const v = r[k];
                if (["registration", "booking"].includes(k) && v === "")
                    continue;
                if (type === "amount" && v === "") continue;
                if (["amount", "number", "positive"].includes(type))
                    requireValue(
                        Number.isSafeInteger(v) &&
                            v >= (type === "positive" ? 1 : 0),
                        label + "需為有效整數",
                    );
                else {
                    requireValue(
                        typeof v === "string" &&
                            (v.trim() ||
                                ["optional"].includes(type) ||
                                k === "table"),
                        label + "請填寫完整",
                    );
                    if (Array.isArray(type) && !["owner", "table"].includes(k))
                        requireValue(type.includes(v));
                    if (type === "date" || type === "datetime-local")
                        requireValue(
                            (type === "date"
                                ? /^\d{4}-\d\d-\d\d$/
                                : /^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/
                            ).test(v) &&
                                shift(v.slice(0, 10), 0) === v.slice(0, 10),
                        );
                }
            }
            if (p === "tasks" || p === "docs")
                requireValue(typeof r.done === "boolean");
            if (p === "costs")
                requireValue(
                    r.paid + r.deposit <= r.actual,
                    "已付訂金及其他付款合計不能超過實際支出",
                );
            if (p === "guests" && r.table)
                requireValue(
                    r.status === "已確認" &&
                        d.tables.some((t) => t.name === r.table),
                    "請確認桌次及出席狀態",
                );
        }
    }
    for (const t of d.tables)
        requireValue(
            people(d.guests.filter((g) => g.table === t.name)) <= t.capacity,
            "座位不足，請調整桌次或座位數",
        );
    requireValue(
        new Set(d.tables.map((t) => t.name)).size === d.tables.length,
        "桌名重複",
    );
    requireValue(
        new Set(d.dates.map((t) => t.date)).size === d.dates.length,
        "日期重複",
    );
    requireValue(
        d.dates.filter((t) => t.decision === "已選定").length <= 1 &&
            d.offices.filter((t) => t.status === "已選定").length <= 1,
    );
    return d;
}
function edit(p, i, date) {
    const settings = p === "settings",
        old = settings ? data : data[p][i];
    const r = old || {
        date: date || today(),
        capacity: data.seats,
        category: p === "tasks" ? "其他" : categories[0],
        owner: "一起",
        status: p === "guests" ? "待回覆" : undefined,
        group: "",
    };
    const defs = fields()[p];
    const inputs = Object.entries(defs)
        .map(([k, [label, type]]) => {
            const v = r[k] ?? (type === "number" ? 0 : "");
            if (type === "group") return groupPicker(v);
            const options = Array.isArray(type);
            const inputType = ["number", "positive", "amount"].includes(type)
                ? "number"
                : ["date", "datetime-local"].includes(type)
                  ? type
                  : "text";
            const control = options
                ? '<select name="' +
                  k +
                  '">' +
                  type
                      .map(
                          (opt) =>
                              `<option value="${esc(opt)}" ${v === opt ? "selected" : ""}>${esc(opt || "未排桌")}</option>`,
                      )
                      .join("") +
                  "</select>"
                : `<input name="${k}" type="${inputType}" value="${esc(v)}" ${["amount", "optional"].includes(type) ? "" : "required"} ${inputType === "number" ? 'min="' + (type === "positive" ? 1 : 0) + '" max="999999999"' : inputType === "text" ? 'maxlength="500"' : 'min="1900-01-01' + (type === "date" ? "" : "T00:00") + '"'}>`;
            return "<label>" + label + control + "</label>";
        })
        .join("");
    const extra = settings
        ? "<div>" +
          btn("export", "匯出完整備份", "accent") +
          btn("import", "還原備份", "accent") +
          "</div>"
        : old
          ? btn("delete:" + p + ":" + i, "刪除" + types[p], "accent")
          : "";
    modal(
        settings ? "婚禮設定" : (old ? "編輯" : "新增") + types[p],
        inputs + extra,
        () => {
            const next = structuredClone(data);
            const entry = settings ? next : old ? next[p][i] : {};
            const values = new FormData(form);
            for (const [k, [, type]] of Object.entries(defs)) {
                const val = (
                    values.get(
                        type === "group" && values.has("customGroup")
                            ? "customGroup"
                            : k,
                    ) || ""
                ).trim();
                entry[k] =
                    val && ["number", "amount", "positive"].includes(type)
                        ? Number(val)
                        : val;
            }
            if (settings) {
                for (const t of next.tasks) {
                    if (t.owner === data.a) t.owner = next.a;
                    else if (t.owner === data.b) t.owner = next.b;
                    if (t.bookingTask && next.booking !== data.booking) {
                        t.date = next.booking.slice(0, 10);
                        t.done = false;
                    }
                }
            } else if (!old) {
                if (["docs", "tasks"].includes(p)) entry.done = false;
                next[p].push(entry);
            }
            if (p === "tables" && old)
                next.guests
                    .filter((g) => g.table === old.name)
                    .forEach((g) => (g.table = entry.name));
            if (p === "dates" || p === "offices") {
                const field = p === "dates" ? "decision" : "status";
                if (entry[field] === "已選定")
                    next[p]
                        .filter((x) => x !== entry && x[field] === "已選定")
                        .forEach((x) => (x[field] = "候選"));
            }
            data = validate(next);
            query = filter = "";
        },
    );
    if (p === "guests") {
        const select = form.elements.group;
        const custom = form.elements.customGroup;
        const toggle = $("#customGroupToggle");
        toggle.onclick = () => {
            const typing = custom.disabled;
            custom.disabled = custom.parentElement.hidden = !typing;
            select.disabled = select.parentElement.hidden = typing;
            toggle.textContent = typing ? "從清單選擇" : "＋ 自訂群組";
            (typing ? custom : select).focus();
        };
        const sync = () =>
            (form.elements.table.disabled =
                form.elements.status.value !== "已確認");
        form.elements.status.onchange = sync;
        sync();
    }
}
function download(text, name, mime) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: mime }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function reminder() {
    const stamp = (d) =>
        d.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const start = stamp(new Date(data.booking + ":00+08:00"));
    download(
        [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Our Next Chapter//TW",
            "BEGIN:VEVENT",
            "UID:registration-" + start + "@our-next-chapter.local",
            "DTSTAMP:" + stamp(new Date()),
            "DTSTART:" + start,
            "DURATION:PT15M",
            "SUMMARY:嘗試預約 " + data.registration + " 結婚登記",
            "DESCRIPTION:請重新確認官方預約規則及開放時間",
            "BEGIN:VALARM",
            "TRIGGER:-PT10M",
            "ACTION:DISPLAY",
            "DESCRIPTION:準備預約結婚登記",
            "END:VALARM",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
        ].join("\r\n"),
        "registration.ics",
        "text/calendar",
    );
}
document.addEventListener("click", (e) => {
    const action = e.target.closest("button")?.dataset.act;
    if (!action || $("#workspace")?.hidden) return;
    const [cmd, p, i, date] = action.split(":");
    if (
        window.syncBlocked &&
        ["toggle", "edit", "settings", "delete", "import"].includes(cmd)
    ) {
        notify("請先處理上方的同步狀態");
        return;
    }
    switch (cmd) {
        case "fold":
        case "fold-all":
            toggleGroups(e.target.closest("button"));
            break;
        case "go":
            page = p;
            query = filter = "";
            render();
            window.scrollTo(0, 0);
            break;
        case "toggle":
            dialog.close();
            data[p][i].done = !data[p][i].done;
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
                pretty(p) +
                    (p === data.registration
                        ? " ♥ 登記"
                        : chosen()?.date === p
                          ? " ♥ 婚宴"
                          : ""),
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
                        (p === "tables" ? "該桌賓客將改為未排桌。" : ""),
                )
            ) {
                if (p === "tables")
                    seats(data.tables[i].name).forEach((g) => (g.table = ""));
                data[p].splice(i, 1);
                dialog.close();
                save();
            }
            break;
        case "ics":
            reminder();
            break;
        case "export":
            download(
                JSON.stringify(data, null, 4),
                "wedding-" + today() + ".json",
                "application/json",
            );
            break;
        case "import": {
            const current = data;
            const input = document.createElement("input");
            input.type = "file";
            input.accept = ".json";
            input.onchange = async () => {
                if (!input.files.length) return;
                try {
                    const restored = validate(
                        JSON.parse(await input.files[0].text()),
                    );
                    if (
                        data !== current ||
                        $("#workspace")?.hidden ||
                        window.syncBlocked
                    )
                        return alert("資料已變更，請重新選擇備份");
                    if (
                        confirm(
                            "將以 " +
                                restored.guests.length +
                                " 筆賓客及 " +
                                restored.tasks.length +
                                " 筆待辦等完整備份覆蓋目前所有資料，確定還原？",
                        )
                    ) {
                        restored.guestGroupOptions ??= data.guestGroupOptions;
                        data = restored;
                        query = filter = "";
                        dialog.close();
                        page = "home";
                        save();
                    }
                } catch (err) {
                    alert("備份未還原。" + err.message);
                }
            };
            input.click();
            break;
        }
    }
});
document.addEventListener("input", (e) => {
    if (["search", "filter"].includes(e.target.id)) {
        foldedMatches.clear();
        query = $("#search").value;
        filter = $("#filter")?.value || "";
        $("#list").innerHTML = list();
    }
});
if (!$("#workspace")) {
    try {
        const stored = localStorage.getItem(key);
        if (stored) data = validate(JSON.parse(stored));
    } catch {
        alert("無法載入儲存資料，請先檢查瀏覽器設定或還原備份。");
    }
    render();
}
