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