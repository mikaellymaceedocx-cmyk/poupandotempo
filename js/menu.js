/* Poupador de Tempo do Afiliado — menu superior roxo/dourado */
(function(){
if(document.querySelector('.menu-superior'))return;
var itens=[
{icone:'🏠',nome:'Painel',link:'painel.html'},
{icone:'✅',nome:'Meu dia',link:'hoje.html'},
{icone:'📣',nome:'Canais & Templates',link:'canais.html'},
{icone:'🛍️',nome:'Produtos / Ofertas',link:'radar.html'},
{icone:'🎯',nome:'Nichos',link:'nichos.html'},
{icone:'🤖',nome:'Automações',link:'automacoes.html'},
{icone:'📸',nome:'Estúdio de imagens',link:'foto.html'},
{icone:'🗓️',nome:'Agendamentos',link:'agendamentos.html'},
{icone:'📊',nome:'Relatórios',link:'relatorios.html'},
{icone:'🎟️',nome:'Cupons',link:'cupons.html'},
{icone:'💎',nome:'Seu plano',link:'plano.html'},
{icone:'👤',nome:'Conta',link:'conta.html'},
{icone:'⚙️',nome:'Configurações',link:'configuracoes.html'}];
var avatar=localStorage.getItem('avatarUsuarioImagem')||'assets/avatares/unicornio.jpg';
var pagina=(location.pathname.split('/').pop()||'painel.html').toLowerCase();
var css=document.createElement('style');
css.textContent=[
"body{margin:0;background:#2a0752!important;font-family:Arial,sans-serif}",
".menu-superior{background:linear-gradient(180deg,#3b0a6e,#24054a);color:#fff;padding:18px 16px 10px;border-bottom:2px solid rgba(216,166,63,.55);position:relative;z-index:900}",
".menu-topo{display:flex;align-items:center;gap:16px}",
".menu-avatar-wrap{position:relative;width:104px;height:104px;flex:0 0 104px;display:block}",
".menu-avatar{width:104px;height:104px;object-fit:cover;border-radius:50%;border:4px solid #d8a63f;box-shadow:0 0 0 4px #7b2cbf;display:block}",
".menu-check{position:absolute;right:-2px;bottom:4px;width:36px;height:36px;border-radius:50%;background:#7b2cbf;border:3px solid #d8a63f;color:#fff;display:grid;place-items:center;font-weight:900;font-size:20px}",
".menu-titulo strong{display:block;font-size:32px;line-height:1.1}",
".menu-titulo span{display:block;font-size:18px;color:#f1e6ff;margin-top:5px}",
".menu-sino{margin-left:auto;position:relative;font-size:48px;line-height:1;text-decoration:none}",
".menu-sino b{position:absolute;top:-10px;right:-12px;width:30px;height:30px;border-radius:50%;background:#e11d48;color:#fff;font-size:17px;display:grid;place-items:center;border:2px solid #fff}",
".menu-abas{display:flex;gap:14px;overflow-x:auto;padding:20px 2px 12px;scrollbar-width:none}",
".menu-abas::-webkit-scrollbar{display:none}",
".menu-abas a{flex:0 0 auto;display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-size:21px;font-weight:700;padding:13px 20px;border-radius:16px;border:2px solid transparent;white-space:nowrap}",
".menu-abas a.ativo{background:linear-gradient(90deg,#7b2cbf,#9333ea);border-color:#d8a63f;box-shadow:0 4px 14px rgba(0,0,0,.35)}",
".menu-abas a span{font-size:26px}",
".menu-sair{display:inline-block;color:#fff;text-decoration:none;font-size:20px;font-weight:700;padding:4px 2px 8px}",
"@media(max-width:560px){.menu-avatar-wrap{width:86px;height:86px;flex-basis:86px}.menu-avatar{width:86px;height:86px}.menu-titulo strong{font-size:27px}.menu-titulo span{font-size:16px}.menu-sino{font-size:40px}.menu-abas a{font-size:19px;padding:11px 16px}}"
].join('\n');
document.head.appendChild(css);
var links=itens.map(function(i){return '<a href="'+i.link+'"'+(i.link===pagina?' class="ativo"':'')+'><span>'+i.icone+'</span>'+i.nome+'</a>'}).join('');
var html='<nav class="menu-superior"><div class="menu-topo"><a class="menu-avatar-wrap" href="perfil.html"><img class="menu-avatar" src="'+avatar+'" alt="Meu avatar"><span class="menu-check">✓</span></a><div class="menu-titulo"><strong>Meu Perfil</strong><span>Personalize seu avatar</span></div><a class="menu-sino" href="painel.html#notificacoes" aria-label="Notificações">🔔<b>3</b></a></div><div class="menu-abas">'+links+'</div><a class="menu-sair" href="entrar.html">Sair</a></nav>';
document.body.insertAdjacentHTML('afterbegin',html);
var ativo=document.querySelector('.menu-abas a.ativo');
if(ativo)ativo.scrollIntoView({block:'nearest',inline:'center'});
})();