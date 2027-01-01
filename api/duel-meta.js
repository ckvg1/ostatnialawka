import { decodeDuelPayload, getDuelCategory } from "../duel-core.js";
import { SITE_URL, getDuelPreviewSeo, injectSeoIntoHtml } from "../seo-config.js";
import { INDEX_HTML } from "./_index-shell.js";

export default async function handler(req, res) {
  const rawDuel = typeof req.query?.duel === "string" ? req.query.duel : "";
  const decoded = rawDuel ? decodeDuelPayload(rawDuel) : { ok: false };
  const duelData = decoded.ok ? decoded.data : null;
  const categoryLabel = duelData ? getDuelCategory(duelData.categoryId)?.label || duelData.categoryId : "";
  const seo = getDuelPreviewSeo({ duelData, categoryLabel });
  const ogUrl = rawDuel ? `${SITE_URL}/?duel=${encodeURIComponent(rawDuel)}` : `${SITE_URL}/pojedynek/`;
  const html = injectSeoIntoHtml(INDEX_HTML, seo, ogUrl);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(200).send(html);
}
