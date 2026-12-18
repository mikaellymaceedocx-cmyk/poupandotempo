// Servidor (Vercel): gera a foto do produto com IA (Gemini).
// A chave fica so na Vercel, em GEMINI_API_KEY. Nunca no aplicativo,
// nunca no chat. Cada foto gerada custa cerca de US$ 0,034 (1K),
// por isso o aplicativo trabalha com creditos por cliente.
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, mensagem: "Use o botao gerar foto no aplicativo." });
  }
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) {
    return res.status(503).json({
      ok: false,
      mensagem: "A IA de foto ainda nao foi ligada no servidor. Falta a variavel GEMINI_API_KEY na Vercel.",
    });
  }
  try {
    const { foto, nome, cenario } = req.body || {};
    const partes = String(foto || "").match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
    if (!partes) {
      return res.status(400).json({ ok: false, mensagem: "Escolha uma foto do produto (JPG, PNG ou WebP) e tente de novo." });
    }
    if (partes[2].length > 4000000) {
      return res.status(413).json({ ok: false, mensagem: "Essa foto esta muito pesada. Tire um print dela ou escolha uma foto menor." });
    }
    const produto = String(nome || "produto").slice(0, 120);
    const onde = String(cenario || "fundo limpo de estudio").slice(0, 80);
    const pedido =
      "Coloque exatamente este produto (" + produto + ") em um cenario real de " + onde + ", " +
      "como foto de anuncio para Stories, vertical 9:16, luz bonita e natural. " +
      "Mantenha o produto igualzinho: mesma cor, mesmo formato, mesmos detalhes e mesma marca. " +
      "Nao adicione texto, preco, logo nem pessoas. Mostre uma unica foto do produto no cenario.";
    const modelo = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3";
    const resposta = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + modelo + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
        body: JSON.stringify({
          contents: [{ parts: [
            { inlineData: { mimeType: partes[1], data: partes[2] } },
            { text: pedido },
          ] }],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"],
            imageConfig: { aspectRatio: "9:16", imageSize: "1K" },
          },
        }),
      }
    );
    const dados = await resposta.json().catch(() => ({}));
    const pedacos = (dados.candidates && dados.candidates[0] &&
      dados.candidates[0].content && dados.candidates[0].content.parts) || [];
    const imagem = pedacos.map((p) => p.inlineData || p.inline_data).find((i) => i && i.data);
    if (!resposta.ok || !imagem) {
      const detalhe = (dados.error && dados.error.message) || "";
      return res.status(502).json({
        ok: false,
        mensagem: "A IA nao conseguiu gerar agora. Tente de novo." + (detalhe ? " Detalhe: " + detalhe : ""),
      });
    }
    const tipo = imagem.mimeType || imagem.mime_type || "image/png";
    return res.status(200).json({ ok: true, imagem: "data:" + tipo + ";base64," + imagem.data });
  } catch {
    return res.status(502).json({ ok: false, mensagem: "Nao foi possivel falar com a IA agora. Tente de novo em alguns minutos." });
  }
};