/* Clube Shô Magnético — topo único
   Ícone em cima, nome embaixo, faixa parada onde a pessoa está,
   sem menu de baixo. */
(function () {
  function arrumarTopo() {
    /* Sem menu de baixo */
    document.querySelectorAll(".rodape,.barra-inferior,.menu-inferior").forEach(function (el) {
      el.remove();
    });

    /* Foto de perfil salva */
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
      if (destino === paginaAtual) {
        link.classList.add("ativo");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("ativo");
        link.removeAttribute("aria-current");
      }
    });

    /* Faixa abre parada no item atual, sem voltar para o Início
       e sem rolar a página inteira */
    var ativo = menu.querySelector("a.ativo");
    if (ativo) {
      menu.scrollLeft = ativo.offsetLeft - (menu.clientWidth / 2) + (ativo.offsetWidth / 2);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrumarTopo);
  } else {
    arrumarTopo();
  }
  window.addEventListener("load", arrumarTopo);
})();