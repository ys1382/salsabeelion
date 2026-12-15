(function () {
  const list = document.getElementById("trailList");
  const forkHint = document.getElementById("forkHint");
  const continueBtn = document.getElementById("continueBtn");
  if (!list || !window.DoodletsTrail) return;

  const progress = DoodletsTrail.load();
  const current = DoodletsTrail.currentBeat(progress);

  DoodletsTrail.BEATS.forEach((beat, i) => {
    const li = document.createElement("li");
    const done = progress.beatsDone.includes(beat.id);
    const isCurrent = beat.id === current.id;
    li.className =
      "trail-step" + (done ? " is-done" : "") + (isCurrent ? " is-current" : "");
    li.style.animationDelay = `${i * 0.06}s`;
    li.innerHTML =
      '<span class="dot" aria-hidden="true">' +
      (done ? "✓" : String(i + 1)) +
      '</span><div class="text"><h3>' +
      beat.title +
      "</h3><p>" +
      beat.blurb +
      "</p></div>";
    list.appendChild(li);
  });

  if (progress.beatsDone.includes("circle")) {
    forkHint.hidden = false;
  }

  if (continueBtn) {
    continueBtn.textContent = progress.beatsDone.includes("crescent")
      ? "Practice crescent again"
      : "Open paper guide";
    continueBtn.href = "camera.html?beat=" + encodeURIComponent(current.id);
  }
})();