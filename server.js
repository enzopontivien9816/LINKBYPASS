
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(__dirname));

app.post("/api/resolve", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        error: "Lien manquant."
      });
    }

    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({
        error: "Lien non autorisé."
      });
    }

    // Résolution des redirections classiques uniquement.
    // Les protections et vérifications des plateformes
    // ne sont pas contournées.
    const response = await fetch(parsed.href, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(10000)
    });

    const destination = response.url;

    res.json({
      success: true,
      url: destination
    });

  } catch (error) {
    res.status(400).json({
      error: "Impossible de résoudre ce lien."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("LINKBYPASS lancé sur le port " + PORT);
});
