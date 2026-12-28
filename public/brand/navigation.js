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
        keep: editor.querySelector("[data-keep-hello]"),
        clear: editor.querySelector("[data-clear-hello]"),
        draftNote: editor.querySelector("[data-draft-note]"),
        open: editor.querySelector("[data-open-hello]"),
        undo: editor.querySelector("[data-undo-hello]"),
        reset: editor.querySelector("[data-reset-hello]"),
        link: document.querySelector(".try-link"),
    };
    if (!complete(ui))
        return;
    const key = "hello:draft:1:" + location.pathname;
    let saved = null;
    let readable = true;
    const config = () => ({
        title: ui.greeting.value.trim(),
        intro: ui.intro.value,
        theme: ui.theme.value,
    });
    const refresh = () => {
        const title = ui.greeting.value.trim();
        for (const [selector, field] of [
            ["[data-greeting-count]", ui.greeting],
            ["[data-intro-count]", ui.intro],
        ]) {
            const count = editor.querySelector(selector);
            if (count)
                count.textContent = field.value.length + " / " + field.maxLength;
        }
        ui.preview.dataset.appearance = ui.theme.value;
        ui.heading.textContent = title || "Your greeting";
        ui.body.textContent = ui.intro.value;
        ui.note.textContent = title
            ? ""
            : "Enter a greeting to download your file.";
        ui.save.disabled = !title;
        ui.keep.disabled = !title || !readable;
        if (saved !== null && readable) {
            const message = JSON.stringify(config()) === saved
                ? "Draft saved in this browser."
                : "You have unsaved changes. Save again to replace the draft in this browser.";
            if (ui.draftNote.textContent !== message)
                ui.draftNote.textContent = message;
        }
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
    const parse = (text) => {
        if (text.length > 8192)
            throw Error();
        const draft = JSON.parse(text);
        if (!fits(draft.title, ui.greeting.maxLength) ||
            !draft.title.trim() ||
            /[\r\n]/.test(draft.title) ||
            !fits(draft.intro, ui.intro.maxLength) ||
            !["midnight", "daylight"].includes(draft.theme) ||
            Object.keys(draft).length !== 3)
            throw Error();
        return draft;
    };
    try {
        saved = localStorage.getItem(key);
        if (saved !== null) {
            ui.clear.hidden = false;
            const draft = parse(saved);
            ui.greeting.value = draft.title;
            ui.intro.value = draft.intro;
            ui.theme.value = draft.theme;
        }
    }
    catch {
        readable = false;
        ui.draftNote.textContent =
            saved === null
                ? "Browser storage is unavailable. Download the file to keep your draft."
                : "Couldn’t open this browser’s draft. Clear it to save a new one.";
    }
    let conflict = false;
    const currentCopy = () => {
        if (localStorage.getItem(key) === saved)
            return true;
        if (readable)
            conflict = true;
        ui.draftNote.textContent =
            "Another tab changed the saved draft. Download your edits before reloading.";
        readable = false;
        ui.keep.disabled = ui.clear.disabled = true;
        return false;
    };
    // A second tab can replace or clear the draft after this tab last saved it.
    // Recheck on return from history as well as on live storage notifications.
    const verifyDraft = () => {
        try {
            if (currentCopy() && conflict) {
                conflict = false;
                readable = true;
                ui.clear.disabled = false;
                ui.draftNote.textContent = "";
                refresh();
            }
        }
        catch {
            readable = false;
            ui.keep.disabled = ui.clear.disabled = true;
            ui.draftNote.textContent =
                "Browser storage is unavailable. Download the file to keep your draft.";
        }
    };
    window.addEventListener("storage", (event) => {
        if (event.key === key || event.key === null)
            verifyDraft();
    });
    window.addEventListener("pageshow", (event) => {
        if (event.persisted)
            verifyDraft();
    });
    ui.keep.addEventListener("click", () => {
        const draft = config();
        if (!draft.title || !readable)
            return;
        try {
            if (!currentCopy())
                return;
            const text = JSON.stringify(draft);
            localStorage.setItem(key, text);
            saved = text;
            ui.clear.hidden = false;
            refresh();
        }
        catch {
            ui.draftNote.textContent =
                "Couldn’t save these edits in this browser. Download the file to keep them.";
        }
    });
    ui.clear.addEventListener("click", () => {
        try {
            if (!currentCopy())
                return;
            localStorage.removeItem(key);
            saved = null;
            readable = true;
            ui.clear.hidden = true;
            refresh();
            ui.draftNote.textContent =
                "Saved draft cleared. Your edits are still in this tab.";
            ui.greeting.focus();
        }
        catch {
            ui.draftNote.textContent =
                "Couldn’t clear the saved draft. Check browser storage permissions.";
        }
    });
    ui.open.addEventListener("change", async () => {
        const file = ui.open.files?.[0];
        if (!file)
            return;
        const current = ++revision;
        ui.open.value = "";
        try {
            if (file.size > 8192)
                throw Error();
            const draft = parse(await file.text());
            if (current !== revision)
                return;
            apply(draft.title, draft.intro, draft.theme);
            ui.note.textContent = "Opened in this tab. The build is unchanged.";
            if (document.activeElement === ui.open ||
                location.hash === "#open-greeting") {
                ui.greeting.focus();
                ui.greeting.select();
            }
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
        const draft = config();
        if (!draft.title)
            return;
        const file = new Blob([JSON.stringify(draft, null, 2) + "\n"], {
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
    if (location.hash === "#open-greeting") {
        ui.open.focus({ preventScroll: true });
        ui.open.scrollIntoView({ block: "center" });
    }
})();
// Compare only the serving page. A draft is never sent to the Worker.
(() => {
    const button = document.querySelector("[data-check-build]");
    const result = document.querySelector("[data-build-result]");
    const revision = document.querySelector("[data-page-commit]")?.textContent;
    const title = document.querySelector("h1")?.textContent;
    if (!button || !result || !revision || title == null)
        return;
    // A local Worker can see the production route while serving localhost.
    const address = document.querySelector("[data-build-address]");
    const label = document.querySelector("[data-address-label]");
    if (address && label) {
        address.textContent = location.host;
        address.hidden = label.hidden = false;
    }
    const expected = document.querySelector("#expected-commit");
    const compare = expected?.closest("[data-release-compare]");
    if (compare)
        compare.hidden = false;
    expected?.addEventListener("input", () => {
        expected.removeAttribute("aria-invalid");
        result.textContent = "";
        button.textContent = "Check this build";
    });
    button.hidden = false;
    button.addEventListener("click", async () => {
        if (button.hasAttribute("aria-busy"))
            return;
        const target = expected?.value.trim().toLowerCase();
        if (expected && target && !/^[a-f0-9]{40}$/.test(target)) {
            expected.setAttribute("aria-invalid", "true");
            result.textContent =
                "Paste the full 40-character commit or clear the field to check just this page.";
            expected.focus();
            return;
        }
        if (expected)
            expected.readOnly = true;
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
            else if (target && target !== revision) {
                result.textContent = `The page and build agree, but ${location.host} serves a different commit than you expected. Check the address and the release you shipped.`;
            }
            else if (target) {
                result.textContent = `The greeting and build at ${location.host} match this page. The full commit matches the one you supplied.`;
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
            if (expected)
                expected.readOnly = false;
            clearTimeout(timer);
            button.removeAttribute("aria-busy");
            button.removeAttribute("aria-disabled");
        }
    });
})();
