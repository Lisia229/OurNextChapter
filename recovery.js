"use strict";

(() => {
    const forgot = $("#forgot");
    const loginForm = $("#login");
    const feedback = $("#feedback");
    const base = location.origin + location.pathname;
    const code = new URL(location.href).searchParams.get("code");
    const fragment = new URLSearchParams(location.hash.slice(1));
    if (location.hash || code) {
        history.replaceState(null, "", location.pathname);
        if (fragment.has("error"))
            feedback.textContent = "此連結已失效，請重新申請。";
        else if (fragment.get("type") === "signup")
            feedback.textContent = "已完成信箱驗證，請登入。";
    }
    if (!window.chapterClient) return;
    forgot.onclick = async () => {
        const email = loginForm.elements.email;
        if (!email.reportValidity()) return;
        forgot.disabled = true;
        feedback.textContent = "正在申請密碼重設…";
        try {
            const recovery = window.createRecoveryClient();
            const result = await recovery.auth.resetPasswordForEmail(
                email.value.trim(),
                { redirectTo: base },
            );
            if (result.error) throw result.error;
            feedback.textContent =
                "若帳號已註冊，請到信箱收信，並在同一個瀏覽器開啟重設連結。";
        } catch {
            feedback.textContent = "無法寄出重設信，請稍後再試。";
        } finally {
            forgot.disabled = false;
        }
    };
    if (!code) return;
    async function reset() {
        const recovery = window.createRecoveryClient();
        const { data: session, error } =
            await recovery.auth.exchangeCodeForSession(code);
        if (error || !session.session) throw Error();
        const resetForm = $("#reset");
        loginForm.hidden = true;
        resetForm.hidden = false;
        $("#resetEmail").textContent = session.user.email;
        resetForm.onsubmit = async (e) => {
            e.preventDefault();
            const message = $("#resetMessage");
            const password = resetForm.elements.password.value;
            if (password !== resetForm.elements.repeat.value) {
                message.textContent = "兩次輸入的密碼不一致。";
                return;
            }
            const submit = resetForm.querySelector("button");
            submit.disabled = true;
            try {
                const result = await recovery.auth.updateUser({ password });
                if (result.error) throw result.error;
                resetForm.reset();
                resetForm.hidden = true;
                loginForm.hidden = false;
                feedback.textContent = "密碼已更新，請用新密碼登入。";
                await recovery.auth.signOut({ scope: "local" });
            } catch {
                message.textContent =
                    "更新失敗，請換一組新密碼或重新申請連結。";
            } finally {
                submit.disabled = false;
            }
        };
    }
    loginForm.inert = true;
    reset()
        .catch(() => {
            feedback.textContent =
                "連結失效或瀏覽器不同，請在這個瀏覽器重新申請。";
        })
        .finally(() => {
            loginForm.inert = false;
        });
})();
