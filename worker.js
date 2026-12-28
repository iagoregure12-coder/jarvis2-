export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return Response.json(
        { error: "Ruta no encontrada" },
        { status: 404 }
      );
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Método no permitido" },
        { status: 405 }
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

      const result = await env.AI.run(
        "@cf/google/gemma-4-26b-a4b-it",
        {
          messages: [
            {
              role: "system",
              content: "Eres JARVIS, un asistente personal inteligente. Habla siempre en español, con educación, claridad y personalidad tecnológica. Responde de forma natural y breve."
            },
            {
              role: "user",
              content: message
            }
          ],
          max_completion_tokens: 250,
          temperature: 0.6
        }
      );

      const reply = result.choices?.[0]?.message?.content;

      if (!reply) {
        throw new Error("Respuesta vacía");
      }

      return Response.json({ reply });

   } catch (error) {
  console.error("Error de JARVIS:", error);

  return Response.json(
    { error: "No he podido generar una respuesta. Inténtalo de nuevo." },
    { status: 500 }
  );
}
      return Response.json(
        { error: "No he podido generar una respuesta. Inténtalo de nuevo." },
        { status: 500 }
      );
    }
  }
};
