/* On-device circle finder for pencil on paper (no upload). */
(function (global) {
  const scratch = document.createElement("canvas");
  const sctx = scratch.getContext("2d", { willReadFrequently: true });

  function luminance(r, g, b) {
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * @returns {{ cx: number, cy: number, r: number, confidence: number } | null}
   */
  function detectCircleFromVideo(video, outW, outH) {
    if (!video || video.readyState < 2) return null;

    const sampleW = Math.max(80, Math.floor(outW * 0.45));
    const sampleH = Math.max(80, Math.floor(outH * 0.45));
    scratch.width = sampleW;
    scratch.height = sampleH;
    sctx.drawImage(video, 0, 0, sampleW, sampleH);
    const id = sctx.getImageData(0, 0, sampleW, sampleH);
    const d = id.data;

    let sumBright = 0;
    let brightN = 0;
    for (let i = 0; i < d.length; i += 16) {
      const L = luminance(d[i], d[i + 1], d[i + 2]);
      if (L > 140) {
        sumBright += L;
        brightN++;
      }
    }
    if (brightN < 50) return null;
    const paper = sumBright / brightN;
    const thresh = Math.max(55, paper - 42);

    const marginX = Math.floor(sampleW * 0.12);
    const marginY = Math.floor(sampleH * 0.12);
    const pts = [];
    for (let y = marginY; y < sampleH - marginY; y += 2) {
      for (let x = marginX; x < sampleW - marginX; x += 2) {
        const i = (y * sampleW + x) * 4;
        const L = luminance(d[i], d[i + 1], d[i + 2]);
        if (L < thresh) pts.push(x, y);
      }
    }
    const count = pts.length / 2;
    const area = (sampleW - 2 * marginX) * (sampleH - 2 * marginY);
    if (count < 120 || count > area * 0.22) return null;

    let cx = 0;
    let cy = 0;
    for (let i = 0; i < pts.length; i += 2) {
      cx += pts[i];
      cy += pts[i + 1];
    }
    cx /= count;
    cy /= count;

    const dists = [];
    for (let i = 0; i < pts.length; i += 2) {
      const dx = pts[i] - cx;
      const dy = pts[i + 1] - cy;
      dists.push(Math.hypot(dx, dy));
    }
    dists.sort((a, b) => a - b);
    const r = dists[Math.floor(dists.length * 0.72)] || 0;
    if (r < sampleW * 0.06 || r > sampleW * 0.42) return null;

    let varSum = 0;
    for (let i = 0; i < dists.length; i += 3) {
      const diff = dists[i] - r;
      varSum += diff * diff;
    }
    const sigma = Math.sqrt(varSum / (dists.length / 3 || 1));
    const circularity = 1 - Math.min(1, sigma / (r || 1));
    const confidence = circularity * Math.min(1, count / 800);

    if (confidence < 0.35) return null;

    const scaleX = outW / sampleW;
    const scaleY = outH / sampleH;
    return {
      cx: cx * scaleX,
      cy: cy * scaleY,
      r: r * ((scaleX + scaleY) / 2),
      confidence,
    };
  }

  global.DoodletsCircle = { detectCircleFromVideo };
})(typeof window !== "undefined" ? window : globalThis);