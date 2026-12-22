
(function () {
  const $ = (id) => document.getElementById(id);

  function ler(chave, padrao) {
    try {
      return JSON.parse(
        localStorage.getItem(chave) || JSON.stringify(padrao)
      );
    } catch {
      return padrao;
    }
  }

  function dinheiro(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  // Nome da conta
  const nome = localStorage.getItem("nomeExibicao");

  if (nome && $("nome-usuario")) {
    $("nome-usuario").textContent = nome;
  }

  // Plano atual
  if ($("nome-plano")) {
    $("nome-plano").textContent =
      localStorage.getItem("planoAtual") || "Plano de teste";
  }

  // Avatar personalizado da galeria
  const botaoAvatar = $("avatar");

  function atualizarAvatar() {
    if (!botaoAvatar) return;

    const imagem = localStorage.getItem("avatarUsuarioImagem");

    if (imagem) {
      botaoAvatar.innerHTML = "";

      const img = document.createElement("img");
      img.src = imagem;
      img.alt = "Meu avatar";
      img.className = "imagem-avatar";

      botaoAvatar.appendChild(img);
    } else {
      botaoAvatar.textContent = "🦄";
    }
  }

  atualizarAvatar();

  if (botaoAvatar) {
    botaoAvatar.addEventListener("click", () => {
      window.location.href = "perfil.html";
    });
  }

  // Notificações informativas
  if ($("notificacoes")) {
    $("notificacoes").addEventListener("click", () => {
      $("painel-notificacoes").hidden =
        !$("painel-notificacoes").hidden;
    });
  }

  if ($("fechar-notificacoes")) {
    $("fechar-notificacoes").addEventListener("click", () => {
      $("painel-notificacoes").hidden = true;
    });
  }

  // Fila de divulgação
  const fila = ler("filaDivulgacao", []);

  if ($("total-fila")) {
    $("total-fila").textContent = fila.length;
  }

  const atividade = $("atividade");

  if (atividade) {
    if (!fila.length) {
      atividade.textContent =
        "Nenhum produto salvo na fila ainda. Escolha um produto e prepare sua primeira divulgação!";
    } else {
      atividade.innerHTML = "";

      fila.slice().reverse().slice(0, 5).forEach((item) => {
        const div = document.createElement("div");
        div.className = "item";

        const nomeProduto = document.createElement("strong");
        nomeProduto.textContent = item.nome || "Produto";

        const detalhe = document.createElement("div");
        detalhe.textContent =
          dinheiro(item.preco) +
          " · Comissão estimada " +
          Number(item.comissao || 0) + "%";

        div.append(nomeProduto, detalhe);
        atividade.appendChild(div);
      });
    }
  }

  // Dados reais da Shopee: últimas 24 horas
  async function carregarResumo() {
    if (!$("status-relatorio")) return;

    $("status-relatorio").textContent =
      "Consultando os dados da Shopee...";

    try {
      const resposta = await fetch("/api/relatorios?dias=1");
      const dados = await resposta.json();

      if (!resposta.ok || !dados.ok) {
        throw new Error(
          dados.mensagem || "Relatório indisponível."
        );
      }

      const pedidos = dados.pedidos || [];

      const idsPedidos = new Set(
        pedidos.map(p => p.orderId).filter(Boolean)
      );

      $("pedidos").textContent = idsPedidos.size;

      $("itens").textContent = pedidos.reduce(
        (total, p) => total + Number(p.qty || 1),
        0
      );

      const valor = pedidos.reduce(
        (total, p) =>
          total + Number(p.actualAmount || p.itemPrice || 0),
        0
      );

      // Evita somar repetidamente a comissão da conversão
      const conversoes = new Map();

      pedidos.forEach((p) => {
        const id = p.conversionId || p.orderId;

        if (!id || conversoes.has(id)) return;

        conversoes.set(id, Number(p.totalCommission || 0));
      });

      const totalComissao = [...conversoes.values()]
        .reduce((soma, valor) => soma + valor, 0);

      $("comissao").textContent = dinheiro(totalComissao);

      $("status-relatorio").textContent =
        pedidos.length
          ? "Dados recebidos da Shopee. Valor dos pedidos: " +
            dinheiro(valor)
          : "Nenhum pedido encontrado nas últimas 24 horas.";

    } catch (erro) {
      $("pedidos").textContent = "—";
      $("itens").textContent = "—";
      $("comissao").textContent = "—";

      $("status-relatorio").textContent =
        erro.message + " Confira a conexão da Shopee.";
    }
  }

  carregarResumo();
})();
