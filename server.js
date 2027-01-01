import express from "express";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import {
  handleEssayQuota,
  handleGradeEssay,
  handleConceptQuota,
  handleGradeConcept,
  handleEmailQuota,
  handleGradeEmail,
} from "./essay-grader.js";
import { handleMathQuota, handleGradeMath } from "./math-grader.js";
import { decodeDuelPayload, getDuelCategory } from "./duel-core.js";
import {
  SITE_URL,
  getDuelPreviewSeo,
  getSeoForAppState,
  injectSeoIntoHtml,
} from "./seo-config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";
const publicDir = path.join(__dirname, "public");

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "script-src 'self' https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
      "connect-src 'self' https://vylogarnwfjresndekej.supabase.co wss://vylogarnwfjresndekej.supabase.co https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
      "manifest-src 'self'",
      "worker-src 'self'",
      "form-action 'self'",
    ].join("; "),
  );
  next();
});

// Lekka kompresja gzip dla zasobów tekstowych bez dodatkowych zależności.
app.use((req, res, next) => {
  if (req.method !== "GET" || !String(req.headers["accept-encoding"] || "").includes("gzip")) {
    return next();
  }
  const ext = path.extname(req.path).toLowerCase();
  const maybeCompressible = !ext || /\.(html|css|js|json|svg|xml|txt|webmanifest)$/.test(ext);
  if (!maybeCompressible || req.path.startsWith("/api/")) return next();

  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);
  const chunks = [];

  res.write = (chunk, encoding) => {
    if (res.headersSent) return origWrite(chunk, encoding);
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding || "utf8"));
    return true;
  };
  res.end = (chunk, encoding, cb) => {
    if (chunk) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding || "utf8"));
    }
    const ct = String(res.getHeader("Content-Type") || "");
    const compressible = /^(text\/|application\/javascript|application\/json|application\/xml|image\/svg\+xml|application\/manifest\+json)/.test(ct);
    const total = Buffer.concat(chunks);
    if (!res.headersSent && compressible && !res.getHeader("Content-Encoding") && total.length > 1024) {
      try {
        const gz = zlib.gzipSync(total, { level: 6 });
        res.setHeader("Content-Encoding", "gzip");
        res.setHeader("Vary", "Accept-Encoding");
        res.setHeader("Content-Length", String(gz.length));
        return origEnd(gz, undefined, cb);
      } catch {
        // wyślij bez kompresji
      }
    }
    return origEnd(total, undefined, cb);
  };
  next();
});

app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
// Scoped larger JSON limit exclusively for base64 scratchpad canvas uploads
app.post("/api/grade-math", express.json({ limit: "1.5mb" }), async (req, res) => {
  const result = await handleGradeMath(req, req.body);
  res.status(result.status).json(result.body);
});
app.use("/api", express.json({ limit: "16kb" }));

app.get("/api/essay-quota", async (req, res) => {
  const result = await handleEssayQuota(req, req.query?.date);
  res.status(result.status).json(result.body);
});

app.post("/api/grade-essay", async (req, res) => {
  const result = await handleGradeEssay(req, req.body);
  res.status(result.status).json(result.body);
});

app.get("/api/concept-quota", async (req, res) => {
  const result = await handleConceptQuota(req, req.query?.date);
  res.status(result.status).json(result.body);
});

app.post("/api/grade-concept", async (req, res) => {
  const result = await handleGradeConcept(req, req.body);
  res.status(result.status).json(result.body);
});

app.get("/api/email-quota", async (req, res) => {
  const result = await handleEmailQuota(req, req.query?.date, req.query?.level);
  res.status(result.status).json(result.body);
});

app.post("/api/grade-email", async (req, res) => {
  const result = await handleGradeEmail(req, req.body);
  res.status(result.status).json(result.body);
});

app.get("/api/math-quota", async (req, res) => {
  const result = await handleMathQuota(req, req.query?.taskId);
  res.status(result.status).json(result.body);
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Nie znaleziono endpointu." });
});

function readPublicIndexHtml() {
  const builtPath = path.join(publicDir, "index.html");
  const fallbackPath = path.join(__dirname, "index.html");
  try {
    return fs.readFileSync(fs.existsSync(builtPath) ? builtPath : fallbackPath, "utf8");
  } catch {
    return "";
  }
}

// Serwerowe wstrzykiwanie metadanych OG/Twitter dla linków ?duel=... oraz widoków z parametrami
// (boty Discorda, Messengera, WhatsAppa, Facebooka i X nie wykonują JavaScriptu).
app.get(["/", "/index.html", "/pojedynek", "/pojedynek/"], (req, res, next) => {
  const hasDuel = Object.prototype.hasOwnProperty.call(req.query, "duel");
  const hasAppParams =
    typeof req.query.exam === "string" ||
    typeof req.query.subject === "string" ||
    typeof req.query.tab === "string";

  if (!hasDuel && !hasAppParams) {
    return next();
  }

  const baseHtml = readPublicIndexHtml();
  if (!baseHtml) return next();

  let seo;
  let ogUrl = `${SITE_URL}/`;
  if (hasDuel) {
    const rawDuel = typeof req.query.duel === "string" ? req.query.duel : "";
    const decoded = rawDuel ? decodeDuelPayload(rawDuel) : { ok: false };
    const duelData = decoded.ok ? decoded.data : null;
    const categoryLabel = duelData
      ? getDuelCategory(duelData.categoryId)?.label || duelData.categoryId
      : "";
    seo = getDuelPreviewSeo({ duelData, categoryLabel });
    ogUrl = rawDuel ? `${SITE_URL}/?duel=${encodeURIComponent(rawDuel)}` : `${SITE_URL}/pojedynek/`;
  } else {
    seo = getSeoForAppState({
      exam: req.query.exam === "e8" ? "e8" : "matura",
      subject: typeof req.query.subject === "string" ? req.query.subject : "polski",
      tab: typeof req.query.tab === "string" ? req.query.tab : "game",
    });
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  return res.status(200).send(injectSeoIntoHtml(baseHtml, seo, ogUrl));
});

app.use(
  express.static(publicDir, {
    dotfiles: "ignore",
    setHeaders(res, filePath) {
      if (path.basename(filePath) === "sw.js") {
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        res.setHeader("Service-Worker-Allowed", "/");
      } else if (path.basename(filePath) === "site.webmanifest") {
        res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=3600");
      } else if (path.basename(filePath) === "llms.txt") {
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=3600");
      } else if (filePath.includes(`${path.sep}fonts${path.sep}`)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else if (/-[A-Za-z0-9]{8}\.js$/.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else if (/\.(png|svg|webp|webmanifest)$/.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=86400");
      } else if (/\.(css|js)$/.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      } else if (/\.html$/.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      }
    },
  }),
);

app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.includes(".")) {
    return res.sendFile(path.join(publicDir, "index.html"));
  }
  next();
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
