const escolhas = { objetivo: "", nicho: "", tempo: "", energia: "" };
let tarefas = [];

const semana = [
  ["Domingo", "Planeje a semana: escolha 5 produtos e deixe as legendas prontas."],
  ["Segunda", "Produto que resolve problema: mostre o antes e o depois em 15 segundos."],
  ["Terça", "Comparação: produto comum x achadinho, e por que o achadinho ganha."],
  ["Quarta", "Top 3 do nicho: três produtos rápidos, um CTA só no final."],
  ["Quinta", "Prova real: avaliação, vendidos e uso de verdade, sem exagero."],
  ["Sexta", "Oferta do fim de semana: preço conferido hoje e chamada para o grupo."],
  ["Sábado", "Bastidor leve: mostre seu cantinho, seu produto favorito e responda comentários."],
];
const hojeSemana = new Date().getDay();
document.getElementById("dia-semana").textContent = "📅 Hoje é " + semana[hojeSemana][0];
document.getElementById("ideia-dia").textContent = "💡 Ideia de hoje: " + semana[hojeSemana][1];
document.getElementById("semana-lista").innerHTML = semana.map(([dia, ideia], i) =>
  '<p class="' + (i === hojeSemana ? "dia-ativo" : "") + '"><strong>' + dia + ":</strong> " + ideia + "</p>").join("");

document.querySelectorAll(".opcoes").forEach((grupo) => {
  grupo.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button[data-valor]");
    if (!botao) return;
    grupo.querySelectorAll("button").forEach((b) => b.classList.remove("selecionado"));
    botao.classList.add("selecionado");
    escolhas[grupo.dataset.grupo] = botao.dataset.valor;
    localStorage.setItem("meuDiaEscolhas", JSON.stringify(escolhas));
    document.getElementById("mensagem").textContent = "";
  });
});

function nomeNicho() {
  const b = document.querySelector('[data-grupo="nicho"] button[data-valor="' + escolhas.nicho + '"]');
  return b ? b.textContent.trim() : escolhas.nicho;
}
function linkRadar() { return "radar.html?nicho=" + encodeURIComponent(escolhas.nicho); }

const ideiasPorObjetivo = {
  sacolinha: [
    "Gancho: “Você precisa ver esse achadinho” mostrando o produto já funcionando.",
    "Mostre o detalhe que ninguém percebe na foto da loja.",
    "Feche com preço de hoje e “link na sacolinha, confere cupom e frete”.",
  ],
  grupo: [
    "Carrossel: capa com promessa, 3 benefícios, prova e última foto chamando para o grupo.",
    "Um CTA só: comenta EU QUERO que te mando o link do grupo.",
    "Poste a oferta no grupo logo depois, com preço conferido.",
  ],
  organizar: [
    "Salve 3 produtos bons hoje para não pensar do zero amanhã.",
    "Confira preço, cupom e frete de cada um antes de salvar.",
    "Deixe legenda e oferta prontas na fila de divulgação.",
  ],
};

function montarTarefas() {
  const nicho = nomeNicho();
  const tempo = Number(escolhas.tempo);
  const baixa = escolhas.energia === "baixa";
  const alta = escolhas.energia === "alta";
  const escolher = ["Escolher 1 produto de " + nicho, "Toque em Abrir nas ofertas: já abre filtrado no seu nicho, com produtos variados. Escolha um com boa comissão, avaliação alta e fácil de mostrar. Sem ideia? Pegue o primeiro que prender seu olho.", 4, linkRadar()];

  if (escolhas.objetivo === "organizar") {
    return [
      escolher,
      ["Salvar 3 produtos na fila", "Em cada produto: CRIAR OFERTA → Salvar na fila de divulgação.", 8, linkRadar()],
      ["Conferir preços", "Abra cada produto e confirme preço, cupom e frete de hoje.", 5, ""],
      ["Deixar a agenda pronta", "Escolha qual produto vai às 11h30 e qual vai às 19h30.", 5, ""],
      ["Fechar o dia organizado", "Legenda e oferta salvas. Amanhã você só executa.", 5, ""],
    ];
  }
  if (escolhas.objetivo === "grupo") {
    const lista = [
      escolher,
      ["Criar a oferta", "CRIAR OFERTA → escolha o modelo → copie a mensagem.", 3, linkRadar()],
      ["Montar o carrossel do TikTok", "5 fotos: capa com gancho, benefícios, prova e chamada para o grupo.", 8, ""],
      ["Postar com um único CTA", "Comenta EU QUERO que te mando o link do grupo.", 4, ""],
      ["Responder quem comentou", "Responda rápido e envie o link do grupo.", 6, ""],
      ["Postar a oferta no grupo", "Foto, preço conferido e link de afiliado.", 3, ""],
      ["Anotar o resultado", "Visualizações, EU QUERO, entradas no grupo e cliques, na aba Relatórios.", 2, "relatorios.html"],
    ];
    if (tempo === 15 || baixa) return [lista[0], lista[1], lista[5], lista[6]];
    if (tempo === 30) return lista.slice(0, 6);
    if (alta) lista.push(["Repetir com outro produto", "Segundo produto do mesmo nicho, mesmo passo a passo.", 15, linkRadar()]);
    return lista;
  }
  const lista = [
    escolher,
    ["Verificar vídeo em destaque", "Abra o produto na Shopee. Se já tiver vídeo forte, prefira outro parecido.", 3, ""],
    ["Criar o vídeo", "CRIAR OFERTA → Criar vídeo com IA: gancho, foto boa, gerar e baixar.", 10, linkRadar()],
    ["Copiar legenda e hashtags", "Legenda pronta do aplicativo, preço conferido, #publi mantido.", 3, ""],
    ["Publicar no Shopee Vídeo", "Importe o vídeo baixado, cole a legenda, adicione o produto na sacolinha.", 5, ""],
    ["Fixar comentário", "Uma pergunta simples para gerar comentário. Responda as primeiras pessoas.", 4, ""],
    ["Anotar o resultado", "Visualizações, cliques na sacolinha e vendas, na aba Relatórios.", 2, "relatorios.html"],
  ];
  if (tempo === 15 || baixa) return [lista[0], lista[2], lista[4], lista[6]];
  if (tempo === 30) return lista.slice(0, 6);
  if (alta) lista.push(["Criar o segundo vídeo do dia", "Outro produto do mesmo nicho para as 19h30.", 15, linkRadar()]);
  return lista;
}

function salvar() { localStorage.setItem("checklistHoje", JSON.stringify({ escolhas, tarefas })); }

function desenhar() {
  const lista = document.getElementById("lista");
  const feitas = tarefas.filter((t) => t.feita).length;
  document.getElementById("resultado").hidden = false;
  document.getElementById("progresso-texto").textContent = feitas + " de " + tarefas.length;
  document.getElementById("barra-preenchida").style.width = tarefas.length ? (feitas / tarefas.length * 100) + "%" : "0";
  const proxima = tarefas.find((t) => !t.feita);
  document.getElementById("proxima-tarefa").innerHTML = proxima
    ? "<small>SUA PRÓXIMA TAREFA</small><strong></strong><p></p>"
    : "<small>🎉 DIA CONCLUÍDO</small><strong>Você fez o passo a passo de hoje.</strong><p>Descanse. Amanhã o aplicativo monta outro checklist.</p>";
  if (proxima) {
    document.querySelector("#proxima-tarefa strong").textContent = proxima.titulo;
    document.querySelector("#proxima-tarefa p").textContent = proxima.descricao;
  }
  const ideias = ideiasPorObjetivo[escolhas.objetivo] || [];
  document.getElementById("ideias").innerHTML =
    "<h3>💡 Ideias para hoje (" + semana[hojeSemana][0] + ")</h3><p>" + semana[hojeSemana][1] + "</p><ul>" +
    ideias.map((i) => "<li>" + i + "</li>").join("") + "</ul>";
  lista.innerHTML = "";
  tarefas.forEach((tarefa, indice) => {
    const item = document.createElement("li");
    if (tarefa.feita) item.className = "feita";
    item.innerHTML = `<label><input type="checkbox" ${tarefa.feita ? "checked" : ""} /><span><strong></strong><p></p><span class="tempo">⏱️ ${tarefa.minutos} min</span>${tarefa.link ? '<br><a href="' + tarefa.link + '">Abrir nas ofertas →</a>' : ""}</span></label>`;
    item.querySelector("strong").textContent = (indice + 1) + ". " + tarefa.titulo;
    item.querySelector("p").textContent = tarefa.descricao;
    item.querySelector("input").addEventListener("change", (e) => { tarefa.feita = e.target.checked; salvar(); desenhar(); });
    lista.appendChild(item);
  });
}

document.getElementById("montar").addEventListener("click", () => {
  if (!escolhas.objetivo || !escolhas.nicho || !escolhas.tempo || !escolhas.energia) {
    document.getElementById("mensagem").textContent = "Falta clicar em uma opção de cada pergunta. Vai com calma, uma de cada vez.";
    return;
  }
  tarefas = montarTarefas().map(([titulo, descricao, minutos, link]) => ({ titulo, descricao, minutos, link, feita: false }));
  const objetivoTexto = { sacolinha: "vender na sacolinha", grupo: "encher o grupo", organizar: "se organizar" }[escolhas.objetivo];
  document.getElementById("resumo-plano").textContent =
    "Objetivo: " + objetivoTexto + " • Nicho: " + nomeNicho() + " • Tempo: " + escolhas.tempo + " min • Energia: " + escolhas.energia + ".";
  salvar(); desenhar();
  document.getElementById("resultado").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("recomecar").addEventListener("click", () => {
  tarefas.forEach((t) => { t.feita = false; }); salvar(); desenhar();
});

try {
  const salvas = JSON.parse(localStorage.getItem("meuDiaEscolhas") || "null");
  if (salvas) {
    Object.assign(escolhas, salvas);
    document.querySelectorAll(".opcoes").forEach((grupo) => {
      grupo.querySelectorAll("button[data-valor]").forEach((b) => {
        b.classList.toggle("selecionado", b.dataset.valor === escolhas[grupo.dataset.grupo]);
      });
    });
  }
  const salvo = JSON.parse(localStorage.getItem("checklistHoje") || "null");
  if (salvo && Array.isArray(salvo.tarefas) && salvo.tarefas.length) {
    tarefas = salvo.tarefas;
    if (salvo.escolhas) Object.assign(escolhas, salvo.escolhas);
    document.getElementById("resumo-plano").textContent = "Checklist recuperado do seu aparelho.";
    desenhar();
  }
} catch {}