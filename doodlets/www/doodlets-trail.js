/* Doodlets — on-device progress only (no photos). */
(function (global) {
  const STORAGE_KEY = "doodlets-progress-v1";

  const BEATS = [
    {
      id: "circle",
      title: "Draw a circle",
      blurb: "Pencil on paper. Messy is fine.",
    },
    {
      id: "crescent",
      title: "Crescent guide",
      blurb: "Neon hint along the bottom — same curve as your circle.",
    },
    {
      id: "light-side",
      title: "Light side (soon)",
      blurb: "Leave one side lighter. Unlock after the crescent step.",
    },
  ];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return defaultProgress();
      return {
        beatIndex: Number.isFinite(data.beatIndex) ? data.beatIndex : 0,
        path: data.path === "broad" ? "broad" : "deep",
        beatsDone: Array.isArray(data.beatsDone) ? data.beatsDone : [],
      };
    } catch {
      return defaultProgress();
    }
  }

  function defaultProgress() {
    return { beatIndex: 0, path: "deep", beatsDone: [] };
  }

  function save(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      /* ignore quota */
    }
  }

  function markBeatDone(progress, beatId) {
    const next = { ...progress, beatsDone: [...progress.beatsDone] };
    if (!next.beatsDone.includes(beatId)) next.beatsDone.push(beatId);
    const idx = BEATS.findIndex((b) => b.id === beatId);
    if (idx >= 0 && idx >= next.beatIndex) {
      next.beatIndex = Math.min(idx + 1, BEATS.length - 1);
    }
    save(next);
    return next;
  }

  function currentBeat(progress) {
    const i = Math.min(progress.beatIndex, BEATS.length - 1);
    return BEATS[i];
  }

  global.DoodletsTrail = {
    BEATS,
    load,
    save,
    markBeatDone,
    currentBeat,
  };
})(typeof window !== "undefined" ? window : globalThis);