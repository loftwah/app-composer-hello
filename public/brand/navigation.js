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
    const open = editor.querySelector("[data-open-hello]");
    const undo = editor.querySelector("[data-undo-hello]");
    let previous;
    let revision = 0;
    editor.addEventListener("input", (event) => {
        if (event.target !== open) {
            revision++;
            refresh();
        }
    });
    const apply = (title, description, appearance) => {
        revision++;
        previous = [greeting.value, intro.value, theme.value];
        undo.hidden = false;
        greeting.value = title;
        intro.value = description;
        theme.value = appearance;
        refresh();
        note.textContent = title + " is ready to edit.";
    };
    undo.addEventListener("click", () => {
        if (!previous)
            return;
        apply(...previous);
        undo.hidden = true;
        previous = undefined;
        refresh();
        greeting.focus();
    });
    editor
        .querySelectorAll("[data-example]")
        .forEach((button) => {
        button.addEventListener("click", () => {
            if (button.dataset.example === "daylight") {
                apply("Field notes", "A sketchbook of the plants and birds along the creek.", "daylight");
            }
            else {
                apply("Night radio", "A late set of instrumentals for the last train home.", "midnight");
            }
        });
    });
    open.addEventListener("change", async () => {
        const file = open.files?.[0];
        if (!file)
            return;
        const current = ++revision;
        open.value = "";
        try {
            if (file.size > 8192)
                throw Error();
            const draft = JSON.parse(await file.text());
            if (current !== revision)
                return;
            if (typeof draft?.title !== "string" ||
                !draft.title.trim() ||
                draft.title.length > greeting.maxLength ||
                /[\r\n]/.test(draft.title) ||
                typeof draft.intro !== "string" ||
                draft.intro.length > intro.maxLength ||
                (draft.theme !== "midnight" && draft.theme !== "daylight") ||
                Object.keys(draft).length !== 3)
                throw Error();
            apply(draft.title, draft.intro, draft.theme);
            note.textContent = "Opened in this tab. The build is unchanged.";
        }
        catch {
            if (current === revision)
                note.textContent =
                    "Couldn’t open that file. Choose a config.json downloaded from this preview. Your draft is unchanged.";
        }
    });
    editor.querySelector("[data-reset-hello]").addEventListener("click", () => {
        previous = [greeting.value, intro.value, theme.value];
        undo.hidden = false;
        revision++;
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
})();
// Compare only the serving page. A draft is never sent to the Worker.
(() => {
    const button = document.querySelector("[data-check-build]");
    const result = document.querySelector("[data-build-result]");
    const revision = document.querySelector("[data-page-commit]")?.textContent;
    const title = document.querySelector("h1")?.textContent;
    if (!button || !result || !revision || title == null)
        return;
    button.hidden = false;
    button.addEventListener("click", async () => {
        if (button.hasAttribute("aria-busy"))
            return;
        button.setAttribute("aria-busy", "true");
        button.setAttribute("aria-disabled", "true");
        result.textContent = `Checking ${location.host}…`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
            const response = await fetch("/build.json", {
                cache: "no-store",
                redirect: "error",
                signal: controller.signal,
            });
            if (!response.ok)
                throw Error();
            const data = await response.json();
            if (data?.app !== "hello" ||
                typeof data.title !== "string" ||
                typeof data.commit !== "string" ||
                (data.commit !== "development" && !/^[0-9a-f]{40}$/.test(data.commit)))
                throw Error();
            if (data.commit !== revision || data.title !== title) {
                result.textContent = `The build at ${location.host} differs from this page. Save your draft before reloading.`;
            }
            else {
                result.textContent =
                    revision === "development"
                        ? `The greeting matches the development build at ${location.host}. No release commit to verify.`
                        : `The greeting and full commit match the build at ${location.host}.`;
            }
            button.textContent = "Check again";
        }
        catch {
            result.textContent = `Couldn’t read the build at ${location.host}. Check your connection and try again. Your draft is unchanged.`;
            button.textContent = "Retry build check";
        }
        finally {
            clearTimeout(timer);
            button.removeAttribute("aria-busy");
            button.removeAttribute("aria-disabled");
        }
    });
})();
