// Generated from checked TypeScript; edit the corresponding .ts/.mts source. MIT.
"use strict";
// MIT. App-owned saved reader theme; common launcher remains separately maintained.
(() => {
    const theme = document.querySelector("#reader-theme");
    if (!theme)
        return;
    const app = document.documentElement.dataset.app;
    const key = app + ":reader-theme";
    function themeLabel() {
        if (!theme)
            return;
        const control = theme;
        const dark = document.documentElement.dataset.theme !== "light";
        control.setAttribute("aria-label", "Dark theme");
        control.setAttribute("aria-pressed", String(dark));
        control.title = dark ? "Switch to light theme" : "Switch to dark theme";
    }
    try {
        const saved = localStorage.getItem(key);
        if (saved === "light" || saved === "dark")
            document.documentElement.dataset.theme = saved;
    }
    catch { }
    themeLabel();
    theme.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = next;
        try {
            localStorage.setItem(key, next);
        }
        catch { }
        themeLabel();
    });
    const solidControl = document.querySelector("[data-first-signal-solid]");
    if (solidControl) {
        const storageKey = "hello:first-signal-solid";
        const setSolid = (solid) => {
            document.documentElement.toggleAttribute("data-first-signal-solid", solid);
            solidControl.setAttribute("aria-pressed", String(solid));
        };
        try {
            setSolid(localStorage.getItem(storageKey) === "true");
        }
        catch {
            setSolid(false);
        }
        solidControl.hidden = false;
        solidControl.addEventListener("click", () => {
            const solid = solidControl.getAttribute("aria-pressed") !== "true";
            setSolid(solid);
            try {
                localStorage.setItem(storageKey, String(solid));
            }
            catch {
                // Keep the selected appearance on this page.
            }
        });
    }
})();
