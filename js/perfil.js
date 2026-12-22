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
  const avatarMenu = document.getElementById("avatar-menu");
  const mensagem = document.getElementById("mensagem-avatar");
  const status = document.getElementById("status-avatar");
  const saudacao = document.getElementById("saudacao");

  let selecionado = localStorage.getItem(chaveId) || "unicornio";
  if (!avatares.some(item => item[0] === selecionado)) selecionado = "unicornio";

  const nome = localStorage.getItem("nomeExibicao");
  if (nome && saudacao) saudacao.innerHTML = "Olá, " + nome + "! 💜 <span aria-hidden=\"true\">⌄</span>";

  function caminho(id) {
    return "assets/avatares/" + id + ".jpg";
  }

  function renderizar() {
    grade.innerHTML = "";
    avatares.forEach(([id, nomeAvatar]) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "avatar-opcao";
      botao.setAttribute("aria-label", nomeAvatar);
      botao.setAttribute("aria-pressed", String(id === selecionado));

      const imagem = document.createElement("img");
      imagem.src = caminho(id);
      imagem.alt = nomeAvatar;
      imagem.loading = "lazy";
      imagem.onerror = function () {
        this.alt = nomeAvatar + " - imagem não encontrada";
      };
      botao.appendChild(imagem);

      botao.addEventListener("click", function () {
        selecionado = id;
        preview.src = caminho(id);
        if (avatarMenu) avatarMenu.src = caminho(id);
        status.textContent = "Prévia: " + nomeAvatar + ". Toque em salvar para confirmar.";
        mensagem.textContent = "";
        renderizar();
      });

      grade.appendChild(botao);
    });

    preview.src = caminho(selecionado);
    if (avatarMenu) avatarMenu.src = caminho(selecionado);
  }

  document.getElementById("salvar-avatar").addEventListener("click", function () {
    localStorage.setItem(chaveId, selecionado);
    localStorage.setItem(chaveImagem, caminho(selecionado));
    mensagem.textContent = "✓ Avatar salvo com sucesso!";
    status.textContent = "✓ Avatar salvo com sucesso! Seu perfil está atualizado.";
  });

  document.getElementById("restaurar-avatar").addEventListener("click", function () {
    status.textContent = "Escolha outro avatar na galeria 💜";
    mensagem.textContent = "";
    grade.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  renderizar();

  const salvo = localStorage.getItem(chaveId);
  if (salvo) {
    const escolhido = avatares.find(item => item[0] === salvo);
    if (escolhido) status.textContent = "Seu avatar salvo: " + escolhido[1] + ".";
  }
})();
