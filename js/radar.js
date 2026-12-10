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
  if (Number(produto.preco || 0) <= 100) nota += 10;
  return Math.min(100, Math.round(nota));
}

function poucaConcorrencia(produto) {
  return Number(produto.vendas || 0) >= 50 &&
    Number(produto.comissao || 0) >= 10 &&
    Number(produto.avaliacao || 0) >= 4.7;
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
        <div class="oportunidade">
          Nota de oportunidade: ${notaOportunidade(produto)}/100
          ${poucaConcorrencia(produto) ? "<br>🎯 Pouca concorrência estimada" : ""}
        </div>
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

function abrirOferta(produto) {
  produtoAtual = produto;
  const link = produto.link || "[cole seu link de afiliado aqui]";

  document.getElementById("texto-whatsapp").value =
`🔥 ACHADINHO DO DIA

${produto.nome}

💰 Por ${dinheiro(produto.preco)} hoje
⭐ Avaliação ${Number(produto.avaliacao || 0).toFixed(1).replace(".", ",")}

👉 Garanta o seu aqui: ${link}

Confira cupom e frete antes de fechar. #publi`;

  document.getElementById("texto-legenda").value =
`Você precisa ver esse achadinho 😍 ${produto.nome} por ${dinheiro(produto.preco)} hoje. Link na sacolinha / comenta EU QUERO que te mando o grupo 👇
#achadinhosshopee #shopeebrasil #ofertas #publi`;

  document.getElementById("modal-mensagem").textContent = "";
  modal.hidden = false;
}

document.getElementById("fechar-modal").addEventListener("click", () => {
  modal.hidden = true;
});

modal.addEventListener("click", (evento) => {
  if (evento.target === modal) modal.hidden = true;
});

document.querySelectorAll("[data-copiar]").forEach((botao) => {
  botao.addEventListener("click", async () => {
    const campo = document.getElementById(botao.dataset.copiar);
    try {
      await navigator.clipboard.writeText(campo.value);
      document.getElementById("modal-mensagem").textContent = "Copiado! Agora é só colar onde você vai postar.";
    } catch {
      campo.select();
      document.execCommand("copy");
      document.getElementById("modal-mensagem").textContent = "Texto selecionado. Toque em copiar.";
    }
  });
});

document.getElementById("salvar-fila").addEventListener("click", () => {
  if (!produtoAtual) return;
  const fila = JSON.parse(localStorage.getItem("filaDivulgacao") || "[]");
  fila.push({ ...produtoAtual, salvoEm: new Date().toISOString(), status: "pronto" });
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
    document.getElementById("comissao-min").value = "10";
    document.getElementById("vendas-min").value = "50";
    document.getElementById("avaliacao-min").value = "4.7";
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