/* Poupador de Tempo do Afiliado — tema único da ferramenta
   Menu lateral roxo fixo + topo da marca + mesma paleta roxo/dourado
   em todas as páginas que carregam js/menu.js.
   A tela perfil.html já tem esse visual no HTML e não carrega este arquivo. */
(function () {
  if (document.querySelector(".menu-lateral")) return;

  var itens = [
    { icone: "🏠", nome: "Painel", link: "painel.html" },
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

  var avatar = localStorage.getItem("avatarUsuarioImagem") || "assets/avatares/unicornio.jpg";
  var nome = localStorage.getItem("nomeExibicao") || "Afiliada";
  var paginaAtual = (window.location.pathname.split("/").pop() || "painel.html").toLowerCase();

  var estilo = document.createElement("style");
  estilo.textContent = [
    "@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap');",
    "body.tema-ferramenta{margin:0;padding-left:220px;min-height:100vh;color:#35105f;font-family:'DM Sans',Arial,sans-serif;background:radial-gradient(ellipse at 70% 0%,#5a168e 0,#23083f 52%,#160526 100%)}",
    "body.tema-ferramenta h1,body.tema-ferramenta h2{font-family:'Playfair Display',Georgia,serif}",
    /* menu lateral */
    ".menu-lateral{position:fixed;top:0;left:0;bottom:0;width:220px;overflow-y:auto;padding:22px 16px;color:#fff;background:linear-gradient(180deg,#2a0a52,#160526);border-right:3px solid #d8a63f;z-index:900;font-family:'DM Sans',Arial,sans-serif}",
    ".menu-perfil{text-align:center;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,.2)}",
    ".menu-avatar-wrap{position:relative;width:118px;margin:0 auto 10px;display:block}",
    ".menu-avatar{width:118px;height:118px;display:block;object-fit:cover;border-radius:50%;border:4px solid #d8a63f;box-shadow:0 0 0 4px #7b2cbf}",
    ".menu-avatar-check{position:absolute;right:2px;bottom:4px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#7420ce;color:#fff;border:3px solid #fff;font-weight:900}",
    ".menu-perfil strong{display:block;font-size:21px;color:#fff}",
    ".menu-perfil span{font-size:13px;color:#ead7ff}",
    ".menu-itens{display:grid;gap:4px;margin-top:16px}",
    ".menu-itens a{display:flex;align-items:center;gap:12px;padding:10px 8px;border-radius:12px;color:#fff;text-decoration:none;font-weight:600}",
    ".menu-itens a:hover{background:rgba(255,255,255,.12)}",
    ".menu-itens a.ativo{background:linear-gradient(90deg,#7620c8,#4b087d);box-shadow:inset 0 0 0 1px #d8a63f}",
    ".menu-itens a span{width:26px;text-align:center;font-size:20px}",
    ".menu-frase{margin:26px 4px 8px;font-family:'Playfair Display',Georgia,serif;font-style:italic;color:#f4d78c;font-size:19px;line-height:1.35}",
    ".menu-sair{display:inline-block;margin:6px 4px;color:#ead7ff;text-decoration:none;font-weight:600}",
    /* topo da marca */
    ".topo-ferramenta{min-height:118px;display:flex;align-items:center;gap:16px;color:#fff;padding:14px 22px 4px;position:relative;overflow:hidden}",
    ".topo-marca{display:flex;align-items:center;gap:14px;z-index:1}",
    ".topo-ampulheta{font-size:52px;filter:drop-shadow(0 6px 8px #10001f)}",
    ".topo-marca strong{display:block;font-family:'Playfair Display',Georgia,serif;font-size:29px;line-height:1.08;color:#fff}",
    ".topo-marca em{color:#f0c65d;font-style:normal}",
    ".topo-marca>div>span{color:#f4e9ff;font-size:14px}",
    ".topo-unicornio{width:170px;height:118px;object-fit:cover;object-position:center 22%;margin-left:auto;border-radius:0 0 80px 80px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent)}",
    ".topo-acoes{display:flex;align-items:center;gap:14px;z-index:1}",
    ".topo-sino{position:relative;font-size:25px}",
    ".topo-sino b{position:absolute;top:-7px;right:-9px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#e11d48;color:#fff;font-size:12px}",
    ".topo-saudacao{padding:11px 17px;border:1px solid #d6a2f4;border-radius:30px;background:#2a0a52;font-weight:700;white-space:nowrap;color:#fff;text-decoration:none}",
    /* cabeçalho próprio de cada página vira título dentro do tema */
    "body.tema-ferramenta>header{background:transparent!important;padding:14px 22px 6px!important;color:#fff;border:none!important;border-radius:0!important;box-shadow:none!important}",
    "body.tema-ferramenta>header h1{color:#fff}",
    "body.tema-ferramenta>header p{color:#ead7ff}",
    "body.tema-ferramenta>header.topo{position:static}",
    "body.tema-ferramenta>header .topo-linha{max-width:1100px;margin:0 auto}",
    /* conteúdo */
    "body.tema-ferramenta main{max-width:min(1100px,100%)!important;margin:10px auto 26px!important;padding:6px 18px 30px!important}",
    "body.tema-ferramenta .card,body.tema-ferramenta .cartao,body.tema-ferramenta section.painel,body.tema-ferramenta .indicador,body.tema-ferramenta .atalho,body.tema-ferramenta .atividade,body.tema-ferramenta .notificacoes{background:linear-gradient(145deg,rgba(255,247,255,.97),rgba(238,220,255,.96))!important;border:2px solid #d6a348!important;border-radius:22px!important;box-shadow:0 10px 26px rgba(13,0,29,.35)!important;color:#35105f}",
    "body.tema-ferramenta .plano-card{border:2px solid #e7c477!important;border-radius:24px!important}",
    "body.tema-ferramenta .secao>h2,body.tema-ferramenta main>h2{color:#f4d78c}",
    "body.tema-ferramenta footer{color:#ead7ff!important;text-align:center;padding:0 18px 26px}",
    /* botões e campos */
    "body.tema-ferramenta .botao,body.tema-ferramenta #salvar,body.tema-ferramenta .salvar{background:linear-gradient(100deg,#4a087f,#8c18e9,#4b087f)!important;color:#fff!important;border:2px solid #f0c85f!important;border-radius:40px!important;font-weight:800}",
    "body.tema-ferramenta .botao-claro,body.tema-ferramenta .claro{background:#f2e2ff!important;color:#57128e!important;border:1px solid #d7a0f2!important;border-radius:40px!important;font-weight:700}",
    "body.tema-ferramenta input,body.tema-ferramenta select,body.tema-ferramenta textarea{border:1px solid #d7a0f2!important;border-radius:14px!important;background:#fff!important;color:#35105f}",
    "body.tema-ferramenta .opcoes button.ativo,body.tema-ferramenta .periodos button.ativo,body.tema-ferramenta nav.abas a.ativo{background:#7620c8!important;color:#fff!important;border-color:#d8a63f!important}",
    /* significados preservados: verde, vermelho e laranja continuam */
    "body.tema-ferramenta #baixar{background:#16a34a!important;border-color:#bbf7d0!important}",
    "body.tema-ferramenta .botao-perigo{background:#fee2e2!important;color:#991b1b!important;border:1px solid #fca5a5!important}",
    "body.tema-ferramenta .aviso{border-radius:16px!important}",
    /* tablet */
    "@media (max-width:980px){body.tema-ferramenta{padding-left:170px}.menu-lateral{width:170px;padding:18px 10px}.menu-avatar-wrap,.menu-avatar{width:92px;height:92px}.topo-unicornio{display:none}}",
    /* celular: menu vira faixa no topo, itens em rolagem horizontal */
    "@media (max-width:680px){body.tema-ferramenta{padding-left:0}.menu-lateral{position:static;width:auto;height:auto;padding:16px 12px;border-right:none;border-bottom:3px solid #d8a63f}.menu-avatar-wrap,.menu-avatar{width:88px;height:88px}.menu-itens{display:flex;overflow-x:auto;padding-bottom:6px}.menu-itens a{white-space:nowrap}.menu-frase{display:none}.topo-ferramenta{min-height:96px;padding:10px 12px 2px;gap:10px}.topo-ampulheta{font-size:38px}.topo-marca strong{font-size:21px}.topo-marca>div>span{font-size:12px}.topo-saudacao{padding:9px 12px;font-size:13px}body.tema-ferramenta>header{padding:12px 14px 4px!important}body.tema-ferramenta main{padding:4px 12px 24px!important}}"
  ].join("\n");
  document.head.appendChild(estilo);
  document.body.classList.add("tema-ferramenta");

  var links = itens.map(function (item) {
    var ativo = item.link === paginaAtual ? ' class="ativo"' : "";
    return '<a href="' + item.link + '"' + ativo + '><span>' + item.icone + "</span>" + item.nome + "</a>";
  }).join("");

  var html =
    '<aside class="menu-lateral">' +
      '<div class="menu-perfil">' +
        '<a class="menu-avatar-wrap" href="perfil.html" title="Escolher avatar">' +
          '<img class="menu-avatar" src="' + avatar + '" alt="Meu avatar">' +
          '<span class="menu-avatar-check" aria-hidden="true">✓</span>' +
        "</a>" +
        "<strong>Meu Perfil</strong><span>Personalize seu avatar</span>" +
      "</div>" +
      '<nav class="menu-itens" aria-label="Menu principal">' + links + "</nav>" +
      '<p class="menu-frase">Um passo de<br>cada vez 💜</p>' +
      '<a class="menu-sair" href="entrar.html">Sair</a>' +
    "</aside>" +
    '<header class="topo-ferramenta">' +
      '<div class="topo-marca"><span class="topo-ampulheta" aria-hidden="true">⏳</span>' +
        "<div><strong>Poupador de Tempo<br><em>do Afiliado</em></strong>" +
        "<span>Encontre. Compartilhe. Ganhe.</span></div></div>" +
      '<img class="topo-unicornio" src="assets/avatares/unicornio.jpg" alt="" aria-hidden="true">' +
      '<div class="topo-acoes"><span class="topo-sino" aria-label="3 notificações">🔔<b>3</b></span>' +
      '<a class="topo-saudacao" href="perfil.html">Olá, ' + nome + "! 💜 ⌄</a></div>" +
    "</header>";

  document.body.insertAdjacentHTML("afterbegin", html);if(paginaAtual!=="painel.html"){var t=document.querySelector(".topo-ferramenta");if(t)t.remove();}var a=document.querySelector(".menu-itens a.ativo");if(a)a.scrollIntoView({block:"nearest",inline:"center"});
var est=document.createElement("div");est.className="estrelas-topo";est.textContent="✦ ✦ ✦";est.setAttribute("aria-hidden","true");document.body.appendChild(est);var st=document.createElement("style");st.textContent=".estrelas-topo{position:fixed;top:70px;right:14px;z-index:60;color:#f5c86b;font-size:16px;letter-spacing:6px;text-shadow:0 0 10px rgba(245,200,107,.85);pointer-events:none}";document.head.appendChild(st);})();