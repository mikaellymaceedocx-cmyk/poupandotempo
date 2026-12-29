
const crypto = require("crypto");

const OWNER = "mikaellymaceedocx-cmyk";
const REPO = "poupandotempo";
const BRANCH = "main";
const FILE_PATH = "dados/comunicados.json";
const COOKIE_NAME = "clube_admin_session";
const SESSION_HOURS = 8;

function responder(res, status, dados) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(dados);
}

function segredoConfigurado() {
  return process.env.ADMIN_SESSION_SECRET || "";
}

function criarCookie() {
  const expira = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ ok: true, exp: expira })
  ).toString("base64url");

  const assinatura = crypto
    .createHmac("sha256", segredoConfigurado())
    .update(payload)
    .digest("base64url");

  return payload + "." + assinatura;
}

function validarCookie(req) {
  const cookies = (req.headers.cookie || "").split(";").reduce((obj, parte) => {
    const indice = parte.indexOf("=");

    if (indice > -1) {
      obj[parte.slice(0, indice).trim()] =
        decodeURIComponent(parte.slice(indice + 1).trim());
    }

    return obj;
  }, {});

  const valor = cookies[COOKIE_NAME];

  if (!valor || !segredoConfigurado()) return false;

  const partes = valor.split(".");
  if (partes.length !== 2) return false;

  const esperado = crypto
    .createHmac("sha256", segredoConfigurado())
    .update(partes[0])
    .digest();

  let recebido;

  try {
    recebido = Buffer.from(partes[1], "base64url");
  } catch {
    return false;
  }

  if (
    recebido.length !== esperado.length ||
    !crypto.timingSafeEqual(recebido, esperado)
  ) {
    return false;
  }

  try {
    const sessao = JSON.parse(
      Buffer.from(partes[0], "base64url").toString("utf8")
    );

    return sessao.ok === true && sessao.exp > Date.now();
  } catch {
    return false;
  }
}

function definirCookie(res, valor) {
  res.setHeader(
    "Set-Cookie",
    COOKIE_NAME + "=" + encodeURIComponent(valor) +
    "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
    (SESSION_HOURS * 60 * 60)
  );
}

function apagarCookie(res) {
  res.setHeader(
    "Set-Cookie",
    COOKIE_NAME + "=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"
  );
}

function verificarOrigem(req) {
  const origem = req.headers.origin;
  const host = req.headers.host;

  if (origem && host) {
    try {
      if (new URL(origem).host !== host) return false;
    } catch {
      return false;
    }
  }

  const fetchSite = req.headers["sec-fetch-site"];

  if (fetchSite === "cross-site") return false;

  return true;
}

function tokenGitHub() {
  return process.env.GITHUB_TOKEN || "";
}

async function githubRequest(method, body) {
  const token = tokenGitHub();

  if (!token) {
    throw new Error("Configure GITHUB_TOKEN nas variáveis da Vercel.");
  }

  const url =
    "https://api.github.com/repos/" + OWNER + "/" + REPO +
    "/contents/" + FILE_PATH;

  const resposta = await fetch(url, {
    method,
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + token,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    if (resposta.status === 401 || resposta.status === 403) {
      throw new Error(
        "O GitHub recusou o token. Confira GITHUB_TOKEN e a permissão Contents: Read and write."
      );
    }

    if (resposta.status === 404) {
      throw new Error(
        "Não encontrei dados/comunicados.json no repositório."
      );
    }

    if (resposta.status === 409 || resposta.status === 422) {
      throw new Error(
        "O arquivo foi alterado ou houve conflito. Atualize a lista e tente novamente."
      );
    }

    throw new Error("O GitHub não conseguiu concluir a operação.");
  }

  return dados;
}

async function lerComunicados() {
  const arquivo = await githubRequest("GET");

  const conteudo = Buffer.from(
    arquivo.content,
    "base64"
  ).toString("utf8");

  const dados = JSON.parse(conteudo);

  if (!Array.isArray(dados.comunicados)) {
    throw new Error(
      "O formato de dados/comunicados.json está incorreto."
    );
  }

  return {
    comunicados: dados.comunicados,
    sha: arquivo.sha
  };
}

async function salvarComunicados(comunicados, sha, mensagem) {
  const conteudo = JSON.stringify({ comunicados }, null, 2);

  await githubRequest("PUT", {
    message: mensagem,
    content: Buffer.from(conteudo, "utf8").toString("base64"),
    sha,
    branch: BRANCH
  });
}

function validarComunicado(c) {
  if (!c || typeof c !== "object") return false;

  const campos = ["id", "categoria", "titulo", "texto", "data"];

  for (const campo of campos) {
    if (
      typeof c[campo] !== "string" ||
      !c[campo].trim()
    ) {
      return false;
    }
  }

  if (
    c.id.length > 100 ||
    c.categoria.length > 100 ||
    c.titulo.length > 160 ||
    c.texto.length > 3000 ||
    c.data.length > 20
  ) {
    return false;
  }

  if (c.link && typeof c.link === "string") {
    if (c.link.length > 500) return false;

    if (/^\s*javascript:/i.test(c.link)) return false;

    if (/^https?:\/\//i.test(c.link)) {
      try {
        const url = new URL(c.link);

        if (
          url.protocol !== "https:" &&
          url.protocol !== "http:"
        ) {
          return false;
        }
      } catch {
        return false;
      }
    } else if (
      /^[a-z][a-z0-9+.-]*:/i.test(c.link) ||
      c.link.startsWith("//")
    ) {
      return false;
    }
  }

  return true;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  // TESTE DE DIAGNÓSTICO DA ROTA
  if (req.method === "GET" && req.query?.teste === "1") {
    return res.status(200).json({
      ok: true,
      mensagem: "API administrativa encontrada e executando."
    });
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return responder(res, 405, {
      mensagem: "Método não permitido."
    });
  }

  if (req.method === "POST" && !verificarOrigem(req)) {
    return responder(res, 403, {
      mensagem: "Origem da solicitação não permitida."
    });
  }

  if (
    !process.env.ADMIN_PASSWORD ||
    !segredoConfigurado()
  ) {
    return responder(res, 503, {
      mensagem: "Configure ADMIN_PASSWORD e ADMIN_SESSION_SECRET na Vercel."
    });
  }

  if (req.method === "GET") {
    if (!validarCookie(req)) {
      return responder(res, 401, {
        autenticado: false
      });
    }

    try {
      const dados = await lerComunicados();

      return responder(res, 200, {
        autenticado: true,
        comunicados: dados.comunicados
      });
    } catch (erro) {
      return responder(res, 502, {
        mensagem: erro.message
      });
    }
  }

  const body = req.body || {};
  const action = body.action;

  if (action === "login") {
    const senha = String(body.password || "");
    const correta = String(process.env.ADMIN_PASSWORD);

    const a = Buffer.from(senha);
    const b = Buffer.from(correta);

    const confere =
      a.length === b.length &&
      crypto.timingSafeEqual(a, b);

    if (!confere) {
      return responder(res, 401, {
        mensagem: "Senha administrativa incorreta."
      });
    }

    definirCookie(res, criarCookie());

    return responder(res, 200, {
      ok: true
    });
  }

  if (!validarCookie(req)) {
    apagarCookie(res);

    return responder(res, 401, {
      mensagem: "Sua sessão expirou. Entre novamente."
    });
  }

  if (action === "logout") {
    apagarCookie(res);

    return responder(res, 200, {
      ok: true
    });
  }

  try {
    const dados = await lerComunicados();
    const comunicados = dados.comunicados;

    if (action === "save") {
      const c = body.comunicado;

      if (!validarComunicado(c)) {
        return responder(res, 400, {
          mensagem: "Confira os campos do comunicado."
        });
      }

      const indice = comunicados.findIndex(
        item => item.id === c.id
      );

      if (indice >= 0) {
        c.publicado = comunicados[indice].publicado === true;
        comunicados[indice] = c;
      } else {
        c.publicado = false;
        comunicados.unshift(c);
      }

      await salvarComunicados(
        comunicados,
        dados.sha,
        "Atualiza comunicados do Clube Shô Magnético"
      );

      return responder(res, 200, {
        ok: true
      });
    }

    if (action === "toggle") {
      const item = comunicados.find(
        c => c.id === body.id
      );

      if (!item) {
        return responder(res, 404, {
          mensagem: "Comunicado não encontrado."
        });
      }

      item.publicado = !item.publicado;

      await salvarComunicados(
        comunicados,
        dados.sha,
        "Altera publicação de comunicado"
      );

      return responder(res, 200, {
        ok: true
      });
    }

    if (action === "delete") {
      const restantes = comunicados.filter(
        c => c.id !== body.id
      );

      if (restantes.length === comunicados.length) {
        return responder(res, 404, {
          mensagem: "Comunicado não encontrado."
        });
      }

      await salvarComunicados(
        restantes,
        dados.sha,
        "Exclui comunicado do Clube Shô Magnético"
      );

      return responder(res, 200, {
        ok: true
      });
    }

    return responder(res, 400, {
      mensagem: "Ação não reconhecida."
    });

  } catch (erro) {
    return responder(res, 502, {
      mensagem: erro.message ||
        "Não foi possível concluir a operação."
    });
  }
};
