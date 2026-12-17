const grade = document.getElementById("grade");
const resumo = document.getElementById("resumo");
const mensagem = document.getElementById("mensagem");
const modal = document.getElementById("modal");

let produtos = [];
let produtoAtual = null;

const nomeSalvo = localStorage.getItem("nomeExibicao");
if (nomeSalvo) document.getElementById("nome-usuario").textContent = nomeSalvo.toUpperCase();

const exemplos = [
  { nome: "Carrinho Passeio Infantil Quadriciclo Criança Pedal", preco: 550.90, comissao: 9, avaliacao: 4.9, vendas: 0, loja: "KOISA DE KRIANÇA", emoji: "🚗", link: "", exemplo: true },
  { nome: "Barraca Camping Praia Iglu Luna 5 Lugares", preco: 289.90, comissao: 14, avaliacao: 4.9, vendas: 13, loja: "Lojas Aqui Tem", emoji: "⛺", link: "", exemplo: true },
  { nome: "Cama Box Casal Conjugado", preco: 699.90, comissao: 9, avaliacao: 4.8, vendas: 120, loja: "Loja Exemplo", emoji: "🛏️", link: "", exemplo: true },
  { nome: "Cortina Jacquard Sala", preco: 129.90, comissao: 13, avaliacao: 4.8, vendas: 340, loja: "Loja Exemplo", emoji: "🪟", link: "", exemplo: true },
];

function dinheiro(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ganho(produto) {
  return Number(produto.preco || 0) * Number(produto.comissao || 0) / 100;
}

function notaOportunidade(produto) {
  let nota = 0;
  nota += Math.min(35, Number(produto.comissao || 0) * 2);
  nota += Math.min(30, Math.log10(Number(produto.vendas || 0) + 1) * 10);
  nota += Math.max(0, (Number(produto.avaliacao || 0) - 4) * 25);
  if (Number(produto.preco || 0) <= 50) nota += 20;
  else if (Number(produto.preco || 0) <= 100) nota += 12;
  if (poucaConcorrencia(produto)) nota += 15;
  return Math.min(100, Math.round(nota));
}

function poucaConcorrencia(produto) {
  // Estimativa transparente: vende, paga bem, é bem avaliado e tem preço acessível.
  return Number(produto.vendas || 0) >= 20 &&
    Number(produto.comissao || 0) >= 8 &&
    Number(produto.avaliacao || 0) >= 4.6 &&
    Number(produto.preco || 0) <= 100;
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

  const ordem = document.getElementById("ordenar").value;
  const ordenadores = {
    comissaoValor: (a, b) => ganho(b) - ganho(a),
    comissao: (a, b) => b.comissao - a.comissao,
    vendas: (a, b) => b.vendas - a.vendas,
    avaliacao: (a, b) => b.avaliacao - a.avaliacao,
    preco: (a, b) => a.preco - b.preco,
    oportunidade: (a, b) => notaOportunidade(b) - notaOportunidade(a),
  };

  return resultado.sort(ordenadores[ordem] || ordenadores.comissaoValor);
}

function desenhar() {
  const lista = aplicarFiltros([...produtos]);
  resumo.textContent = lista.length + (lista.length === 1 ? " oferta" : " ofertas");
  grade.innerHTML = "";

  if (!lista.length) {
    grade.innerHTML = "<p>Nenhuma oferta com esses filtros. Afrouxe um filtro e tente de novo.</p>";
    return;
  }

  lista.forEach((produto) => {
    const cartao = document.createElement("article");
    cartao.className = "cartao";

    const foto = produto.imagem
      ? `<img src="${produto.imagem}" alt="" loading="lazy" onerror="this.outerHTML='<span aria-hidden=\'true\'>🛍️</span>'" />`
      : `<span aria-hidden="true">${produto.emoji || "🛍️"}</span>`;

    cartao.innerHTML = `
      <div class="foto">
        ${foto}
        ${produto.exemplo ? '<span class="selo-exemplo">EXEMPLO</span>' : ""}
        <span class="selo-comissao">💰 Comissão ${produto.comissao}%</span>
      </div>
      <div class="cartao-corpo">
        <div class="nome"></div>
        <div class="preco">${dinheiro(produto.preco)}</div>
        <div class="meta">
          <span>⭐ ${Number(produto.avaliacao || 0).toFixed(1).replace(".", ",")}</span>
          <span>${produto.vendas ? produto.vendas + " vendidos" : ""}</span>
        </div>
        <div class="loja"></div>
        <div class="ganho">Você ganha ~${dinheiro(ganho(produto))}</div>
        ${poucaConcorrencia(produto) ? '<div class="concorrencia">🎯 Pouca concorrência estimada</div>' : ""}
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
  if (modelo === "simples") return `🔥 ${produto.nome}\n💰 ${dinheiro(produto.preco)}\n👉 ${link}\n#publi`;
  return `🔥 OFERTA SHOPEE!\n\n${produto.nome}\n\n💰 Por ${dinheiro(produto.preco)} hoje\n⭐ ${avaliacao}\n\n👉 Garanta o seu aqui: ${link}\n\nConfira cupom e frete antes de fechar. #publi`;
}

function buscasTikTok(nome) {
  const palavras = nome.toLowerCase().replace(/[^a-zà-ÿ0-9 ]/gi, " ").split(/\s+/).filter(Boolean);
  const termos = [...new Set([
    palavras.slice(0, 5).join(" "),
    palavras.slice(0, 3).join(" "),
    palavras.slice(0, 2).join(" "),
  ].filter(Boolean))];
  return termos;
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
    (produto.vendas ? " · " + produto.vendas + " vendidos" : "");
  document.getElementById("modal-comissao").textContent =
    "Comissão " + produto.comissao + "% · ~" + dinheiro(ganho(produto));

  const caixa = document.getElementById("tiktok-buscas");
  caixa.innerHTML = "";
  buscasTikTok(produto.nome).forEach((termo) => {
    const a = document.createElement("a");
    a.href = "https://www.tiktok.com/search?q=" + encodeURIComponent(termo);
    a.target = "_blank"; a.rel = "noopener";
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
    campo.select(); document.execCommand("copy");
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
    a.href = url; a.download = "foto-oferta.jpg"; a.click();
    URL.revokeObjectURL(url);
  } catch {
    window.open(produtoAtual.imagem, "_blank");
    document.getElementById("modal-mensagem").textContent = "Abri a foto. Segure nela para salvar no celular.";
  }
});
document.getElementById("salvar-fila").addEventListener("click", () => {
  if (!produtoAtual) return;
  const fila = JSON.parse(localStorage.getItem("filaDivulgacao") || "[]");
  fila.push({ ...produtoAtual, texto: document.getElementById("texto-oferta").value, modelo: modeloAtual, salvoEm: new Date().toISOString(), status: "pronto" });
  localStorage.setItem("filaDivulgacao", JSON.stringify(fila));
  document.getElementById("modal-mensagem").textContent = "Salvo na sua fila de divulgação.";
});

async function buscar() {
  const termoBusca = document.getElementById("busca").value.trim();
  const nicho = document.getElementById("nicho").value;
  const palavraChave = termoBusca || nicho;

  mostrarMensagem("Buscando ofertas na Shopee...");
  resumo.textContent = "Carregando...";

  try {
    const parametros = new URLSearchParams();
    if (palavraChave) parametros.set("keyword", palavraChave);

    const resposta = await fetch("/api/offers?" + parametros.toString());
    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok || !dados.ok) {
      throw new Error(dados.mensagem || "Não foi possível buscar agora.");
    }

    produtos = dados.produtos || [];
    mostrarMensagem(produtos.length ? "Ofertas carregadas." : "Nenhuma oferta encontrada para essa busca.", "sucesso");
    desenhar();
  } catch (erro) {
    produtos = [];
    grade.innerHTML = "";
    resumo.textContent = "0 ofertas";
    mostrarMensagem(
      erro.message + " Se você está no Termux ou GitHub Pages, publique na Vercel para a busca funcionar. Você pode tocar em ver exemplos para conhecer a tela.",
      "erro"
    );
  }
}

document.getElementById("form-busca").addEventListener("submit", (evento) => {
  evento.preventDefault();
  buscar();
});

document.getElementById("nicho").addEventListener("change", buscar);
document.getElementById("ordenar").addEventListener("change", desenhar);
["preco-max", "comissao-min", "vendas-min", "avaliacao-min"].forEach((id) => {
  document.getElementById(id).addEventListener("input", desenhar);
});

document.getElementById("atalhos").addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-atalho]");
  if (!botao) return;

  document.querySelectorAll("#atalhos button").forEach((b) => b.classList.remove("ativo"));
  botao.classList.add("ativo");

  const atalho = botao.dataset.atalho;
  document.getElementById("preco-max").value = ["20", "50", "100"].includes(atalho) ? atalho : "";
  document.getElementById("avaliacao-min").value = atalho === "avaliados" ? "4.7" : "";
  document.getElementById("vendas-min").value = atalho === "vendidos" ? "100" : "";
  document.getElementById("comissao-min").value = atalho === "comissao" ? "10" : "";
  document.getElementById("ordenar").value =
    atalho === "vendidos" ? "vendas" :
    atalho === "avaliados" ? "avaliacao" :
    atalho === "concorrencia" ? "oportunidade" : "comissaoValor";

  if (atalho === "concorrencia") {
    document.getElementById("comissao-min").value = "8";
    document.getElementById("vendas-min").value = "20";
    document.getElementById("avaliacao-min").value = "4.6";
    document.getElementById("preco-max").value = "100";
  }

  if (produtos.length) desenhar();
  else buscar();
});

document.getElementById("carregar-exemplos").addEventListener("click", () => {
  produtos = exemplos;
  mostrarMensagem("Estes são exemplos visuais. A busca real funciona depois de publicar na Vercel com a API conectada.", "sucesso");
  desenhar();
});

// Primeira carga: tenta buscar; se o servidor ainda não estiver publicado,
// a mensagem explica e o botão de exemplos mostra a tela.
buscar();

// Se veio do Meu dia com um nicho escolhido, já abre filtrado nele.
(function () {
  const nichoUrl = new URLSearchParams(location.search).get("nicho");
  if (!nichoUrl) return;
  const seletor = document.getElementById("nicho");
  const opcao = [...seletor.options].find((o) => o.value === nichoUrl || o.textContent.toLowerCase().includes(nichoUrl.toLowerCase()));
  if (opcao) seletor.value = opcao.value;
  buscar();
})();