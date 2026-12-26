import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";
const publicDir = path.join(__dirname, "public");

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
