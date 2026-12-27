<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1d0536">
<title>Produtos / Ofertas — Clube Shô Magnético</title>
<link rel="icon" href="ampulheta.png">
<link rel="apple-touch-icon" href="ampulheta.png">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
html{background:#160526;overscroll-behavior-y:auto}
body{margin:0;color:#fff;font-family:"DM Sans",Arial,sans-serif;background:#160526;min-height:100vh;overscroll-behavior-y:auto;position:relative}
body::before{content:"";position:fixed;inset:0;z-index:-1;background:url('assets/Background%20aprovado%20salvar.jpg') center/cover no-repeat}
.topo{display:flex;align-items:center;gap:14px;padding:14px 20px;background:rgba(19,5,34,.88);border-bottom:1px solid rgba(231,189,104,.55)}
.avatar-wrap{position:relative;flex:0 0 auto;display:block;text-decoration:none}
.foto-perfil{width:58px;height:58px;display:block;object-fit:cover;border-radius:50%;border:2px solid #d8a63f;box-shadow:0 0 0 3px rgba(123,44,191,.55)}
.check{position:absolute;right:-2px;bottom:0;width:22px;height:22px;display:grid;place-items:center;border-radius:50%;background:#7420ce;border:2px solid #fff;color:#fff;font-size:12px;font-weight:900}
.topo h1{margin:0;font-family:"DM Sans",Arial,sans-serif;font-size:21px;color:#fff}
.topo p{margin:2px 0 0;color:#ead7ff;font-size:13px}
.estrelas{margin-left:auto;color:#e8cfa0;font-size:19px;letter-spacing:6px;white-space:nowrap}
.menu{display:flex;gap:8px;overflow-x:auto;padding:11px 14px;scrollbar-width:none;background:rgba(19,5,34,.86);border-bottom:2px solid #d8a63f}
.menu::-webkit-scrollbar{display:none}
.menu a{flex:0 0 auto;color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:10px 13px;border:1px solid rgba(231,189,104,.38);border-radius:999px;background:rgba(54,22,78,.88);white-space:nowrap}
.menu a.ativo{border-color:#d8a63f;background:#4b2a12;color:#ffe6a8}
main{width:min(1060px,100%);margin:0 auto;padding:20px 15px 100px}
h1,h2,h3{font-family:"Playfair Display",Georgia,serif;color:#ffd98a}
.cartao{background:linear-gradient(145deg,rgba(54,22,78,.78),rgba(20,6,35,.82));border:1px solid rgba(231,189,104,.72);border-radius:23px;box-shadow:0 14px 32px rgba(0,0,0,.34);padding:18px;margin-bottom:16px;backdrop-filter:blur(7px)}
.cabecalho{display:flex;align-items:center;gap:14px}
.cabecalho img{width:72px;height:72px;object-fit:contain;filter:drop-shadow(0 10px 14px rgba(0,0,0,.35))}
.titulo{margin:0;font-size:clamp(30px,7vw,46px);line-height:1.05}
.titulo em{color:#f0c65d}
.subtitulo{color:#f4e9ff;margin:5px 0 0;line-height:1.45}
label{display:block;color:#ffe6a8;font-weight:800;margin:12px 0 4px}
input,select,textarea{width:100%;border:2px solid rgba(231,189,104,.65);border-radius:16px;padding:13px;font-size:16px;background:#fff;color:#2a0752;font-family:"DM Sans",Arial,sans-serif;margin:6px 0}
textarea{resize:vertical;line-height:1.5}
input::placeholder,textarea::placeholder{color:#5b5470;opacity:1}
.busca{display:grid;grid-template-columns:1fr auto;gap:9px;align-items:center}
.botao,button{border:1px solid #e8c46f;border-radius:999px;padding:11px 17px;font-weight:800;cursor:pointer;font-family:"DM Sans",Arial,sans-serif;font-size:15px;text-align:center}
.dourado,.botao-principal{background:linear-gradient(135deg,#f4d58a,#c58b35);color:#32113f}
.roxo{background:#7620c8;color:#fff}
.claro,.botao-secundario,.copiar{background:#36164e;color:#fff}
.largo{width:100%}
details{margin-top:12px}
summary{cursor:pointer;color:#ffe6a8;font-weight:800}
.filtros-grade{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.ofertas-titulo{margin:4px 0 14px;font-size:clamp(28px,7vw,42px);letter-spacing:1px}
.atalhos{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0;align-items:center}
.atalhos button{background:rgba(54,22,78,.92);color:#fff;border:1px solid rgba(231,189,104,.55);padding:8px 11px;font-size:12px;white-space:nowrap}
.atalhos button.ativo{background:linear-gradient(135deg,#f4d58a,#c58b35);color:#32113f;border-color:#ffe6a8}
.ordenar{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;margin-top:12px}
.resumo,.mensagem{color:#f4e9ff;line-height:1.5}
.mensagem{color:#bbf7d0;font-weight:700}
.grade{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}
.grade .cartao{padding:0;margin:0;overflow:hidden;background:linear-gradient(160deg,#fff,#f3efff);color:#2a0752;border:2px solid #d8a63f;border-radius:20px;display:flex;flex-direction:column;backdrop-filter:none}
.foto{position:relative;min-height:130px;display:grid;place-items:center;background:#fff;font-size:52px}
.foto img{width:100%;height:150px;object-fit:cover;display:block}
.selo-comissao,.selo-exemplo{position:absolute;left:8px;bottom:8px;background:#4b2a12;color:#ffe6a8;border:1px solid #e8c46f;border-radius:999px;padding:4px 8px;font-size:11px;font-weight:900}
.selo-exemplo{top:8px;bottom:auto;background:#7f1d3d;color:#fff}
.cartao-corpo{padding:11px;display:flex;flex-direction:column;flex:1}
.nome{font-weight:800;line-height:1.25;font-size:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:38px}
.preco{color:#15803d;font-size:22px;font-weight:900;margin:5px 0 3px;line-height:1.1}
.meta{display:flex;gap:8px;flex-wrap:wrap;color:#5b5470;font-size:12px;font-weight:700;line-height:1.3}
.loja{color:#5b5470;font-size:12px;margin:3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ganho{color:#7c2d12;font-weight:900;font-size:14px;line-height:1.25}
.concorrencia{color:#166534;font-weight:800;margin-top:3px;font-size:12px;line-height:1.25}
.acoes-cartao{display:flex;flex-direction:column;gap:6px;margin-top:auto;padding-top:9px}
.ver-shopee{color:#7c2d12;font-weight:900;text-decoration:none;font-size:13px;text-align:center}
.criar{background:linear-gradient(135deg,#f4d58a,#c58b35);color:#32113f;width:100%;padding:10px 8px;font-size:13px;white-space:nowrap}
.modal{position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:12px;background:rgba(22,5,38,.78)}
.modal[hidden]{display:none!important}
.modal-caixa{position:relative;width:min(94vw,620px);max-height:92vh;overflow:auto;background:linear-gradient(145deg,#36164e,#140623);color:#fff;border:2px solid #d8a63f;border-radius:26px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.55)}
.fechar{position:absolute;right:14px;top:14px;width:40px;height:40px;padding:0;border-radius:50%;background:#7f1d3d;color:#fff}
.modal-produto{display:flex;gap:14px;align-items:center}
.modal-produto img{width:110px;height:110px;object-fit:cover;border-radius:16px;background:#fff}
.modal-preco{color:#4ade80;font-size:26px;font-weight:900}
.modal-comissao{color:#ffe6a8;font-weight:900}
.modal-ajuda{color:#ead7ff;line-height:1.5}
.tiktok-buscas{display:flex;gap:8px;flex-wrap:wrap}
.tiktok-buscas a{background:#36164e;color:#fff;border:1px solid rgba(231,189,104,.55);border-radius:999px;padding:8px 11px;text-decoration:none;font-weight:800;font-size:13px}
.modelos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.modelos button{background:#36164e;color:#fff;border:1px solid rgba(231,189,104,.55);border-radius:16px;padding:10px 7px}
.modelos button.ativo{background:#4b2a12;color:#ffe6a8;border-color:#e8c46f}
.modelos span{display:block;font-size:11px;line-height:1.35;margin-top:4px}
.modal-acoes{display:flex;gap:9px;flex-wrap:wrap;margin-top:10px}
.ver-na-shopee{display:block;color:#ffe6a8;font-weight:900;margin:14px 0}
footer{text-align:center;color:#e2d4ef;font-size:12px;padding:8px 16px 28px}
.barra-inferior{position:fixed;left:0;right:0;bottom:0;z-index:20;display:grid;grid-template-columns:repeat(5,1fr);background:rgba(19,5,34,.94);border-top:2px solid #d8a63f;padding:8px 4px}
.barra-inferior a{color:#fff;text-decoration:none;text-align:center;font-size:12px;font-weight:700;padding:5px 2px;border-radius:12px}
.barra-inferior a.ativo{background:#4b2a12;color:#ffe6a8}
@media(max-width:760px){
 main{padding:16px 10px 100px}.cartao{padding:14px;border-radius:20px}
 .cabecalho img{width:58px;height:58px}
 .grade{grid-template-columns:repeat(2,1fr);gap:9px}
 .filtros-grade{grid-template-columns:1fr}
 .foto{min-height:105px}.foto img{height:118px}
 .nome{font-size:14px;min-height:35px}
 .preco{font-size:20px}
 .modelos{grid-template-columns:repeat(3,1fr)}
}
</style>
</head>
<body>
<header class="topo">
<a class="avatar-wrap" href="perfil.html" aria-label="Meu Perfil"><img class="foto-perfil" id="foto-perfil" src="assets/avatares/unicornio.jpg" alt="Minha foto de perfil"><span class="check">✓</span></a>
<div><h1>Meu Perfil</h1><p>Personalize seu avatar</p></div><div class="estrelas">✧ ✦ ✧</div>
</header>
<nav class="menu" aria-label="Menu principal">
<a href="painel.html">⌂ Início</a><a href="hoje.html">✅ Meu dia</a><a href="comunidade.html">💜 Comunidade</a><a href="lago-conteudos.html">🌊 Lago de conteúdos</a><a href="canais.html">📣 Canais &amp; Templates</a><a class="ativo" href="radar.html">🛍️ Produtos / Ofertas</a><a href="nichos.html">🎯 Nichos</a><a href="automacoes.html">🤖 Automações</a><a href="foto.html">📸 Foto do produto</a><a href="agendamentos.html">🗓️ Agendamentos</a><a href="relatorios.html">📊 Relatórios</a><a href="cupons.html">🎟️ Cupons</a><a href="plano.html">💎 Seu plano</a><a href="conta.html">👤 Conta</a><a href="configuracoes.html">⚙️ Configurações</a><a href="entrar.html">Sair</a>
</nav>

<main>
<span id="nome-usuario" hidden>DAILYOFERTAS</span>

<section class="cartao">
<div class="cabecalho">
<img src="assets/Bolsa%203d.png" alt="Bolsa de compras">
<div>
<h1 class="titulo">Produtos e <em>Ofertas</em></h1>
<p class="subtitulo">Encontre ofertas da Shopee para divulgar.</p>
</div>
</div>

<form id="form-busca" class="busca">
<input id="busca" type="search" placeholder="Buscar ofertas na Shopee" aria-label="Buscar ofertas na Shopee">
<button class="dourado" type="submit" aria-label="Buscar">🔎 Buscar</button>
</form>

<label for="nicho">▦ Nicho</label>
<select id="nicho">
<option value="">🌐 Todos os nichos</option>
<optgroup label="Casa e família">
<option value="utilidades cozinha">🍳 Cozinha prática</option>
<option value="organizador casa">🏠 Casa e organização</option>
<option value="decoracao casa">🛋️ Decoração</option>
<option value="enxoval bebe maternidade">🤱 Maternidade e enxoval</option>
<option value="brinquedo infantil">🧸 Brinquedos e infantil</option>
<option value="pet cachorro gato">🐶 Pet</option>
<option value="limpeza casa">🧹 Limpeza</option>
<option value="ferramentas casa">🔧 Ferramentas</option>
</optgroup>
<optgroup label="Beleza e moda">
<option value="beleza maquiagem">💄 Beleza e maquiagem</option>
<option value="skincare cuidado pele">✨ Skincare</option>
<option value="cabelo">💇 Cabelo</option>
<option value="moda feminina">👗 Moda feminina</option>
<option value="moda masculina">👕 Moda masculina</option>
<option value="calcado tenis">👟 Calçados</option>
<option value="bolsa mochila">🎒 Bolsas e mochilas</option>
<option value="relogio acessorio">⌚ Relógios e acessórios</option>
</optgroup>
<optgroup label="Tecnologia e outros">
<option value="celular acessorio">📱 Celular e acessórios</option>
<option value="eletronico gadget">🎧 Eletrônicos e gadgets</option>
<option value="informatica computador">💻 Informática</option>
<option value="game gamer">🎮 Games</option>
<option value="esporte fitness academia">🏋️ Esporte e fitness</option>
<option value="saude bem estar">❤️ Saúde e bem-estar</option>
<option value="papelaria escritorio">✏️ Papelaria e escritório</option>
<option value="automotivo carro moto">🚗 Automotivo</option>
<option value="jardim planta">🌱 Jardim</option>
<option value="viagem mala">✈️ Viagem</option>
</optgroup>
</select>

<details class="filtros">
<summary>⚙️ Filtros avançados</summary>
<div class="filtros-grade">
<label>Preço máximo (R$)
<input id="preco-max" type="number" min="0" step="1" value="100" placeholder="Ex.: 100">
</label>
<label>Comissão mínima (%)
<input id="comissao-min" type="number" min="0" step="1" placeholder="Ex.: 10">
</label>
<label>Vendas mínimas
<input id="vendas-min" type="number" min="0" step="1" placeholder="Ex.: 100">
</label>
<label>Avaliação mínima
<input id="avaliacao-min" type="number" min="0" max="5" step="0.1" placeholder="Ex.: 4.7">
</label>
</div>
</details>
</section>

<section class="cartao">
<h2 class="ofertas-titulo">OFERTAS DO DIA</h2>

<div class="atalhos" id="atalhos">
<button type="button" data-atalho="vendidos">🚀 Produtos virais</button>
<button type="button" data-atalho="concorrencia">👥 Poucos afiliados</button>
<button type="button" data-atalho="vendidos">👆 Mais cliques</button>
<button type="button" data-atalho="oportunidade">💎 Fácil de vender, pouco vendido</button>
<button type="button" data-atalho="ofertas">🔥 Ofertas</button>
<button type="button" data-atalho="avaliados">⭐ Bem avaliados</button>
<button type="button" data-atalho="vendidos">🛒 Mais vendidos</button>
<button type="button" data-atalho="comissao">💰 Maior comissão</button>
<button type="button" data-atalho="20">🏷️ Até R$ 20</button>
<button type="button" data-atalho="50">🏷️ Até R$ 50</button>
<button type="button" data-atalho="100">🏷️ Até R$ 100</button>
<button type="button" data-atalho="concorrencia">🎯 Pouca concorrência</button>
</div>

<div class="ordenar">
<label for="ordenar">Ordenar por</label>
<select id="ordenar">
<option value="comissaoValor">Maior comissão (R$)</option>
<option value="comissao">Maior comissão (%)</option>
<option value="vendas">Mais vendidos</option>
<option value="avaliacao">Melhor avaliação</option>
<option value="preco">Menor preço</option>
<option value="oportunidade" selected>🎯 Pouca concorrência e preço bom</option>
</select>
</div>

<p id="resumo" class="resumo">Toque em buscar para carregar as ofertas.</p>
<p id="mensagem" class="mensagem" role="status" aria-live="polite"></p>

<div id="grade" class="grade"></div>
<button id="carregar-exemplos" type="button" hidden aria-hidden="true" tabindex="-1"></button>
</section>

<footer>Clube Shô Magnético · Ofertas da Shopee organizadas 💜</footer>
</main>

<div id="modal" class="modal" hidden>
<div class="modal-caixa" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
<button id="fechar-modal" class="fechar" type="button" aria-label="Fechar">✕</button>
<h2 id="modal-titulo">Criar oferta</h2>

<div class="modal-produto">
<img id="modal-foto" alt="">
<div>
<strong id="modal-nome"></strong>
<p id="modal-loja"></p>
<p id="modal-preco" class="modal-preco"></p>
<p id="modal-meta"></p>
<p id="modal-comissao" class="modal-comissao"></p>
</div>
</div>

<h3>Vídeos no TikTok</h3>
<p class="modal-ajuda">Veja vídeos de produtos parecidos na busca do TikTok.</p>
<div id="tiktok-buscas" class="tiktok-buscas"></div>

<h3>Escolha o modelo da mensagem</h3>
<div class="modelos">
<button type="button" data-modelo="direto" class="ativo"><strong>Direto</strong><span>Oferta completa, com aviso de preço</span></button>
<button type="button" data-modelo="urgencia"><strong>Urgência</strong><span>Chamada mais forte, para grupos</span></button>
<button type="button" data-modelo="simples"><strong>Simples</strong><span>Curto, só o essencial</span></button>
</div>

<label for="texto-oferta">Prévia da mensagem (você pode editar)</label>
<textarea id="texto-oferta" rows="8"></textarea>

<button class="copiar largo" type="button" id="copiar-oferta">Copiar mensagem</button>
<button class="botao-principal largo" type="button" id="compartilhar-whatsapp" style="margin-top:9px">Compartilhar no WhatsApp com foto</button>
<div class="modal-acoes">
<button class="copiar" type="button" id="enviar-texto">Enviar só o texto</button>
<button class="copiar" type="button" id="baixar-foto">Baixar foto</button>
</div>
<a id="ver-na-shopee" class="ver-na-shopee" href="#" target="_blank" rel="noopener">↗ Ver na Shopee</a>

<p class="modal-ajuda">Confira preço, cupom e frete antes de postar. Você escolhe a conversa e aperta enviar. Nada é enviado automaticamente.</p>
<button id="salvar-fila" class="botao-secundario largo" type="button">Salvar na fila de divulgação</button>
<p id="modal-mensagem" class="mensagem" role="status" aria-live="polite"></p>
</div>
</div>

<nav class="barra-inferior" aria-label="Navegação inferior">
<a href="painel.html">⌂<br>Início</a>
<a href="hoje.html">☀️<br>Meu dia</a>
<a href="comunidade.html">👥<br>Comunidade</a>
<a href="lago-conteudos.html">🌊<br>Lago</a>
<a href="canais.html">📣<br>Canais</a>
</nav>

<script>
var avatarSalvo=localStorage.getItem('avatarUsuarioImagem');
if(avatarSalvo){document.getElementById('foto-perfil').src=avatarSalvo;}
</script>
<script src="js/radar.js"></script>
</body>
</html>