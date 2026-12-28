/* Clube Shô Magnético — topo único
   Ícone em cima, nome embaixo, sem menu de baixo.
   Ao entrar numa tela, a faixa abre parada no item daquela tela,
   em dourado, sem voltar para o Início. Se a pessoa arrastar a
   faixa, ela fica onde parou. */
(function () {
  var pessoaArrastou = false;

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

  /* ===== Sininho de avisos do Clube ===== */
  var AVISOS = [
    { id: "bem-vinda", tipo: "✨ Atualização da ferramenta", titulo: "Bem-vinda ao Clube Shô Magnético 💜", texto: "Aqui no sininho você recebe as atualizações da ferramenta, informações do seu plano e os avisos da comunidade." },
    { id: "topo-novo-2026-12-28", tipo: "✨ Atualização da ferramenta", titulo: "Ferramenta organizada", texto: "Menu de cima igual em todas as telas, background em todos os menus e letras brancas destacadas para você ver tudo direitinho." },
    { id: "comunidade", tipo: "🔔 Comunidade e Avisos", titulo: "Comunidade Shô Magnética", texto: "Entre na comunidade para ver os Avisos, pedir Suporte e ler os Depoimentos das afiliadas." }
  ];
  var LINK_COMUNIDADE = "https://chat.whatsapp.com/FYoOJ8RvAQMDKVzzx6CCmQ";

  function avisosLidos() {
    try { return JSON.parse(localStorage.getItem("avisosLidos") || "[]"); } catch (e) { return []; }
  }
  function ofertasProntas() {
    try {
      var fila = JSON.parse(localStorage.getItem("filaDivulgacao") || "[]");
      return fila.filter(function (p) { return p.status !== "enviado"; }).length;
    } catch (e) { return 0; }
  }
  function textoDoPlano() {
    var plano = (localStorage.getItem("planoAtual") || "").toLowerCase();
    if (plano.includes("vital") && plano.includes("127")) return "Seu plano é o Vitalício 127 ativo. Você não paga mais nada.";
    if (plano.includes("vital")) return "Seu plano é o Vitalício 97 ativo. Você não paga mais nada.";
    if (plano.includes("mensal")) return "Seu plano é o Mensal ativo. Se quiser, você pode passar para o Vitalício por R$ 127 em Seu plano.";
    return "Você ainda não tem plano ativo. Veja as opções em Seu plano: Mensal R$ 60 ou Vitalício R$ 97.";
  }
  function atualizarNumeroSino() {
    var lidos = avisosLidos();
    var naoLidos = AVISOS.filter(function (a) { return !lidos.includes(a.id); }).length;
    var total = naoLidos + ofertasProntas();
    document.querySelectorAll(".sino").forEach(function (sino) {
      var numero = sino.querySelector("b");
      if (!numero) {
        numero = document.createElement("b");
        sino.appendChild(numero);
      }
      numero.textContent = total;
      numero.style.cssText = "position:absolute;top:-8px;right:-10px;background:#e11d48;color:#fff;border-radius:999px;font-size:12px;font-weight:800;padding:2px 7px;display:" + (total > 0 ? "block" : "none") + ";";
    });
  }
  function abrirAvisos() {
    fecharAvisos();
    var fundo = document.createElement("div");
    fundo.id = "avisos-clube";
    fundo.style.cssText = "position:fixed;inset:0;z-index:999;background:rgba(10,2,20,.78);display:flex;align-items:flex-end;justify-content:center;padding:14px;";
    var caixa = document.createElement("div");
    caixa.style.cssText = "width:min(560px,100%);max-height:86vh;overflow:auto;background:linear-gradient(145deg,#36164e,#140620);border:1px solid rgba(231,189,104,.8);border-radius:26px;padding:20px;color:#fff;font-family:'DM Sans',Arial,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.5);";
    var html = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
      '<h2 style="margin:0;font-size:26px;color:#fff;">🔔 Avisos do Clube</h2>' +
      '<button id="avisos-fechar" type="button" style="background:#36164e;color:#fff;border:1px solid rgba(231,189,104,.7);border-radius:999px;width:42px;height:42px;font-size:20px;cursor:pointer;">✕</button></div>';
    var prontas = ofertasProntas();
    if (prontas > 0) {
      html += '<a href="automacoes.html" style="display:block;margin-top:14px;background:rgba(21,128,61,.3);border:1px solid rgba(34,197,94,.8);border-radius:18px;padding:14px;color:#fff;text-decoration:none;font-weight:800;">🤖 Você tem ' + prontas + ' oferta(s) pronta(s) nas Automações. Toque para enviar.</a>';
    }
    AVISOS.forEach(function (aviso) {
      html += '<div style="margin-top:14px;background:rgba(255,255,255,.06);border:1px solid rgba(231,189,104,.45);border-radius:18px;padding:14px;">' +
        '<div style="font-size:13px;font-weight:800;color:#ffe6a8;">' + aviso.tipo + '</div>' +
        '<div style="font-size:18px;font-weight:900;margin-top:4px;color:#fff;">' + aviso.titulo + '</div>' +
        '<p style="margin:6px 0 0;line-height:1.55;color:#fff;">' + aviso.texto + '</p></div>';
    });
    html += '<div style="margin-top:14px;background:rgba(255,255,255,.06);border:1px solid rgba(231,189,104,.45);border-radius:18px;padding:14px;">' +
      '<div style="font-size:13px;font-weight:800;color:#ffe6a8;">💎 Meu plano</div>' +
      '<p style="margin:6px 0 0;line-height:1.55;color:#fff;">' + textoDoPlano() + '</p>' +
      '<a href="plano.html" style="display:block;text-align:center;margin-top:12px;background:linear-gradient(135deg,#ffe9ad,#d9a441);color:#2b0a4a;font-weight:900;text-decoration:none;border-radius:16px;padding:14px;">Ver meu plano</a></div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">' +
      '<a href="' + LINK_COMUNIDADE + '" target="_blank" rel="noopener" style="text-align:center;background:#15803d;color:#fff;font-weight:900;text-decoration:none;border-radius:16px;padding:14px;">🔔 Abrir Avisos</a>' +
      '<a href="' + LINK_COMUNIDADE + '" target="_blank" rel="noopener" style="text-align:center;background:#15803d;color:#fff;font-weight:900;text-decoration:none;border-radius:16px;padding:14px;">💜 Comunidade</a>' +
      '<a href="' + LINK_COMUNIDADE + '" target="_blank" rel="noopener" style="text-align:center;background:#6d28d9;color:#fff;font-weight:900;text-decoration:none;border-radius:16px;padding:14px;">🤝 Suporte</a>' +
      '<a href="' + LINK_COMUNIDADE + '" target="_blank" rel="noopener" style="text-align:center;background:#6d28d9;color:#fff;font-weight:900;text-decoration:none;border-radius:16px;padding:14px;">⭐ Depoimentos</a></div>' +
      '<p style="margin:12px 0 0;line-height:1.5;color:#fff;font-size:14px;">Ao abrir a comunidade, toque no grupo que você quer: Avisos, Suporte ou Depoimentos.</p>';
    caixa.innerHTML = html;
    fundo.appendChild(caixa);
    document.body.appendChild(fundo);
    fundo.addEventListener("click", function (e) { if (e.target === fundo) fecharAvisos(); });
    document.getElementById("avisos-fechar").addEventListener("click", fecharAvisos);
    try { localStorage.setItem("avisosLidos", JSON.stringify(AVISOS.map(function (a) { return a.id; }))); } catch (e) {}
    atualizarNumeroSino();
  }
  function fecharAvisos() {
    var aberto = document.getElementById("avisos-clube");
    if (aberto) aberto.remove();
  }
  function ligarSininho() {
    document.querySelectorAll(".sino").forEach(function (sino) {
      sino.style.position = "relative";
      sino.addEventListener("click", function (e) {
        e.preventDefault();
        abrirAvisos();
      });
    });
    atualizarNumeroSino();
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
    ligarSininho();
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