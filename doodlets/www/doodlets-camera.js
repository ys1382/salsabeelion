(function () {
  const video = document.getElementById("video");
  const overlay = document.getElementById("overlay");
  const beatLabel = document.getElementById("beatLabel");
  const prompt = document.getElementById("prompt");
  const statusEl = document.getElementById("status");
  const startBtn = document.getElementById("startBtn");
  const lockBtn = document.getElementById("lockBtn");
  const doneBtn = document.getElementById("doneBtn");
  const privacyBanner = document.getElementById("privacyBanner");

  let stream = null;
  let raf = 0;
  let personModel = null;
  let personCheckCounter = 0;
  let personInFrame = false;
  let lockedCircle = null;
  let smoothCircle = null;
  let progress = window.DoodletsTrail ? DoodletsTrail.load() : { beatIndex: 0 };

  const params = new URLSearchParams(location.search);
  const beatId = params.get("beat") || "crescent";

  const COPY = {
    circle: {
      label: "Round shapes · step 1",
      prompt: "Draw a circle on paper, then point the camera at it.",
      showCrescent: false,
    },
    crescent: {
      label: "Round shapes · shading hint",
      prompt: "Follow the neon crescent along the bottom inside your circle.",
      showCrescent: true,
    },
  };
  const beatCopy = COPY[beatId] || COPY.crescent;
  if (beatLabel) beatLabel.textContent = beatCopy.label;
  if (prompt) prompt.textContent = beatCopy.prompt;

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg || "";
  }

  function resizeOverlay() {
    if (!overlay || !video) return;
    overlay.width = video.clientWidth;
    overlay.height = video.clientHeight;
  }

  function drawCrescent(ctx, circle) {
    if (!circle || !beatCopy.showCrescent) return;
    const { cx, cy, r } = circle;
    ctx.save();
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(94, 240, 255, 0.9)";
    ctx.shadowBlur = 18;
    ctx.strokeStyle = "#5ef0ff";
    ctx.lineWidth = Math.max(4, r * 0.11);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.86, Math.PI * 0.58, Math.PI * 1.42);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(155, 124, 255, 0.55)";
    ctx.lineWidth = Math.max(2, r * 0.05);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.86, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();
    ctx.restore();
  }

  function drawCircleOutline(ctx, circle) {
    if (!circle) return;
    ctx.save();
    ctx.strokeStyle = "rgba(124, 249, 196, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(circle.cx, circle.cy, circle.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function lerpCircle(a, b, t) {
    if (!a) return b;
    if (!b) return a;
    return {
      cx: a.cx + (b.cx - a.cx) * t,
      cy: a.cy + (b.cy - a.cy) * t,
      r: a.r + (b.r - a.r) * t,
      confidence: b.confidence,
    };
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!overlay || !video || video.readyState < 2) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    if (personInFrame) {
      setStatus("Guides paused for privacy.");
      return;
    }

    let circle = lockedCircle;
    if (!circle && window.DoodletsCircle) {
      const found = DoodletsCircle.detectCircleFromVideo(
        video,
        overlay.width,
        overlay.height
      );
      if (found) {
        smoothCircle = lerpCircle(smoothCircle, found, 0.35);
        circle = smoothCircle;
        if (found.confidence > 0.55 && lockBtn) lockBtn.hidden = false;
        setStatus("Circle found — shade along the glowing crescent.");
      } else {
        smoothCircle = null;
        setStatus("Center your circle in the frame. Add more pencil if needed.");
      }
    } else if (circle) {
      setStatus("Guide locked. Tap lock again to track live.");
    }

    if (circle) {
      drawCircleOutline(ctx, circle);
      drawCrescent(ctx, circle);
    }
  }

  async function loadPersonModel() {
    if (!window.cocoSsd || personModel) return personModel;
    personModel = await cocoSsd.load({ base: "lite_mobilenet_v2" });
    return personModel;
  }

  async function checkPerson() {
    if (!video || video.readyState < 2) return;
    try {
      const model = await loadPersonModel();
      if (!model) return;
      const preds = await model.detect(video, 3, 0.45);
      const hit = preds.some((p) => p.class === "person" && p.score >= 0.5);
      personInFrame = hit;
      if (privacyBanner) privacyBanner.hidden = !hit;
    } catch {
      personInFrame = false;
    }
  }

  function personLoop() {
    personCheckCounter++;
    if (personCheckCounter % 12 === 0) checkPerson();
    requestAnimationFrame(personLoop);
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("Camera not available in this browser.");
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      video.srcObject = stream;
      await video.play();
      resizeOverlay();
      window.addEventListener("resize", resizeOverlay);
      startBtn.hidden = true;
      doneBtn.hidden = false;
      if (beatCopy.showCrescent) lockBtn.hidden = false;
      cancelAnimationFrame(raf);
      frame();
      personLoop();
      setStatus("Looking for your circle…");
    } catch {
      setStatus("Camera permission blocked. Allow camera to use the guide.");
    }
  }

  function stopCamera() {
    cancelAnimationFrame(raf);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
  }

  if (startBtn) {
    startBtn.addEventListener("click", startCamera);
  }

  if (lockBtn) {
    lockBtn.addEventListener("click", () => {
      if (lockedCircle) {
        lockedCircle = null;
        lockBtn.textContent = "Lock guide";
        setStatus("Tracking live again.");
        return;
      }
      if (smoothCircle) {
        lockedCircle = { ...smoothCircle };
        lockBtn.textContent = "Unlock guide";
        setStatus("Guide locked on your circle.");
      }
    });
  }

  if (doneBtn) {
    doneBtn.addEventListener("click", () => {
      if (window.DoodletsTrail) {
        if (beatId === "circle") {
          progress = DoodletsTrail.markBeatDone(progress, "circle");
        } else {
          progress = DoodletsTrail.markBeatDone(progress, "crescent");
        }
      }
      stopCamera();
      location.href = "index.html";
    });
  }

  window.addEventListener("pagehide", stopCamera);
})();