import express from "express";
import { customAlphabet } from "nanoid";
import { addMinutes, isPast } from "date-fns";
import { Log } from "../Logging_Middleware/log.js"; // Note the required '.js' extension for local files

const PORT = process.env.PORT || 3000;
const HOSTNAME = `http://localhost:${PORT}`;
const LOGGER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIxMDAwMDE4ODA1QGRpdC5lZHUuaW4iLCJleHAiOjE3NTgzNTIxMTAsImlhdCI6MTc1ODM1MTIxMCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6ImY0YjUxNjJhLWYxY2QtNDhlNC04YjIwLTZhNWNhMGVjMDc5ZiIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImFiaGFzaCBrdW1hciBwYW5kZXkiLCJzdWIiOiJiY2UwZmRjNS0zMDE5LTQ0NDMtYTdhNy0zYzJjODFiYzhhN2EifSwiZW1haWwiOiIxMDAwMDE4ODA1QGRpdC5lZHUuaW4iLCJuYW1lIjoiYWJoYXNoIGt1bWFyIHBhbmRleSIsInJvbGxObyI6IjIyMDEwMjU4MSIsImFjY2Vzc0NvZGUiOiJTa21uZXciLCJjbGllbnRJRCI6ImJjZTBmZGM1LTMwMTktNDQ0My1hN2E3LTNjMmM4MWJjOGE3YSIsImNsaWVudFNlY3JldCI6IlRNc21tRHZBS1h3clpmWFIifQ.9EfjrecEiekSu_Q3DBG41xwCZf7ubkiJGxCd9MJEA5k";
const ALPHANUMERIC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const generateShortcode = customAlphabet(ALPHANUMERIC, 7);

const app = express();
app.use(express.json());

const urlStore = new Map();

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (err) {
    return false;
  }
};



app.post("/shorturls", async (req, res) => {
  await Log("backend", "info", "handler", "Received request to create short URL", LOGGER_TOKEN);
  const { url, validity, shortcode } = req.body;

  if (!url || !isValidUrl(url)) {
    await Log("backend", "error", "handler", "Invalid or missing URL in request", LOGGER_TOKEN);
    return res.status(400).json({ error: "A valid 'url' is required." });
  }

  let finalShortcode = shortcode;

  if (finalShortcode) {
    if (urlStore.has(finalShortcode)) {
      await Log("backend", "warn", "service", `Custom shortcode '${finalShortcode}' already exists.`, LOGGER_TOKEN);
      return res.status(409).json({ error: "This shortcode is already in use." });
    }
  } else {
    do {
      finalShortcode = generateShortcode();
    } while (urlStore.has(finalShortcode));
    await Log("backend", "info", "service", `Generated unique shortcode: ${finalShortcode}`, LOGGER_TOKEN);
  }

  const validityMinutes = parseInt(validity, 10) || 30;
  const createdAt = new Date();
  const expiresAt = addMinutes(createdAt, validityMinutes);

  const newEntry = {
    originalUrl: url,
    createdAt,
    expiresAt,
    clickCount: 0,
    clickDetails: [],
  };

  urlStore.set(finalShortcode, newEntry);
  await Log("backend", "info", "db", `Successfully stored shortcode '${finalShortcode}'`, LOGGER_TOKEN);

  res.status(201).json({
    shortLink: `${HOSTNAME}/${finalShortcode}`,
    expiry: expiresAt.toISOString(),
  });
});

app.get("/shorturls/:shortcode", async (req, res) => {
  const { shortcode } = req.params;
  await Log("backend", "info", "handler", `Request received for stats of '${shortcode}'`, LOGGER_TOKEN);
  
  const entry = urlStore.get(shortcode);

  if (!entry) {
    await Log("backend", "error", "handler", `Stats request failed: shortcode '${shortcode}' not found`, LOGGER_TOKEN);
    return res.status(404).json({ error: "Shortcode not found." });
  }

  await Log("backend", "info", "db", `Successfully retrieved stats for '${shortcode}'`, LOGGER_TOKEN);
  res.status(200).json({
    totalClicks: entry.clickCount,
    originalUrl: entry.originalUrl,
    creationDate: entry.createdAt.toISOString(),
    expiryDate: entry.expiresAt.toISOString(),
    detailedClicks: entry.clickDetails,
  });
});

app.get("/:shortcode", async (req, res) => {
  const { shortcode } = req.params;
  await Log("backend", "info", "handler", `Redirect request for shortcode '${shortcode}'`, LOGGER_TOKEN);
  
  const entry = urlStore.get(shortcode);

  if (!entry) {
    await Log("backend", "warn", "handler", `Redirect failed: shortcode '${shortcode}' not found`, LOGGER_TOKEN);
    return res.status(404).json({ error: "Short URL not found." });
  }

  if (isPast(entry.expiresAt)) {
    await Log("backend", "warn", "handler", `Redirect failed: shortcode '${shortcode}' has expired`, LOGGER_TOKEN);
    return res.status(410).json({ error: "This short URL has expired." });
  }

  entry.clickCount++;
  entry.clickDetails.push({
    timestamp: new Date().toISOString(),
    sourceReferrer: req.get("Referrer") || "Direct",
    geographicalLocation: req.ip,
  });
  await Log("backend", "info", "db", `Updated click count for '${shortcode}'`, LOGGER_TOKEN);

  await Log("backend", "info", "service", `Redirecting '${shortcode}' to its original URL`, LOGGER_TOKEN);
  res.redirect(302, entry.originalUrl);
});

app.listen(PORT, () => {
  Log("backend", "info", "service", `URL shortener service starting on port ${PORT}`, LOGGER_TOKEN);
  console.log(`🚀 Server is running at ${HOSTNAME}`);
});