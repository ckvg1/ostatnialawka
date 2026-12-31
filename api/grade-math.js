import { handleGradeMath } from "../math-grader.js";

const MAX_BODY_BYTES = 1_572_864; // 1.5 MB for compressed JPEG canvas image + JSON wrapper

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Metoda niedozwolona." });
  }
  const rawContentType = String(req.headers?.["content-type"] || "").toLowerCase();
  if (!rawContentType.includes("application/json")) {
    return res.status(415).json({ error: "Wymagany nagłówek Content-Type: application/json." });
  }
  let body = req.body;
  if (typeof body === "string") {
    if (body.length > MAX_BODY_BYTES) {
      return res.status(413).json({ error: "Obraz z brudnopisu jest zbyt duży." });
    }
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Nieprawidłowy format JSON." });
    }
  } else if (body && typeof body === "object" && JSON.stringify(body).length > MAX_BODY_BYTES) {
    return res.status(413).json({ error: "Obraz z brudnopisu jest zbyt duży." });
  }
  const result = await handleGradeMath(req, body);
  return res.status(result.status).json(result.body);
}
