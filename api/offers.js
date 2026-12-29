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

  let keyword = String((req.query && req.query.keyword) || "").slice(0, 300).trim();
  let itemImportado = "";
  if (/s\.shopee|shp\.ee/i.test(keyword)) {
    try {
      const abertura = await fetch(keyword, { redirect: "follow" });
      if (abertura.url) keyword = abertura.url;
    } catch {}
  }
  if (/shopee\.|s\.shopee|shp\.ee/i.test(keyword)) {
    const ids = keyword.match(/i\.(\d+)\.(\d+)/);
    if (ids) itemImportado = ids[2];
    const enderecoProduto = keyword;
    const caminho = keyword.split("?")[0].split("/").filter(Boolean).pop() || "";
    keyword = decodeURIComponent(caminho)
      .replace(/-i\.\d+\.\d+.*$/, "").replace(/[-_]+/g, " ").trim().slice(0, 80);
    const produtoNumerico = enderecoProduto.match(/product\/(\d+)\/(\d+)/);
    if (produtoNumerico) {
      itemImportado = produtoNumerico[2];
      try {
        const paginaProduto = await fetch(enderecoProduto, {
          redirect: "follow",
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        const html = await paginaProduto.text();
        const titulo = html.match(/property="og:title" content="([^"]+)"/) ||
          html.match(/<title>([^<]+)<\/title>/);
        keyword = titulo ? titulo[1].replace(/\|.*$/, "").trim().slice(0, 80) : "";
      } catch {
        keyword = "";
      }
    }
  } else {
    keyword = keyword.slice(0, 80);
  }

  async function tentar(termo, pagina, somenteVendedorSelecionado) {
    const argumentos = ["limit: 50", "page: " + (pagina || 1)];
    if (termo) argumentos.push("keyword: " + JSON.stringify(termo));
    // Qualidade do Clube: vendedor selecionado pela Shopee tem
    // menos chance de estar de ferias ou com estoque inativo.
    if (somenteVendedorSelecionado) argumentos.push("isKeySeller: true");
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

  const variacoes = {
    "utilidades cozinha": ["air fryer acessorio", "panela antiaderente", "jogo utensilios cozinha", "forma silicone", "cortador legumes", "processador alimentos", "garrafa termica", "jogo copos", "marmita termica", "organizador geladeira", "pote hermetico", "tabua corte", "kit facas", "acessorio confeitaria", "mesa posta", "acessorio churrasco"],
    "organizador casa": ["caixa organizadora", "organizador gaveta", "prateleira banheiro", "cabide organizador", "cesto roupa", "sapateira", "organizador geladeira", "gancho parede adesivo", "suporte papel higienico", "organizador maquiagem", "organizador guarda roupa", "organizador lavanderia", "dispenser sabao", "organizador sapatos"],
    "decoracao casa": ["jarro decorativo", "quadro decorativo", "espelho decorativo", "almofada sofa", "luminaria mesa", "cortina sala", "tapete sala", "planta artificial", "relogio parede", "vela aromatica", "bandeja decorativa", "abajur", "fita led", "nicho parede", "centro mesa decorativo", "fonte agua decorativa", "decoracao luxo", "puff decorativo"],
    "enxoval bebe maternidade": ["bolsa maternidade", "kit enxoval bebe", "mamadeira", "fralda ecologica", "almofada amamentacao", "carrinho bebe", "berco portatil", "cama montessoriana", "poltrona amamentacao", "roupinha recem nascido", "organizador fraldas", "banheira bebe", "cadeira alimentacao bebe", "tapete atividades bebe", "mobile berco", "trocador bebe"],
    "brinquedo infantil": ["brinquedo educativo", "pelucia", "carrinho brinquedo", "blocos montar", "boneca", "jogo tabuleiro infantil", "brinquedo sensorial", "livro infantil", "mochila escolar infantil", "kit pintura infantil", "lousa infantil", "brinquedo ar livre"],
    "pet cachorro gato": ["comedouro pet", "cama pet", "brinquedo cachorro", "arranhador gato", "bebedouro pet", "fonte agua pet", "coleira pet", "roupinha pet", "bolsa transporte pet", "tapete higienico pet", "caixa areia gato", "casinha pet"],
    "limpeza casa": ["mop giratorio", "esponja magica", "dispenser detergente", "rodo magico", "aspirador portatil", "escova limpeza eletrica", "limpa estofado", "organizador lavanderia", "dispenser sabao liquido", "vassoura eletrica"],
    "ferramentas casa": ["furadeira", "kit ferramentas", "trena laser", "chave fenda eletrica", "lanterna recarregavel", "parafusadeira", "nivel laser", "caixa ferramentas"],
    "beleza maquiagem": ["batom", "base maquiagem", "mascara cilios", "paleta sombra", "pincel maquiagem", "gloss labial", "corretivo maquiagem", "esponja maquiagem", "necessaire maquiagem", "espelho led maquiagem", "acessorio unha", "cabine unha", "perfume feminino", "body splash"],
    "skincare cuidado pele": ["serum facial", "protetor solar", "hidratante facial", "mascara facial", "sabonete facial", "aparelho limpeza facial", "massageador facial", "agua micelar"],
    "cabelo": ["escova secadora", "chapinha cabelo", "oleo capilar", "mascara capilar", "secador cabelo", "modelador cachos", "touca cetim", "escova desembaracante"],
    "moda feminina": ["vestido feminino", "blusa feminina", "conjunto feminino", "saia longa", "macacao feminino", "calca pantalona", "vestido festa", "moda praia feminina", "pijama feminino", "bolsa feminina", "sandalia feminina", "bijuteria feminina", "oculos sol feminino"],
    "moda masculina": ["camiseta masculina", "bermuda masculina", "calca jeans masculina", "moletom masculino", "camisa social masculina", "conjunto masculino", "tenis masculino", "relogio masculino", "carteira masculina", "bone masculino", "perfume masculino"],
    "calcado tenis": ["tenis feminino", "tenis masculino", "sandalia feminina", "chinelo slide", "bota feminina", "sapato social masculino", "salto feminino", "pantufa"],
    "bolsa mochila": ["mochila escolar", "mochila feminina", "mochila masculina", "mochila infantil", "mochila viagem", "mochila notebook", "mochila impermeavel", "mochila rodinha", "bolsa feminina", "bolsa transversal", "carteira feminina", "necessaire viagem", "bolsa termica", "porta joias"],
    "relogio acessorio": ["relogio feminino", "relogio masculino", "colar feminino", "brinco", "oculos sol", "pulseira feminina", "cinto feminino", "acessorio cabelo"],
    "celular acessorio": ["capa celular", "carregador celular", "fone bluetooth", "suporte celular", "pelicula celular", "power bank", "tripe celular", "ring light", "microfone lapela"],
    "eletronico gadget": ["caixa som bluetooth", "smartwatch", "lampada inteligente", "mini projetor", "umidificador ar", "camera seguranca wifi", "fechadura inteligente", "gadget criativo", "fone bluetooth", "teclado bluetooth"],
    "informatica computador": ["teclado gamer", "mouse sem fio", "headset", "suporte notebook", "webcam", "cadeira escritorio", "luminaria estudo", "organizador mesa escritorio"],
    "game gamer": ["controle ps5", "cadeira gamer", "teclado mecanico", "mouse gamer", "headset gamer", "mousepad gamer", "luminaria gamer", "suporte controle"],
    "esporte fitness academia": ["legging academia", "garrafa termica", "elastico exercicio", "tapete yoga", "luva academia", "haltere", "colchonete exercicio", "massageador eletrico", "bolsa esportiva", "acessorio pilates"],
    "saude bem estar": ["massageador eletrico", "termometro digital", "balanca digital", "almofada ortopedica", "oximetro", "almofada ergonomica", "corretor postura", "bolsa agua quente"],
    "papelaria escritorio": ["caderno", "caneta colorida", "organizador mesa", "planner", "estojo escolar", "agenda 2026", "marca texto", "impressora etiquetas", "kit desenho", "caneta gel"],
    "automotivo carro moto": ["suporte celular carro", "aspirador carro", "capa banco carro", "capacete moto", "organizador porta malas", "camera veicular", "tapete automotivo", "limpeza automotiva", "bolsa moto"],
    "jardim planta": ["vaso planta", "kit jardinagem", "regador planta", "suporte planta", "semente horta", "jardim vertical", "planta artificial", "iluminacao solar jardim", "rede descanso", "fonte decorativa jardim"],
    "viagem mala": ["mala viagem", "organizador mala", "necessaire viagem", "almofada pescoco", "mochila viagem", "bolsa termica viagem", "acessorio praia", "barraca camping", "cadeira dobravel", "lanterna camping"],
  };

  const sazonaisPorMes = {
    0: ["organizador casa", "moda praia", "garrafa termica academia"],
    1: ["fantasia carnaval", "acessorio carnaval", "glitter maquiagem"],
    2: ["decoracao pascoa", "ovo pascoa forma", "organizador casa"],
    3: ["decoracao pascoa", "presente dia das maes", "organizador casa"],
    4: ["presente dia das maes", "bolsa feminina presente", "perfume feminino"],
    5: ["decoracao festa junina", "vestido festa junina", "chapeu festa junina"],
    6: ["manta sofa", "aquecedor portatil", "pijama inverno"],
    7: ["presente dia dos pais", "relogio masculino", "carteira masculina"],
    8: ["planta artificial", "vaso decorativo", "kit jardinagem"],
    9: ["brinquedo infantil presente", "fantasia halloween", "decoracao halloween"],
    10: ["oferta black friday", "eletronico promocao", "decoracao natal"],
    11: ["arvore natal", "enfeite natalino", "pisca pisca natal", "presente natal", "roupa festa ano novo"],
  };

  function termoCurto(nome) {
    const pular = ["jogo", "kit", "conjunto", "de", "da", "do", "para", "com", "e"];
    const palavras = String(nome || "").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/).filter((w) => w && !pular.includes(w) && !/^\d+$/.test(w));
    return palavras.slice(0, 2).join(" ") || nome;
  }


  /* Só este ponto: a API força a busca relacionada ao nicho.
     Escreveu enxoval bebê/maternidade, a API busca toda a lista de enxoval de bebê.
     Em Casa/decoração, busca casa/decoração. Vale para todos os nichos, com muitas opções.
     Não fazer nenhuma outra alteração. Tudo que já está organizado e perfeito está bloqueado. */
  function variacoesDoTermo(termo) {
    const p = String(termo || "").toLowerCase();
    /* Busca específica entrega o específico: amamentação é amamentação, pote é pote, copo é copo. */
    if (/amamenta/.test(p)) return ["protetor bico amamentacao","absorvente seio amamentacao","camisola amamentacao","sutia amamentacao","bomba tirar leite","mamadeira bebe","almofada amamentacao","concha amamentacao","pomada amamentacao","coletor leite materno"];
    if (/pote/.test(p)) return [termo,"pote vidro","pote plastico","pote hermetico","jogo potes","pote mantimento","pote tempero"];
    if (/copo/.test(p)) return [termo,"copo vidro","copo plastico","copo aluminio","copo termico","jogo copos","copo com tampa"];
    if (/mamadeira/.test(p)) return ["mamadeira bebe","mamadeira anti colica","bico mamadeira","escova mamadeira","esterilizador mamadeira"];
    if (/fralda/.test(p)) return ["fralda bebe","fralda ecologica","fralda pano bebe","trocador fralda","organizador fralda"];
    if (/beb|maternidade|enxoval|cueiro|berco|berço/.test(p)) return ["soro fisiologico bebe","gaze esterilizada bebe","kit higiene bebe","creme assaduras bebe","protetor solar infantil","bolsa maternidade","body bebe","macacao bebe","manta bebe","cueiro bebe","meia bebe","touca bebe","fralda bebe","toalha bebe","saida maternidade","kit berco bebe","ninho redutor bebe","kit enxoval bebe","mamadeira bebe","almofada amamentacao"];
    if (/cozinha|panela|utensilio/.test(p)) return variacoes["utilidades cozinha"];
    if (/decoracao|decoração|casa|organizador/.test(p)) return [...(variacoes["decoracao casa"]||[]), ...(variacoes["organizador casa"]||[])];
    if (/coreano|skincare/.test(p)) return variacoes["skincare cuidado pele"];
    if (/beleza|maquiagem|cabelo|unha|perfume/.test(p)) return [...(variacoes["beleza maquiagem"]||[]), ...(variacoes["cabelo"]||[])];
    if (/moda feminina|vestido|blusa/.test(p)) return variacoes["moda feminina"];
    if (/moda masculina|camiseta/.test(p)) return variacoes["moda masculina"];
    if (/pet|cachorro|gato/.test(p)) return variacoes["pet cachorro gato"];
    if (/limpeza|mop|vassoura/.test(p)) return variacoes["limpeza casa"];
    if (/eletronico|gadget|fone|carregador|celular/.test(p)) return [...(variacoes["eletronico gadget"]||[]), ...(variacoes["celular acessorio"]||[])];
    if (/fitness|academia|esporte/.test(p)) return variacoes["esporte fitness academia"];
    if (/brinquedo|infantil|pelucia|boneca/.test(p)) return variacoes["brinquedo infantil"];
    if (/bolsa|mochila|carteira/.test(p)) return variacoes["bolsa mochila"];
    if (/papelaria|escritorio|caderno|caneta/.test(p)) return variacoes["papelaria escritorio"];
    if (/automotivo|carro|moto/.test(p)) return variacoes["automotivo carro moto"];
    if (/jardim|planta|vaso/.test(p)) return variacoes["jardim planta"];
    if (/viagem|mala/.test(p)) return variacoes["viagem mala"];
    return null;
  }
  const variacoesBusca = variacoes[keyword] || variacoesDoTermo(keyword);
  const termosBase = variacoesBusca || (keyword ? [keyword] : [""]);
  const diaDoAno = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const inicio = termosBase.length > 10 ? (diaDoAno * 5) % termosBase.length : 0;
  const termosDoDia = termosBase.slice(inicio).concat(termosBase.slice(0, inicio)).slice(0, 10);

  function termosSazonaisDoNicho() {
    const doMes = sazonaisPorMes[new Date().getMonth()] || [];
    const regras = [
      [/decoracao|organizador|jardim/, /natal|enfeite|arvore|pisca|decoracao|organizador|manta|planta|vaso|jardinagem|pascoa|junina|halloween/],
      [/moda|calcado/, /roupa|vestido|fantasia|praia|pijama|chapeu/],
      [/beleza|skincare|cabelo/, /perfume|glitter|maquiagem/],
      [/brinquedo/, /brinquedo|fantasia/],
      [/eletronico|celular|game|informatica/, /oferta|eletronico/],
      [/bolsa|relogio/, /bolsa|relogio|carteira/],
      [/esporte|saude/, /garrafa|academia/],
      [/utilidades|limpeza/, /organizador|forma/],
    ];
    for (const [nicho, combina] of regras) {
      if (nicho.test(keyword)) return doMes.filter((t) => combina.test(t)).slice(0, 2);
    }
    return [];
  }

  const termos = keyword && variacoesBusca
    ? [...termosDoDia, ...termosSazonaisDoNicho()]
    : termosBase;

  function tipoDoProduto(nome) {
    const genericas = ["kit", "jogo", "conjunto", "box", "combo", "par", "unidade", "pecas", "peca"];
    const palavras = String(nome || "").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/).filter(Boolean);
    for (const palavra of palavras) {
      if (/^\d+$/.test(palavra) || genericas.includes(palavra)) continue;
      return palavra.replace(/s$/, "");
    }
    return "outro";
  }

  function chaveNome(nome) {
    return String(nome || "").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/).filter(Boolean).slice(0, 3).join(" ");
  }

  function selecionarVariados(listasPorTermo, limite) {
    const nota = (item) => Math.min(Number(item.sales || 0), 5000) / 50 + Number(item.ratingStar || 0) * 10 + Number(item.priceDiscountRate || 0);
    const listas = listasPorTermo.map((lista) => [...lista].sort((a, b) => nota(b) - nota(a)));
    const fila = [];
    const maior = Math.max(0, ...listas.map((lista) => lista.length));
    for (let i = 0; i < maior; i++) {
      for (const lista of listas) {
        if (lista[i]) fila.push(lista[i]);
      }
    }
    const vistos = new Set();
    const nomesVistos = new Set();
    const fotosVistas = new Set();
    const unicos = [];
    for (const item of fila) {
      const chave = chaveNome(item.productName);
      const foto = String(item.imageUrl || "");
      if (vistos.has(item.itemId) || nomesVistos.has(chave) || (foto && fotosVistas.has(foto))) continue;
      vistos.add(item.itemId);
      nomesVistos.add(chave);
      if (foto) fotosVistas.add(foto);
      unicos.push(item);
    }
    const porTipo = {};
    const frente = [];
    const meio = [];
    const resto = [];
    for (const item of unicos) {
      const tipo = tipoDoProduto(item.productName);
      porTipo[tipo] = (porTipo[tipo] || 0) + 1;
      const precoItem = Number(item.priceMin || item.priceMax || 0);
      if (porTipo[tipo] <= 3 && precoItem <= 150) frente.push(item);
      else if (precoItem > 150) meio.push(item);
      else if (porTipo[tipo] <= 8) meio.push(item);
      else resto.push(item);
    }
    const precoDe = (item) => Number(item.priceMin || item.priceMax || 0);
    const faixas = [
      frente.filter((i) => precoDe(i) <= 30),
      frente.filter((i) => precoDe(i) > 30 && precoDe(i) <= 80),
      frente.filter((i) => precoDe(i) > 80),
    ];
    const frenteVariada = [];
    const maiorFaixa = Math.max(0, ...faixas.map((f) => f.length));
    for (let i = 0; i < maiorFaixa; i++) {
      for (const faixa of faixas) if (faixa[i]) frenteVariada.push(faixa[i]);
    }
    return frenteVariada.concat(meio, resto).slice(0, limite);
  }

  async function buscarListas(somenteVendedorSelecionado) {
    let resposta, dados;
    const listasPorTermo = termos.map(() => []);
    for (const pagina of itemImportado ? [1, 2, 3, 4, 5] : (keyword && !variacoesBusca ? [1, 2, 3, 4] : [1, 2])) {
      for (let i = 0; i < termos.length; i++) {
        const r = await tentar(termos[i], pagina, somenteVendedorSelecionado);
        resposta = r.resposta; dados = r.dados;
        const nodes = (dados.data && dados.data.productOfferV2 && dados.data.productOfferV2.nodes) || [];
        listasPorTermo[i].push(...nodes);
      }
      if (!itemImportado && selecionarVariados(listasPorTermo, 150).length >= 130) break;
    }
    if (keyword && !variacoesBusca) {
      const palavrasBusca = termoCurto(keyword).split(" ").map((w) => w.replace(/s$/, ""));
      listasPorTermo[0] = listasPorTermo[0].filter((item) => {
        const inicioNome = String(item.productName || "").toLowerCase().normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "").split(/\s+/).slice(0, 6);
        return palavrasBusca.every((palavra) => inicioNome.some((w) => w.includes(palavra)));
      });
    }
    return { resposta, dados, listasPorTermo };
  }

  try {
    // Primeiro garimpa so vendedor selecionado pela Shopee.
    // Produto importado por link continua exato, sem esse filtro.
    let { resposta, dados, listasPorTermo } = await buscarListas(!itemImportado);
    let selecionados = selecionarVariados(listasPorTermo, 150);
    const idsVendedorSelecionado = new Set(selecionados.map((item) => String(item.itemId)));

    // Se vier pouco produto selecionado, completa a grade com a
    // busca normal, mantendo os selecionados na frente.
    if (!itemImportado && selecionados.length < 60) {
      const complemento = await buscarListas(false);
      const todos = selecionarVariados(complemento.listasPorTermo, 150);
      const vistos = new Set(selecionados.map((item) => String(item.itemId)));
      for (const item of todos) {
        if (vistos.has(String(item.itemId))) continue;
        vistos.add(String(item.itemId));
        selecionados.push(item);
        if (selecionados.length >= 150) break;
      }
      if (selecionados.length) {
        resposta = { ok: true };
        dados = { data: { productOfferV2: { nodes: selecionados } } };
      }
    }

    if (itemImportado) {
      selecionados = [...selecionados].sort((a, b) =>
        (String(b.itemId) === itemImportado ? 1 : 0) - (String(a.itemId) === itemImportado ? 1 : 0));
    }

    if (!selecionados.length && keyword.includes(" ")) {
      const palavras = keyword.split(/\s+/).filter(Boolean);
      for (const qtd of [6, 4, 3, 2]) {
        if (palavras.length <= qtd) continue;
        const r = await tentar(palavras.slice(0, qtd).join(" "), 1, false);
        const nodes = (r.dados.data && r.dados.data.productOfferV2 && r.dados.data.productOfferV2.nodes) || [];
        if (nodes.length) {
          selecionados = selecionarVariados([nodes], 150);
          break;
        }
      }
    }

    if (selecionados.length) {
      dados = { data: { productOfferV2: { nodes: selecionados } } };
      resposta = { ok: true };
    }

    if ((!resposta.ok || dados.errors) && keyword.includes(" ")) {
      ({ resposta, dados } = await tentar(keyword.split(/\s+/)[0], 1, false));
    }
    if ((!resposta.ok || dados.errors) && keyword) {
      ({ resposta, dados } = await tentar("", 1, false));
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
      const precoAtual = Number(item.priceMin || item.priceMax || 0);
      const desconto = Number(item.priceDiscountRate || 0);
      const precoOriginal = desconto > 0 && desconto < 100 ? precoAtual / (1 - desconto / 100) : 0;
      return {
        desconto: Math.round(desconto),
        precoOriginal: Math.round(precoOriginal * 100) / 100,
        itemId: item.itemId,
        shopId: item.shopId,
        nome: item.productName || "Produto sem nome",
        imagem: item.imageUrl || "",
        preco: Number(item.priceMin || item.priceMax || 0),
        comissao: taxa > 0 && taxa <= 1 ? Math.round(taxa * 100) : Math.round(taxa),
        vendas: Number(item.sales || 0),
        avaliacao: Number(item.ratingStar || 0),
        loja: item.shopName || "",
        link: item.offerLink || item.productLink || "",
        vendedorSelecionado: idsVendedorSelecionado.has(String(item.itemId)),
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