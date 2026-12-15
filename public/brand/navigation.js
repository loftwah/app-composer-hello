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
// Keep draft text separate from the deployed page and its public share action.
(() => {
    const editor = document.querySelector(".try-hello");
    if (!editor)
        return;
    const greeting = editor.querySelector("[data-greeting]");
    const intro = editor.querySelector("[data-intro]");
    const theme = editor.querySelector("[data-appearance]");
    const preview = editor.querySelector(".hello-preview");
    const note = editor.querySelector("[data-hello-note]");
    const save = editor.querySelector("[data-save-hello]");
    const link = document.querySelector(".try-link");
    const refresh = () => {
        const title = greeting.value.trim();
        preview.dataset.appearance = theme.value;
        preview.querySelector("h3").textContent = title || "Your greeting";
        preview.querySelector("p").textContent = intro.value;
        note.textContent = title ? "" : "Enter a greeting to download your file.";
        save.disabled = !title;
    };
    editor.addEventListener("input", refresh);
    editor.querySelector("[data-reset-hello]").addEventListener("click", () => {
        greeting.value = greeting.defaultValue;
        intro.value = intro.defaultValue;
        theme.selectedIndex = theme.options[1]?.defaultSelected ? 1 : 0;
        refresh();
        greeting.focus();
    });
    save.addEventListener("click", () => {
        const config = {
            title: greeting.value.trim(),
            intro: intro.value,
            theme: theme.value,
        };
        if (!config.title)
            return;
        const file = new Blob([JSON.stringify(config, null, 2) + "\n"], {
            type: "application/json",
        });
        const download = document.createElement("a");
        download.download = "config.json";
        download.href = URL.createObjectURL(file);
        download.click();
        window.setTimeout(() => URL.revokeObjectURL(download.href), 60000);
    });
    refresh();
    editor.hidden = false;
    link.hidden = false;
    link.addEventListener("click", () => greeting.focus({ preventScroll: true }));
})();
