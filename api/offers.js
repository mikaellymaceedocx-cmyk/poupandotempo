const crypto = require("crypto");

// Servidor (Vercel): busca ofertas na Shopee Affiliate Open API.
// Nesta primeira versão, App ID e Secret vêm das variáveis de ambiente
// do servidor. Na versão paga multiusuário, cada cliente terá suas
// credenciais protegidas no banco de dados do servidor.

const API_URL = "https://open-api.affiliate.shopee.com.br/graphql";

module.exports = async (req, res) => {
  const appId = process.env.SHOPEE_APP_ID;
  const secret = process.env.SHOPEE_SECRET;

  if (!appId || !secret) {
    return res.status(503).json({
      ok: false,
      mensagem:
        "A API da Shopee ainda não foi conectada no servidor. Configure SHOPEE_APP_ID e SHOPEE_SECRET nas variáveis de ambiente da Vercel.",
    });
  }

  const keyword = String((req.query && req.query.keyword) || "").slice(0, 80).trim();

  async function tentar(termo) {
    const argumentos = ["limit: 50"];
    if (termo) argumentos.push("keyword: " + JSON.stringify(termo));
    const payload = JSON.stringify({
      query:
        "query { productOfferV2(" + argumentos.join(", ") + ") { " +
        "nodes { itemId shopId productName imageUrl priceMin priceMax shopName productLink offerLink commissionRate sales ratingStar } " +
        "pageInfo { page limit hasNextPage } } }",
    });
    const timestamp = Math.floor(Date.now() / 1000);
    const assinatura = crypto.createHash("sha256")
      .update(String(appId) + timestamp + payload + String(secret)).digest("hex");
    const resposta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "SHA256 Credential=" + appId + ", Timestamp=" + timestamp + ", Signature=" + assinatura,
      },
      body: payload,
    });
    const dados = await resposta.json().catch(() => ({}));
    return { resposta, dados };
  }

  try {
    let { resposta, dados } = await tentar(keyword);
    // Alguns nichos com várias palavras são recusados: tenta a primeira palavra e depois sem termo.
    if ((!resposta.ok || dados.errors) && keyword.includes(" ")) {
      ({ resposta, dados } = await tentar(keyword.split(/\s+/)[0]));
    }
    if ((!resposta.ok || dados.errors) && keyword) {
      ({ resposta, dados } = await tentar(""));
    }

    if (!resposta.ok || dados.errors) {
      const detalhe = (dados.errors && dados.errors[0] && dados.errors[0].message) || "";
      let mensagem = "A Shopee recusou a busca. Confira a conexão da API.";
      if (String(detalhe).includes("10035")) mensagem = "Sua conta ainda não tem acesso liberado à Open API da Shopee.";
      else if (String(detalhe).includes("10020")) mensagem = "App ID ou Secret incorreto no servidor.";
      else if (detalhe) mensagem += " Detalhe: " + detalhe;
      return res.status(401).json({ ok: false, mensagem });
    }

    const nodes =
      (dados.data && dados.data.productOfferV2 && dados.data.productOfferV2.nodes) || [];

    const produtos = nodes.map((item) => {
      const taxa = Number(item.commissionRate || 0);
      return {
        itemId: item.itemId,
        shopId: item.shopId,
        nome: item.productName || "Produto sem nome",
        imagem: item.imageUrl || "",
        preco: Number(item.priceMin || item.priceMax || 0),
        // A API pode devolver a taxa como fração (0.14) ou percentual (14).
        comissao: taxa > 0 && taxa <= 1 ? Math.round(taxa * 100) : Math.round(taxa),
        vendas: Number(item.sales || 0),
        avaliacao: Number(item.ratingStar || 0),
        loja: item.shopName || "",
        link: item.offerLink || item.productLink || "",
      };
    });

    return res.status(200).json({ ok: true, produtos });
  } catch {
    return res.status(502).json({
      ok: false,
      mensagem: "Não foi possível falar com a Shopee agora. Tente de novo em alguns minutos.",
    });
  }
};