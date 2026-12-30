
export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return Response.json(
        { error: "Only POST requests allowed" },
        { status: 405 }
      );
    }

    try {
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        return Response.json(
          { error: "OPENAI_API_KEY is missing in Vercel" },
          { status: 500 }
        );
      }

      const body = await request.json();
      const message = body.message;

      if (!message) {
        return Response.json(
          { error: "Message is required" },
          { status: 400 }
        );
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
                content: "You are JARVIS, a helpful Hindi and English voice assistant. Reply in the user's language."
              },
              { role: "user", content: message }
            ]
          })
        }
      );

      const data = await result.json();

      if (!result.ok) {
        return Response.json(
          { error: data.error?.message || "OpenAI request failed" },
          { status: result.status }
        );
      }

      return Response.json({
        reply: data.choices[0].message.content
      });

    } catch (error) {
      console.error("JARVIS API ERROR:", error);

      return Response.json(
        { error: error.message || "Internal server error" },
        { status: 500 }
      );
    }
  }
};
