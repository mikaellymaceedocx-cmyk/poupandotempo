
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

  const grade = document.getElementById("galeriaAvatares");
  const preview = document.getElementById("avatarAtual");
  const mensagem = document.getElementById("mensagemPerfil");
  const botaoSalvar = document.getElementById("btnSalvarAvatar");
  const botaoRestaurar = document.getElementById("btnEscolherOutro");

  if (!grade || !preview || !botaoSalvar || !botaoRestaurar) {
    console.error("Não foi possível localizar os elementos do perfil.");
    return;
  }

  let salvo = localStorage.getItem(chaveId) || "unicornio";
  if (!avatares.some(item => item[0] === salvo)) {
    salvo = "unicornio";
  }

  let selecionado = salvo;

  function caminho(id) {
    return "assets/avatares/" + id + ".jpg";
  }

  function atualizarPreview() {
    preview.src = caminho(selecionado);
    preview.alt = "Avatar selecionado: " +
      avatares.find(item => item[0] === selecionado)[1];
  }

  function renderizar() {
    grade.innerHTML = "";

    avatares.forEach(([id, nome]) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "avatar-opcao";
      botao.setAttribute("aria-label", nome);
      botao.setAttribute("aria-pressed", String(id === selecionado));

      if (id === selecionado) {
        botao.classList.add("selecionado");
      }

      const imagem = document.createElement("img");
      imagem.src = caminho(id);
      imagem.alt = nome;
      imagem.loading = "lazy";

      imagem.onerror = function () {
        this.alt = nome + " - arquivo não encontrado";
      };

      const legenda = document.createElement("span");
      legenda.textContent = nome;

      botao.appendChild(imagem);
      botao.appendChild(legenda);

      botao.addEventListener("click", function () {
        selecionado = id;
        atualizarPreview();
        mensagem.textContent =
          "Prévia de " + nome + ". Toque em salvar para confirmar.";
        renderizar();
      });

      grade.appendChild(botao);
    });
  }

  botaoSalvar.addEventListener("click", function () {
    localStorage.setItem(chaveId, selecionado);
    localStorage.setItem(chaveImagem, caminho(selecionado));

    mensagem.textContent = "✓ Avatar salvo com sucesso!";
  });

  botaoRestaurar.addEventListener("click", function () {
    selecionado = salvo;
    atualizarPreview();
    renderizar();
    mensagem.textContent = "Avatar salvo restaurado.";
  });

  atualizarPreview();
  renderizar();
})();
