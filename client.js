import { createClient } from "@supabase/supabase-js";

const { url, publishableKey } = window.chapterConfig;
if (
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) &&
    publishableKey.startsWith("sb_publishable_")
) {
    const sessionKey = "our-next-chapter-auth";
    let store;
    try {
        store = sessionStorage.getItem(sessionKey)
            ? sessionStorage
            : localStorage.getItem(sessionKey)
              ? localStorage
              : sessionStorage;
    } catch {
        store = null;
    }
    window.chooseSessionStore = (remember) => {
        if (!store) return;
        store = remember ? localStorage : sessionStorage;
    };
    window.clearChapterSession = () => {
        store?.removeItem(sessionKey);
    };
    window.chapterClient = createClient(url, publishableKey, {
        auth: {
            storageKey: sessionKey,
            persistSession: Boolean(store),
            storage: {
                getItem: (key) => store?.getItem(key) ?? null,
                setItem: (key, value) => store?.setItem(key, value),
                removeItem: (key) => store?.removeItem(key),
            },
            detectSessionInUrl: false,
            autoRefreshToken: true,
        },
        global: {
            fetch: (url, options) =>
                fetch(url, {
                    ...options,
                    cache: "no-store",
                    signal: AbortSignal.timeout(15000),
                }),
        },
    });

    // Keep password recovery sessions separate and in memory.
    window.createRecoveryClient = () => {
        const memory = new Map();
        return createClient(url, publishableKey, {
            auth: {
                storageKey: "onc-recovery",
                detectSessionInUrl: false,
                autoRefreshToken: false,
                flowType: "pkce",
                storage: {
                    getItem: (k) =>
                        k.endsWith("-code-verifier")
                            ? localStorage.getItem(k)
                            : (memory.get(k) ?? null),
                    setItem: (k, v) => {
                        if (k.endsWith("-code-verifier"))
                            localStorage.setItem(k, v);
                        else memory.set(k, v);
                    },
                    removeItem: (k) => {
                        if (k.endsWith("-code-verifier"))
                            localStorage.removeItem(k);
                        else memory.delete(k);
                    },
                },
            },
        });
    };
}
