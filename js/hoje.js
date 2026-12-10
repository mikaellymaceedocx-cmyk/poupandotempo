const escolhas = {
  objetivo: "",
  nicho: "",
  tempo: "",
  energia: "",
};

let tarefas = [];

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

const termosRadar = {
  cozinha: "utilidades cozinha",
  organizacao: "organizador casa",
  maternidade: "enxoval bebe maternidade",
  moda: "moda feminina",
};
const nomesNicho = {
  cozinha: "cozinha prática",
  organizacao: "casa e organização",
  maternidade: "maternidade e enxoval",
  moda: "moda e beleza",
};

function montarTarefas() {
  const nicho = nomesNicho[escolhas.nicho];
  const tempo = Number(escolhas.tempo);
  const energiaBaixa = escolhas.energia === "baixa";
  const energiaAlta = escolhas.energia === "alta";

  if (escolhas.objetivo === "organizar") {
    return [
      ["Abrir o Radar", "Toque em Radar e escolha o nicho " + nicho + ". Só olhar, sem postar ainda.", 2, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])],
      ["Salvar 3 produtos", "Escolha 3 produtos com boa comissão, avaliação alta e vendas. Toque em Criar oferta e salve na fila.", 8, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])],
      ["Conferir preços", "Abra cada produto e confirme preço, cupom e frete de hoje. Se mudou, troque o produto.", 5, ""],
      ["Deixar a agenda pronta", "Escolha qual produto vai às 11h30 e qual vai às 19h30. Anote na agenda do aplicativo.", 5, ""],
      ["Fechar o dia organizado", "Deixe legenda e oferta copiadas ou salvas. Amanhã você só executa, sem pensar do zero.", 5, ""],
    ];
  }

  if (escolhas.objetivo === "grupo") {
    const lista = [
      ["Escolher 1 produto do nicho", "No Radar, filtre por " + nicho + " e escolha um produto com comissão boa e avaliação alta.", 4, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])],
      ["Criar a oferta", "Toque em Criar oferta e copie o texto do grupo de WhatsApp.", 3, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])],
      ["Montar o carrossel do TikTok", "Use 5 fotos: capa com gancho, benefícios, prova e última foto chamando para o grupo.", 8, ""],
      ["Postar com um único CTA", "Legenda e comentário fixado com: comenta EU QUERO que te mando o link do grupo.", 4, ""],
      ["Responder quem comentou", "Responda rápido quem escreveu EU QUERO e envie o link do grupo.", 6, ""],
      ["Postar a oferta no grupo", "Cole a oferta no grupo com foto, preço conferido e link de afiliado.", 3, ""],
      ["Anotar o resultado", "Anote visualizações, comentários EU QUERO, entradas no grupo e cliques.", 2, ""],
    ];

    if (tempo === 15 || energiaBaixa) return [lista[0], lista[1], lista[5], lista[6]];
    if (tempo === 30) return lista.slice(0, 6);
    if (energiaAlta) {
      lista.push(["Repetir com outro produto", "Escolha o segundo produto e repita o mesmo passo a passo, sem mudar o método.", 15, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])]);
    }
    return lista;
  }

  const lista = [
    ["Escolher 1 produto do nicho", "No Radar, filtre por " + nicho + " e escolha um produto fácil de demonstrar em vídeo.", 4, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])],
    ["Verificar se já tem vídeo em destaque", "Abra o produto na Shopee. Se já tiver vídeo forte, prefira outro produto parecido sem vídeo em destaque.", 3, ""],
    ["Criar o vídeo", "Monte o vídeo vertical com gancho nos 2 primeiros segundos, demonstração, prova, preço e CTA da sacolinha.", 10, ""],
    ["Copiar legenda e hashtags", "Use a legenda pronta, confira o preço e mantenha o #publi.", 3, ""],
    ["Postar no Shopee Vídeo", "Envie o vídeo, cole a legenda, vincule o produto na sacolinha e confira antes de publicar.", 5, ""],
    ["Fixar comentário", "Fixe uma pergunta simples para gerar comentário e responda as primeiras pessoas.", 4, ""],
    ["Anotar o resultado", "Anote visualizações, cliques na sacolinha e vendas. Amanhã a gente lê esse número.", 2, ""],
  ];

  if (tempo === 15 || energiaBaixa) return [lista[0], lista[2], lista[4], lista[6]];
  if (tempo === 30) return lista.slice(0, 6);
  if (energiaAlta) {
    lista.push(["Criar o segundo vídeo do dia", "Repita com outro produto do mesmo nicho para o horário das 19h30.", 15, "radar.html?nicho=" + encodeURIComponent(termosRadar[escolhas.nicho])]);
  }
  return lista;
}

function salvar() {
  localStorage.setItem("checklistHoje", JSON.stringify({ escolhas, tarefas }));
}

function desenhar() {
  const resultado = document.getElementById("resultado");
  const lista = document.getElementById("lista");
  const feitas = tarefas.filter((t) => t.feita).length;

  resultado.hidden = false;
  document.getElementById("progresso-texto").textContent = feitas + " de " + tarefas.length;
  document.getElementById("barra-preenchida").style.width =
    tarefas.length ? (feitas / tarefas.length * 100) + "%" : "0";

  const proxima = tarefas.find((t) => !t.feita);
  document.getElementById("proxima-tarefa").innerHTML = proxima
    ? "<small>SUA PRÓXIMA TAREFA</small><strong></strong><p></p>"
    : "<small>🎉 DIA CONCLUÍDO</small><strong>Você fez o passo a passo de hoje.</strong><p>Descanse. Amanhã o aplicativo monta outro checklist para você.</p>";

  if (proxima) {
    document.querySelector("#proxima-tarefa strong").textContent = proxima.titulo;
    document.querySelector("#proxima-tarefa p").textContent = proxima.descricao;
  }

  lista.innerHTML = "";
  tarefas.forEach((tarefa, indice) => {
    const item = document.createElement("li");
    if (tarefa.feita) item.className = "feita";

    item.innerHTML = `
      <label>
        <input type="checkbox" ${tarefa.feita ? "checked" : ""} />
        <span>
          <strong></strong>
          <p></p>
          <span class="tempo">⏱️ ${tarefa.minutos} min</span>
          ${tarefa.link ? '<br><a href="' + tarefa.link + '">Abrir agora →</a>' : ""}
        </span>
      </label>
    `;

    item.querySelector("strong").textContent = (indice + 1) + ". " + tarefa.titulo;
    item.querySelector("p").textContent = tarefa.descricao;
    item.querySelector("input").addEventListener("change", (evento) => {
      tarefa.feita = evento.target.checked;
      salvar();
      desenhar();
    });

    lista.appendChild(item);
  });
}

document.getElementById("montar").addEventListener("click", () => {
  if (!escolhas.objetivo || !escolhas.nicho || !escolhas.tempo || !escolhas.energia) {
    document.getElementById("mensagem").textContent =
      "Falta clicar em uma opção de cada pergunta. Vai com calma, uma de cada vez.";
    return;
  }

  tarefas = montarTarefas().map(([titulo, descricao, minutos, link]) => ({
    titulo,
    descricao,
    minutos,
    link,
    feita: false,
  }));

  const objetivoTexto = {
    sacolinha: "vender na sacolinha",
    grupo: "encher o grupo",
    organizar: "se organizar",
  }[escolhas.objetivo];

  document.getElementById("resumo-plano").textContent =
    "Objetivo: " + objetivoTexto + " • Nicho: " + nomesNicho[escolhas.nicho] +
    " • Tempo: " + escolhas.tempo + " min • Energia: " + escolhas.energia + ".";

  salvar();
  desenhar();
  document.getElementById("resultado").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("recomecar").addEventListener("click", () => {
  tarefas.forEach((t) => { t.feita = false; });
  salvar();
  desenhar();
});

// Recupera o checklist salvo no aparelho, se existir.
try {
  const salvo = JSON.parse(localStorage.getItem("checklistHoje") || "null");
  if (salvo && Array.isArray(salvo.tarefas) && salvo.tarefas.length) {
    tarefas = salvo.tarefas;
    document.getElementById("resumo-plano").textContent = "Checklist recuperado do seu aparelho.";
    desenhar();
  }
} catch {
  // Se o dado salvo estiver quebrado, a pessoa monta um novo checklist.
}

// Recupera as escolhas marcadas, para continuar tudo marcado ao voltar.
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
} catch {}