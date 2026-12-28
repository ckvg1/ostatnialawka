import { handleEmailQuota } from "../essay-grader.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Metoda niedozwolona." });
  }
  const result = await handleEmailQuota(req, req.query?.date, req.query?.level);
  return res.status(result.status).json(result.body);
}
