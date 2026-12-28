/* Clube Shô Magnético — topo único
   Ícone em cima, nome embaixo, faixa parada onde a pessoa está,
   sem menu de baixo. Arrastou para o lado, fica onde parou. */
(function () {
  function arrumarTopo() {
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
      if (destino === paginaAtual) {
        link.classList.add("ativo");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("ativo");
        link.removeAttribute("aria-current");
      }
    });

    /* Faixa fica onde a pessoa parou nesta tela.
       Se ainda não arrastou, abre parada no item atual. */
    var chave = "menuPosicao:" + paginaAtual;
    var salvo = null;
    try { salvo = sessionStorage.getItem(chave); } catch (e) {}
    if (salvo !== null && salvo !== "") {
      menu.scrollLeft = Number(salvo) || 0;
    } else {
      var ativo = menu.querySelector("a.ativo");
      if (ativo) {
        menu.scrollLeft = ativo.offsetLeft - (menu.clientWidth / 2) + (ativo.offsetWidth / 2);
      }
    }

    var esperando = null;
    menu.addEventListener("scroll", function () {
      clearTimeout(esperando);
      esperando = setTimeout(function () {
        try { sessionStorage.setItem(chave, String(menu.scrollLeft)); } catch (e) {}
      }, 120);
    }, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrumarTopo);
  } else {
    arrumarTopo();
  }
})();