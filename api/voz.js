export default async function handler(req, res) {
  const texto = String(req.query.texto || "").slice(0, 200).trim();
  if (!texto) return res.status(400).json({ ok: false, mensagem: "Texto vazio." });
  try {
    const url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=pt-BR&q=" + encodeURIComponent(texto);
    const resposta = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!resposta.ok) throw new Error("voz indisponivel");
    const audio = Buffer.from(await resposta.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.status(200).send(audio);
  } catch {
    return res.status(502).json({ ok: false, mensagem: "Não foi possível gerar a voz agora." });
  }
}