import express from "express";

const missing = ["MONGODB_URI", "SMTP_USER", "SMTP_PASS"].filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing ${missing.join(", ")}. Copy .env.example to .env and fill it in.`);
  process.exit(1);
}

// Imported after the check above, because both read the environment on load.
const { saveMessage, markEmails, pingDb, closeDb } = await import("./db.js");
const { sendNotification, sendThankYou, verifyMail } = await import("./mail.js");
const { validateContact } = await import("./validate.js");
const { createLimiter } = await import("./limits.js");

const PORT = Number(process.env.PORT) || 4000;
const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3100"
)
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""));
const OWNER_EMAIL = process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER;
const MIN_FILL_MS = 3000;
const HOUR = 60 * 60 * 1000;

const tooManyFromIp = createLimiter(5, 10 * 60 * 1000);
const thankedRecently = createLimiter(1, HOUR);
const tooManyThankYous = createLimiter(20, HOUR);

const app = express();
app.disable("x-powered-by");

app.get("/health", async (_req, res) => {
  try {
    await pingDb();
    res.json({ ok: true });
  } catch (err) {
    console.error("[health] MongoDB:", err.message);
    res.status(503).json({ ok: false });
  }
});

app.post("/api/contact", express.text({ type: () => true, limit: "16kb" }), async (req, res) => {
  res.set("Cache-Control", "no-store");
  const fail = (status, message, extra) => res.status(status).json({ ok: false, message, ...extra });

  const origin = req.get("origin");
  if (origin && !ALLOWED_ORIGINS.includes(origin)) return fail(403, "Forbidden.");

  const ip = req.get("x-forwarded-for")?.split(",")[0]?.trim() || req.socket.remoteAddress;
  if (tooManyFromIp(ip)) {
    return fail(429, "Too many messages. Please try again in a few minutes.");
  }

  let raw;
  try {
    raw = JSON.parse(req.body);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("not an object");
  } catch {
    return fail(400, "Invalid request.");
  }

  // Bot traps: pretend it worked.
  const startedAt = Number(raw.startedAt);
  const tooFast = !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS;
  if ((typeof raw.website === "string" && raw.website !== "") || tooFast) {
    return res.json({ ok: true });
  }

  const result = validateContact(raw);
  if (!result.ok) return fail(422, "Please check the form.", { errors: result.errors });
  const { data } = result;

  let id = null;
  try {
    id = await saveMessage(data);
  } catch (err) {
    console.error("[contact] could not save to MongoDB:", err.message);
  }

  let notified = false;
  try {
    await sendNotification(data);
    notified = true;
  } catch (err) {
    console.error("[contact] could not send the notification email:", err.message);
  }

  if (!id && !notified) {
    return fail(502, `Couldn't send your message. Please email ${OWNER_EMAIL} directly.`);
  }
  // Everything is sent before responding: serverless hosts can pause right after.
  let thankYou = false;
  if (!thankedRecently(data.email.toLowerCase()) && !tooManyThankYous("all")) {
    try {
      await sendThankYou(data);
      thankYou = true;
    } catch (err) {
      console.error("[contact] could not send the thank-you email:", err.message);
    }
  }
  if (id) {
    try {
      await markEmails(id, { notification: notified, thankYou });
    } catch (err) {
      console.error("[contact] could not update the saved message:", err.message);
    }
  }
  res.json({ ok: true });
});

app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.too.large") {
    return res.status(413).json({ ok: false, message: "Message too large." });
  }
  console.error("[server]", err);
  res.status(500).json({ ok: false, message: "Something went wrong. Please try again." });
});

// Vercel imports the app and serves it itself; everywhere else we listen on a port.
export default app;

if (!process.env.VERCEL) {
  const server = app.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`Backend listening on http://localhost:${PORT}`);
    pingDb()
      .then(() => console.log("MongoDB: connected"))
      .catch((e) => console.error("MongoDB: connection failed -", e.message));
    verifyMail()
      .then(() => console.log("SMTP: login ok"))
      .catch((e) => console.error("SMTP: login failed -", e.message));
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => {
      server.close();
      closeDb().finally(() => process.exit(0));
    });
  }
}
