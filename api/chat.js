
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests allowed"
    });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "OPENAI_API_KEY missing in Vercel"
      });
    }

    const message = req.body?.message;

    if (!message) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const result = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are JARVIS. Reply in Hindi or English according to the user's language."
            },
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await result.json();

    if (!result.ok) {
      return res.status(result.status).json({
        error: data.error?.message || "OpenAI API error"
      });
    }

    return res.status(200).json({
      reply: data.choices[0].message.content
    });

  } catch (error) {
    console.error("JARVIS ERROR:", error);

    return res.status(500).json({
      error: error.message
    });
  }
}

