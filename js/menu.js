/* Clube Shô Magnético — menu superior clicável, sem Painel, sem sombra nas letras e com puxar para atualizar liberado */
(function () {
  function montarMenu() {
    if (document.querySelector(".clube-menu-topo")) return;

    var itens = [
      { icone: "⌂", nome: "Início", link: "painel.html" },
      { icone: "✅", nome: "Meu dia", link: "hoje.html" },
      { icone: "💜", nome: "Comunidade", link: "comunidade.html" },
      { icone: "🌊", nome: "Lago de conteúdos", link: "lago-conteudos.html" },
      { icone: "📣", nome: "Canais & Templates", link: "canais.html" },
      { icone: "🛍️", nome: "Produtos / Ofertas", link: "radar.html" },
      { icone: "🎯", nome: "Nichos", link: "nichos.html" },
      { icone: "🤖", nome: "Automações", link: "automacoes.html" },
      { icone: "📸", nome: "Foto do produto", link: "foto.html" },
      { icone: "🗓️", nome: "Agendamentos", link: "agendamentos.html" },
      { icone: "📊", nome: "Relatórios", link: "relatorios.html" },
      { icone: "🎟️", nome: "Cupons", link: "cupons.html" },
      { icone: "💎", nome: "Seu plano", link: "plano.html" },
      { icone: "👤", nome: "Conta", link: "conta.html" },
      { icone: "⚙️", nome: "Configurações", link: "configuracoes.html" },
      { icone: "", nome: "Sair", link: "entrar.html" }
    ];

    var avatar = localStorage.getItem("avatarUsuarioImagem") ||
      "assets/avatares/unicornio.jpg";

    var paginaAtual =
      (window.location.pathname.split("/").pop() || "").toLowerCase();

    var estilo = document.createElement("style");
    estilo.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap');

      html {
        background: #160526 !important;
        overscroll-behavior-y: auto !important;
      }

      body {
        background: #160526 url('assets/Background%20aprovado%20salvar.jpg') center top / cover no-repeat !important;
        background-attachment: scroll !important;
        overscroll-behavior-y: auto !important;
        color: #fff;
        font-family: 'DM Sans', Arial, sans-serif;
      }

      .clube-topo {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px 20px;
        background: rgba(19,5,34,.72);
        border-bottom: 1px solid rgba(231,189,104,.55);
        box-sizing: border-box;
      }

      .clube-avatar-wrap {
        position: relative;
        flex: 0 0 auto;
        display: block;
        text-decoration: none;
      }

      .clube-avatar {
        width: 58px;
        height: 58px;
        display: block;
        object-fit: cover;
        border-radius: 50%;
        border: 2px solid #d8a63f;
        box-shadow: 0 0 0 3px rgba(123,44,191,.55);
        box-sizing: border-box;
      }

      .clube-avatar-check {
        position: absolute;
        right: -2px;
        bottom: 0;
        width: 22px;
        height: 22px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #7420ce;
        border: 2px solid #fff;
        color: #fff;
        font-size: 12px;
        font-weight: 900;
        box-sizing: border-box;
      }

      .clube-perfil-texto strong {
        display: block;
        color: #fff;
        font-size: 21px;
        line-height: 1.15;
        text-shadow: none !important;
      }

      .clube-perfil-texto span {
        display: block;
        margin-top: 2px;
        color: #ead7ff;
        font-size: 13px;
        text-shadow: none !important;
      }

      .clube-estrelas {
        margin-left: auto;
        color: #e8cfa0;
        font-size: 19px;
        letter-spacing: 6px;
        white-space: nowrap;
        text-shadow: none !important;
      }

      .clube-menu-topo {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding: 11px 14px;
        scrollbar-width: none;
        background: rgba(19,5,34,.72);
        border-bottom: 2px solid #d8a63f;
        box-sizing: border-box;
      }

      .clube-menu-topo::-webkit-scrollbar { display: none; }

      .clube-menu-topo a {
        flex: 0 0 auto;
        color: #fff !important;
        text-decoration: none;
        font-size: 14px;
        font-weight: 700;
        padding: 10px 13px;
        border: 1px solid rgba(231,189,104,.38);
        border-radius: 999px;
        background: rgba(54,22,78,.72);
        white-space: nowrap;
        box-sizing: border-box;
        text-shadow: none !important;
      }

      .clube-menu-topo a.ativo {
        border-color: #d8a63f;
        background: rgba(225,184,91,.22);
        color: #ffe6a8 !important;
      }

      h1, h2, h3, p, li, label, small {
        text-shadow: none !important;
      }

      h1, h2, h3 {
        color: #ffd98a;
      }

      input, textarea, select {
        background: #fff;
        color: #2a0752;
      }

      input::placeholder, textarea::placeholder {
        color: #5b5470;
        opacity: 1;
      }
    `;
    document.head.appendChild(estilo);

    var links = itens.map(function (item) {
      var ativo = item.link === paginaAtual ? ' class="ativo"' : "";
      var icone = item.icone ? item.icone + " " : "";
      return '<a href="' + item.link + '"' + ativo + ">" +
        icone + item.nome + "</a>";
    }).join("");

    var html =
      '<header class="clube-topo">' +
        '<a class="clube-avatar-wrap" href="perfil.html" aria-label="Meu Perfil">' +
          '<img class="clube-avatar" src="' + avatar + '" alt="Minha foto de perfil">' +
          '<span class="clube-avatar-check">✓</span>' +
        "</a>" +
        '<div class="clube-perfil-texto">' +
          "<strong>Meu Perfil</strong>" +
          "<span>Personalize seu avatar</span>" +
        "</div>" +
        '<div class="clube-estrelas">✧ ✦ ✧</div>' +
      "</header>" +
      '<nav class="clube-menu-topo" aria-label="Menu principal">' +
        links +
      "</nav>";

    document.body.insertAdjacentHTML("afterbegin", html);

    var menu = document.querySelector(".clube-menu-topo");
    if (menu) menu.scrollLeft = 0;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", montarMenu);
  } else {
    montarMenu();
  }
})();