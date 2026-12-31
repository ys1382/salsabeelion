/**
 * Toggle Classic vs Deslop UI on Halalit home (localStorage: halalitUiMode).
 */
(function (global) {
  var KEY = "halalitUiMode";

  function normalize(mode) {
    var m = String(mode || "").toLowerCase();
    return m === "classic" || m === "deslop" ? m : "deslop";
  }

  function getMode() {
    return normalize(global.document.documentElement.getAttribute("data-ui-mode"));
  }

  function setMode(mode, persist) {
    var m = normalize(mode);
    global.document.documentElement.setAttribute("data-ui-mode", m);
    if (persist !== false) {
      try {
        global.localStorage.setItem(KEY, m);
      } catch (e) {
        /* ignore */
      }
    }
    syncToggleButtons(m);
    global.dispatchEvent(new CustomEvent("halalit-ui-mode-changed", { detail: { mode: m } }));
  }

  function syncToggleButtons(mode) {
    var host = global.document.getElementById("halalitUiCompare");
    if (!host) return;
    var buttons = host.querySelectorAll("[data-ui-mode]");
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute("data-ui-mode") === mode;
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function boot() {
    var host = global.document.getElementById("halalitUiCompare");
    if (!host) return;
    syncToggleButtons(getMode());
    host.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-ui-mode]");
      if (!btn) return;
      setMode(btn.getAttribute("data-ui-mode"), true);
    });
  }

  global.HalalitUiCompare = { getMode: getMode, setMode: setMode, boot: boot };

  if (global.document.readyState === "loading") {
    global.document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);