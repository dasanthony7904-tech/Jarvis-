
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed"
    });
  }

  try {
    const key = process.env.OPENAI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "OPENAI_API_KEY is missing in Vercel"
      });
    }

    let body = req.body;

    if (typeof body === "string") {
      body = JSON.parse(body);
    }

    const messages = Array.isArray(body?.messages)
      ? body.messages
      : body?.message
        ? [{ role: "user", content: body.message }]
        : [];

    if (!messages.length) {
      return res.status(400).json({
        error: "Please enter a message"
      });
    }

    const safeMessages = messages
      .filter(m =>
        ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string"
      )
      .slice(-12);

    if (!safeMessages.length ||
        safeMessages[safeMessages.length - 1].role !== "user") {
      return res.status(400).json({
        error: "Invalid conversation"
      });
    }

    const apiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${key}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are J.A.R.V.I.S., a sophisticated personal AI assistant. Speak naturally, intelligently and concisely. Reply in the language used by the user, Hindi or English. Never claim to have performed a phone action unless it was actually performed."
            },
            ...safeMessages
          ]
        })
      }
    );

    const raw = await apiResponse.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("OpenAI returned an invalid response");
    }

    if (!apiResponse.ok) {
      return res.status(apiResponse.status).json({
        error: data.error?.message || "OpenAI request failed"
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("AI response was empty");
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("JARVIS BACKEND ERROR:", error);

    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
}
