import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  handleEssayQuota,
  handleGradeEssay,
  handleConceptQuota,
  handleGradeConcept,
} from "./essay-grader.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";
const publicDir = path.join(__dirname, "public");

app.disable("x-powered-by");
app.set("trust proxy", 1);

// Podstawowe nagłówki bezpieczeństwa (bez X-Frame-Options, żeby działał podgląd w iframe)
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
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data:",
      "connect-src 'self' https://vylogarnwfjresndekej.supabase.co wss://vylogarnwfjresndekej.supabase.co",
      "form-action 'self'",
    ].join("; "),
  );
  next();
});

app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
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

// Return JSON 404 for unknown API paths
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Nie znaleziono endpointu." });
});

app.use(express.static(publicDir, { dotfiles: "ignore" }));

// Fallback to main index.html for unmatched GET routes
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.includes(".")) {
    return res.sendFile(path.join(publicDir, "index.html"));
  }
  next();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
