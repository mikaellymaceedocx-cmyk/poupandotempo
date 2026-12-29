
const crypto = require("crypto");

const OWNER = "mikaellymaceedocx-cmyk";
const REPO = "poupandotempo";
const BRANCH = "main";
const FILE = "dados/comunicados.json";
const COOKIE = "clube_admin";
const SESSION_HOURS = 8;

function responder(res, status, dados) {
  return res.status(status).json(dados);
}

function segredo() {
  return process.env.ADMIN_SESSION_SECRET || "";
}

function assinar(valor) {
  return crypto.createHmac("sha256", segredo())
    .update(valor).digest("base64url");
}

function criarSessao() {
  const payload = Buffer.from(JSON.stringify({
    exp: Date.now() + SESSION_HOURS * 3600000
  })).toString("base64url");

  return payload + "." + assinar(payload);
}

function validarSessao(req) {
  if (!segredo()) return false;

  const cookies = (req.headers.cookie || "").split(";").map(v => v.trim());
  const item = cookies.find(v => v.startsWith(COOKIE + "="));
  if (!item) return false;

  const token = item.slice(COOKIE.length + 1);
  const partes = token.split(".");
  if (partes.length !== 2) return false;

  const esperado = assinar(partes[0]);
  const a = Buffer.from(partes[1]);
  const b = Buffer.from(esperado);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const dados = JSON.parse(Buffer.from(partes[0], "base64url").toString());
    return dados.exp > Date.now();
  } catch {
    return false;
  }
}

function origemValida(req) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin || !host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function cookieSessao(valor, maxAge) {
  return COOKIE + "=" + valor +
    "; Path=/api/admin-comunicados; HttpOnly; Secure; SameSite=Strict; Max-Age=" + maxAge;
}

async function github(metodo, conteudo, sha) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Configure o GITHUB_TOKEN na Vercel.");

  const url = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}`;

  const headers = {
    Authorization: "Bearer " + token,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };

  if (metodo === "GET") {
    const r = await fetch(url + "?ref=" + BRANCH, { headers });
    if (!r.ok) throw new Error("Não foi possível ler os comunicados no GitHub.");
    const d = await r.json();
    return {
      sha: d.sha,
      dados: JSON.parse(Buffer.from(d.content, "base64").toString("utf8"))
    };
  }

  const r = await fetch(url, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Atualiza comunicados do Clube Shô Magnético",
      content: Buffer.from(JSON.stringify(conteudo, null, 2)).toString("base64"),
      sha,
      branch: BRANCH
    })
  });

  if (r.status === 409 || r.status === 422) {
    throw new Error("O arquivo mudou. Atualize a página e tente novamente.");
  }

  if (!r.ok) throw new Error("O GitHub não conseguiu salvar os comunicados.");
}

function validarComunicado(c) {
  if (!c || typeof c !== "object") return false;

  const campos = ["id", "categoria", "titulo", "texto", "data", "link"];

  if (campos.some(k => typeof c[k] !== "string")) return false;
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(c.id)) return false;
  if (c.categoria.length > 80 || !c.categoria.trim()) return false;
  if (c.titulo.length > 160 || !c.titulo.trim()) return false;
  if (c.texto.length > 3000 || !c.texto.trim()) return false;
  if (c.data.length > 20 || c.link.length > 500) return false;
  if (typeof c.publicado !== "boolean") return false;

  if (c.link) {
    if (c.link.startsWith("//")) return false;
    if (!/^https:\/\/|^(?!\/)[a-zA-Z0-9_./?=#&%-]+$/.test(c.link)) return false;
  }

  return true;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (!process.env.ADMIN_PASSWORD || !segredo()) {
    return responder(res, 503, {
      ok: false,
      mensagem: "Configure as variáveis administrativas na Vercel."
    });
  }

  if (req.method === "GET") {
    if (!validarSessao(req)) {
      return responder(res, 401, { ok: false, mensagem: "Acesso não autorizado." });
    }

    try {
      const atual = await github("GET");
      return responder(res, 200, {
        ok: true,
        comunicados: atual.dados.comunicados || []
      });
    } catch (e) {
      return responder(res, 502, { ok: false, mensagem: e.message });
    }
  }

  if (req.method !== "POST") {
    return responder(res, 405, { ok: false, mensagem: "Método não permitido." });
  }

  if (!origemValida(req)) {
    return responder(res, 403, { ok: false, mensagem: "Origem não autorizada." });
  }

  const body = req.body || {};

  if (Buffer.byteLength(JSON.stringify(body)) > 12000) {
    return responder(res, 413, { ok: false, mensagem: "Conteúdo muito grande." });
  }

  if (body.action === "login") {
    const senha = String(body.password || "");
    const correta = Buffer.from(process.env.ADMIN_PASSWORD);
    const recebida = Buffer.from(senha);

    if (correta.length !== recebida.length ||
        !crypto.timingSafeEqual(correta, recebida)) {
      return responder(res, 401, { ok: false, mensagem: "Senha incorreta." });
    }

    res.setHeader("Set-Cookie", cookieSessao(criarSessao(), SESSION_HOURS * 3600));
    return responder(res, 200, { ok: true });
  }

  if (body.action === "logout") {
    res.setHeader("Set-Cookie", cookieSessao("", 0));
    return responder(res, 200, { ok: true });
  }

  if (!validarSessao(req)) {
    return responder(res, 401, { ok: false, mensagem: "Faça login novamente." });
  }

  try {
    const atual = await github("GET");
    const comunicados = atual.dados.comunicados || [];

    if (body.action === "save") {
      const c = body.comunicado;

      if (!validarComunicado(c)) {
        return responder(res, 400, { ok: false, mensagem: "Confira os campos do comunicado." });
      }

      const indice = comunicados.findIndex(x => x.id === c.id);

      if (indice >= 0) comunicados[indice] = c;
      else comunicados.unshift(c);

    } else if (body.action === "delete") {
      comunicados.splice(
        comunicados.findIndex(x => x.id === body.id),
        1
      );

    } else if (body.action === "toggle") {
      const c = comunicados.find(x => x.id === body.id);
      if (!c) return responder(res, 404, { ok: false, mensagem: "Comunicado não encontrado." });
      c.publicado = !c.publicado;

    } else {
      return responder(res, 400, { ok: false, mensagem: "Ação inválida." });
    }

    await github("PUT", { comunicados }, atual.sha);

    return responder(res, 200, { ok: true, comunicados });

  } catch (e) {
    return responder(res, 502, { ok: false, mensagem: e.message });
  }
};
