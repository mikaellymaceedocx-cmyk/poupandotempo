const crypto = require("crypto");

// Função de servidor (Vercel). Ela valida App ID + Secret na Shopee
// sem guardar o Secret e sem mostrar o Secret em nenhum log.

const HOST_PERMITIDO = "open-api.affiliate.shopee.com.br";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, mensagem: "Método não permitido." });
  }

  const { appId, secret, apiUrl } = req.body || {};

  if (!appId || !secret || !apiUrl) {
    return res.status(400).json({
      ok: false,
      mensagem: "Preencha App ID, Secret e URL da API.",
    });
  }

  let url;
  try {
    url = new URL(apiUrl);
  } catch {
    return res.status(400).json({ ok: false, mensagem: "URL da API inválida." });
  }

  if (url.protocol !== "https:" || url.hostname !== HOST_PERMITIDO) {
    return res.status(400).json({
      ok: false,
      mensagem: "Use a URL oficial da Shopee Affiliate Open API.",
    });
  }

  const payload = JSON.stringify({
    query:
      "query { productOfferV2(limit: 1) { nodes { itemId productName } pageInfo { page limit hasNextPage } } }",
  });

  const timestamp = Math.floor(Date.now() / 1000);
  const assinatura = crypto
    .createHash("sha256")
    .update(String(appId) + timestamp + payload + String(secret))
    .digest("hex");

  try {
    const resposta = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "SHA256 Credential=" + appId +
          ", Timestamp=" + timestamp +
          ", Signature=" + assinatura,
      },
      body: payload,
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok || dados.errors) {
      const detalhe =
        (dados.errors && dados.errors[0] && dados.errors[0].message) || "";

      let mensagem = "A Shopee recusou a conexão. Confira o App ID e o Secret.";
      if (String(detalhe).includes("10035")) {
        mensagem =
          "Sua conta ainda não tem acesso liberado à Open API. Solicite a liberação no portal de afiliado da Shopee.";
      } else if (String(detalhe).includes("10020")) {
        mensagem =
          "Assinatura inválida. Copie o App ID e o Secret de novo, sem espaços no começo ou no fim.";
      }

      return res.status(401).json({ ok: false, mensagem });
    }

    return res.status(200).json({ ok: true, mensagem: "Conexão aprovada." });
  } catch {
    return res.status(502).json({
      ok: false,
      mensagem: "Não foi possível falar com a Shopee agora. Tente de novo em alguns minutos.",
    });
  }
};