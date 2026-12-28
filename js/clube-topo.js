/* Clube Shô Magnético — topo único
   Ícone em cima, nome embaixo, sem menu de baixo.
   Ao entrar numa tela, a faixa abre parada no item daquela tela,
   em dourado, sem voltar para o Início. Se a pessoa arrastar a
   faixa, ela fica onde parou. */
(function () {
  var pessoaArrastou = false;

  function arrumarTopo() {
    /* Força a versão nova do visual, sem ficar preso na antiga */
    document.querySelectorAll('link[href*="clube-topo.css"]').forEach(function (link) {
      link.href = "css/clube-topo.css?v=4";
    });
    document.querySelectorAll(".rodape,.barra-inferior,.menu-inferior").forEach(function (el) {
      el.remove();
    });

    var avatar = null;
    try { avatar = localStorage.getItem("avatarUsuarioImagem"); } catch (e) {}
    if (avatar) {
      var foto = document.getElementById("foto-perfil");
      if (foto) foto.src = avatar;
    }

    /* Correções vistas no vídeo: sem número inventado no sino,
       plano de verdade no Painel, letra legível em Seu plano */
    if (!document.getElementById("clube-correcoes")) {
      var estilo = document.createElement("style");
      estilo.id = "clube-correcoes";
      estilo.textContent =
        ".sino:after{content:none !important;}" +
        "main .atual h2{color:#2b0a4a !important;}" +
        "main .atual p,main .atual strong{color:#2b0a4a !important;}" +
        /* Puxar para atualizar sem camada duplicada/sombra atrás */
        "html,body{overscroll-behavior-y:auto !important;}" +
        /* Background do jeito que dava certo antes: camada única atrás,
           puxar para atualizar sem sombra duplicada */
        "body{background:#160526 !important;}" +
        "body::before{content:\"\" !important;display:block !important;position:fixed !important;inset:0 !important;background:url(\"assets/Background%20aprovado%20salvar.jpg\") center top/cover no-repeat !important;z-index:-2 !important;}" +
        "body::after{content:\"\" !important;display:block !important;position:fixed !important;inset:0 !important;background:rgba(22,5,38,.45) !important;z-index:-1 !important;}" +
        "main h1,main h2,main h3{text-shadow:none !important;}";
      document.head.appendChild(estilo);
    }
    document.querySelectorAll(".sino b,#sino-numero").forEach(function (numero) {
      if ((numero.textContent || "").trim() === "0") numero.style.display = "none";
    });
    var nomePlano = document.getElementById("nome-plano");
    if (nomePlano) {
      var planoSalvo = (localStorage.getItem("planoAtual") || "").toLowerCase();
      if (planoSalvo.includes("vital") && planoSalvo.includes("127")) nomePlano.textContent = "Vitalício 127 ativo";
      else if (planoSalvo.includes("vital")) nomePlano.textContent = "Vitalício 97 ativo";
      else if (planoSalvo.includes("mensal")) nomePlano.textContent = "Mensal ativo";
      else nomePlano.textContent = "Nenhum plano ativo ainda";
    }

    var menu = document.querySelector(".menu");
    if (!menu) return;

    var paginaAtual = (location.pathname.split("/").pop() || "painel.html").toLowerCase();
    if (!paginaAtual) paginaAtual = "painel.html";

    menu.querySelectorAll("a").forEach(function (link) {
      var texto = (link.textContent || "").trim().replace(/\s+/g, " ");
      if (!link.querySelector(".menu-icone")) {
        var partes = texto.split(" ");
        var icone = partes[0];
        var nome = partes.slice(1).join(" ");
        if (!nome) { nome = icone; icone = "🚪"; }
        link.innerHTML =
          '<span class="menu-icone">' + icone + "</span>" +
          '<span class="menu-nome">' + nome + "</span>";
      }
      var destino = (link.getAttribute("href") || "").split("?")[0].split("#")[0].toLowerCase();
      /* Sem porta no Sair, e todos os quadradinhos do mesmo tamanho */
      if (destino === "entrar.html") {
        var iconeSair = link.querySelector(".menu-icone");
        if (iconeSair) iconeSair.remove();
        link.style.setProperty("justify-content", "center", "important");
      }
      link.style.setProperty("width", "92px", "important");
      link.style.setProperty("min-width", "92px", "important");
      link.style.setProperty("max-width", "92px", "important");
      link.style.setProperty("height", "64px", "important");
      link.style.setProperty("flex", "0 0 92px", "important");
      if (destino === paginaAtual) {
        link.classList.add("ativo");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("ativo");
        link.removeAttribute("aria-current");
      }
    });

    if (!menu.dataset.arrastoVigiado) {
      menu.dataset.arrastoVigiado = "1";
      ["pointerdown", "touchstart", "wheel"].forEach(function (evento) {
        menu.addEventListener(evento, function () { pessoaArrastou = true; }, { passive: true });
      });
    }
  }

  function pararNoItemAtual() {
    if (pessoaArrastou) return;
    var menu = document.querySelector(".menu");
    if (!menu) return;
    var ativo = menu.querySelector("a.ativo");
    if (!ativo) return;
    var centroMenu = menu.getBoundingClientRect().left + menu.clientWidth / 2;
    var centroItem = ativo.getBoundingClientRect().left + ativo.offsetWidth / 2;
    menu.scrollLeft += centroItem - centroMenu;
  }

  function comecar() {
    arrumarTopo();
    pararNoItemAtual();
    requestAnimationFrame(pararNoItemAtual);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(pararNoItemAtual);
    }
    window.addEventListener("load", pararNoItemAtual);
    setTimeout(pararNoItemAtual, 350);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", comecar);
  } else {
    comecar();
  }
})();