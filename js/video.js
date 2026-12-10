const produto = JSON.parse(localStorage.getItem("produtoVideo") || "null");
const mensagem = document.getElementById("mensagem");
let gancho = "Você precisa ver esse achadinho 😍";
let duracao = 15;
let videoBlob = null;
let videoNome = "video-oferta.webm";

function dinheiro(v) { return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
function avisar(t) { mensagem.textContent = t; }

function hashtags(nome) {
  const parar = new Set(["de","da","do","das","dos","e","com","para","pra","em","no","na","kit","unidades","unidade"]);
  const palavras = nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((p) => p.length > 2 && !parar.has(p));
  const unicas = [...new Set(palavras)].slice(0, 5);
  const tags = unicas.map((p) => "#" + p);
  if (unicas.length >= 2) tags.push("#" + unicas[0] + unicas[1]);
  return [...new Set([...tags, "#achadinhosshopee", "#shopeebrasil", "#ofertas", "#publi"])].join(" ");
}

if (produto) {
  document.getElementById("nome").textContent = produto.nome;
  document.getElementById("preco").textContent = dinheiro(produto.preco) + " hoje";
  document.getElementById("meta").textContent = "⭐ " + Number(produto.avaliacao || 0).toFixed(1).replace(".", ",") + (produto.loja ? " · " + produto.loja : "");
  const foto = document.getElementById("foto");
  if (produto.imagem) foto.src = produto.imagem; else foto.style.display = "none";
  const ver = document.getElementById("ver-shopee");
  if (produto.link) ver.href = produto.link; else ver.style.display = "none";
  document.getElementById("legenda").value =
    gancho + "\n" + produto.nome + " por " + dinheiro(produto.preco) + " hoje 😍\nLink na sacolinha 👇 confira cupom e frete.\n" + hashtags(produto.nome);
} else {
  avisar("Volte às ofertas e toque em CRIAR OFERTA em um produto para criar o vídeo dele.");
  document.getElementById("gerar").disabled = true;
}

document.getElementById("ganchos").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#ganchos button").forEach((x) => x.classList.toggle("ativo", x === b));
  gancho = b.dataset.gancho;
  if (produto) document.getElementById("legenda").value =
    gancho + "\n" + produto.nome + " por " + dinheiro(produto.preco) + " hoje 😍\nLink na sacolinha 👇 confira cupom e frete.\n" + hashtags(produto.nome);
});
document.getElementById("duracoes").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#duracoes button").forEach((x) => x.classList.toggle("ativo", x === b));
  duracao = Number(b.dataset.duracao);
});

function quebrar(ctx, texto, largura) {
  const palavras = texto.split(/\s+/); const linhas = []; let linha = "";
  palavras.forEach((p) => {
    const teste = linha ? linha + " " + p : p;
    if (ctx.measureText(teste).width > largura && linha) { linhas.push(linha); linha = p; } else linha = teste;
  });
  if (linha) linhas.push(linha);
  return linhas.slice(0, 4);
}
function textoCentro(ctx, texto, y, fonte, cor) {
  ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = "center";
  quebrar(ctx, texto, 620).forEach((linha, i) => ctx.fillText(linha, 360, y + i * 58));
}

async function carregarFoto() {
  if (!produto.imagem) return null;
  try {
    const r = await fetch(produto.imagem); const blob = await r.blob();
    return await createImageBitmap(blob);
  } catch { return null; }
}

document.getElementById("gerar").addEventListener("click", async () => {
  if (!produto) return;
  const botao = document.getElementById("gerar");
  botao.disabled = true; avisar("Gerando seu vídeo... não feche esta tela.");
  const canvas = document.getElementById("tela"); const ctx = canvas.getContext("2d");
  const foto = await carregarFoto();
  const tipo = MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm";
  videoNome = tipo === "video/mp4" ? "video-oferta.mp4" : "video-oferta.webm";
  const gravador = new MediaRecorder(canvas.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 5000000 });
  const pedacos = [];
  gravador.ondataavailable = (e) => { if (e.data.size) pedacos.push(e.data); };
  const pronto = new Promise((resolve) => { gravador.onstop = resolve; });
  gravador.start();
  const inicio = performance.now();
  function desenhar(agora) {
    const t = (agora - inicio) / 1000; const p = Math.min(1, t / duracao);
    const grad = ctx.createLinearGradient(0, 0, 720, 1280);
    grad.addColorStop(0, "#4c1d95"); grad.addColorStop(1, "#7c3aed");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 720, 1280);
    if (foto) {
      const escala = 1 + p * 0.12;
      const largura = 640 * escala, altura = 640 * escala;
      ctx.save(); ctx.beginPath(); ctx.roundRect(40, 250, 640, 640, 36); ctx.clip();
      ctx.drawImage(foto, 360 - largura / 2, 570 - altura / 2, largura, altura); ctx.restore();
    }
    const cena = p < 0.3 ? gancho : p < 0.7 ? produto.nome : "Por " + dinheiro(produto.preco) + " hoje 🔥";
    textoCentro(ctx, cena, 130, "900 52px system-ui, Arial", "#ffffff");
    textoCentro(ctx, p < 0.7 ? "Confira na sacolinha 👇" : "Link na sacolinha 👇 #publi", 1010, "800 44px system-ui, Arial", "#fde68a");
    if (t < duracao) requestAnimationFrame(desenhar); else gravador.stop();
  }
  requestAnimationFrame(desenhar);
  await pronto;
  videoBlob = new Blob(pedacos, { type: tipo });
  const previa = document.getElementById("previa");
  previa.src = URL.createObjectURL(videoBlob); previa.hidden = false;
  document.getElementById("baixar").hidden = false;
  botao.disabled = false;
  avisar("Vídeo pronto! Veja a prévia, baixe ou toque em Postar no Shopee Vídeo.");
});

document.getElementById("baixar").addEventListener("click", () => {
  if (!videoBlob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(videoBlob); a.download = videoNome; a.click();
});

document.getElementById("copiar-legenda").addEventListener("click", async () => {
  const campo = document.getElementById("legenda");
  try { await navigator.clipboard.writeText(campo.value); avisar("Legenda copiada!"); }
  catch { campo.select(); document.execCommand("copy"); avisar("Legenda selecionada. Toque em copiar."); }
});

document.getElementById("postar").addEventListener("click", async () => {
  const legenda = document.getElementById("legenda").value;
  try { await navigator.clipboard.writeText(legenda); } catch {}
  if (!videoBlob) { avisar("Legenda copiada. Gere o vídeo primeiro, depois toque em Postar de novo."); return; }
  const arquivo = new File([videoBlob], videoNome, { type: videoBlob.type });
  if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    try { await navigator.share({ files: [arquivo], text: legenda }); avisar("Escolha a Shopee, avance, cole a legenda e publique."); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  document.getElementById("baixar").click();
  avisar("Legenda copiada e vídeo baixado. Abra o Shopee Vídeo, importe o vídeo, cole a legenda, adicione o produto na sacolinha e publique.");
});