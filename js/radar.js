
const grade=document.getElementById("grade"),resumo=document.getElementById("resumo"),mensagem=document.getElementById("mensagem"),modal=document.getElementById("modal");
let produtos=[],produtoAtual=null,limiteVisivel=30,modoAtual="inicial",controladorBusca=null,modeloAtual="direto",geracaoBusca=0;
const cacheBuscas=new Map();
try{const n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload")sessionStorage.removeItem("radarCacheV11")}catch{}
const nomeSalvo=localStorage.getItem("nomeExibicao");if(nomeSalvo)document.getElementById("nome-usuario").textContent=nomeSalvo.toUpperCase();
const dinheiro=v=>Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const ganho=p=>Number(p.preco||0)*Number(p.comissao||0)/100;

// Critério antigo preservado para não alterar os outros filtros.
const criterioOportunidade=p=>Number(p.vendas||0)>=20&&Number(p.comissao||0)>=8&&Number(p.avaliacao||0)>=4.6&&Number(p.preco||0)<=100;

// Critério atualizado exclusivamente para o filtro Poucos Afiliados.
const poucaConcorrencia=p=>Number(p.vendas||0)>=20&&Number(p.comissao||0)>=5&&Number(p.avaliacao||0)>=4.5;

function notaOportunidade(p){
 let n=Math.min(35,Number(p.comissao||0)*2)+Math.min(30,Math.log10(Number(p.vendas||0)+1)*10)+Math.max(0,(Number(p.avaliacao||0)-4)*25);
 if(Number(p.preco||0)<=50)n+=20;
 else if(Number(p.preco||0)<=100)n+=12;
 if(criterioOportunidade(p))n+=15;
 if(p.vendedorSelecionado)n+=5;
 return n;
}

function notaPoucos(p){
 const v=Number(p.vendas||0);
 let n=Math.min(40,Number(p.comissao||0)*2.5)
   +Math.min(35,Math.log10(v+1)*12)
   +Math.max(0,(Number(p.avaliacao||0)-4)*20);
 if(v>1000)n-=10;
 if(v>5000)n-=15;
 if(v>20000)n-=20;
 if(p.vendedorSelecionado)n+=5;
 return n;
}

const notaViral=p=>Math.log10(Number(p.vendas||0)+1)*35+Number(p.avaliacao||0)*12+Number(p.desconto||0)*.45+Number(p.comissao||0)*1.5-Math.min(20,Number(p.preco||0)/10);
const notaInteresse=p=>Math.log10(Number(p.vendas||0)+1)*30+Number(p.avaliacao||0)*14+Number(p.desconto||0)*.55+Number(p.comissao||0);
const notaFacil=p=>notaOportunidade(p)+Math.max(0,30-Number(p.preco||0)/4)-Math.min(25,Number(p.vendas||0)/20);
function chaveProduto(p){return String(p.nome||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().split(" ").slice(0,6).join(" ")}
function semRepetidos(lista){const v=new Set(),r=[];lista.forEach(p=>{const id=String(p.itemId||"")+"|"+chaveProduto(p);if(v.has(id)||v.has(chaveProduto(p)))return;v.add(id);v.add(chaveProduto(p));r.push(p)});return r}
function misturarLojas(lista){const m=new Map();lista.forEach(p=>{const l=String(p.loja||p.shopId||"loja").toLowerCase();if(!m.has(l))m.set(l,[]);m.get(l).push(p)});const g=[...m.values()],r=[];for(let i=0;i<Math.max(0,...g.map(x=>x.length));i++)g.forEach(x=>{if(x[i])r.push(x[i])});return r}
function ordenar(lista,cmp){return misturarLojas(lista.sort(cmp))}
function mostrarMensagem(t,tipo=""){mensagem.textContent=t;mensagem.className="mensagem "+tipo}
function aplicarFiltros(lista){
 const precoMax=Number(document.getElementById("preco-max").value||0),comissaoMin=Number(document.getElementById("comissao-min").value||0),vendasMin=Number(document.getElementById("vendas-min").value||0),avaliacaoMin=Number(document.getElementById("avaliacao-min").value||0);
 let r=semRepetidos(lista.filter(p=>(!precoMax||p.preco<=precoMax)&&(!comissaoMin||p.comissao>=comissaoMin)&&(!vendasMin||p.vendas>=vendasMin)&&(!avaliacaoMin||p.avaliacao>=avaliacaoMin)));
 if(modoAtual==="inicial")return ordenar(r,(a,b)=>notaOportunidade(b)-notaOportunidade(a));
 if(modoAtual==="virais")return ordenar(r.filter(p=>Number(p.avaliacao||0)>=4.5&&Number(p.preco||0)<=200),(a,b)=>notaViral(b)-notaViral(a));
 if(modoAtual==="poucos")return ordenar(r.filter(poucaConcorrencia),(a,b)=>notaPoucos(b)-notaPoucos(a));
 if(modoAtual==="cliques")return ordenar(r.filter(p=>Number(p.vendas||0)>=5&&Number(p.avaliacao||0)>=4.6),(a,b)=>notaInteresse(b)-notaInteresse(a));
 if(modoAtual==="facil")return ordenar(r.filter(p=>Number(p.preco||0)<=100&&Number(p.avaliacao||0)>=4.6&&Number(p.comissao||0)>=8),(a,b)=>notaFacil(b)-notaFacil(a));
 if(modoAtual==="ofertas")return ordenar(r.filter(p=>Number(p.desconto||0)>=20),(a,b)=>Number(b.desconto||0)-Number(a.desconto||0));
 const ordem=document.getElementById("ordenar").value;
 const o={comissaoValor:(a,b)=>ganho(b)-ganho(a),comissao:(a,b)=>b.comissao-a.comissao,vendas:(a,b)=>b.vendas-a.vendas,avaliacao:(a,b)=>b.avaliacao-a.avaliacao,preco:(a,b)=>a.preco-b.preco,oportunidade:(a,b)=>notaOportunidade(b)-notaOportunidade(a)};
 return ordenar(r,o[ordem]||o.comissaoValor);
}
function desenhar(){
 const lista=aplicarFiltros([...produtos]),visiveis=lista.slice(0,limiteVisivel);
 resumo.textContent=lista.length+(lista.length===1?" oferta":" ofertas")+(lista.length>visiveis.length?" · mostrando "+visiveis.length:"");
 grade.innerHTML="";
 if(!lista.length){grade.innerHTML="<p>Nenhuma oferta com esses filtros. Afrouxe um filtro e tente de novo.</p>";return}
 visiveis.forEach(p=>{
  const c=document.createElement("article");c.className="cartao";
  c.innerHTML=`<div class="foto">${p.imagem?`<img src="${p.imagem}" alt="" loading="lazy">`:"🛍️"}<span class="selo-comissao">💰 Comissão ${p.comissao}%</span></div><div class="cartao-corpo"><div class="nome"></div><div class="preco">${dinheiro(p.preco)}</div><div class="meta"><span>⭐ ${Number(p.avaliacao||0).toFixed(1).replace(".",",")}</span>${Number(p.desconto||0)?`<span>🏷️ ${p.desconto}% OFF</span>`:""}${p.vendedorSelecionado?`<span>✅ Vendedor selecionado</span>`:""}</div><div class="loja"></div><div class="ganho">Você ganha ~${dinheiro(ganho(p))}</div><div class="acoes-cartao">${p.link?`<a class="ver-shopee" href="${p.link}" target="_blank" rel="noopener">Ver na Shopee</a>`:""}<button class="criar" type="button">CRIAR OFERTA</button></div></div>`;
  c.querySelector(".nome").textContent=p.nome;c.querySelector(".loja").textContent=p.loja||"";
  c.querySelector(".criar").addEventListener("click",()=>abrirOferta(p));grade.appendChild(c);
 });
 if(lista.length>visiveis.length){const b=document.createElement("button");b.type="button";b.className="botao-secundario";b.style.gridColumn="1 / -1";b.textContent="Ver mais ofertas";b.onclick=()=>{limiteVisivel+=30;desenhar()};grade.appendChild(b)}
}
function textoModelo(p,modelo){
 const link=p.link||"[cole seu link de afiliado aqui]",av=Number(p.avaliacao||0).toFixed(1).replace(".",",");
 const prefs=JSON.parse(localStorage.getItem("configuracoesApp")||"{}"),chamada=prefs.chamada||"ACHADINHO DO DIA 💜";
 const insta=prefs.instagram?`\n\nNos siga no Instagram: ${prefs.instagram}`:"",grupo=prefs.grupo?`\n💜 ${prefs.grupo}`:"";
 const de=Number(p.precoOriginal||0),precoDe=de>Number(p.preco||0)?`❌ De ~${dinheiro(de)}~\n`:"";
 if(modelo==="simples")return `🔥 ${p.nome}\n💰 ${dinheiro(p.preco)}\n👉 ${link}${insta}\n#publi`;
 if(modelo==="urgencia")return `${chamada}\n\n🛍️ ${p.nome}\n\n${precoDe}✅ Por ${dinheiro(p.preco)}\n⭐ ${av}\n\n✨ COMPRE AQUI: ${link}${insta}${grupo}\n\nPreço pode mudar. Confira cupom e frete. #publi`;
 return `${chamada}\n\n🛍️ ${p.nome}\n\n${precoDe}✅ Por ${dinheiro(p.preco)}\n⭐ ${av}\n\n✨ COMPRE AQUI: ${link}${insta}${grupo}\n\nConfira cupom e frete antes de fechar. #publi`;
}
function buscasTikTok(nome){const p=nome.toLowerCase().replace(/[^a-zà-ÿ0-9 ]/gi," ").split(/\s+/).filter(Boolean);return [...new Set([p.slice(0,5).join(" "),p.slice(0,3).join(" "),p.slice(0,2).join(" ")].filter(Boolean))]}
function abrirOferta(p){
 produtoAtual=p;modeloAtual="direto";
 document.querySelectorAll("[data-modelo]").forEach(b=>b.classList.toggle("ativo",b.dataset.modelo==="direto"));
 const foto=document.getElementById("modal-foto");foto.src=p.imagem||"";foto.style.display=p.imagem?"block":"none";
 document.getElementById("modal-nome").textContent=p.nome;
 document.getElementById("modal-loja").textContent=p.loja||"";
 document.getElementById("modal-preco").textContent=dinheiro(p.preco);
 document.getElementById("modal-meta").textContent="⭐ "+Number(p.avaliacao||0).toFixed(1).replace(".",",")+(p.vendedorSelecionado?" · ✅ Vendedor selecionado":"");
 document.getElementById("modal-comissao").textContent="Comissão "+p.comissao+"% · ~"+dinheiro(ganho(p));
 const caixa=document.getElementById("tiktok-buscas");caixa.innerHTML="";
 buscasTikTok(p.nome).forEach(t=>{const a=document.createElement("a");a.href="https://www.tiktok.com/search?q="+encodeURIComponent(t);a.target="_blank";a.rel="noopener";a.textContent=t+" ↗";caixa.appendChild(a)});
 document.getElementById("texto-oferta").value=textoModelo(p,modeloAtual);
 const ver=document.getElementById("ver-na-shopee");ver.href=p.link||"#";ver.style.display=p.link?"block":"none";
 document.getElementById("modal-mensagem").textContent="";modal.hidden=false;
}
document.querySelectorAll("[data-modelo]").forEach(b=>b.addEventListener("click",()=>{if(!produtoAtual)return;modeloAtual=b.dataset.modelo;document.querySelectorAll("[data-modelo]").forEach(x=>x.classList.toggle("ativo",x===b));document.getElementById("texto-oferta").value=textoModelo(produtoAtual,modeloAtual)}));
document.getElementById("fechar-modal").onclick=()=>modal.hidden=true;
modal.addEventListener("click",e=>{if(e.target===modal)modal.hidden=true});
document.getElementById("copiar-oferta").onclick=async()=>{const c=document.getElementById("texto-oferta");try{await navigator.clipboard.writeText(c.value);document.getElementById("modal-mensagem").textContent="Mensagem copiada! Agora é só colar onde você vai postar."}catch{c.select();document.execCommand("copy");document.getElementById("modal-mensagem").textContent="Texto selecionado. Toque em copiar."}};
document.getElementById("enviar-texto").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent(document.getElementById("texto-oferta").value),"_blank");
document.getElementById("compartilhar-whatsapp").onclick=async()=>{const texto=document.getElementById("texto-oferta").value;try{if(produtoAtual&&produtoAtual.imagem&&navigator.canShare){const r=await fetch(produtoAtual.imagem),blob=await r.blob(),arq=new File([blob],"oferta.jpg",{type:blob.type||"image/jpeg"});if(navigator.canShare({files:[arq]})){await navigator.share({files:[arq],text:texto});return}}throw new Error("sem foto")}catch(e){if(e.name==="AbortError")return;window.open("https://wa.me/?text="+encodeURIComponent(texto),"_blank");document.getElementById("modal-mensagem").textContent="Abri o WhatsApp com o texto. Para mandar a foto junto, toque em Baixar foto e anexe na conversa."}};
document.getElementById("baixar-foto").onclick=async()=>{if(!produtoAtual||!produtoAtual.imagem){document.getElementById("modal-mensagem").textContent="Este produto não tem foto para baixar.";return}try{const r=await fetch(produtoAtual.imagem),blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="foto-oferta.jpg";a.click();URL.revokeObjectURL(url)}catch{window.open(produtoAtual.imagem,"_blank");document.getElementById("modal-mensagem").textContent="Abri a foto. Segure nela para salvar no celular."}};
document.getElementById("salvar-fila").onclick=()=>{if(!produtoAtual)return;const fila=JSON.parse(localStorage.getItem("filaDivulgacao")||"[]");fila.push({...produtoAtual,texto:document.getElementById("texto-oferta").value,modelo:modeloAtual,salvoEm:new Date().toISOString(),status:"pronto"});localStorage.setItem("filaDivulgacao",JSON.stringify(fila));document.getElementById("modal-mensagem").textContent="Salvo na sua fila de divulgação."};
function lerCache(chave){const i=cacheBuscas.get(chave);if(i&&Date.now()-i.quando<3*60*1000)return i.produtos;try{const s=JSON.parse(sessionStorage.getItem("radarCacheV11")||"{}"),g=s[chave];if(g&&Date.now()-g.quando<3*60*1000){cacheBuscas.set(chave,g);return g.produtos}}catch{}return null}
function guardarCache(chave,lista){const i={quando:Date.now(),produtos:lista};cacheBuscas.set(chave,i);try{const s=JSON.parse(sessionStorage.getItem("radarCacheV11")||"{}");s[chave]=i;sessionStorage.setItem("radarCacheV11",JSON.stringify(s))}catch{}}
function guardarOfertasIniciais(lista){try{localStorage.setItem("radarOfertasIniciais",JSON.stringify({quando:Date.now(),produtos:semRepetidos(lista).slice(0,180)}))}catch{}}
function lerOfertasIniciais(){try{const g=JSON.parse(localStorage.getItem("radarOfertasIniciais")||"null");if(g&&Array.isArray(g.produtos)&&g.produtos.length)return semRepetidos(g.produtos)}catch{}return null}
function girarOfertas(lista){
 if(!lista||lista.length<=30)return lista||[];
 let giro=0;try{giro=Number(localStorage.getItem("radarGiroOfertas")||0)}catch{}
 const inicio=(giro*30)%lista.length;
 try{localStorage.setItem("radarGiroOfertas",String(giro+1))}catch{}
 return lista.slice(inicio).concat(lista.slice(0,inicio));
}
function tirarRepetidosDaFrente(novos,antigos){
 const vistos=new Set((antigos||[]).slice(0,30).map(chaveProduto));
 const diferentes=novos.filter(p=>!vistos.has(chaveProduto(p)));
 const repetidos=novos.filter(p=>vistos.has(chaveProduto(p)));
 return semRepetidos(diferentes.concat(repetidos));
}
const esperar=ms=>new Promise(r=>setTimeout(r,ms));
async function buscarTermo(termo,sinal){
 let ultimoErro=null;
 for(let tentativa=0;tentativa<3;tentativa++){
  try{
   const p=new URLSearchParams();if(termo)p.set("keyword",termo);p.set("_",String(Date.now())+"_"+tentativa);
   const r=await fetch("/api/offers?"+p.toString(),{signal:sinal,cache:"no-store"}),d=await r.json().catch(()=>({}));
   if(r.ok&&d.ok&&(d.produtos||[]).length)return d.produtos;
   ultimoErro=new Error(d.mensagem||"Não foi possível buscar agora.");
  }catch(e){if(e.name==="AbortError")throw e;ultimoErro=e}
  if(tentativa<2)await esperar(1200*(tentativa+1));
 }
 throw ultimoErro||new Error("Não foi possível buscar agora.");
}
function juntarProdutos(listas){const v=new Set(),r=[];for(let i=0;i<Math.max(0,...listas.map(l=>(l||[]).length));i++)listas.forEach(l=>{const p=(l||[])[i];if(!p)return;const id=String(p.itemId||p.nome);if(v.has(id))return;v.add(id);r.push(p)});return semRepetidos(r).slice(0,180)}
/* Só este ponto: busca sempre relacionada ao nicho, com muitas opções.
   Ex.: enxoval em Maternidade traz coisas de bebê; em Casa traz casa/decoração.
   Não fazer nenhuma outra alteração. Tudo que já está organizado e perfeito está bloqueado. */
function termosRelacionados(palavra){
 const p=palavra.toLowerCase();
 if(/beb|maternidade|enxoval bebe|amamenta|fralda|cueiro|berço|berco/.test(p))return [palavra,"cueiro bebe","kit berço bebe","bolsa maternidade","fralda pano bebe","ninho redutor bebe","roupa bebe","kit higiene bebe"];
 if(/cozinha|panela|utensilio/.test(p))return [palavra,"utilidades cozinha","organizador cozinha","pote hermetico","utensilio cozinha"];
 if(/decoracao|decoração|casa|organizador casa/.test(p))return [palavra,"decoracao casa","organizador casa","vaso decorativo","luminaria decoracao","almofada decoracao"];
 if(/coreano|skincare/.test(p))return [palavra,"skincare coreano","mascara facial coreana","serum facial","protetor solar facial"];
 if(/beleza|maquiagem|cabelo|unha|perfume/.test(p))return [palavra,"beleza maquiagem","kit maquiagem","skincare","perfume feminino"];
 if(/moda feminina|vestido|blusa feminina/.test(p))return [palavra,"moda feminina","vestido feminino","bolsa feminina","conjunto feminino"];
 if(/moda masculina|camiseta masculina/.test(p))return [palavra,"moda masculina","camiseta masculina","bermuda masculina","relogio masculino"];
 if(/pet|cachorro|gato/.test(p))return [palavra,"pet cachorro gato","brinquedo pet","comedouro pet","higiene pet"];
 if(/limpeza|mop|vassoura/.test(p))return [palavra,"limpeza casa","mop limpeza","organizador limpeza","aspirador portatil"];
 if(/eletronico|gadget|fone|carregador/.test(p))return [palavra,"eletronico gadget","fone bluetooth","carregador celular","luminaria led"];
 if(/fitness|academia|esporte/.test(p))return [palavra,"esporte fitness academia","garrafa termica academia","faixa elastica","massageador"];
 if(/brinquedo|infantil|pelucia|boneca/.test(p))return [palavra,"brinquedo infantil","brinquedo educativo","pelucia infantil","jogo infantil"];
 if(/bolsa|mochila|carteira/.test(p))return [palavra,"bolsa mochila","bolsa feminina","mochila escolar","necessaire"];
 if(/papelaria|escritorio|caderno|caneta/.test(p))return [palavra,"papelaria escritorio","caderno planner","organizador mesa","caneta papelaria"];
 if(/automotivo|carro|moto/.test(p))return [palavra,"automotivo carro moto","organizador carro","suporte celular carro","aspirador carro"];
 if(/jardim|planta|vaso/.test(p))return [palavra,"jardim planta","vaso decorativo","planta artificial","iluminacao jardim"];
 if(/viagem|mala/.test(p))return [palavra,"viagem mala","organizador mala","necessaire viagem","almofada pescoco viagem"];
 return [palavra];
}
async function buscar(){
 const termo=document.getElementById("busca").value.trim(),nicho=document.getElementById("nicho").value,palavra=termo||nicho;
 if(!palavra){abrirOfertasIniciais();return}
 modoAtual="ordenar";
 const chave=palavra.toLowerCase(),geracao=++geracaoBusca;limiteVisivel=30;mostrarMensagem("");
 const guardados=lerCache(chave);if(guardados){produtos=guardados;desenhar();return}
 if(controladorBusca)controladorBusca.abort();controladorBusca=new AbortController();resumo.textContent="Buscando na Shopee...";grade.innerHTML="";
 try{const respostas=await Promise.allSettled(termosRelacionados(palavra).map(t=>buscarTermo(t,controladorBusca.signal)));if(geracao!==geracaoBusca)return;const lista=juntarProdutos(respostas.filter(r=>r.status==="fulfilled").map(r=>r.value));if(!lista.length)throw new Error("Não foi possível buscar agora.");produtos=semRepetidos(lista);guardarCache(chave,produtos);desenhar()}catch(e){if(e.name==="AbortError"||geracao!==geracaoBusca)return;produtos=[];grade.innerHTML="";resumo.textContent="0 ofertas";mostrarMensagem(e.message+" Tente novamente em alguns instantes.","erro")}
}
function abrirOfertasIniciais(){
 modoAtual="inicial";limiteVisivel=30;mostrarMensagem("");
 const guardadas=lerOfertasIniciais();
 if(guardadas){produtos=girarOfertas(guardadas);desenhar();buscarExpandido("inicial",true);return}
 buscarExpandido("inicial",false);
}
function termosVirais(){const m=new Date().getMonth();return {0:["fantasia carnaval","acessorio carnaval","moda praia","volta as aulas","garrafa termica","protetor solar"],1:["fantasia carnaval","glitter maquiagem","acessorio carnaval","moda praia","bolsa praia","protetor solar"],2:["decoracao pascoa","forma ovo pascoa","presente dia da mulher","organizador casa","perfume feminino","bolsa feminina"],3:["decoracao pascoa","presente dia das maes","bolsa feminina presente","perfume feminino","kit skincare","flor artificial"],4:["presente dia das maes","decoracao festa junina","vestido festa junina","bolsa feminina","perfume feminino","kit maquiagem"],5:["decoracao festa junina","vestido festa junina","presente dia dos namorados","manta sofa","pijama inverno","luminaria"],6:["manta sofa","pijama inverno","aquecedor portatil","garrafa termica","organizador casa","luminaria mesa"],7:["presente dia dos pais","relogio masculino","carteira masculina","organizador casa","fone bluetooth","garrafa termica"],8:["planta artificial","vaso decorativo","kit jardinagem","decoracao casa","organizador casa","luminaria"],9:["brinquedo infantil presente","fantasia halloween","decoracao halloween","presente dia das criancas","mochila infantil","pelucia"],10:["oferta black friday","decoracao natal","enfeite natalino","presente natal","eletronico promocao","arvore natal"],11:["roupa ano novo","moda praia","fantasia carnaval","garrafa termica","bolsa praia","protetor solar"]}[m]||["produto viral"]}
function termosParaGarimpar(modo){
 if(modo==="virais")return termosVirais();
 const termo=document.getElementById("busca").value.trim(),nicho=document.getElementById("nicho").value;
 if(termo)return [termo];if(nicho)return [nicho];
 return ["utilidades cozinha","organizador casa","beleza maquiagem","moda feminina","eletronico gadget","decoracao casa","bolsa mochila","pet cachorro gato"];
}
async function buscarExpandido(modo,silencioso=false){
 const termos=termosParaGarimpar(modo),chave="expandido:"+modo+":"+termos.join("|"),geracao=++geracaoBusca,antigos=produtos;
 limiteVisivel=30;modoAtual=modo;mostrarMensagem("");
 const guardados=lerCache(chave);
 if(guardados){
  produtos=silencioso?tirarRepetidosDaFrente(guardados,antigos):semRepetidos(guardados);
  desenhar();
  if(modo==="inicial")guardarOfertasIniciais(produtos);
  return;
 }
 if(controladorBusca)controladorBusca.abort();controladorBusca=new AbortController();
 if(!silencioso){resumo.textContent="Buscando na Shopee...";grade.innerHTML=""}
 try{
  const respostas=await Promise.allSettled(termos.map(t=>buscarTermo(t,controladorBusca.signal)));
  if(geracao!==geracaoBusca)return;
  let novos=juntarProdutos(respostas.filter(r=>r.status==="fulfilled").map(r=>r.value));
  if(!novos.length)throw new Error("Não foi possível buscar agora.");
  if(silencioso)novos=tirarRepetidosDaFrente(novos,antigos);
  produtos=novos;guardarCache(chave,produtos);
  if(modo==="inicial")guardarOfertasIniciais(produtos);
  desenhar();
 }catch(e){
  if(e.name==="AbortError"||geracao!==geracaoBusca)return;
  if(silencioso&&produtos.length){desenhar();return}
  produtos=[];grade.innerHTML="";resumo.textContent="0 ofertas";mostrarMensagem(e.message+" Tente novamente em alguns instantes.","erro")
 }
}
document.getElementById("form-busca").addEventListener("submit",e=>{e.preventDefault();document.getElementById("nicho").value="";modoAtual="ordenar";buscar()});
document.getElementById("nicho").addEventListener("change",()=>{document.getElementById("busca").value="";modoAtual="ordenar";buscar()});
document.getElementById("ordenar").addEventListener("change",()=>{modoAtual="ordenar";limiteVisivel=30;mostrarMensagem("");document.querySelectorAll("#atalhos button").forEach(x=>x.classList.remove("ativo"));desenhar()});

// Ao alterar um filtro manual, desativa o atalho anterior.
function limparAtalhoAtivo(){
 document.querySelectorAll("#atalhos button").forEach(x=>x.classList.remove("ativo"));
 modoAtual="ordenar";
}

["preco-max","comissao-min","vendas-min","avaliacao-min"].forEach(id=>document.getElementById(id).addEventListener("input",()=>{
 limparAtalhoAtivo();
 limiteVisivel=30;
 mostrarMensagem("");
 desenhar();
}));

// Botão para limpar todos os filtros manuais.
const limparFiltros=document.createElement("button");
limparFiltros.type="button";
limparFiltros.id="limpar-filtros";
limparFiltros.className="botao-secundario";
limparFiltros.textContent="Limpar filtros";
limparFiltros.style.cssText="width:100%;margin-top:8px";
document.querySelector(".filtros-grade").after(limparFiltros);

limparFiltros.addEventListener("click",()=>{
 ["preco-max","comissao-min","vendas-min","avaliacao-min"].forEach(id=>document.getElementById(id).value="");
 limparAtalhoAtivo();
 limiteVisivel=30;
 mostrarMensagem("");
 desenhar();
});

document.getElementById("atalhos").addEventListener("click",e=>{
 const b=e.target.closest("button[data-atalho]");if(!b)return;
 document.querySelectorAll("#atalhos button").forEach(x=>x.classList.remove("ativo"));b.classList.add("ativo");
 const texto=b.textContent.toLowerCase(),atalho=b.dataset.atalho;limiteVisivel=30;mostrarMensagem("");

 // Preserva os filtros digitados. Só preenche o padrão do atalho se o campo estiver vazio.
 const campoPreco=document.getElementById("preco-max");
 const campoAvaliacao=document.getElementById("avaliacao-min");
 const campoComissao=document.getElementById("comissao-min");

 if(["20","50","100"].includes(atalho)&&!campoPreco.value)campoPreco.value=atalho;
 if(atalho==="avaliados"&&!campoAvaliacao.value)campoAvaliacao.value="4.7";
 if(atalho==="comissao"&&!campoComissao.value)campoComissao.value="10";

 if(texto.includes("virais"))buscarExpandido("virais");
 else if(texto.includes("poucos afiliados")||texto.includes("pouca concorrência"))buscarExpandido("poucos");
 else if(texto.includes("mais cliques"))buscarExpandido("cliques");
 else if(texto.includes("fácil de vender"))buscarExpandido("facil");
 else if(texto.includes("ofertas"))buscarExpandido("ofertas");
 else{modoAtual="ordenar";document.getElementById("ordenar").value=atalho==="vendidos"?"vendas":atalho==="avaliados"?"avaliacao":atalho==="comissao"?"comissaoValor":"oportunidade";buscarExpandido("ordenar")}
});
(function(){
 const params=new URLSearchParams(location.search),nichoUrl=params.get("nicho"),buscaUrl=params.get("busca");
 if(buscaUrl){document.getElementById("busca").value=buscaUrl;document.getElementById("nicho").value="";document.getElementById("preco-max").value="";buscar();return}
 if(nichoUrl){
  const seletor=document.getElementById("nicho"),opcao=[...seletor.options].find(o=>o.value===nichoUrl||o.textContent.toLowerCase().includes(nichoUrl.toLowerCase()));
  document.getElementById("busca").value="";
  if(opcao)seletor.value=opcao.value;else document.getElementById("busca").value=nichoUrl;
  document.getElementById("preco-max").value="";buscar();return;
 }
 abrirOfertasIniciais();
})();
