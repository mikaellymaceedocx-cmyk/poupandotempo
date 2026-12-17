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
        "nodes { itemId shopId productName imageUrl priceMin priceMax priceDiscountRate shopName productLink offerLink commissionRate sales ratingStar } " +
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

  // Cada nicho busca vários produtos diferentes e mistura tudo,
  // para não aparecer só talher, só um tipo de coisa.
  const variacoes = {
    "utilidades cozinha": ["organizador cozinha", "pote hermetico", "fatiador legumes", "escorredor louca", "forma gelo", "dispenser sabao"],
    "organizador casa": ["caixa organizadora", "organizador gaveta", "prateleira banheiro", "cabide organizador", "cesto roupa"],
    "decoracao casa": ["quadro decorativo", "luminaria", "cortina sala", "tapete sala", "vaso decorativo"],
    "enxoval bebe maternidade": ["bolsa maternidade", "kit enxoval bebe", "mamadeira", "fralda ecologica", "almofada amamentacao"],
    "brinquedo infantil": ["brinquedo educativo", "pelucia", "carrinho brinquedo", "blocos montar", "boneca"],
    "pet cachorro gato": ["comedouro pet", "cama pet", "brinquedo cachorro", "arranhador gato", "bebedouro pet"],
    "limpeza casa": ["mop giratorio", "esponja magica", "dispenser detergente", "rodo magico", "aspirador portatil"],
    "ferramentas casa": ["furadeira", "kit ferramentas", "trena laser", "chave fenda eletrica", "lanterna recarregavel"],
    "beleza maquiagem": ["batom", "base maquiagem", "mascara cilios", "paleta sombra", "pincel maquiagem"],
    "skincare cuidado pele": ["serum facial", "protetor solar", "hidratante facial", "mascara facial", "sabonete facial"],
    "cabelo": ["escova secadora", "chapinha cabelo", "oleo capilar", "mascara capilar", "secador cabelo"],
    "moda feminina": ["vestido feminino", "blusa feminina", "conjunto feminino", "saia longa", "macacao feminino"],
    "moda masculina": ["camiseta masculina", "bermuda masculina", "calca jeans masculina", "moletom masculino", "camisa social masculina"],
    "calcado tenis": ["tenis feminino", "tenis masculino", "sandalia feminina", "chinelo slide", "bota feminina"],
    "bolsa mochila": ["bolsa feminina", "mochila escolar", "bolsa transversal", "mochila viagem", "carteira feminina"],
    "relogio acessorio": ["relogio feminino", "relogio masculino", "colar feminino", "brinco", "oculos sol"],
    "celular acessorio": ["capa celular", "carregador celular", "fone bluetooth", "suporte celular", "pelicula celular"],
    "eletronico gadget": ["caixa som bluetooth", "smartwatch", "lampada inteligente", "mini projetor", "umidificador ar"],
    "informatica computador": ["teclado gamer", "mouse sem fio", "headset", "suporte notebook", "webcam"],
    "game gamer": ["controle ps5", "cadeira gamer", "teclado mecanico", "mouse gamer", "headset gamer"],
    "esporte fitness academia": ["legging academia", "garrafa termica", "elastico exercicio", "tapete yoga", "luva academia"],
    "saude bem estar": ["massageador eletrico", "termometro digital", "balanca digital", "almofada ortopedica", "oximetro"],
    "papelaria escritorio": ["caderno", "caneta colorida", "organizador mesa", "planner", "estojo escolar"],
    "automotivo carro moto": ["suporte celular carro", "aspirador carro", "capa banco carro", "capacete moto", "organizador porta malas"],
    "jardim planta": ["vaso planta", "kit jardinagem", "regador planta", "suporte planta", "semente horta"],
    "viagem mala": ["mala viagem", "organizador mala", "necessaire viagem", "almofada pescoco", "mochila viagem"],
  };
  const termos = variacoes[keyword] || (keyword ? [keyword] : [""]);

  try {
    let resposta, dados;
    const todos = [];
    for (const termo of termos) {
      const r = await tentar(termo);
      resposta = r.resposta; dados = r.dados;
      const nodes = (dados.data && dados.data.productOfferV2 && dados.data.productOfferV2.nodes) || [];
      todos.push(...nodes);
    }
    if (todos.length) {
      dados = { data: { productOfferV2: { nodes: [...new Map(todos.map((n) => [n.itemId, n])).values()] } } };
      resposta = { ok: true };
    }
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
      const taxa = Number(item.commissionRate ||0);const 
precoAtual = Number(item.priceMin || item.priceMax || 0);
      const desconto = Number(item.priceDiscountRate || 0);
      const precoOriginal = desconto > 0 && desconto < 100 ? precoAtual / (1 - desconto / 100) : 0;
      return {desconto: Math.round(desconto),
        precoOriginal: Math.round(precoOriginal * 100) / 100,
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