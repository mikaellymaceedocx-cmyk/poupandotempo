
/* Clube Shô Magnético — aparência */
(function(){
  try {
    var e = localStorage.getItem("aparenciaClube") || "escuro";
    var claro = e === "claro" ||
      (e === "automatico" && window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches);
    document.body.classList.toggle("claro", claro);
  } catch(_) {}
})();

/* Clube Shô Magnético — topo único */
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

    if (!menu.querySelector('a[href="painel.html"]')) {
      var inicio = document.createElement("a");
      inicio.href = "painel.html";
      inicio.innerHTML = '<span class="menu-icone">⌂</span><span class="menu-nome">Início</span>';
      menu.insertBefore(inicio, menu.firstChild);
    }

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
        menu.addEventListener(evento, function () {
          pessoaArrastou = true;
        }, { passive: true });
      });
    }
  }

  /* ===== Central de notificações ===== */

  var NOTIFICACOES_PADRAO = [
    {
      id: "2026-12-28-lago-atualizou",
      categoria: "Atualização da ferramenta",
      data: "28/12/2026",
      titulo: "✨ Atualização na ferramenta",
      texto: "O menu Lago de conteúdos atualizou: agora você cria seus ganchos magnéticos na sua conversa-mãe, sem começar do zero toda vez.",
      link: "lago-conteudos.html"
    },
    {
      id: "2026-12-28-comunidade",
      categoria: "Comunidade",
      data: "28/12/2026",
      titulo: "💜 Comunidade Shô Magnética",
      texto: "A comunidade está aberta no WhatsApp, com Avisos, Suporte e Depoimentos.",
      link: "https://chat.whatsapp.com/FYoOJ8RvAQMDKVzzx6CCmQ"
    },
    {
      id: "2026-12-27-bem-vinda",
      categoria: "Boas-vindas",
      data: "27/12/2026",
      titulo: "💜 Bem-vinda ao Clube Shô Magnético",
      texto: "Aqui no sininho chegam todas as atualizações da ferramenta e da área de membros.",
      link: ""
    }
  ];

  var NOTIFICACOES = NOTIFICACOES_PADRAO.slice();
  var LINK_COMUNIDADE = "https://chat.whatsapp.com/FYoOJ8RvAQMDKVzzx6CCmQ";

  function escaparHTML(valor) {
    return String(valor == null ? "" : valor).replace(/[&<>"']/g, function (caractere) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[caractere];
    });
  }

  function linkSeguro(valor) {
    var link = String(valor || "").trim();
    if (!link) return "";

    if (/^https:\/\//i.test(link)) return link;
    if (/^(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+(?:[?#][^\s]*)?$/i.test(link)) return link;

    return "";
  }

  function carregarComunicados() {
    return fetch("dados/comunicados.json?v=1", { cache: "no-store" })
      .then(function (resposta) {
        if (!resposta.ok) throw new Error("Falha ao consultar dados/comunicados.json.");
        return resposta.json();
      })
      .then(function (dados) {
        if (!dados || !Array.isArray(dados.comunicados)) {
          throw new Error("Formato inválido em dados/comunicados.json.");
        }

        NOTIFICACOES = dados.comunicados
          .filter(function (n) {
            return n &&
              n.publicado === true &&
              n.id != null &&
              n.titulo != null &&
              n.texto != null;
          })
          .map(function (n) {
            return {
              id: String(n.id),
              categoria: String(n.categoria || "Comunicado"),
              data: String(n.data || ""),
              titulo: String(n.titulo),
              texto: String(n.texto),
              link: linkSeguro(n.link)
            };
          });

        atualizarNumeroSino();

        if (document.getElementById("notificacoes-clube")) {
          renderizarNotificacoes();
        }
      })
      .catch(function (erro) {
        console.warn("Central de notificações: usando comunicados locais.", erro);
        NOTIFICACOES = NOTIFICACOES_PADRAO.slice();
        atualizarNumeroSino();

        if (document.getElementById("notificacoes-clube")) {
          renderizarNotificacoes();
        }
      });
  }

  function notificacoesLidas() {
    try {
      var dados = JSON.parse(localStorage.getItem("avisosLidos") || "[]");
      return Array.isArray(dados) ? dados : [];
    } catch (e) {
      return [];
    }
  }

  function salvarNotificacoesLidas(lidas) {
    try {
      localStorage.setItem("avisosLidos", JSON.stringify(lidas));
    } catch (e) {}
  }

  function ofertasProntas() {
    try {
      var fila = JSON.parse(localStorage.getItem("filaDivulgacao") || "[]");
      return Array.isArray(fila)
        ? fila.filter(function (p) { return p.status !== "enviado"; }).length
        : 0;
    } catch (e) {
      return 0;
    }
  }

  function atualizarNumeroSino() {
    var lidas = notificacoesLidas();

    var naoLidas = NOTIFICACOES.filter(function (n) {
      return !lidas.includes(n.id);
    }).length;

    document.querySelectorAll(".sino").forEach(function (sino) {
      var numero = sino.querySelector("b");

      if (!numero) {
        numero = document.createElement("b");
        sino.appendChild(numero);
      }

      numero.textContent = naoLidas;
      numero.style.cssText =
        "position:absolute;top:-8px;right:-10px;" +
        "background:#e11d48;color:#fff;border-radius:999px;" +
        "font-size:12px;font-weight:800;padding:2px 7px;" +
        "display:" + (naoLidas > 0 ? "block" : "none") + ";";
    });
  }

  function fecharNotificacoes() {
    var aberto = document.getElementById("notificacoes-clube");
    if (aberto) aberto.remove();

    document.removeEventListener("click", fecharAoTocarFora);
    document.body.style.overflow = "";
  }

  function fecharAoTocarFora(e) {
    var caixa = document.getElementById("notificacoes-clube");

    if (
      caixa &&
      !caixa.contains(e.target) &&
      !e.target.closest(".sino")
    ) {
      fecharNotificacoes();
    }
  }

  function marcarNotificacaoComoLida(id) {
    var lidas = notificacoesLidas();

    if (!lidas.includes(id)) {
      lidas.push(id);
      salvarNotificacoesLidas(lidas);
    }

    renderizarNotificacoes();
  }

  function marcarNotificacaoComoNaoLida(id) {
    var lidas = notificacoesLidas();

    lidas = lidas.filter(function (item) {
      return item !== id;
    });

    salvarNotificacoesLidas(lidas);
    renderizarNotificacoes();
  }

  function marcarTodasNotificacoesComoLidas() {
    salvarNotificacoesLidas(
      NOTIFICACOES.map(function (n) {
        return n.id;
      })
    );

    renderizarNotificacoes();
  }

  function renderizarNotificacoes() {
    var caixa = document.getElementById("notificacoes-clube");
    if (!caixa) return;

    var lidas = notificacoesLidas();
    var prontas = ofertasProntas();

    var html =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
        '<strong style="font-size:24px;color:#fff;">🔔 Notificações</strong>' +
        '<button id="notificacoes-fechar" type="button" ' +
        'style="background:#36164e;color:#fff;border:1px solid rgba(231,189,104,.7);border-radius:999px;width:42px;height:42px;font-size:19px;cursor:pointer;">✕</button>' +
      '</div>';

    html +=
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px;">' +
        '<span style="color:#ffe6a8;font-size:14px;font-weight:700;">' +
          NOTIFICACOES.filter(function (n) {
            return !lidas.includes(n.id);
          }).length + ' aviso(s) não lido(s)' +
        '</span>' +
        '<button id="notificacoes-marcar-todas" type="button" ' +
        'style="background:transparent;color:#ffe6a8;border:1px solid #e7bd68;border-radius:999px;padding:9px 13px;font-weight:800;cursor:pointer;">Marcar todas como lidas</button>' +
      '</div>';

    if (prontas > 0) {
      html +=
        '<a href="automacoes.html" style="display:block;margin-top:16px;background:rgba(21,128,61,.3);border:1px solid rgba(34,197,94,.8);border-radius:18px;padding:16px;color:#fff;text-decoration:none;font-weight:800;line-height:1.5;">' +
        '🤖 ' + prontas + ' oferta(s) pendente(s) nas Automações. Toque para conferir.' +
        '</a>';
    }

    NOTIFICACOES.forEach(function (n) {
      var nova = !lidas.includes(n.id);
      var href = linkSeguro(n.link);
      var linkExterno = /^https:\/\//i.test(href);

      html +=
        '<div style="margin-top:16px;background:rgba(255,255,255,.06);border:1px solid rgba(231,189,104,.45);border-radius:18px;padding:16px;">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">' +
            '<strong style="color:#fff;font-size:17px;">' + escaparHTML(n.titulo) + '</strong>' +
            (nova
              ? '<span style="flex:0 0 auto;background:#e11d48;color:#fff;border-radius:999px;font-size:11px;font-weight:900;padding:2px 8px;">NOVA</span>'
              : '<span style="flex:0 0 auto;color:#b8e6c5;font-size:11px;font-weight:800;">LIDA</span>') +
          '</div>' +
          '<div style="margin-top:7px;color:#ffe6a8;font-size:12px;font-weight:700;">' +
            escaparHTML(n.categoria || "Comunicado") +
          '</div>' +
          '<p style="margin:6px 0 0;line-height:1.55;color:#fff;font-size:15px;">' +
            escaparHTML(n.texto) +
          '</p>' +
          '<div style="margin-top:8px;font-size:12px;color:#ffe6a8;font-weight:700;">' +
            escaparHTML(n.data) +
          '</div>' +
          (href
            ? '<a href="' + escaparHTML(href) + '" ' +
              (linkExterno ? 'target="_blank" rel="noopener noreferrer" ' : '') +
              'style="display:inline-block;margin-top:12px;color:#ffe6a8;font-weight:800;text-decoration:underline;">Abrir conteúdo</a>'
            : '') +
          (nova
            ? '<button type="button" data-marcar-lida="' + escaparHTML(n.id) + '" style="display:block;margin-top:12px;background:#e7bd68;color:#29143a;border:0;border-radius:999px;padding:9px 14px;font-weight:900;cursor:pointer;">Marcar como lida</button>'
            : '<button type="button" data-marcar-nao-lida="' + escaparHTML(n.id) + '" style="display:block;margin-top:12px;background:transparent;color:#ffe6a8;border:1px solid #e7bd68;border-radius:999px;padding:9px 14px;font-weight:900;cursor:pointer;">Marcar como não lida</button>') +
        '</div>';
    });

    html +=
      '<a href="' + LINK_COMUNIDADE + '" target="_blank" rel="noopener" ' +
      'style="display:block;text-align:center;margin-top:16px;background:#15803d;color:#fff;font-weight:900;text-decoration:none;border-radius:18px;padding:16px;">' +
      '💜 Abrir a Comunidade</a>';

    caixa.innerHTML = html;

    document.getElementById("notificacoes-fechar")
      .addEventListener("click", fecharNotificacoes);

    document.getElementById("notificacoes-marcar-todas")
      .addEventListener("click", marcarTodasNotificacoesComoLidas);

    caixa.querySelectorAll("[data-marcar-lida]").forEach(function (botao) {
      botao.addEventListener("click", function () {
        marcarNotificacaoComoLida(
          botao.getAttribute("data-marcar-lida")
        );
      });
    });

    caixa.querySelectorAll("[data-marcar-nao-lida]").forEach(function (botao) {
      botao.addEventListener("click", function () {
        marcarNotificacaoComoNaoLida(
          botao.getAttribute("data-marcar-nao-lida")
        );
      });
    });

    atualizarNumeroSino();
  }

  function abrirNotificacoes() {
    if (document.getElementById("notificacoes-clube")) {
      fecharNotificacoes();
      return;
    }

    var caixa = document.createElement("div");
    caixa.id = "notificacoes-clube";

    caixa.style.cssText =
      "position:fixed;z-index:999;inset:0;width:100%;height:100dvh;" +
      "overflow-y:auto;overscroll-behavior:contain;" +
      "-webkit-overflow-scrolling:touch;touch-action:pan-y;" +
      "background:linear-gradient(145deg,#36164e,#140620);" +
      "padding:20px 16px 40px;color:#fff;" +
      "font-family:'DM Sans',Arial,sans-serif;";

    document.body.appendChild(caixa);
    document.body.style.overflow = "hidden";

    renderizarNotificacoes();

    setTimeout(function () {
      document.addEventListener("click", fecharAoTocarFora);
    }, 50);
  }

  function ligarSininho() {
    document.querySelectorAll(".sino").forEach(function (sino) {
      if (sino.dataset.notificacoesLigadas === "1") return;

      sino.dataset.notificacoesLigadas = "1";

      sino.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        abrirNotificacoes();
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

  function mostrarCarregando() {
    var tipo = "";

    try {
      var nav = performance.getEntriesByType("navigation")[0];
      tipo = nav ? nav.type : "";
    } catch (e) {}

    if (tipo !== "reload") return;

    var tela = document.createElement("div");
    tela.id = "carregando-clube";

    tela.style.cssText =
      "position:fixed;inset:0;z-index:9999;display:flex;" +
      "flex-direction:column;align-items:center;justify-content:center;" +
      "gap:14px;background:linear-gradient(145deg,#36164e,#140620);" +
      "color:#fff;font-family:'DM Sans',Arial,sans-serif;" +
      "text-align:center;padding:24px;";

    tela.innerHTML =
      '<img src="assets/ampulheta3d.png" alt="" style="width:64px;height:64px;object-fit:contain;">' +
      '<strong style="font-size:18px;line-height:1.35;color:#ffe6a8 !important;">Carregando o Clube Shô Magnético...</strong>';

    document.body.appendChild(tela);

    function tirar() {
      setTimeout(function () {
        tela.remove();
      }, 1400);
    }

    if (document.readyState === "complete") tirar();
    else window.addEventListener("load", tirar);

    setTimeout(function () {
      tela.remove();
    }, 5000);
  }

  function comecar() {
    mostrarCarregando();
    arrumarTopo();
    ligarSininho();
    carregarComunicados();
    pararNoItemAtual();
  }

  comecar();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ligarSininho);
  }
})();

/* Shopee Vídeo no menu de todas as telas */
(function(){
  var menu = document.querySelector(".menu");
  if (!menu || menu.querySelector('a[href="shopee-video.html"]')) return;

  var a = document.createElement("a");
  a.href = "shopee-video.html";
  a.innerHTML = '<span class="menu-icone">🎬</span><span class="menu-nome">Shopee Vídeo</span>';

  var foto = menu.querySelector('a[href="foto.html"]');

  if (foto && foto.nextSibling) menu.insertBefore(a, foto.nextSibling);
  else menu.appendChild(a);

  if (location.pathname.endsWith("shopee-video.html")) a.classList.add("ativo");
})();
