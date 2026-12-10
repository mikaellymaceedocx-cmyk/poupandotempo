const produto = JSON.parse(localStorage.getItem("produtoVideo") || "null");
const mensagem = document.getElementById("mensagem");
let gancho = "Você precisa ver esse achadinho 😍";
let duracao = 15;
let videoBlob = null;
let videoNome = "video-oferta.webm";
let fotoPersonalizada = null;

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
  document.getElementById("prompt-ia").value =
    "Vídeo vertical 9:16, estilo achadinho de e-commerce brasileiro, apresentando o produto da foto de referência: " +
    produto.nome + ". Comece com gancho chamativo, mostre os detalhes do produto em close com movimentos suaves de câmera, " +
    "ambiente claro e realista, pessoa demonstrando o uso sem mostrar o rosto, textos curtos em português na tela, " +
    "preço " + dinheiro(produto.preco) + " em destaque no final e chamada para a sacolinha. Narração em português brasileiro animada.";
  document.getElementById("narracao").value =
    gancho.replace(/[😍👀✨🔥]/g, "").trim() + "! Garante o seu na sacolinha!";
} else {
  avisar("Volte às ofertas e toque em CRIAR OFERTA em um produto para criar o vídeo dele.");
  document.getElementById("gerar").disabled = true;
}

document.getElementById("ganchos").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#ganchos button").forEach((x) => x.classList.toggle("ativo", x === b));
  gancho = b.dataset.gancho;
  if (produto) {
    document.getElementById("legenda").value =
      gancho + "\n" + produto.nome + " por " + dinheiro(produto.preco) + " hoje 😍\nLink na sacolinha 👇 confira cupom e frete.\n" + hashtags(produto.nome);
    document.getElementById("narracao").value =
      gancho.replace(/[😍👀✨🔥]/g, "").trim() + "! Garante o seu na sacolinha!";
  }
});
document.getElementById("duracoes").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#duracoes button").forEach((x) => x.classList.toggle("ativo", x === b));
  duracao = Number(b.dataset.duracao);
});

async function carregarFoto() {
  if (fotoPersonalizada) return fotoPersonalizada;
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
  const fluxoVideo = canvas.captureStream(30);
  let contextoAudio = null;
  try {
    const textoVoz = document.getElementById("narracao").value.trim().slice(0, 200);
    if (textoVoz) {
      const respostaVoz = await fetch("/api/voz?texto=" + encodeURIComponent(textoVoz));
      if (respostaVoz.ok) {
        contextoAudio = new AudioContext();
        const buffer = await contextoAudio.decodeAudioData(await respostaVoz.arrayBuffer());
        const fonte = contextoAudio.createBufferSource(); fonte.buffer = buffer;
        const destino = contextoAudio.createMediaStreamDestination();
        fonte.playbackRate.value = 1.04; fonte.connect(destino);
        destino.stream.getAudioTracks().forEach((faixa) => fluxoVideo.addTrack(faixa));
        fonte.start();
      }
    }
  } catch {}
  const gravador = new MediaRecorder(fluxoVideo, { mimeType: tipo, videoBitsPerSecond: 5000000 });
  const pedacos = [];
  gravador.ondataavailable = (e) => { if (e.data.size) pedacos.push(e.data); };
  const pronto = new Promise((resolve) => { gravador.onstop = resolve; });
  gravador.start();
  const inicio = performance.now();
  function desenhar(agora) {
    const t = (agora - inicio) / 1000; const p = Math.min(1, t / duracao);
    if (foto) {
      // Produto cheio, tela cheia 9:16, movimento bem suave para mostrar os detalhes.
      const escalaBase = Math.max(720 / foto.width, 1280 / foto.height);
      const escala = escalaBase * (1.02 + Math.sin(p * Math.PI) * 0.07);
      const largura = foto.width * escala, altura = foto.height * escala;
      const x = 360 - largura / 2 + Math.sin(p * Math.PI * 2) * 12;
      const y = 640 - altura / 2 + Math.cos(p * Math.PI * 2) * 16;
      ctx.drawImage(foto, x, y, largura, altura);
    }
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
    try {
      await navigator.share({ files: [arquivo], text: legenda });
      avisar("Se a Shopee não apareceu na lista, o vídeo já foi baixado e a legenda copiada. Abra a Shopee, entre no Shopee Vídeo, importe o vídeo e cole a legenda.");
      return;
    } catch (e) { if (e.name === "AbortError") return; }
  }
  document.getElementById("baixar").click();
  avisar("Legenda copiada e vídeo baixado. Abrindo a Shopee: entre no Shopee Vídeo, importe o vídeo da galeria, cole a legenda, adicione o produto na sacolinha e publique.");
  setTimeout(() => {
    window.location.href = "intent://shopee.com.br/#Intent;scheme=https;package=com.shopee.br;end";
  }, 900);
});

document.getElementById("ouvir-narracao").addEventListener("click", () => {
  const texto = document.getElementById("narracao").value;
  speechSynthesis.cancel();
  const voz = new SpeechSynthesisUtterance(texto);
  voz.lang = "pt-BR"; voz.rate = 1.02;
  const brasileira = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith("pt"));
  if (brasileira) voz.voice = brasileira;
  speechSynthesis.speak(voz);
  avisar("Tocando a narração. Se quiser, edite o texto e ouça de novo.");
});

document.getElementById("copiar-prompt").addEventListener("click", async () => {
  const campo = document.getElementById("prompt-ia");
  try { await navigator.clipboard.writeText(campo.value); avisar("Prompt copiado! Cole no Flow junto com a foto do produto."); }
  catch { campo.select(); document.execCommand("copy"); avisar("Prompt selecionado. Toque em copiar."); }
});

document.getElementById("compartilhar-whatsapp").addEventListener("click", async () => {
  const legenda = document.getElementById("legenda").value;
  if (videoBlob && navigator.canShare) {
    const arquivo = new File([videoBlob], videoNome, { type: videoBlob.type });
    if (navigator.canShare({ files: [arquivo] })) {
      try { await navigator.share({ files: [arquivo], text: legenda }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
  }
  window.open("https://wa.me/?text=" + encodeURIComponent(legenda), "_blank");
  avisar(videoBlob ? "Abri o WhatsApp com a legenda. Para mandar o vídeo junto, baixe o vídeo e anexe na conversa." : "Abri o WhatsApp com a legenda. Gere o vídeo para compartilhar o arquivo também.");
});

document.getElementById("minha-foto").addEventListener("change", async (e) => {
  const arquivo = e.target.files[0];
  if (!arquivo) return;
  fotoPersonalizada = await createImageBitmap(arquivo);
  document.getElementById("foto").src = URL.createObjectURL(arquivo);
  avisar("Sua imagem foi carregada. Agora toque em Gerar vídeo agora.");
});
document.getElementById("usar-foto-produto").addEventListener("click", () => {
  fotoPersonalizada = null;
  document.getElementById("minha-foto").value = "";
  if (produto && produto.imagem) document.getElementById("foto").src = produto.imagem;
  avisar("Voltamos para a foto do produto.");
});