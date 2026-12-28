export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return new Response("JARVIS API activa");
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Método no permitido" },
        { status: 405 }
      );
    }

    if (!env.OPENAI_API_KEY) {
      return Response.json(
        { error: "Falta configurar la clave de IA" },
        { status: 500 }
      );
    }

    try {
      const body = await request.json();
      const message = String(body.message || "").trim();

      if (!message || message.length > 1000) {
        return Response.json(
          { error: "Mensaje vacío o demasiado largo" },
          { status: 400 }
        );
      }

      const response = await fetch(
        "https://api.openai.com/v1/responses",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`
          },
          body: JSON.stringify({
            model: "gpt-6.3-astra",
            instructions:
              "Eres JARVIS, un asistente personal inteligente. Habla siempre en español, con educación, claridad y personalidad tecnológica. Responde de forma natural y breve.",
            input: message,
            max_output_tokens: 300
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Response.json(
          { error: "No se pudo conectar con la inteligencia artificial" },
          { status: 502 }
        );
      }

      const reply = (data.output || [])
        .filter(item => item.type === "message")
        .flatMap(item => item.content || [])
        .filter(part => part.type === "output_text")
        .map(part => part.text)
        .join("\n");

      return Response.json({ reply });

    } catch (error) {
      return Response.json(
        { error: "Error al procesar el mensaje" },
        { status: 500 }
      );
    }
  }
};
