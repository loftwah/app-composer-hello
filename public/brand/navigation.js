// Generated from checked TypeScript; edit the corresponding .ts/.mts source. MIT.
"use strict";
// MIT. App-owned saved reader theme; common launcher remains separately maintained.
(() => {
    const theme = document.querySelector("#reader-theme");
    if (!theme)
        return;
    const root = document.documentElement;
    const key = root.dataset.app + ":reader-theme";
    // Preferences still work for this page when storage is unavailable.
    function remember(key, value) {
        try {
            localStorage.setItem(key, value);
        }
        catch { }
    }
    const themeLabel = () => {
        const dark = root.dataset.theme !== "light";
        theme.setAttribute("aria-label", "Dark theme");
        theme.setAttribute("aria-pressed", String(dark));
        theme.title = dark ? "Switch to light theme" : "Switch to dark theme";
    };
    try {
        const saved = localStorage.getItem(key);
        if (saved === "light" || saved === "dark")
            root.dataset.theme = saved;
    }
    catch { }
    themeLabel();
    theme.addEventListener("click", () => {
        const next = root.dataset.theme === "light" ? "dark" : "light";
        root.dataset.theme = next;
        remember(key, next);
        themeLabel();
    });
    const solidControl = document.querySelector("[data-first-signal-solid]");
    if (solidControl) {
        const storageKey = "hello:first-signal-solid";
        const setSolid = (solid) => {
            root.toggleAttribute("data-first-signal-solid", solid);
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
            remember(storageKey, String(solid));
        });
    }
})();
// Keep draft text separate from the deployed page and its public share action.
(() => {
    const editor = document.querySelector(".try-hello");
    if (!editor)
        return;
    // Only expose the editor when every part exists, including on cached pages.
    function complete(items) {
        return Object.values(items).every(Boolean);
    }
    const ui = {
        greeting: editor.querySelector("[data-greeting]"),
        intro: editor.querySelector("[data-intro]"),
        theme: editor.querySelector("[data-appearance]"),
        preview: editor.querySelector(".hello-preview"),
        heading: editor.querySelector(".hello-preview h3"),
        body: editor.querySelector(".hello-preview p"),
        note: editor.querySelector("[data-hello-note]"),
        save: editor.querySelector("[data-save-hello]"),
        open: editor.querySelector("[data-open-hello]"),
        undo: editor.querySelector("[data-undo-hello]"),
        reset: editor.querySelector("[data-reset-hello]"),
        link: document.querySelector(".try-link"),
    };
    if (!complete(ui))
        return;
    const refresh = () => {
        const title = ui.greeting.value.trim();
        ui.preview.dataset.appearance = ui.theme.value;
        ui.heading.textContent = title || "Your greeting";
        ui.body.textContent = ui.intro.value;
        ui.note.textContent = title
            ? ""
            : "Enter a greeting to download your file.";
        ui.save.disabled = !title;
    };
    const defaultTheme = ui.theme.options[1]?.defaultSelected
        ? "midnight"
        : "daylight";
    let previous;
    let revision = 0;
    editor.addEventListener("input", (event) => {
        if (event.target !== ui.open) {
            revision++;
            refresh();
        }
    });
    const apply = (title, description, appearance) => {
        revision++;
        previous = [ui.greeting.value, ui.intro.value, ui.theme.value];
        ui.undo.hidden = false;
        ui.greeting.value = title;
        ui.intro.value = description;
        ui.theme.value = appearance;
        refresh();
    };
    ui.undo.addEventListener("click", () => {
        if (!previous)
            return;
        apply(...previous);
        ui.undo.hidden = true;
        previous = undefined;
        ui.greeting.focus();
    });
    for (const button of editor.querySelectorAll("[data-example]")) {
        button.addEventListener("click", () => {
            if (button.getAttribute("data-example") === "daylight")
                apply("Field notes", "A sketchbook of the plants and birds along the creek.", "daylight");
            else
                apply("Night radio", "A late set of instrumentals for the last train home.", "midnight");
            ui.note.textContent = ui.greeting.value + " is ready to edit.";
        });
    }
    const fits = (value, limit) => typeof value === "string" && value.length <= limit;
    ui.open.addEventListener("change", async () => {
        const file = ui.open.files?.[0];
        if (!file)
            return;
        const current = ++revision;
        ui.open.value = "";
        try {
            if (file.size > 8192)
                throw Error();
            const draft = JSON.parse(await file.text());
            if (current !== revision)
                return;
            if (!fits(draft.title, ui.greeting.maxLength) ||
                !draft.title.trim() ||
                /[\r\n]/.test(draft.title) ||
                !fits(draft.intro, ui.intro.maxLength) ||
                !["midnight", "daylight"].includes(draft.theme) ||
                Object.keys(draft).length !== 3)
                throw Error();
            apply(draft.title, draft.intro, draft.theme);
            ui.note.textContent = "Opened in this tab. The build is unchanged.";
        }
        catch {
            if (current === revision)
                ui.note.textContent =
                    "Couldn’t open that file. Choose a config.json downloaded from this preview. Your draft is unchanged.";
        }
    });
    ui.reset.addEventListener("click", () => {
        apply(ui.greeting.defaultValue, ui.intro.defaultValue, defaultTheme);
        ui.greeting.focus();
    });
    ui.save.addEventListener("click", () => {
        const config = {
            title: ui.greeting.value.trim(),
            intro: ui.intro.value,
            theme: ui.theme.value,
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
    ui.link.hidden = false;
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
                !/^(?:development|[0-9a-f]{40})$/.test(data.commit))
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
