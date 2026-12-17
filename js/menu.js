// Menu lateral do Poupador de Tempo do Afiliado
// Um arquivo só: ele cria o botão ☰ e o menu que desliza da esquerda.
(function () {
  var itens = [
    { icone: "🏠", nome: "Painel", link: "painel.html" },
    { icone: "✅", nome: "Meu dia", link: "hoje.html" },
    { icone: "📣", nome: "Canais & Templates", link: "canais.html" },
    { icone: "🛍️", nome: "Produtos / Ofertas", link: "radar.html" },
    { icone: "🎯", nome: "Nichos", link: "radar.html" },
    { icone: "🤖", nome: "Automações", link: "automacoes.html" },
    { icone: "📸", nome: "Foto do produto", link: "radar.html" },
    { icone: "🗓️", nome: "Agendamentos", link: "agendamentos.html" },
    { icone: "📊", nome: "Relatórios", link: "relatorios.html" },
    { icone: "🎟️", nome: "Cupons", link: "cupons.html"},
    { icone: "👤", nome: "Conta", link: "conta.html" },
    { icone: "⚙️", nome: "Configurações", link: "configuracoes.html"}
  ];

  var estilo = document.createElement("style");
  estilo.textContent =
    "#botao-menu{position:fixed;top:14px;left:14px;z-index:9998;width:48px;height:48px;border:none;border-radius:14px;background:#6d28d9;color:#fff;font-size:24px;box-shadow:0 6px 16px rgba(109,40,217,.35);cursor:pointer}" +
    "#fundo-menu{position:fixed;inset:0;background:rgba(43,23,69,.45);z-index:9998;display:none}" +
    "#menu-lateral{position:fixed;top:0;left:0;bottom:0;width:280px;max-width:85vw;background:#fff;z-index:9999;transform:translateX(-105%);transition:transform .25s ease;overflow-y:auto;box-shadow:4px 0 24px rgba(43,23,69,.25);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    "#menu-lateral.aberto{transform:translateX(0)}" +
    "#menu-lateral .topo{background:linear-gradient(135deg,#6d28d9,#9333ea);color:#fff;padding:22px 18px}" +
    "#menu-lateral .topo strong{display:block;font-size:19px;line-height:1.25}" +
    "#menu-lateral .topo span{display:block;font-size:13px;opacity:.92;margin-top:4px}" +
    "#menu-lateral a,#menu-lateral .breve{display:flex;align-items:center;gap:12px;padding:15px 18px;text-decoration:none;color:#2b1745;font-size:16px;border-bottom:1px solid #f0eaff}" +
    "#menu-lateral a:active{background:#f4f0ff}" +
    "#menu-lateral .breve{opacity:.55}" +
    "#menu-lateral .selo{margin-left:auto;background:#ede9fe;color:#6d28d9;font-size:10px;font-weight:700;border-radius:999px;padding:3px 8px}" +
    "#menu-lateral .fechar{position:absolute;top:14px;right:14px;width:38px;height:38px;border:none;border-radius:12px;background:rgba(255,255,255,.22);color:#fff;font-size:20px;cursor:pointer}" +
    "#menu-lateral .rodape{padding:16px 18px;color:#6b5b84;font-size:13px}";
  document.head.appendChild(estilo);

  var botao = document.createElement("button");
  botao.id = "botao-menu";
  botao.type = "button";
  botao.setAttribute("aria-label", "Abrir menu");
  botao.textContent = "☰";

  var fundo = document.createElement("div");
  fundo.id = "fundo-menu";

  var menu = document.createElement("nav");
  menu.id = "menu-lateral";
  var html = '<div class="topo"><button class="fechar" type="button" aria-label="Fechar menu">✕</button>' +
    "<strong>💜 Poupador de Tempo do Afiliado</strong><span>Encontre. Compartilhe. Ganhe.</span></div>";
  itens.forEach(function (item) {
    if (item.breve) {
      html += '<div class="breve"><span>' + item.icone + "</span>" + item.nome + '<span class="selo">EM BREVE</span></div>';
    } else {
      html += '<a href="' + item.link + '"><span>' + item.icone + "</span>" + item.nome + "</a>";
    }
  });
  html += '<div class="rodape">Um passo de cada vez 💜</div>';
  menu.innerHTML = html;

  function abrir() {
    menu.classList.add("aberto");
    fundo.style.display = "block";
  }
  function fechar() {
    menu.classList.remove("aberto");
    fundo.style.display = "none";
  }

  botao.addEventListener("click", abrir);
  fundo.addEventListener("click", fechar);
  menu.querySelector(".fechar").addEventListener("click", fechar);

  document.body.appendChild(botao);
  document.body.appendChild(fundo);
  document.body.appendChild(menu);
})();