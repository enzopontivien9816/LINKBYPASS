
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(__dirname));

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "online" });
});

app.post("/api/resolve", async (req, res) => {
  try {
    const { url } = req.body || {};

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        error: "Colle un lien valide."
      });
    }

    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({
        error: "Protocole non autorisé."
      });
    }

    const response = await fetch(parsed.href, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10000)
    });

    res.json({
      success: true,
      url: response.url
    });

  } catch (error) {
    res.status(400).json({
      error: "Impossible de résoudre ce lien.",
      details: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("LINKBYPASS ONLINE - PORT " + PORT);
});
