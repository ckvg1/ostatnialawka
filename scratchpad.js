// scratchpad.js – Cyfrowa kartka z zeszytu (HTML5 Canvas + Pointer Events).
// Obsługuje Apple Pencil / iPad, tablet graficzny, rysik, dotyk i mysz.
// Działa w pełni lokalnie w przeglądarce (bez zewnętrznych bibliotek i kosztów API).

const INK_COLORS = [
  { id: "ink", value: "#1a1a1a", label: "Czarny" },
  { id: "blue", value: "#2c3e9e", label: "Niebieski" },
  { id: "red", value: "#c73520", label: "Czerwony" },
  { id: "teal", value: "#17897f", label: "Morski" },
];

const WIDTHS = [
  { id: "thin", value: 2, label: "Cienki" },
  { id: "med", value: 3.5, label: "Średni" },
  { id: "bold", value: 6, label: "Gruby" },
];

const SHAPES = [
  { id: "pen", icon: "✎", title: "Pisak" },
  { id: "eraser", icon: "⌫", title: "Gumka" },
  { id: "line", icon: "╱", title: "Linia" },
  { id: "arrow", icon: "↗", title: "Strzałka" },
  { id: "axes", icon: "┼", title: "Układ współrzędnych" },
  { id: "triangle", icon: "△", title: "Trójkąt" },
  { id: "rect", icon: "▭", title: "Prostokąt" },
  { id: "circle", icon: "○", title: "Okrąg" },
];

const HEIGHT_STEPS = [380, 560, 760];
const MAX_HISTORY = 24;

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (!value) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // ignore storage quota errors
  }
}

function drawArrowHead(ctx, x1, y1, x2, y2, headLen = 10) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.stroke();
}

function drawShape(ctx, tool, x1, y1, x2, y2, color, lineWidth) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (tool === "line") {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  } else if (tool === "arrow") {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    drawArrowHead(ctx, x1, y1, x2, y2, Math.max(9, lineWidth * 3.2));
  } else if (tool === "rect") {
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
  } else if (tool === "circle") {
    const rx = Math.abs(x2 - x1) / 2;
    const ry = Math.abs(y2 - y1) / 2;
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (tool === "triangle") {
    ctx.beginPath();
    ctx.moveTo((x1 + x2) / 2, y1);
    ctx.lineTo(x1, y2);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.stroke();
  } else if (tool === "axes") {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const w = maxX - minX;
    const h = maxY - minY;
    if (w < 20 || h < 20) {
      ctx.restore();
      return;
    }
    const ox = minX + w / 2;
    const oy = minY + h / 2;
    const step = 24;
    ctx.lineWidth = Math.max(1.8, lineWidth * 0.75);
    // Oś X
    ctx.beginPath();
    ctx.moveTo(minX, oy);
    ctx.lineTo(maxX, oy);
    ctx.stroke();
    drawArrowHead(ctx, minX, oy, maxX, oy, 9);
    // Oś Y
    ctx.beginPath();
    ctx.moveTo(ox, maxY);
    ctx.lineTo(ox, minY);
    ctx.stroke();
    drawArrowHead(ctx, ox, maxY, ox, minY, 9);
    // Podziałki
    ctx.lineWidth = 1.2;
    for (let dx = step; dx < w / 2 - 10; dx += step) {
      ctx.beginPath();
      ctx.moveTo(ox + dx, oy - 4);
      ctx.lineTo(ox + dx, oy + 4);
      ctx.moveTo(ox - dx, oy - 4);
      ctx.lineTo(ox - dx, oy + 4);
      ctx.stroke();
    }
    for (let dy = step; dy < h / 2 - 10; dy += step) {
      ctx.beginPath();
      ctx.moveTo(ox - 4, oy + dy);
      ctx.lineTo(ox + 4, oy + dy);
      ctx.moveTo(ox - 4, oy - dy);
      ctx.lineTo(ox + 4, oy - dy);
      ctx.stroke();
    }
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.fillText("x", maxX - 10, oy + 15);
    ctx.fillText("y", ox + 8, minY + 12);
  }
  ctx.restore();
}

function drawPaperPattern(ctx, width, height, paper) {
  ctx.fillStyle = paper === "plain" ? "#fffef9" : "#fffaf0";
  ctx.fillRect(0, 0, width, height);
  if (paper === "grid") {
    ctx.strokeStyle = "rgba(110, 145, 190, 0.38)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < width; x += 24) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 24; y < height; y += 24) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
  } else if (paper === "lines") {
    ctx.strokeStyle = "rgba(110, 145, 190, 0.42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 28; y < height; y += 28) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
    // Czerwony margines jak w zeszycie
    ctx.strokeStyle = "rgba(199, 53, 32, 0.32)";
    ctx.beginPath();
    ctx.moveTo(42.5, 0);
    ctx.lineTo(42.5, height);
    ctx.stroke();
  }
}

export function mountScratchpad(container, options = {}) {
  if (!container) return null;
  const storageKey = options.storageKey ? `umiesie_pad_${options.storageKey}` : "";
  const defaultPaper = options.paper || "grid";
  const label = options.label || "Brudnopis / Zeszyt";
  const onDirty = options.onDirty || null;

  let paper = defaultPaper;
  let tool = "pen";
  let color = INK_COLORS[0].value;
  let width = WIDTHS[1].value;
  let scrollMode = false;
  let heightIdx = 0;
  let hasInk = false;
  let isDrawing = false;
  let activePointerId = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let midX = 0;
  let midY = 0;
  let saveTimer = null;

  const undoStack = [];
  const redoStack = [];

  container.innerHTML = `
    <div class="pad-wrap">
      <div class="pad-toolbar" role="toolbar" aria-label="Narzędzia brudnopisu">
        <div class="pad-group pad-tools">
          ${SHAPES.map(
            (s) =>
              `<button type="button" class="pad-btn ${s.id === "pen" ? "on" : ""}" data-pad-tool="${s.id}" title="${s.title}" aria-label="${s.title}">${s.icon}</button>`,
          ).join("")}
        </div>
        <div class="pad-group pad-colors" role="group" aria-label="Kolor pisaka">
          ${INK_COLORS.map(
            (c, i) =>
              `<button type="button" class="pad-color ${i === 0 ? "on" : ""}" data-pad-color="${c.value}" title="${c.label}" aria-label="Kolor ${c.label}" style="background:${c.value}"></button>`,
          ).join("")}
        </div>
        <div class="pad-group pad-widths" role="group" aria-label="Grubość linii">
          ${WIDTHS.map(
            (w, i) =>
              `<button type="button" class="pad-btn pad-w ${i === 1 ? "on" : ""}" data-pad-width="${w.value}" title="${w.label}" aria-label="Grubość ${w.label}"><span style="width:${Math.max(4, w.value * 2)}px;height:${Math.max(4, w.value * 2)}px"></span></button>`,
          ).join("")}
        </div>
        <div class="pad-group pad-actions">
          <button type="button" class="pad-btn" data-pad-scroll title="Przełącz między rysowaniem a przewijaniem strony">Przewijaj</button>
          <button type="button" class="pad-btn" data-pad-undo title="Cofnij" aria-label="Cofnij" disabled>↶</button>
          <button type="button" class="pad-btn" data-pad-redo title="Ponów" aria-label="Ponów" disabled>↷</button>
          <button type="button" class="pad-btn" data-pad-paper title="Zmień tło kartki">${paper === "grid" ? "Kratka" : paper === "lines" ? "Linie" : "Gładka"}</button>
          <button type="button" class="pad-btn" data-pad-grow title="Powiększ kartkę">+ Kartka</button>
          <button type="button" class="pad-btn" data-pad-save title="Zapisz jako obraz PNG">PNG</button>
          <button type="button" class="pad-btn pad-danger" data-pad-clear title="Wyczyść kartkę">Wyczyść</button>
        </div>
      </div>
      <div class="pad-stage paper-${paper}" style="height:${HEIGHT_STEPS[heightIdx]}px" aria-label="${label}">
        <canvas class="pad-canvas" aria-label="${label} — obszar do rysowania i obliczeń"></canvas>
        <canvas class="pad-preview" aria-hidden="true"></canvas>
      </div>
      <p class="pad-hint muted">Obsługuje iPada (Apple Pencil), tablet graficzny, rysik i mysz. Na telefonie włącz „Przewijaj”, żeby przesunąć stronę.</p>
    </div>
  `;

  const stage = container.querySelector(".pad-stage");
  const canvas = container.querySelector(".pad-canvas");
  const preview = container.querySelector(".pad-preview");
  const ctx = canvas.getContext("2d");
  const pCtx = preview.getContext("2d");
  const btnUndo = container.querySelector("[data-pad-undo]");
  const btnRedo = container.querySelector("[data-pad-redo]");
  const btnScroll = container.querySelector("[data-pad-scroll]");
  const btnPaper = container.querySelector("[data-pad-paper]");

  function logicalSize() {
    const rect = stage.getBoundingClientRect();
    return {
      w: Math.max(280, Math.round(rect.width || 680)),
      h: Math.max(260, Math.round(rect.height || HEIGHT_STEPS[heightIdx])),
    };
  }

  function resizeCanvas(preserve = true) {
    const { w, h } = logicalSize();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let snapshot = null;
    if (preserve && canvas.width > 0 && canvas.height > 0 && hasInk) {
      snapshot = document.createElement("canvas");
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      snapshot.getContext("2d").drawImage(canvas, 0, 0);
    }
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    preview.width = Math.round(w * dpr);
    preview.height = Math.round(h * dpr);
    preview.style.width = `${w}px`;
    preview.style.height = `${h}px`;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (snapshot) {
      ctx.drawImage(snapshot, 0, 0, snapshot.width / dpr, snapshot.height / dpr);
    }
  }

  function syncHistoryButtons() {
    btnUndo.disabled = undoStack.length === 0;
    btnRedo.disabled = redoStack.length === 0;
  }

  function snapshotDataUrl() {
    return canvas.toDataURL("image/png");
  }

  function pushUndo() {
    try {
      undoStack.push(snapshotDataUrl());
      if (undoStack.length > MAX_HISTORY) undoStack.shift();
      redoStack.length = 0;
      syncHistoryButtons();
    } catch {
      // ignore
    }
  }

  function restoreFromDataUrl(dataUrl) {
    const { w, h } = logicalSize();
    ctx.clearRect(0, 0, w, h);
    if (!dataUrl) {
      hasInk = false;
      scheduleSave();
      return;
    }
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, img.width / Math.min(2, window.devicePixelRatio || 1), img.height / Math.min(2, window.devicePixelRatio || 1));
      hasInk = true;
      scheduleSave();
    };
    img.src = dataUrl;
  }

  function scheduleSave() {
    if (!storageKey) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!hasInk) writeStorage(storageKey, "");
      else {
        try {
          writeStorage(storageKey, snapshotDataUrl());
        } catch {
          // ignore
        }
      }
    }, 350);
  }

  function checkDirty() {
    if (typeof onDirty === "function") onDirty(hasInk);
  }

  function getPoint(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
      pressure: ev.pressure && ev.pressure > 0 ? ev.pressure : 0.5,
      pointerType: ev.pointerType || "mouse",
    };
  }

  function handlePointerDown(ev) {
    if (scrollMode) return;
    if (activePointerId !== null) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;

    activePointerId = ev.pointerId;
    canvas.setPointerCapture?.(ev.pointerId);
    const pt = getPoint(ev);
    pushUndo();
    isDrawing = true;
    startX = pt.x;
    startY = pt.y;
    lastX = pt.x;
    lastY = pt.y;
    midX = pt.x;
    midY = pt.y;

    if (tool === "pen" || tool === "eraser") {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
        ctx.lineWidth = Math.max(14, width * 5);
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = color;
        const pFactor = pt.pointerType === "pen" ? 0.65 + pt.pressure * 0.75 : 1;
        ctx.lineWidth = width * pFactor;
      }
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      ctx.stroke();
      ctx.restore();
      if (tool === "pen") {
        hasInk = true;
        checkDirty();
      }
    }
  }

  function handlePointerMove(ev) {
    if (!isDrawing || ev.pointerId !== activePointerId) return;
    const pt = getPoint(ev);

    if (tool === "pen" || tool === "eraser") {
      const nextMidX = (lastX + pt.x) / 2;
      const nextMidY = (lastY + pt.y) / 2;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
        ctx.lineWidth = Math.max(14, width * 5);
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = color;
        const pFactor = pt.pointerType === "pen" ? 0.65 + pt.pressure * 0.75 : 1;
        ctx.lineWidth = width * pFactor;
      }
      ctx.beginPath();
      ctx.moveTo(midX, midY);
      ctx.quadraticCurveTo(lastX, lastY, nextMidX, nextMidY);
      ctx.stroke();
      ctx.restore();
      midX = nextMidX;
      midY = nextMidY;
      lastX = pt.x;
      lastY = pt.y;
    } else {
      const { w, h } = logicalSize();
      pCtx.clearRect(0, 0, w, h);
      drawShape(pCtx, tool, startX, startY, pt.x, pt.y, color, width);
    }
  }

  function handlePointerUp(ev) {
    if (!isDrawing || ev.pointerId !== activePointerId) return;
    const pt = getPoint(ev);
    const { w, h } = logicalSize();
    if (tool !== "pen" && tool !== "eraser") {
      pCtx.clearRect(0, 0, w, h);
      const dist = Math.hypot(pt.x - startX, pt.y - startY);
      if (dist > 6) {
        drawShape(ctx, tool, startX, startY, pt.x, pt.y, color, width);
        hasInk = true;
        checkDirty();
      }
    }
    isDrawing = false;
    activePointerId = null;
    try {
      canvas.releasePointerCapture?.(ev.pointerId);
    } catch {
      // ignore
    }
    scheduleSave();
  }

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", handlePointerUp);
  canvas.addEventListener("pointercancel", handlePointerUp);

  container.querySelectorAll("[data-pad-tool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tool = btn.dataset.padTool;
      scrollMode = false;
      stage.classList.remove("scroll-mode");
      btnScroll.classList.remove("on");
      btnScroll.textContent = "Przewijaj";
      container.querySelectorAll("[data-pad-tool]").forEach((b) => b.classList.toggle("on", b === btn));
    });
  });

  container.querySelectorAll("[data-pad-color]").forEach((btn) => {
    btn.addEventListener("click", () => {
      color = btn.dataset.padColor;
      if (tool === "eraser") {
        tool = "pen";
        container.querySelectorAll("[data-pad-tool]").forEach((b) => b.classList.toggle("on", b.dataset.padTool === "pen"));
      }
      container.querySelectorAll("[data-pad-color]").forEach((b) => b.classList.toggle("on", b === btn));
    });
  });

  container.querySelectorAll("[data-pad-width]").forEach((btn) => {
    btn.addEventListener("click", () => {
      width = Number(btn.dataset.padWidth) || 3.5;
      container.querySelectorAll("[data-pad-width]").forEach((b) => b.classList.toggle("on", b === btn));
    });
  });

  btnScroll.addEventListener("click", () => {
    scrollMode = !scrollMode;
    stage.classList.toggle("scroll-mode", scrollMode);
    btnScroll.classList.toggle("on", scrollMode);
    btnScroll.textContent = scrollMode ? "Rysuj" : "Przewijaj";
  });

  btnUndo.addEventListener("click", () => {
    if (!undoStack.length) return;
    redoStack.push(hasInk ? snapshotDataUrl() : "");
    const prev = undoStack.pop();
    restoreFromDataUrl(prev);
    syncHistoryButtons();
    checkDirty();
  });

  btnRedo.addEventListener("click", () => {
    if (!redoStack.length) return;
    undoStack.push(hasInk ? snapshotDataUrl() : "");
    const next = redoStack.pop();
    restoreFromDataUrl(next);
    syncHistoryButtons();
    checkDirty();
  });

  btnPaper.addEventListener("click", () => {
    const order = ["grid", "lines", "plain"];
    paper = order[(order.indexOf(paper) + 1) % order.length];
    stage.classList.remove("paper-grid", "paper-lines", "paper-plain");
    stage.classList.add(`paper-${paper}`);
    btnPaper.textContent = paper === "grid" ? "Kratka" : paper === "lines" ? "Linie" : "Gładka";
  });

  container.querySelector("[data-pad-grow]").addEventListener("click", () => {
    heightIdx = (heightIdx + 1) % HEIGHT_STEPS.length;
    stage.style.height = `${HEIGHT_STEPS[heightIdx]}px`;
    resizeCanvas(true);
    scheduleSave();
  });

  container.querySelector("[data-pad-clear]").addEventListener("click", () => {
    if (!hasInk) return;
    pushUndo();
    const { w, h } = logicalSize();
    ctx.clearRect(0, 0, w, h);
    hasInk = false;
    checkDirty();
    scheduleSave();
  });

  function exportImageDataUrl(mimeType = "image/jpeg", quality = 0.85, maxWidth = 1280) {
    const { w, h } = logicalSize();
    const scale = Math.min(1, maxWidth / w);
    const out = document.createElement("canvas");
    out.width = Math.round(w * scale);
    out.height = Math.round(h * scale);
    const oCtx = out.getContext("2d");
    oCtx.scale(scale, scale);
    drawPaperPattern(oCtx, w, h, paper);
    oCtx.drawImage(canvas, 0, 0, w, h);
    return out.toDataURL(mimeType, quality);
  }

  container.querySelector("[data-pad-save]").addEventListener("click", () => {
    const url = exportImageDataUrl("image/png", 1, 1400);
    const a = document.createElement("a");
    a.href = url;
    a.download = `brudnopis-${options.storageKey || "umiesie"}.png`;
    a.click();
  });

  // Inicjalny rozmiar + wczytanie zapisanego szkicu
  resizeCanvas(false);
  if (storageKey) {
    const saved = readStorage(storageKey);
    if (saved && saved.startsWith("data:image/")) {
      const img = new Image();
      img.onload = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        ctx.drawImage(img, 0, 0, img.width / dpr, img.height / dpr);
        hasInk = true;
        checkDirty();
      };
      img.src = saved;
    }
  }

  let resizeTimer = null;
  const onResize = () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resizeCanvas(true), 120);
  };
  window.addEventListener("resize", onResize);

  return {
    hasInk: () => hasInk,
    exportForAi: () => exportImageDataUrl("image/jpeg", 0.84, 1280),
    clear() {
      const { w, h } = logicalSize();
      ctx.clearRect(0, 0, w, h);
      hasInk = false;
      undoStack.length = 0;
      redoStack.length = 0;
      syncHistoryButtons();
      scheduleSave();
      checkDirty();
    },
    destroy() {
      window.removeEventListener("resize", onResize);
      if (saveTimer) clearTimeout(saveTimer);
    },
  };
}
