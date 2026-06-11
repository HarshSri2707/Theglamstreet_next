import express from "express";
import fetch from "node-fetch";

const app = express();

app.get("/sitemap.xml", async (req, res) => {
  try {
    const response = await fetch("https://cms.theglamstreet.in/api/sitemap.xml");
    const xml = await response.text();

    res.set("Content-Type", "application/xml");
    res.send(xml);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching sitemap");
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});