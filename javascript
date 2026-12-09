const form = document.getElementById("form-entrar");
const botao = document.getElementById("botao-entrar");
const mensagem = document.getElementById("mensagem");
const campoSecret = document.getElementById("secret");
const botaoMostrar = document.getElementById("mostrar-secret");

botaoMostrar.addEventListener("click", () => {
  const mostrar = campoSecret.type === "password";
  campoSecret.type = mostrar ? "text" : "password";
  botaoMostrar.textContent = mostrar ? "🙈" : "👁️";
});

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = "mensagem " + tipo;
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const appId = document.getElementById("appId").value.trim();
  const secret = campoSecret.value.trim();
  const apiUrl = document.getElementById("apiUrl").value.trim();

  if (!appId || !secret || !apiUrl) {
    mostrarMensagem("Preencha App ID, Secret e URL da API para continuar.", "erro");
    return;
  }

  botao.disabled = true;
  botao.textContent = "CONECTANDO...";
  mostrarMensagem("Validando sua conexão com a Shopee...", "");

  try {
    const resposta = await fetch("/api/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, appId, secret, apiUrl }),
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok || !dados.ok) {
      throw new Error(dados.mensagem || "Não foi possível conectar. Confira o App ID e o Secret.");
    }

    // Só o nome de exibição fica no aparelho. O Secret nunca é salvo aqui.
    if (nome) localStorage.setItem("nomeExibicao", nome);

    mostrarMensagem("Conexão aprovada! Abrindo seu Radar de produtos...", "sucesso");

    // Próxima página do projeto: radar.html
    setTimeout(() => {
      window.location.href = "radar.html";
    }, 700);
  } catch (erro) {
    mostrarMensagem(
      erro.message ||
        "Não foi possível conectar agora. Se você abriu pelo GitHub Pages, a parte do servidor ainda precisa ser publicada na Vercel.",
      "erro"
    );
  } finally {
    botao.disabled = false;
    botao.innerHTML = '<span aria-hidden="true">➜</span> ENTRAR';
    campoSecret.value = "";
  }
});