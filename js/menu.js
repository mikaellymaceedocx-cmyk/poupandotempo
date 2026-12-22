/* Poupador de Tempo do Afiliado — menu original + fundo único da rosa roxa
   Mantém a ferramenta do jeito que estava, com a mesma paleta de cores:
   fundo lilás claro, cartões claros e menu gaveta no botão ☰.
   O único acréscimo é um fundo só, o da rosa roxa, atrás de tudo,
   bem suave, como um papel de parede. */
(function () {
  var itens = [
    { icone: "🏠", nome: "Painel", link: "painel.html" },
    { icone: "✅", nome: "Meu dia", link: "hoje.html" },
    { icone: "📣", nome: "Canais & Templates", link: "canais.html" },
    { icone: "🛍️", nome: "Produtos / Ofertas", link: "radar.html" },
    { icone: "🎯", nome: "Nichos", link: "radar.html" },
    { icone: "🤖", nome: "Automações", link: "automacoes.html" },
    { icone: "📸", nome: "Foto do produto", link: "foto.html" },
    { icone: "🗓️", nome: "Agendamentos", link: "agendamentos.html" },
    { icone: "📊", nome: "Relatórios", link: "relatorios.html" },
    { icone: "🎟️", nome: "Cupons", link: "cupons.html" },
    { icone: "💎", nome: "Seu plano", link: "plano.html" },
    { icone: "👤", nome: "Conta", link: "conta.html" },
    { icone: "⚙️", nome: "Configurações", link: "configuracoes.html" }
  ];

  var estilo = document.createElement("style");
  estilo.textContent =
    "body{background-color:#f3efff;background-image:linear-gradient(rgba(243,239,255,.82),rgba(238,228,255,.88)),url('assets/avatares/rosa-roxa.jpg');background-repeat:no-repeat;background-size:auto,cover;background-position:center,center;background-attachment:fixed}"
    + ".card,.cartao,section.painel,.secao,.indicador,.atalho,.atividade,.notificacoes{background-color:rgba(255,255,255,.93)}"
    + "#botao-menu{position:fixed;top:14px;left:14px;z-index:9998;width:48px;height:48px;border:none;border-radius:14px;background:#6d28d9;color:#fff;font-size:24px;cursor:pointer}"
    + "#fundo-menu{position:fixed;inset:0;background:rgba(43,23,69,.45);z-index:9998;display:none}"
    + "#menu-lateral{position:fixed;top:0;left:0;bottom:0;width:280px;max-width:85vw;background:#fff;z-index:9999;transform:translateX(-105%);transition:transform .25s;overflow-y:auto;font-family:Arial,sans-serif}"
    + "#menu-lateral.aberto{transform:translateX(0)}"
    + "#menu-lateral .topo{background:linear-gradient(135deg,#4c1d95,#7c3aed);color:#fff;padding:22px 18px}"
    + "#menu-lateral .topo strong{font-size:19px}"
    + "#menu-lateral .topo span{font-size:13px;color:#ead7ff}"
    + "#menu-lateral .fechar{position:absolute;top:14px;right:14px;width:38px;height:38px;border:none;border-radius:12px;background:rgba(255,255,255,.22);color:#fff;font-size:20px}"
    + "#menu-lateral .plano{padding:14px 18px;background:#f3efff;color:#4c1d95;font-weight:700}"
    + "#menu-lateral a{display:flex;align-items:center;gap:12px;padding:13px 18px;color:#35105f;text-decoration:none;font-weight:600;border-bottom:1px solid #f0e8ff}"
    + "#menu-lateral a span{width:26px;text-align:center;font-size:20px}";
  document.head.appendChild(estilo);

  var botao = document.createElement("