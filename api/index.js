require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const PORT = process.env.PORT || 5000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function validateRecipients(recipients) {
  const unique = [...new Set(recipients)];
  return unique.filter((email) => EMAIL_REGEX.test(email));
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Brevo Campaign Running with Rich Text support",
  });
});

app.post("/campaign/send", async (req, res) => {
  try {
    const { subject, htmlContent, recipients } = req.body;

    if (!subject) return res.status(400).json({ error: "Subject is required" });
    if (!htmlContent)
      return res.status(400).json({ error: "htmlContent is required" });
    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ error: "Recipients array is required" });
    }

    if (!process.env.BREVO_API_KEY)
      return res.status(500).json({ error: "Missing BREVO_API_KEY" });
    if (!process.env.BREVO_SENDER_EMAIL)
      return res.status(500).json({ error: "Missing BREVO_SENDER_EMAIL" });
    if (!process.env.BREVO_REPLY_EMAIL)
      return res.status(500).json({ error: "Missing BREVO_REPLY_EMAIL" });

    const validRecipients = validateRecipients(recipients);

    const BATCH_SIZE = 50;
    const BATCH_DELAY_MS = 3000;

    let successCount = 0;
    let failedCount = 0;
    const failures = [];

    for (let i = 0; i < validRecipients.length; i += BATCH_SIZE) {
      const batch = validRecipients.slice(i, i + BATCH_SIZE);

      for (const recipient of batch) {
        try {
          const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              "api-key": process.env.BREVO_API_KEY,
            },
            body: JSON.stringify({
              sender: {
                name: "Roxan lab",
                email: process.env.BREVO_SENDER_EMAIL,
              },
              replyTo: {
                email: process.env.BREVO_REPLY_EMAIL,
              },
              to: [{ email: recipient }],
              subject: subject.trim(),
              htmlContent: htmlContent, // Passed explicitly as authored in the rich text editor
            }),
          });

          if (!response.ok) {
            const errorData = await response.text();
            failedCount++;
            failures.push({ recipient, error: errorData });
            continue;
          }

          successCount++;
        } catch (err) {
          failedCount++;
          failures.push({ recipient, error: err.message });
        }
      }

      if (i + BATCH_SIZE < validRecipients.length) {
        await sleep(BATCH_DELAY_MS);
      }
    }

    return res.json({
      success: true,
      totalRecipients: validRecipients.length,
      delivered: successCount,
      failed: failedCount,
      failures,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: error.message || "Internal server error" });
  }
});

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });
module.exports = app;
