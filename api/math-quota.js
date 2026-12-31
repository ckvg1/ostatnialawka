import { handleMathQuota } from "../math-grader.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Metoda niedozwolona." });
  }
  const result = await handleMathQuota(req, req.query?.taskId);
  return res.status(result.status).json(result.body);
}
