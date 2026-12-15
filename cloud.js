"use strict";

(() => {
    const client = window.chapterClient;
    const login = $("#login");
    const feedback = $("#feedback");
    const showMessage = (text) => (feedback.textContent = text);
    if (!client) {
        showMessage("暫時無法連線，請重新整理頁面。");
        login
            .querySelectorAll("button, input")
            .forEach((el) => (el.disabled = true));
        return;
    }

    let currentUser = null;
    let revision = -1;
    let epoch = 0;
    let busy = false;
    let dirty = false;
    let registering = false;
    const workspace = $("#workspace");
    const updateStatus = (message, retry = false, reload = false) => {
        $("#sync").textContent = message;
        $("#retry").hidden = !retry;
        $("#reload").hidden = !reload;
    };
    const lock = (message) => {
        epoch++;
        currentUser = null;
        busy = dirty = window.syncBlocked = false;
        revision = -1;
        workspace.hidden = true;
        dialog.close();
        form.innerHTML = $("main").innerHTML = $("#top").innerHTML = "";
        form.onsubmit = null;
        $("#gate").hidden = false;
        data = initial();
        page = "home";
        month = today().slice(0, 7);
        query = filter = "";
        login.reset();
        showMessage(message);
    };
    async function logout(message) {
        lock(message);
        login.inert = true;
        try {
            await client.auth.signOut({ scope: "local" });
        } finally {
            window.clearChapterSession();
            login.inert = false;
        }
    }
    $("#logout").onclick = () => {
        if (dirty && !confirm("還有未同步的變更，登出後會遺失。確定登出？"))
            return;
        logout("已登出");
    };
    client.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT" && currentUser)
            lock("登入已逾時，請重新登入。");
    });
    const read = (columns) =>
        client.from("chapter_plan").select(columns).eq("id", 1).maybeSingle();
    async function refresh(force = false) {
        if (!currentUser || busy || dialog.open || (dirty && !force)) return;
        const token = epoch;
        busy = true;
        let resultUnauthorized = false;
        try {
            const result = await read("revision");
            if (token !== epoch) return;
            resultUnauthorized = result.status === 401;
            if (result.error) throw result.error;
            if (!result.data) return logout("此帳號尚未獲得存取權。");
            if (result.data.revision !== revision || force) {
                const row = await read("revision,payload");
                if (token !== epoch || dialog.open || (dirty && !force)) return;
                if (row.error || !row.data) throw Error();
                data =
                    row.data.payload === null
                        ? initial()
                        : validate(row.data.payload);
                revision = row.data.revision;
                dirty = window.syncBlocked = false;
                render();
                $("#gate").hidden = true;
                workspace.hidden = false;
            }
            updateStatus("已同步");
        } catch {
            if (token !== epoch) return;
            if (workspace.hidden) {
                if (resultUnauthorized)
                    return logout("登入已逾時，請重新登入。");
                showMessage("暫時無法載入手帳，請檢查網路後重新整理。");
                return;
            }
            updateStatus("連線中斷，請重新載入雲端資料", false, true);
        } finally {
            if (token === epoch) busy = false;
        }
    }
    window.savePlan = async () => {
        if (!currentUser || revision < 0) return;
        const token = ++epoch;
        window.syncBlocked = dirty = busy = true;
        updateStatus("儲存中…");
        try {
            const result = await client
                .from("chapter_plan")
                .update({ payload: data })
                .eq("id", 1)
                .eq("revision", revision)
                .select("revision")
                .maybeSingle();
            if (token !== epoch) return;
            if (result.error) throw result.error;
            if (!result.data) {
                updateStatus(
                    "雲端已有新版，未覆蓋。可先匯出這份備份。",
                    false,
                    true,
                );
                return;
            }
            revision = result.data.revision;
            dirty = window.syncBlocked = false;
            updateStatus("已同步");
        } catch {
            if (token === epoch)
                updateStatus("尚未同步，請重試或匯出備份", true, true);
        } finally {
            if (token === epoch) busy = false;
        }
    };
    $("#retry").onclick = window.savePlan;
    $("#reload").onclick = () => {
        if (dirty && !confirm("這會捨棄本頁未同步的內容，確定載入雲端新版？"))
            return;
        refresh(true);
    };
    window.addEventListener("beforeunload", (e) => {
        if (dirty) {
            e.preventDefault();
            e.returnValue = true;
        }
    });
    setInterval(() => {
        if (!document.hidden) refresh();
    }, 15000);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) refresh();
    });

    const submit = login.querySelector("[type=submit]");
    const toggle = $("#signup");
    toggle.onclick = () => {
        registering = !registering;
        login.elements.remember.closest("label").hidden = registering;
        login.elements.password.value = "";
        login.elements.password.autocomplete = registering
            ? "new-password"
            : "current-password";
        login.elements.password.minLength = registering ? 10 : 1;
        submit.textContent = registering
            ? "建立帳號並寄送驗證信"
            : "登入備婚手帳";
        toggle.textContent = registering
            ? "已有帳號，回到登入"
            : "第一次使用？建立帳號";
        showMessage(
            registering
                ? "請使用受邀信箱，密碼至少 10 個字元。已有帳號請直接登入。"
                : "僅限受邀的兩位新人使用",
        );
    };
    login.onsubmit = async (e) => {
        e.preventDefault();
        if (submit.disabled) return;
        submit.disabled = toggle.disabled = true;
        const credentials = {
            email: login.elements.email.value.trim(),
            password: login.elements.password.value,
        };
        showMessage("連線中…");
        try {
            if (registering) {
                const result = await client.auth.signUp({
                    ...credentials,
                    options: {
                        emailRedirectTo: location.origin + location.pathname,
                    },
                });
                if (result.error) {
                    showMessage("無法寄出驗證信，請確認信箱、密碼或稍後再試。");
                    return;
                }
                if (result.data.session)
                    await client.auth.signOut({ scope: "local" });
                login.elements.password.value = "";
                showMessage(
                    "請至信箱完成驗證，再回來登入。若已註冊可直接登入。",
                );
                return;
            }
            window.chooseSessionStore(login.elements.remember.checked);
            const { data: auth, error } =
                await client.auth.signInWithPassword(credentials);
            if (error || !auth.session) {
                showMessage("登入失敗，請確認信箱、密碼與驗證狀態。");
                return;
            }
            login.reset();
            currentUser = auth.user.id;
            await refresh(true);
        } catch {
            showMessage("連線失敗，請稍後再試。");
        } finally {
            submit.disabled = toggle.disabled = false;
        }
    };

    async function restoreLogin() {
        if (new URL(location.href).searchParams.has("code") || location.hash)
            return;
        login.inert = true;
        try {
            const {
                data: { session },
            } = await client.auth.getSession();
            if (!session) return;
            showMessage("正在載入手帳…");
            currentUser = session.user.id;
            await refresh(true);
        } catch {
            showMessage("無法恢復登入，請重新登入。");
        } finally {
            login.inert = false;
        }
    }
    restoreLogin();
})();
