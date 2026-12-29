
(function () {
  "use strict";

  const API = "/api/admin-comunicados";
  const $ = (id) => document.getElementById(id);

  let comunicados = [];

  async function requisicao(action, dados = {}) {
    const resposta = await fetch(API, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...dados })
    });

    const resultado = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(resultado.mensagem || "Não foi possível concluir a operação.");
    }

    return resultado;
  }

  function mostrarMensagem(id, texto, erro = false) {
    const elemento = $(id);
    elemento.textContent = texto;
    elemento.style.color = erro ? "#ffaaa9" : "#a6efc0";
  }

  function mostrarPainel(autenticado) {
    $("login-area").classList.toggle("oculto", autenticado);
    $("painel-admin").classList.toggle("oculto", !autenticado);
  }

  async function carregarComunicados() {
    $("lista-comunicados").textContent = "Carregando comunicados...";

    try {
      const resposta = await fetch(API, {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store"
      });

      const dados = await resposta.json().catch(() => ({}));

      if (resposta.status === 401) {
        mostrarPainel(false);
        return;
      }

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao carregar comunicados.");
      }

      comunicados = dados.comunicados || [];
      mostrarPainel(true);
      renderizarLista();

    } catch (erro) {
      $("lista-comunicados").textContent = erro.message;
    }
  }

  function criarElemento(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function renderizarLista() {
    const lista = $("lista-comunicados");
    lista.replaceChildren();

    if (!comunicados.length) {
      lista.appendChild(criarElemento("p", "", "Nenhum comunicado cadastrado."));
      return;
    }

    comunicados.forEach((c) => {
      const item = criarElemento("article", "comunicado");

      item.appendChild(criarElemento("div", "meta", c.categoria + " • " + c.data));
      item.appendChild(criarElemento("h3", "", c.titulo));
      item.appendChild(criarElemento("p", "", c.texto));

      item.appendChild(criarElemento(
        "div",
        "status " + (c.publicado ? "publicado" : "rascunho"),
        c.publicado ? "● PUBLICADO" : "● FORA DO AR"
      ));

      if (c.link) {
        item.appendChild(criarElemento("div", "link-aviso", c.link));
      }

      const acoes = criarElemento("div", "acoes");

      const editar = criarElemento("button", "secundario", "Editar");
      editar.type = "button";
      editar.addEventListener("click", () => editarComunicado(c.id));

      const publicar = criarElemento(
        "button",
        "secundario",
        c.publicado ? "Retirar do ar" : "Publicar"
      );
      publicar.type = "button";
      publicar.addEventListener("click", () => alternarPublicacao(c.id));

      const excluir = criarElemento("button", "perigo", "Excluir");
      excluir.type = "button";
      excluir.addEventListener("click", () => excluirComunicado(c.id));

      acoes.append(editar, publicar, excluir);
      item.appendChild(acoes);
      lista.appendChild(item);
    });
  }

  function limparFormulario() {
    $("form-comunicado").reset();
    $("id-comunicado").value = "";
    $("titulo-formulario").textContent = "Criar comunicado";
    $("salvar").textContent = "Salvar comunicado";
    $("cancelar-edicao").classList.add("oculto");
  }

  function editarComunicado(id) {
    const c = comunicados.find((item) => item.id === id);
    if (!c) return;

    $("id-comunicado").value = c.id;
    $("categoria").value = c.categoria;
    $("titulo").value = c.titulo;
    $("texto").value = c.texto;
    $("data").value = c.data;
    $("link").value = c.link || "";

    $("titulo-formulario").textContent = "Editar comunicado";
    $("salvar").textContent = "Salvar alterações";
    $("cancelar-edicao").classList.remove("oculto");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function gerarId() {
    return "aviso-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 8);
  }

  $("form-login").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const botao = $("form-login").querySelector("button");
    botao.disabled = true;

    mostrarMensagem("mensagem-login", "Verificando acesso...");

    try {
      await requisicao("login", { password: $("senha").value });
      $("senha").value = "";
      await carregarComunicados();

    } catch (erro) {
      mostrarMensagem("mensagem-login", erro.message, true);

    } finally {
      botao.disabled = false;
    }
  });

  $("form-comunicado").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const idExistente = $("id-comunicado").value;
    const anterior = comunicados.find((c) => c.id === idExistente);

    const comunicado = {
      id: idExistente || gerarId(),
      categoria: $("categoria").value.trim(),
      titulo: $("titulo").value.trim(),
      texto: $("texto").value.trim(),
      data: $("data").value.trim(),
      link: $("link").value.trim(),
      publicado: anterior ? anterior.publicado : false
    };

    const botao = $("salvar");
    botao.disabled = true;

    mostrarMensagem("mensagem-form", "Salvando comunicado...");

    try {
      await requisicao("save", { comunicado });

      limparFormulario();
      await carregarComunicados();

      mostrarMensagem("mensagem-form", "Comunicado salvo com sucesso.");

    } catch (erro) {
      mostrarMensagem("mensagem-form", erro.message, true);

    } finally {
      botao.disabled = false;
    }
  });

  async function alternarPublicacao(id) {
    const c = comunicados.find((item) => item.id === id);
    if (!c) return;

    const acao = c.publicado ? "retirar do ar" : "publicar";

    if (!confirm("Deseja " + acao + " este comunicado?")) return;

    try {
      await requisicao("toggle", { id });
      await carregarComunicados();
    } catch (erro) {
      alert(erro.message);
    }
  }

  async function excluirComunicado(id) {
    if (!confirm("Excluir definitivamente este comunicado?")) return;

    try {
      await requisicao("delete", { id });
      await carregarComunicados();
    } catch (erro) {
      alert(erro.message);
    }
  }

  $("cancelar-edicao").addEventListener("click", limparFormulario);
  $("atualizar").addEventListener("click", carregarComunicados);

  $("sair").addEventListener("click", async () => {
    try {
      await requisicao("logout");
    } finally {
      comunicados = [];
      mostrarPainel(false);
      limparFormulario();
    }
  });

  carregarComunicados();
})();
