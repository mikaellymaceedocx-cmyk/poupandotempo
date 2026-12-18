// Servidor (Vercel): gera foto do produto com IA dentro do aplicativo.
// A chave fica nas variaveis de ambiente da Vercel: GEMINI_API_KEY
// Nunca coloque a chave no codigo nem mande pelo chat.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false, mensagem: "Use o botão gerar foto." });
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) {
    return res.status(503).json({
      ok: false,
      mensagem: "A IA de foto ainda não foi ligada. Falta colocar a chave GEMINI_API_KEY nas variáveis de ambiente da Vercel.",
    });
  }
  try {
    const { foto, nome, cenario } = req.body || {};
    if (!foto) return res.status(400).json({ ok: false, mensagem: "Escolha a foto do produto primeiro." });
    const base64 = String(foto).split(",").pop();
    const prompt =
      "Crie uma foto publicitária realista vertical 9:16 do produto da imagem (" + (nome || "produto") + ") " +
      "em um cenário de " + (cenario || "ambiente bonito") + ". Mantenha o produto exatamente igual: mesma cor, " +
      "formato e detalhes. Deixe espaço livre na parte de baixo para o preço. Sem texto, sem letras, sem marca d'água.";
    const resposta = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=" + chave,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: base64 } }] }],
        }),
      }
    );
    const dados = await resposta.json().catch(() => ({}));
    const partes = dados.candidates?.[0]?.content?.parts || [];
    const imagem = partes.find((p) => p.inlineData || p.inline_data);
    const dadosImagem = imagem?.inlineData?.data || imagem?.inline_data?.data;
    if (!dadosImagem) return res.status(502).json({ ok: false, mensagem: "A IA não devolveu a foto agora. Tente de novo." });
    return res.status(200).json({ ok: true, imagem: "data:image/png;base64," + dadosImagem });
  } catch {
    return res.status(502).json({ ok: false, mensagem: "Não foi possível gerar a foto agora. Tente de novo em alguns minutos." });
  }
};