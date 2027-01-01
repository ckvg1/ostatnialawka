// duel-card.js — generator karty wyniku PNG przez natywne HTML5 <canvas>.
// Zero bibliotek zewnętrznych, zero znaków wodnych innych firm.
import { formatTimeSec, isMaskHit } from "./duel-core.js";

const COLORS = {
  bg: "#141414",
  grid: "rgba(244, 236, 216, 0.08)",
  paper: "#f4ecd8",
  ink: "#1a1a1a",
  mustard: "#f5b82e",
  green: "#1f9d55",
  red: "#c73520",
  teal: "#17897f",
  muted: "#575248",
  white: "#fffaf0",
};

const SUBJECT_ACCENT = {
  "mat-pl": "#c73520",
  "mat-ma": "#2f6bff",
  "mat-en": "#0d6b5e",
  "mat-mix": "#f5b82e",
  "e8-pl": "#c73520",
  "e8-ma": "#2f6bff",
  "e8-en": "#0d6b5e",
  "e8-mix": "#17897f",
  "all-mix": "#f5b82e",
};

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawBrutalBox(ctx, x, y, w, h, fill, stroke = COLORS.ink, shadow = 12, lineWidth = 6) {
  ctx.fillStyle = stroke;
  ctx.fillRect(x + shadow, y + shadow, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.strokeRect(x, y, w, h);
}

function fitText(ctx, text, maxWidth, fontFamily, startSize, minSize = 24, weight = 400) {
  let size = startSize;
  while (size >= minSize) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return minSize;
}

function drawProgressRow(ctx, { x, y, w, h, count, mask, label, gap = 12 }) {
  if (label) {
    ctx.fillStyle = COLORS.muted;
    ctx.font = `700 24px "Space Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(label, x, y - 12);
  }
  const tileW = (w - gap * (count - 1)) / count;
  for (let i = 0; i < count; i++) {
    const tx = x + i * (tileW + gap);
    const ok = isMaskHit(mask, i);
    // Cień piksela
    ctx.fillStyle = COLORS.ink;
    drawRoundedRect(ctx, tx + 4, y + 4, tileW, h, 8);
    ctx.fill();
    // Kafelek
    ctx.fillStyle = ok ? COLORS.green : COLORS.red;
    drawRoundedRect(ctx, tx, y, tileW, h, 8);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();

    // Symbol ✓ / ×
    ctx.fillStyle = COLORS.white;
    ctx.font = `700 ${Math.min(34, Math.floor(Math.min(tileW, h) * 0.52))}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ok ? "✓" : "×", tx + tileW / 2, y + h / 2 + 2);
  }
}

/**
 * Rysuje kartę wyniku na natywnym <canvas> i zwraca element canvas.
 * Przed rysowaniem zawsze czeka na `document.fonts.ready`.
 */
export async function renderDuelCardCanvas({
  format = "story",
  categoryId = "mat-pl",
  categoryLabel = "Matura · Polski",
  player,
  rival = null,
  comparison = null,
}) {
  if (document.fonts && typeof document.fonts.ready?.then === "function") {
    try {
      await Promise.allSettled([
        document.fonts.load('400 72px "Jersey"'),
        document.fonts.load('400 48px "Bungee"'),
        document.fonts.load('700 32px "Space Mono"'),
        document.fonts.load('400 32px "Space Mono"'),
        document.fonts.ready,
      ]);
    } catch {
      // kontynuuj z fallbackiem systemowym
    }
  }

  const isStory = format !== "feed";
  const W = 1080;
  const H = isStory ? 1920 : 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D niedostępny");

  const accent = SUBJECT_ACCENT[categoryId] || COLORS.mustard;
  const pad = 72;
  const innerW = W - pad * 2;

  // 1. Tło ciemne w kratkę (wysoki kontrast na IG Story / TikTok / Discord)
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 2;
  const step = 48;
  for (let gx = 0; gx <= W; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy <= H; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Dekoracyjny pasek akcentu na górze i dole
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 22);
  ctx.fillStyle = COLORS.mustard;
  ctx.fillRect(0, H - 18, W, 18);

  // 2. Nagłówek logo UMIE SIĘ + umiesie.pl
  const topY = isStory ? 120 : 72;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.paper;
  ctx.font = `400 92px "Jersey", monospace`;
  const umieW = ctx.measureText("UMIE").width;
  ctx.fillText("UMIE", pad, topY + 42);

  // Musztardowa plakietka "SIĘ"
  const sieX = pad + umieW + 14;
  ctx.save();
  ctx.translate(sieX + 64, topY + 40);
  ctx.rotate(-0.04);
  ctx.fillStyle = COLORS.mustard;
  ctx.fillRect(-68, -42, 136, 84);
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(-68, -42, 136, 84);
  ctx.fillStyle = COLORS.ink;
  ctx.font = `400 84px "Jersey", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SIĘ", 0, 4);
  ctx.restore();

  // Adres po prawej
  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.mustard;
  ctx.font = `700 32px "Space Mono", monospace`;
  ctx.fillText("umiesie.pl", W - pad, topY + 42);

  // 3. Karta główna (papier kremowy z grubym obrysem i cieniem)
  const cardTop = isStory ? 260 : 196;
  const cardH = isStory ? 1220 : 880;
  drawBrutalBox(ctx, pad, cardTop, innerW, cardH, COLORS.paper, "#000000", 16, 8);

  // Badge kategorii
  const catText = categoryLabel.toUpperCase();
  ctx.font = `700 28px "Space Mono", monospace`;
  const catW = Math.min(innerW - 96, ctx.measureText(catText).width + 56);
  const badgeY = cardTop + 56;
  ctx.fillStyle = accent;
  ctx.fillRect(pad + 48, badgeY, catW, 60);
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(pad + 48, badgeY, catW, 60);
  ctx.fillStyle = accent === COLORS.mustard ? COLORS.ink : COLORS.white;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(catText, pad + 76, badgeY + 31);

  // Badge trybu po prawej
  const modeTag = rival ? "POJEDYNEK 1v1" : "WYZWANIE 1v1";
  ctx.fillStyle = COLORS.ink;
  ctx.font = `700 24px "Space Mono", monospace`;
  const modeW = ctx.measureText(modeTag).width + 40;
  ctx.fillRect(W - pad - 48 - modeW, badgeY + 4, modeW, 52);
  ctx.fillStyle = COLORS.mustard;
  ctx.textAlign = "center";
  ctx.fillText(modeTag, W - pad - 48 - modeW / 2, badgeY + 31);

  const cx = W / 2;
  const boxInnerW = innerW - 96;

  if (rival && comparison) {
    // --- TRYB HEAD-TO-HEAD ---
    const vsY = badgeY + (isStory ? 156 : 124);
    const vsTitle = `${player.nick} vs ${rival.nick}`;
    const vsSize = fitText(ctx, vsTitle, boxInnerW, '"Bungee", "Space Mono", monospace', 54, 28, 400);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `400 ${vsSize}px "Bungee", "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(vsTitle, cx, vsY);

    // Stempelek wyniku
    const stampText =
      comparison.winner === "player"
        ? "WYGRANA!"
        : comparison.winner === "rival"
          ? "PRZEGRANA"
          : "REMIS!";
    const stampColor =
      comparison.winner === "player"
        ? COLORS.green
        : comparison.winner === "rival"
          ? COLORS.red
          : COLORS.teal;
    const stampY = vsY + (isStory ? 120 : 94);
    ctx.save();
    ctx.translate(cx, stampY);
    ctx.rotate(-0.03);
    ctx.fillStyle = stampColor;
    ctx.fillRect(-200, -44, 400, 88);
    ctx.lineWidth = 6;
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeRect(-200, -44, 400, 88);
    ctx.fillStyle = COLORS.white;
    ctx.font = `400 50px "Bungee", "Space Mono", monospace`;
    ctx.fillText(stampText, 0, 3);
    ctx.restore();

    // Dwa boxy z wynikami
    const colsY = stampY + (isStory ? 110 : 84);
    const colGap = 28;
    const colW = (boxInnerW - colGap) / 2;
    const colH = isStory ? 260 : 210;

    const drawScoreBox = (bx, nick, score, count, timeMs, isWinner) => {
      drawBrutalBox(
        ctx,
        bx,
        colsY,
        colW,
        colH,
        isWinner ? "#e8f7ee" : COLORS.white,
        COLORS.ink,
        8,
        5,
      );
      ctx.fillStyle = isWinner ? COLORS.green : COLORS.muted;
      ctx.font = `700 26px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const nSize = fitText(ctx, nick, colW - 36, '"Space Mono", monospace', 28, 18, 700);
      ctx.font = `700 ${nSize}px "Space Mono", monospace`;
      ctx.fillText(nick, bx + colW / 2, colsY + 46);

      ctx.fillStyle = COLORS.ink;
      ctx.font = `400 ${isStory ? 96 : 78}px "Jersey", monospace`;
      ctx.fillText(`${score}/${count}`, bx + colW / 2, colsY + colH / 2 + 4);

      ctx.fillStyle = COLORS.muted;
      ctx.font = `700 28px "Space Mono", monospace`;
      ctx.fillText(formatTimeSec(timeMs), bx + colW / 2, colsY + colH - 42);
    };

    drawScoreBox(
      pad + 48,
      player.nick,
      player.score,
      player.count,
      player.totalTimeMs,
      comparison.winner === "player",
    );
    drawScoreBox(
      pad + 48 + colW + colGap,
      rival.nick,
      rival.score,
      rival.count,
      rival.totalTimeMs,
      comparison.winner === "rival",
    );

    // Paski postępu dla obu graczy (bez treści pytań!)
    const rowY1 = colsY + colH + (isStory ? 116 : 82);
    const tileH = player.count > 12 ? 42 : isStory ? 64 : 52;
    drawProgressRow(ctx, {
      x: pad + 48,
      y: rowY1,
      w: boxInnerW,
      h: tileH,
      count: player.count,
      mask: player.answersMask,
      label: `${player.nick.toUpperCase()} — PYTANIA`,
      gap: player.count > 12 ? 6 : 10,
    });

    const rowY2 = rowY1 + tileH + (isStory ? 84 : 64);
    drawProgressRow(ctx, {
      x: pad + 48,
      y: rowY2,
      w: boxInnerW,
      h: tileH,
      count: rival.count,
      mask: rival.answersMask,
      label: `${rival.nick.toUpperCase()} — PYTANIA`,
      gap: rival.count > 12 ? 6 : 10,
    });
  } else {
    // --- TRYB SOLO WYZWANIE ---
    const nickY = badgeY + (isStory ? 168 : 132);
    ctx.fillStyle = COLORS.muted;
    ctx.font = `700 32px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(player.nick.toUpperCase(), cx, nickY);

    const scoreY = nickY + (isStory ? 190 : 148);
    const mainScore = `${player.score}/${player.count}`;
    ctx.fillStyle = COLORS.ink;
    ctx.font = `400 ${isStory ? 260 : 210}px "Jersey", monospace`;
    ctx.fillText(mainScore, cx, scoreY);

    // Pigułka czasu: "9/10 • 42,3s"
    const timeBadgeText = `${player.score}/${player.count} • ${formatTimeSec(player.totalTimeMs)}`;
    const tbY = scoreY + (isStory ? 164 : 132);
    ctx.font = `700 44px "Space Mono", monospace`;
    const tbW = Math.min(boxInnerW, ctx.measureText(timeBadgeText).width + 72);
    drawBrutalBox(ctx, cx - tbW / 2, tbY - 40, tbW, 80, COLORS.mustard, COLORS.ink, 8, 5);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(timeBadgeText, cx, tbY + 2);

    // Średnia na pytanie
    const avgMs = player.count ? Math.round(player.totalTimeMs / player.count) : 0;
    ctx.fillStyle = COLORS.muted;
    ctx.font = `700 28px "Space Mono", monospace`;
    ctx.fillText(`Średnio ${formatTimeSec(avgMs)} / pytanie`, cx, tbY + (isStory ? 96 : 82));

    // Pasek kafelków pytań (bez treści!)
    const rowY = tbY + (isStory ? 210 : 168);
    const tileH = player.count > 12 ? 54 : isStory ? 84 : 72;
    drawProgressRow(ctx, {
      x: pad + 48,
      y: rowY,
      w: boxInnerW,
      h: tileH,
      count: player.count,
      mask: player.answersMask,
      label: `PRZEBIEG RUNDY (${player.count} PYTAŃ)`,
      gap: player.count > 12 ? 6 : 12,
    });
  }

  // Stopka wewnątrz karty: zasada bez logowania
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 24px "Space Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillText("Matura 2027 • Egzamin ósmoklasisty • Bez konta", cx, cardTop + cardH - 40);

  // 4. Dolne CTA pod kartą (wysoki kontrast na ciemnym tle)
  const ctaTop = cardTop + cardH + (isStory ? 110 : 66);
  ctx.fillStyle = COLORS.paper;
  const ctaSize = fitText(
    ctx,
    "Pobijesz mnie bez logowania?",
    innerW,
    '"Bungee", "Space Mono", monospace',
    isStory ? 44 : 38,
    24,
    400,
  );
  ctx.font = `400 ${ctaSize}px "Bungee", "Space Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("Pobijesz mnie bez logowania?", cx, ctaTop);

  ctx.fillStyle = COLORS.mustard;
  ctx.font = `700 ${isStory ? 34 : 30}px "Space Mono", monospace`;
  ctx.fillText("Link w bio / wiadomości • umiesie.pl", cx, ctaTop + (isStory ? 82 : 66));

  return canvas;
}

/**
 * Generuje i pobiera kartę wyniku jako plik PNG (z fallbackiem toDataURL).
 */
export async function downloadDuelCardPng(options) {
  const canvas = await renderDuelCardCanvas(options);
  const safeSlug = String(options.categoryId || "wynik").replace(/[^a-z0-9-]+/gi, "-");
  const suffix = options.format === "feed" ? "post" : "story";
  const fileName = `umiesie-pojedynek-${safeSlug}-${suffix}.png`;

  return new Promise((resolve) => {
    const triggerDownload = (href, revokeAfter = false) => {
      const a = document.createElement("a");
      a.href = href;
      a.download = fileName;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revokeAfter) {
        setTimeout(() => URL.revokeObjectURL(href), 2000);
      }
      resolve(fileName);
    };

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          triggerDownload(url, true);
        } else {
          triggerDownload(canvas.toDataURL("image/png"), false);
        }
      }, "image/png");
    } else {
      triggerDownload(canvas.toDataURL("image/png"), false);
    }
  });
}
