const grade = document.getElementById("grade");
const resumo = document.getElementById("resumo");
const mensagem = document.getElementById("mensagem");
const modal = document.getElementById("modal");

let produtos = [];
let produtoAtual = null;
let limiteVisivel = 30;
let modoAtual = "ordenar";
let controladorBusca = null;
const cacheBuscas = new Map();

const nomeSalvo = localStorage.getItem("nomeExibicao");
if (nomeSalvo) document.getElementById("nome-usuario").textContent = nomeSalvo.toUpperCase();

function dinheiro(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ganho(produto) {
  return Number(produto.preco || 0) * Number(produto.comissao || 0) / 100;
}

function poucaConcorrencia(produto) {
  // Diferencial do Clube: comissao extra/alta, boa avaliacao,
  // vendedor selecionado/ativo e preco com boa saida.
  return produto.vendedorSelecionado &&
    Number(produto.comissao || 0) >= 15 &&
    Number(produto.avaliacao || 0) >= 4.8 &&
    Number(produto.vendas || 0) >= 5 &&
    Number(produto.preco || 0) <= 100;
}

function notaOportunidade(produto) {
  let nota = 0;
  nota += Math.min(35, Number(produto.comissao || 0) * 2);
  nota += Math.min(30, Math.log10(Number(produto.vendas || 0) + 1) * 10);
  nota += Math.max(0, (Number(produto.avaliacao || 0) - 4) * 25);
  if (Number(produto.preco || 0) <= 50) nota += 20;
  else if (Number(produto.preco || 0) <= 100) nota += 12;
  if (poucaConcorrencia(produto)) nota += 15;
  if (produto.vendedorSelecionado) nota += 20;
  return Math.min(120, Math.round(nota));
}

function notaPoucosAfiliados(produto) {
  const vendas = Number(produto.vendas || 0);
  let nota = Number(produto.comissao || 0) * 3 +
    Number(produto.avaliacao || 0) * 15 +
    Math.log10(vendas + 1) * 12 -
    Math.min(15, Number(produto.preco || 0) / 8);
  // Produto gigante costuma ja ter muita gente divulgando.
  if (vendas > 1000) nota -= 25;
  if (vendas > 5000) nota -= 35;
  return nota;
}

function notaViral(produto) {
  return Math.log10(Number(produto.vendas || 0) + 1) * 35 +
    Number(produto.avaliacao || 0) * 12 +
    Number(produto.desconto || 0) * 0.45 +
    Number(produto.comissao || 0) * 1.5 -
    Math.min(20, Number(produto.preco || 0) / 10) +
    (produto.vendedorSelecionado ? 20 : 0);
}

function notaInteresse(produto) {
  return Math.log10(Number(produto.vendas || 0) + 1) * 30 +
    Number(produto.avaliacao || 0) * 14 +
    Number(produto.desconto || 0) * 0.55 +
    Number(produto.comissao || 0) +
    (produto.vendedorSelecionado ? 20 : 0);
}

function notaFacilVender(produto) {
  return notaOportunidade(produto) +
    Math.max(0, 30 - Number(produto.preco || 0) / 4) -
    Math.min(25, Number(produto.vendas || 0) / 20);
}

function misturarLojas(lista) {
  const porLoja = new Map();
  lista.forEach((produto) => {
    const loja = String(produto.loja || produto.shopId || "loja").toLowerCase();
    if (!porLoja.has(loja)) porLoja.set(loja, []);
    porLoja.get(loja).push(produto);
  });
  const grupos = [...porLoja.values()];
  const misturados = [];
  let maior = Math.max(0, ...grupos.map((grupo) => grupo.length));
  for (let i = 0; i < maior; i++) {
    grupos.forEach((grupo) => {
      if (grupo[i]) misturados.push(grupo[i]);
    });
  }
  return misturados;
}

function ordenarComQualidade(lista, comparador) {
  const ordenados = lista.sort((a, b) => {
    const qualidadeA = a.vendedorSelecionado ? 1 : 0;
    const qualidadeB = b.vendedorSelecionado ? 1 : 0;
    if (qualidadeB !== qualidadeA) return qualidadeB - qualidadeA;
    return comparador(a, b);
  });
  return misturarLojas(ordenados);
}

function mostrarMensagem(texto, tipo = "") {
  mensagem.textContent = texto;
  mensagem.className = "mensagem " + tipo;
}

function aplicarFiltros(lista) {
  const precoMax = Number(document.getElementById("preco-max").value || 0);
  const comissaoMin = Number(document.getElementById("comissao-min").value || 0);
  const vendasMin = Number(document.getElementById("vendas-min").value || 0);
  const avaliacaoMin = Number(document.getElementById("avaliacao-min").value || 0);

  let resultado = lista.filter((p) =>
    (!precoMax || p.preco <= precoMax) &&
    (!comissaoMin || p.comissao >= comissaoMin) &&
    (!vendasMin || p.vendas >= vendasMin) &&
    (!avaliacaoMin || p.avaliacao >= avaliacaoMin)
  );

  if (modoAtual === "virais") {
    resultado = resultado.filter((p) =>
      Number(p.avaliacao || 0) >= 4.5 &&
      Number(p.preco || 0) <= 200
    );
    return ordenarComQualidade(resultado, (a, b) => notaViral(b) - notaViral(a));
  }
  if (modoAtual === "poucos") {
    resultado = resultado.filter(poucaConcorrencia);
    return ordenarComQualidade(resultado, (a, b) => notaPoucosAfiliados(b) - notaPoucosAfiliados(a));
  }
  if (modoAtual === "cliques") {
    resultado = resultado.filter((p) =>
      Number(p.vendas || 0) >= 5 &&
      Number(p.avaliacao || 0) >= 4.6
    );
    return ordenarComQualidade(resultado, (a, b) => notaInteresse(b) - notaInteresse(a));
  }
  if (modoAtual === "facil") {
    resultado = resultado.filter((p) =>
      Number(p.preco || 0) <= 100 &&
      Number(p.avaliacao || 0) >= 4.6 &&
      Number(p.comissao || 0) >= 8
    );
    return ordenarComQualidade(resultado, (a, b) => notaFacilVender(b) - notaFacilVender(a));
  }
  if (modoAtual === "ofertas") {
    resultado = resultado.filter((p) => Number(p.desconto || 0) >= 20);
    return ordenarComQualidade(resultado, (a, b) => Number(b.desconto || 0) - Number(a.desconto || 0));
  }

  const ordem = document.getElementById("ordenar").value;
  const ordenadores = {
    comissaoValor: (a, b) => ganho(b) - ganho(a),
    comissao: (a, b) => b.comissao - a.comissao,
    vendas: (a, b) => b.vendas - a.vendas,
    avaliacao: (a, b) => b.avaliacao - a.avaliacao,
    preco: (a, b) => a.preco - b.preco,
    oportunidade: (a, b) => notaOportunidade(b) - notaOportunidade(a),
  };
  return ordenarComQualidade(resultado, ordenadores[ordem] || ordenadores.comissaoValor);
}

function desenhar() {
  const lista = aplicarFiltros([...produtos]);
  const visiveis = lista.slice(0, limiteVisivel);
  resumo.textContent = lista.length + (lista.length === 1 ? " oferta" : " ofertas") +
    (lista.length > visiveis.length ? " · mostrando " + visiveis.length : "");
  grade.innerHTML = "";

  if (!lista.length) {
    grade.innerHTML = "<p>Nenhuma oferta com esses filtros. Afrouxe um filtro e tente de novo.</p>";
    return;
  }

  visiveis.forEach((produto) => {
    const cartao = document.createElement("article");
    cartao.className = "cartao";
    const foto = produto.imagem
      ? `<img src="${produto.imagem}" alt="" loading="lazy" onerror="this.outerHTML='<span aria-hidden=\\'true\\'>🛍️</span>'" />`
      : `<span aria-hidden="true">${produto.emoji || "🛍️"}</span>`;
    cartao.innerHTML = `
      <div class="foto">
        ${foto}
        <span class="selo-comissao">💰 Comissão ${produto.comissao}%</span>
      </div>
      <div class="cartao-corpo">
        <div class="nome"></div>
        <div class="preco">${dinheiro(produto.preco)}</div>
        <div class="meta">
          <span>⭐ ${Number(produto.avaliacao || 0).toFixed(1).replace(".", ",")}</span>
          ${Number(produto.desconto || 0) ? `<span>🏷️ ${produto.desconto}% OFF</span>` : ""}
          ${produto.vendedorSelecionado ? `<span>✅ Vendedor selecionado</span>` : ""}
        </div>
        <div class="loja"></div>
        <div class="ganho">Você ganha ~${dinheiro(ganho(produto))}</div>
        <div class="acoes-cartao">
          ${produto.link ? `<a class="ver-shopee" href="${produto.link}" target="_blank" rel="noopener">Ver na Shopee</a>` : ""}
          <button class="criar" type="button">CRIAR OFERTA</button>
        </div>
      </div>
    `;
    cartao.querySelector(".nome").textContent = produto.nome;
    cartao.querySelector(".loja").textContent = produto.loja || "";
    cartao.querySelector(".criar").addEventListener("click", () => abrirOferta(produto));
    grade.appendChild(cartao);
  });

  if (lista.length > visiveis.length) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-secundario";
    botao.style.gridColumn = "1 / -1";
    botao.textContent = "Ver mais ofertas";
    botao.addEventListener("click", () => {
      limiteVisivel += 30;
      desenhar();
    });
    grade.appendChild(botao);
  }
}

let modeloAtual = "direto";

function textoModelo(produto, modelo) {
  const link = produto.link || "[cole seu link de afiliado aqui]";
  const avaliacao = Number(produto.avaliacao || 0).toFixed(1).replace(".", ",");
  const prefs = JSON.parse(localStorage.getItem("configuracoesApp") || "{}");
  const chamada = prefs.chamada || "ACHADINHO DO DIA 💜";
  const instagram = prefs.instagram ? `\n\nNos siga no Instagram: ${prefs.instagram}` : "";
  const grupo = prefs.grupo ? `\n💜 ${prefs.grupo}` : "";
  const de = Number(produto.precoOriginal || produto.precoDe || 0);
  const precoDe = de > Number(produto.preco || 0) ? `❌ De ~${dinheiro(de)}~\n` : "";
  if (modelo === "simples") return `🔥 ${produto.nome}\n💰 ${dinheiro(produto.preco)}\n👉 ${link}${instagram}\n#publi`;
  if (modelo === "urgencia") return `${chamada}\n\n🛍️ ${produto.nome}\n\n${precoDe}✅ Por ${dinheiro(produto.preco)}\n⭐ ${avaliacao}\n\n✨ COMPRE AQUI: ${link}${instagram}${grupo}\n\nPreço pode mudar. Confira cupom e frete. #publi`;
  return `${chamada}\n\n🛍️ ${produto.nome}\n\n${precoDe}✅ Por ${dinheiro(produto.preco)}\n⭐ ${avaliacao}\n\n✨ COMPRE AQUI: ${link}${instagram}${grupo}\n\nConfira cupom e frete antes de fechar. #publi`;
}

function buscasTikTok(nome) {
  const palavras = nome.toLowerCase().replace(/[^a-zà-ÿ0-9 ]/gi, " ").split(/\s+/).filter(Boolean);
  return [...new Set([
    palavras.slice(0, 5).join(" "),
    palavras.slice(0, 3).join(" "),
    palavras.slice(0, 2).join(" "),
  ].filter(Boolean))];
}

function abrirOferta(produto) {
  produtoAtual = produto;
  modeloAtual = "direto";
  document.querySelectorAll("[data-modelo]").forEach((b) => b.classList.toggle("ativo", b.dataset.modelo === "direto"));
  const foto = document.getElementById("modal-foto");
  foto.src = produto.imagem || "";
  foto.style.display = produto.imagem ? "block" : "none";
  document.getElementById("modal-nome").textContent = produto.nome;
  document.getElementById("modal-loja").textContent = produto.loja || "";
  document.getElementById("modal-preco").textContent = dinheiro(produto.preco);
  document.getElementById("modal-meta").textContent =
    "⭐ " + Number(produto.avaliacao || 0).toFixed(1).replace(".", ",") +
    (produto.vendedorSelecionado ? " · ✅ Vendedor selecionado" : "");
  document.getElementById("modal-comissao").textContent =
    "Comissão " + produto.comissao + "% · ~" + dinheiro(ganho(produto));
  const caixa = document.getElementById("tiktok-buscas");
  caixa.innerHTML = "";
  buscasTikTok(produto.nome).forEach((termo) => {
    const a = document.createElement("a");
    a.href = "https://www.tiktok.com/search?q=" + encodeURIComponent(termo);
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = termo + " ↗";
    caixa.appendChild(a);
  });
  document.getElementById("texto-oferta").value = textoModelo(produto, modeloAtual);
  const ver = document.getElementById("ver-na-shopee");
  ver.href = produto.link || "#";
  ver.style.display = produto.link ? "block" : "none";
  document.getElementById("modal-mensagem").textContent = "";
  modal.hidden = false;
}

document.querySelectorAll("[data-modelo]").forEach((botao) => {
  botao.addEventListener("click", () => {
    if (!produtoAtual) return;
    modeloAtual = botao.dataset.modelo;
    document.querySelectorAll("[data-modelo]").forEach((b) => b.classList.toggle("ativo", b === botao));
    document.getElementById("texto-oferta").value = textoModelo(produtoAtual, modeloAtual);
  });
});

document.getElementById("fechar-modal").addEventListener("click", () => { modal.hidden = true; });
modal.addEventListener("click", (evento) => { if (evento.target === modal) modal.hidden = true; });

document.getElementById("copiar-oferta").addEventListener("click", async () => {
  const campo = document.getElementById("texto-oferta");
  try {
    await navigator.clipboard.writeText(campo.value);
    document.getElementById("modal-mensagem").textContent = "Mensagem copiada! Agora é só colar onde você vai postar.";
  } catch {
    campo.select();
    document.execCommand("copy");
    document.getElementById("modal-mensagem").textContent = "Texto selecionado. Toque em copiar.";
  }
});

document.getElementById("enviar-texto").addEventListener("click", () => {
  const texto = document.getElementById("texto-oferta").value;
  window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank");
});

document.getElementById("compartilhar-whatsapp").addEventListener("click", async () => {
  const texto = document.getElementById("texto-oferta").value;
  try {
    if (produtoAtual && produtoAtual.imagem && navigator.canShare) {
      const resposta = await fetch(produtoAtual.imagem);
      const blob = await resposta.blob();
      const arquivo = new File([blob], "oferta.jpg", { type: blob.type || "image/jpeg" });
      if (navigator.canShare({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], text: texto });
        return;
      }
    }
    throw new Error("sem compartilhamento com foto");
  } catch (erro) {
    if (erro.name === "AbortError") return;
    window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank");
    document.getElementById("modal-mensagem").textContent = "Abri o WhatsApp com o texto. Para mandar a foto junto, toque em Baixar foto e anexe na conversa.";
  }
});

document.getElementById("baixar-foto").addEventListener("click", async () => {
  if (!produtoAtual || !produtoAtual.imagem) {
    document.getElementById("modal-mensagem").textContent = "Este produto não tem foto para baixar.";
    return;
  }
  try {
    const resposta = await fetch(produtoAtual.imagem);
    const blob = await resposta.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foto-oferta.jpg";
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    window.open(produtoAtual.imagem, "_blank");
    document.getElementById("modal-mensagem").textContent = "Abri a foto. Segure nela para salvar no celular.";
  }
});

document.getElementById("salvar-fila").addEventListener("click", () => {
  if (!produtoAtual) return;
  const fila = JSON.parse(localStorage.getItem("filaDivulgacao") || "[]");
  fila.push({
    ...produtoAtual,
    texto: document.getElementById("texto-oferta").value,
    modelo: modeloAtual,
    salvoEm: new Date().toISOString(),
    status: "pronto"
  });
  localStorage.setItem("filaDivulgacao", JSON.stringify(fila));
  document.getElementById("modal-mensagem").textContent = "Salvo na sua fila de divulgação.";
});

function lerCache(chave) {
  const item = cacheBuscas.get(chave);
  if (item && Date.now() - item.quando < 10 * 60 * 1000) return item.produtos;
  try {
    const salvo = JSON.parse(sessionStorage.getItem("radarCacheV5") || "{}");
    const guardado = salvo[chave];
    if (guardado && Date.now() - guardado.quando < 10 * 60 * 1000) {
      cacheBuscas.set(chave, guardado);
      return guardado.produtos;
    }
  } catch {}
  return null;
}

function guardarCache(chave, lista) {
  const item = { quando: Date.now(), produtos: lista };
  cacheBuscas.set(chave, item);
  try {
    const salvo = JSON.parse(sessionStorage.getItem("radarCacheV5") || "{}");
    salvo[chave] = item;
    sessionStorage.setItem("radarCacheV5", JSON.stringify(salvo));
  } catch {}
}

async function buscarTermo(termo, sinal) {
  const parametros = new URLSearchParams();
  if (termo) parametros.set("keyword", termo);
  const resposta = await fetch("/api/offers?" + parametros.toString(), { signal: sinal });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok || !dados.ok) throw new Error(dados.mensagem || "Não foi possível buscar agora.");
  return dados.produtos || [];
}

function juntarProdutos(listas) {
  const vistos = new Set();
  const juntados = [];
  const maior = Math.max(0, ...listas.map((lista) => (lista || []).length));
  for (let i = 0; i < maior; i++) {
    listas.forEach((lista) => {
      const produto = (lista || [])[i];
      if (!produto) return;
      const id = String(produto.itemId || produto.nome);
      if (vistos.has(id)) return;
      vistos.add(id);
      juntados.push(produto);
    });
  }
  return juntados;
}

async function buscar() {
  const termoBusca = document.getElementById("busca").value.trim();
  const nicho = document.getElementById("nicho").value;
  const palavraChave = termoBusca || nicho;

  if (!palavraChave) {
    buscarExpandido("ordenar");
    return;
  }

  const chave = palavraChave.toLowerCase();
  limiteVisivel = 30;
  mostrarMensagem("");

  const guardados = lerCache(chave);
  if (guardados) {
    produtos = guardados;
    desenhar();
    return;
  }

  if (controladorBusca) controladorBusca.abort();
  controladorBusca = new AbortController();
  resumo.textContent = "Carregando...";
  grade.innerHTML = "";

  try {
    produtos = await buscarTermo(palavraChave, controladorBusca.signal);
    guardarCache(chave, produtos);
    desenhar();
  } catch (erro) {
    if (erro.name === "AbortError") return;
    produtos = [];
    grade.innerHTML = "";
    resumo.textContent = "0 ofertas";
    mostrarMensagem(erro.message + " Tente novamente em alguns instantes.", "erro");
  }
}

function termosViraisDaEpoca() {
  const mes = new Date().getMonth();
  const termosPorMes = {
    0: ["fantasia carnaval", "acessorio carnaval", "moda praia", "volta as aulas", "garrafa termica", "protetor solar"],
    1: ["fantasia carnaval", "glitter maquiagem", "acessorio carnaval", "moda praia", "bolsa praia", "protetor solar"],
    2: ["decoracao pascoa", "forma ovo pascoa", "presente dia da mulher", "organizador casa", "perfume feminino", "bolsa feminina"],
    3: ["decoracao pascoa", "presente dia das maes", "bolsa feminina presente", "perfume feminino", "kit skincare", "flor artificial"],
    4: ["presente dia das maes", "decoracao festa junina", "vestido festa junina", "bolsa feminina", "perfume feminino", "kit maquiagem"],
    5: ["decoracao festa junina", "vestido festa junina", "presente dia dos namorados", "manta sofa", "pijama inverno", "luminaria"],
    6: ["manta sofa", "pijama inverno", "aquecedor portatil", "garrafa termica", "organizador casa", "luminaria mesa"],
    7: ["presente dia dos pais", "relogio masculino", "carteira masculina", "organizador casa", "fone bluetooth", "garrafa termica"],
    8: ["planta artificial", "vaso decorativo", "kit jardinagem", "decoracao casa", "organizador casa", "luminaria"],
    9: ["brinquedo infantil presente", "fantasia halloween", "decoracao halloween", "presente dia das criancas", "mochila infantil", "pelucia"],
    10: ["oferta black friday", "decoracao natal", "enfeite natalino", "presente natal", "eletronico promocao", "arvore natal"],
    11: ["roupa ano novo", "moda praia", "fantasia carnaval", "garrafa termica", "bolsa praia", "protetor solar"]
  };
  return termosPorMes[mes] || ["produto viral"];
}

function termosParaGarimpar(modo) {
  if (modo === "virais") return termosViraisDaEpoca();

  const termoBusca = document.getElementById("busca").value.trim();
  const nicho = document.getElementById("nicho").value;
  if (termoBusca) return [termoBusca];
  if (nicho) return [nicho];

  return [
    "utilidades cozinha",
    "organizador casa",
    "beleza maquiagem",
    "moda feminina",
    "eletronico gadget",
    "decoracao casa",
    "bolsa mochila",
    "pet cachorro gato"
  ];
}

async function buscarExpandido(modo) {
  const termos = termosParaGarimpar(modo);
  const chave = "expandido:" + modo + ":" + termos.join("|");
  limiteVisivel = 30;
  modoAtual = modo;
  mostrarMensagem("");

  const guardados = lerCache(chave);
  if (guardados) {
    produtos = guardados;
    desenhar();
    return;
  }

  if (controladorBusca) controladorBusca.abort();
  controladorBusca = new AbortController();
  resumo.textContent = "Carregando...";
  grade.innerHTML = "";

  try {
    const respostas = await Promise.allSettled(
      termos.map((termo) => buscarTermo(termo, controladorBusca.signal))
    );
    produtos = juntarProdutos(
      respostas.filter((r) => r.status === "fulfilled").map((r) => r.value)
    );
    if (!produtos.length) throw new Error("Não foi possível buscar agora.");
    guardarCache(chave, produtos);
    desenhar();
  } catch (erro) {
    if (erro.name === "AbortError") return;
    produtos = [];
    grade.innerHTML = "";
    resumo.textContent = "0 ofertas";
    mostrarMensagem(erro.message + " Tente novamente em alguns instantes.", "erro");
  }
}

document.getElementById("form-busca").addEventListener("submit", (evento) => {
  evento.preventDefault();
  document.getElementById("nicho").value = "";
  modoAtual = "ordenar";
  buscar();
});

document.getElementById("nicho").addEventListener("change", () => {
  document.getElementById("busca").value = "";
  modoAtual = "ordenar";
  buscar();
});

document.getElementById("ordenar").addEventListener("change", () => {
  modoAtual = "ordenar";
  limiteVisivel = 30;
  mostrarMensagem("");
  desenhar();
});

["preco-max", "comissao-min", "vendas-min", "avaliacao-min"].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => {
    limiteVisivel = 30;
    mostrarMensagem("");
    desenhar();
  });
});

document.getElementById("atalhos").addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-atalho]");
  if (!botao) return;
  document.querySelectorAll("#atalhos button").forEach((b) => b.classList.remove("ativo"));
  botao.classList.add("ativo");

  const texto = botao.textContent.toLowerCase();
  const atalho = botao.dataset.atalho;
  limiteVisivel = 30;
  mostrarMensagem("");

  document.getElementById("preco-max").value = ["20", "50", "100"].includes(atalho) ? atalho : "";
  document.getElementById("avaliacao-min").value = atalho === "avaliados" ? "4.7" : "";
  document.getElementById("vendas-min").value = "";
  document.getElementById("comissao-min").value = atalho === "comissao" ? "10" : "";

  if (texto.includes("virais")) {
    buscarExpandido("virais");
  } else if (texto.includes("poucos afiliados") || texto.includes("pouca concorrência")) {
    buscarExpandido("poucos");
  } else if (texto.includes("mais cliques")) {
    buscarExpandido("cliques");
  } else if (texto.includes("fácil de vender")) {
    buscarExpandido("facil");
  } else if (texto.includes("ofertas")) {
    buscarExpandido("ofertas");
  } else {
    modoAtual = "ordenar";
    document.getElementById("ordenar").value =
      atalho === "vendidos" ? "vendas" :
      atalho === "avaliados" ? "avaliacao" :
      atalho === "comissao" ? "comissaoValor" :
      "oportunidade";
    buscarExpandido("ordenar");
  }
});

buscar();

(function () {
  const params = new URLSearchParams(location.search);
  const nichoUrl = params.get("nicho");
  const buscaUrl = params.get("busca");
  if (buscaUrl) {
    document.getElementById("busca").value = buscaUrl;
    document.getElementById("nicho").value = "";
    document.getElementById("preco-max").value = "";
    buscar();
    return;
  }
  if (!nichoUrl) return;
  const seletor = document.getElementById("nicho");
  const opcao = [...seletor.options].find((o) =>
    o.value === nichoUrl || o.textContent.toLowerCase().includes(nichoUrl.toLowerCase())
  );
  document.getElementById("busca").value = "";
  if (opcao) seletor.value = opcao.value;
  else document.getElementById("busca").value = nichoUrl;
  document.getElementById("preco-max").value = "";
  buscar();
})();