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
}
