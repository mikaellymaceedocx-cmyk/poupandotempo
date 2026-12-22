
(function () {
  const avatares = [
    ["unicornio", "Unicórnio"],
    ["rosa-roxa", "Rosa roxa"],
    ["lirio", "Lírio"],
    ["borboleta-roxa", "Borboleta roxa"],
    ["coroa-real", "Coroa real"],
    ["diamante", "Diamante"],
    ["coracao-dourado", "Coração dourado"],
    ["buque-flores", "Buquê de flores"],
    ["flor-de-lotus", "Flor de lótus"],
    ["borboleta-dourada", "Borboleta dourada"],
    ["rosa-dourada", "Rosa dourada"],
    ["orquideas", "Orquídeas"],
    ["coroa-joias", "Coroa com joias"],
    ["coracao-cristal", "Coração de cristal"],
    ["laco-roxo", "Laço roxo"]
  ];

  const chaveImagem = "avatarUsuarioImagem";
  const chaveId = "avatarUsuarioId";

  const grade = document.getElementById("grade-avatares");
  const preview = document.getElementById("avatar-preview");
  const mensagem = document.getElementById("mensagem-avatar");
  const status = document.getElementById("status-avatar");

  let selecionado =
    localStorage.getItem(chaveId) || "unicornio";

  function caminho(id) {
    return "assets/avatares/" + id + ".jpg";
  }

  function renderizar() {
    grade.innerHTML = "";

    avatares.forEach(([id, nome]) => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.className = "avatar-opcao";
      botao.setAttribute("aria-label", nome);
      botao.setAttribute(
        "aria-pressed",
        String(id === selecionado)
      );

      const imagem = document.createElement("img");

      imagem.src = caminho(id);
      imagem.alt = nome;

      imagem.onerror = function () {
        this.alt = nome + " - imagem não encontrada";
      };

      botao.appendChild(imagem);

      botao.addEventListener("click", function () {
        selecionado = id;

        preview.src = caminho(id);

        status.textContent =
          "Prévia: " + nome +
          ". Toque em salvar para confirmar.";

        mensagem.textContent = "";

        renderizar();
      });

      grade.appendChild(botao);
    });

    preview.src = caminho(selecionado);
  }

  // Salvar avatar escolhido
  document
    .getElementById("salvar-avatar")
    .addEventListener("click", function () {

      localStorage.setItem(chaveId, selecionado);
      localStorage.setItem(
        chaveImagem,
        caminho(selecionado)
      );

      const escolhido = avatares.find(
        item => item[0] === selecionado
      );

      mensagem.textContent =
        "✓ Avatar salvo com sucesso!";

      status.textContent =
        "Seu perfil foi atualizado: " +
        escolhido[1] + ".";

    });

  // Restaurar unicórnio padrão
  document
    .getElementById("restaurar-avatar")
    .addEventListener("click", function () {

      selecionado = "unicornio";

      localStorage.setItem(chaveId, selecionado);
      localStorage.setItem(
        chaveImagem,
        caminho(selecionado)
      );

      renderizar();

      mensagem.textContent =
        "Avatar padrão restaurado!";

      status.textContent =
        "Unicórnio selecionado como avatar atual.";

    });

  // Carregar avatar salvo
  renderizar();

  const salvo = localStorage.getItem(chaveId);

  if (salvo) {
    const escolhido = avatares.find(
      item => item[0] === salvo
    );

    if (escolhido) {
      status.textContent =
        "Seu avatar salvo: " + escolhido[1] + ".";
    }
  }

})();
