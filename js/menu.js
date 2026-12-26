
/* POUPADOR DE TEMPO DO AFILIADO
   Menu global e identidade visual
*/
(function () {
  if (document.querySelector(".menu-lateral")) return;

  var itens = [
    { icone: "🏠", nome: "Painel", link: "painel.html" },
    { icone: "💜", nome: "Comunidade", link: "comunidade.html" },
    { icone: "🌊", nome: "Lago de conteúdos", link: "lago-conteudos.html" },
    { icone: "✅", nome: "Meu dia", link: "hoje.html" },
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
    { icone: "⚙️", nome: "Configurações", link: "configuracoes.html" }
  ];

  var avatar = localStorage.getItem("avatarUsuarioImagem") ||
    "assets/avatares/unicornio.jpg";

  var nome = localStorage.getItem("nomeExibicao") || "Afiliada";

  var paginaAtual =
    (window.location.pathname.split("/").pop() || "painel.html").toLowerCase();

  var estilo = document.createElement("style");

  estilo.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap');

    body.tema-ferramenta {
      margin: 0;
      padding-left: 220px;
      min-height: 100vh;
      color: #35105f;
      font-family: 'DM Sans', Arial, sans-serif;
      background: radial-gradient(ellipse at 70% 0%, #5a168e 0, #23083f 52%, #160526 100%);
    }

    body.tema-ferramenta h1,
    body.tema-ferramenta h2 {
      font-family: 'Playfair Display', Georgia, serif;
    }

    .menu-lateral {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 220px;
      overflow-y: auto;
      box-sizing: border-box;
      padding: 22px 16px;
      color: #fff;
      background: linear-gradient(180deg, #2a0a52, #160526);
      border-right: 3px solid #d8a63f;
      z-index: 900;
    }

    .menu-perfil {
      position: relative;
      text-align: center;
      padding-bottom: 18px;
      border-bottom: 1px solid rgba(255,255,255,.2);
    }

    .menu-estrelas {
      position: absolute;
      top: 4px;
      right: 10px;
      color: #e8cfa0;
      text-shadow: 0 0 12px #ffd98a;
    }

    .menu-avatar-wrap {
      position: relative;
      display: block;
      width: 118px;
      margin: 0 auto 10px;
    }

    .menu-avatar {
      display: block;
      width: 118px;
      height: 118px;
      object-fit: cover;
      border-radius: 50%;
      border: 4px solid #d8a63f;
      box-shadow: 0 0 0 4px #7b2cbf;
      box-sizing: border-box;
    }

    .menu-avatar-check {
      position: absolute;
      right: 2px;
      bottom: 4px;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: #7420ce;
      color: #fff;
      border: 3px solid #fff;
      font-weight: 900;
    }

    .menu-perfil strong {
      display: block;
      color: #fff;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 21px;
    }

    .menu-perfil > span:last-child {
      color: #ead7ff;
      font-size: 13px;
    }

    .menu-itens {
      display: grid;
      gap: 4px;
      margin-top: 16px;
    }

    .menu-itens a {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 8px;
      border-radius: 12px;
      color: #fff;
      text-decoration: none;
      font-weight: 600;
    }

    .menu-itens a:hover {
      background: rgba(255,255,255,.12);
    }

    .menu-itens a.ativo {
      background: linear-gradient(90deg,#7620c8,#4b087d);
      box-shadow: inset 0 0 0 1px #d8a63f;
    }

    .menu-itens a span {
      width: 26px;
      text-align: center;
      font-size: 20px;
    }

    .menu-frase {
      margin: 26px 4px 8px;
      color: #f4d78c;
      font-family: 'Playfair Display', Georgia, serif;
      font-style: italic;
      font-size: 19px;
    }

    .menu-sair {
      display: inline-block;
      margin: 6px 4px;
      color: #ead7ff;
      text-decoration: none;
      font-weight: 600;
    }

    .topo-ferramenta {
      min-height: 118px;
      display: flex;
      align-items: center;
      gap: 16px;
      color: #fff;
      padding: 14px 22px 4px;
      box-sizing: border-box;
    }

    .topo-marca {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .topo-ampulheta {
      font-size: 52px;
    }

    .topo-marca strong {
      display: block;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 29px;
      line-height: 1.08;
      color: #fff;
    }

    .topo-marca em {
      color: #f0c65d;
      font-style: normal;
    }

    .topo-marca > div > span {
      color: #f4e9ff;
      font-size: 14px;
    }

    .topo-unicornio {
      width: 145px;
      height: 105px;
      object-fit: cover;
      margin-left: auto;
      border-radius: 0 0 70px 70px;
    }

    .topo-acoes {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .topo-sino {
      font-size: 25px;
    }

    .topo-saudacao {
      padding: 11px 17px;
      border: 1px solid #d6a2f4;
      border-radius: 30px;
      background: #2a0a52;
      color: #fff;
      font-weight: 700;
      text-decoration: none;
    }

    body.tema-ferramenta main {
      max-width: min(1100px,100%) !important;
      margin: 10px auto 26px !important;
      padding: 6px 18px 30px !important;
    }

    body.tema-ferramenta footer {
      color: #ead7ff !important;
      text-align: center;
      padding-bottom: 26px;
    }

    @media(max-width:980px) {
      body.tema-ferramenta { padding-left: 170px; }
      .menu-lateral { width: 170px; padding: 18px 10px; }
      .menu-avatar-wrap, .menu-avatar {
        width: 92px;
        height: 92px;
      }
      .topo-unicornio { display: none; }
    }

    @media(max-width:680px) {
      body.tema-ferramenta { padding-left: 0; }

      .menu-lateral {
        position: relative;
        width: 100%;
        height: auto;
        padding: 14px 12px;
        border-right: none;
        border-bottom: 3px solid #d8a63f;
      }

      .menu-avatar-wrap, .menu-avatar {
        width: 76px;
        height: 76px;
      }

      .menu-itens {
        display: flex;
        overflow-x: auto;
        padding-bottom: 7px;
      }

      .menu-itens a { white-space: nowrap; }
      .menu-frase { display: none; }

      .topo-ferramenta {
        min-height: 90px;
        padding: 10px 12px;
      }

      .topo-ampulheta { font-size: 36px; }
      .topo-marca strong { font-size: 21px; }
      .topo-marca > div > span { font-size: 12px; }
    }
  `;

  document.head.appendChild(estilo);
  document.body.classList.add("tema-ferramenta");

  var links = itens.map(function(item) {
    var ativo = item.link === paginaAtual ? ' class="ativo"' : '';

    return '<a href="' + item.link + '"' + ativo + '>' +
      '<span>' + item.icone + '</span>' + item.nome + '</a>';
  }).join("");

  var html =
    '<aside class="menu-lateral">' +
      '<div class="menu-perfil">' +
        '<a class="menu-avatar-wrap" href="perfil.html" title="Personalizar avatar">' +
          '<img class="menu-avatar" src="' + avatar + '" alt="Meu avatar">' +
          '<span class="menu-avatar-check">✓</span>' +
        '</a>' +
        '<span class="menu-estrelas">✧ ✦ ✧</span>' +
        '<strong>Meu Perfil</strong>' +
        '<span>Personalize seu avatar</span>' +
      '</div>' +
      '<nav class="menu-itens" aria-label="Menu principal">' + links + '</nav>' +
      '<p class="menu-frase">Um passo de<br>cada vez 💜</p>' +
      '<a class="menu-sair" href="entrar.html">Sair</a>' +
    '</aside>';

  document.body.insertAdjacentHTML("afterbegin", html);

  if (paginaAtual === "painel.html") {
    document.body.insertAdjacentHTML("afterbegin",
      '<header class="topo-ferramenta">' +
        '<div class="topo-marca">' +
          '<span class="topo-ampulheta">⏳</span>' +
          '<div><strong>Poupador de Tempo<br><em>do Afiliado</em></strong>' +
          '<span>Encontre. Compartilhe. Ganhe.</span></div>' +
        '</div>' +
        '<img class="topo-unicornio" src="assets/avatares/unicornio.jpg" alt="">' +
        '<div class="topo-acoes">' +
          '<span class="topo-sino">🔔</span>' +
          '<a class="topo-saudacao" href="perfil.html">Olá, ' + nome + '! 💜</a>' +
        '</div>' +
      '</header>'
    );
  }

  var ativo = document.querySelector(".menu-itens a.ativo");
  if (ativo) {
    document.querySelector(".menu-itens").scrollLeft=0;
  }

})();

/* letras-visiveis */
(function(){var st=document.createElement('style');st.textContent='h1,h2,h3{color:#ffd98a!important}body{font-size:17px}p,small,label{color:inherit}input::placeholder,textarea::placeholder{color:#5b5470!important;opacity:1}.menu-itens a{color:#fff!important;font-size:16px!important}';document.head.appendChild(st)})();

(function(){var st=document.createElement('style');st.textContent='#resumo,#mensagem,.resumo,.mensagem,details label,details summary{color:#fff!important;font-weight:bold!important;font-size:17px!important}';document.head.appendChild(st)})();

/* background-todos-menus */
(function(){var st=document.createElement('style');st.textContent="body{color:#fff!important}h1,h2,h3{color:#ffd98a!important;text-shadow:0 2px 8px #000}p,li,span,label{color:#fff!important;text-shadow:0 1px 6px #000}.card,section,article{background:linear-gradient(160deg,rgba(42,7,82,.88),rgba(10,0,25,.92))!important;border:2px solid #d8a63f!important;color:#fff!important}input,textarea,select{background:#fff!important;color:#2a0752!important}body{background:url('assets/Background%20aprovado%20salvar.jpg') center top/cover fixed #160526!important}";document.head.appendChild(st)})();


