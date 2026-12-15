import { createClient } from "@supabase/supabase-js";

const { url, publishableKey } = window.chapterConfig;
if (
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) &&
    publishableKey.startsWith("sb_publishable_")
) {
    window.chapterClient = createClient(url, publishableKey, {
        auth: {
            persistSession: false,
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

    // Only the PKCE verifier survives an email round trip. Sessions stay in memory.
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
