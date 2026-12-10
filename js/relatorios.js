const fila = JSON.parse(localStorage.getItem("filaDivulgacao") || "[]");
const hoje = new Date().toISOString().slice(0, 10);
function dinheiro(v) { return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
document.getElementById("total-fila").textContent = fila.length;
document.getElementById("total-hoje").textContent = fila.filter((i) => String(i.salvoEm || "").startsWith(hoje)).length;
document.getElementById("comissao-potencial").textContent = dinheiro(fila.reduce((s, i) => s + Number(i.preco || 0) * Number(i.comissao || 0) / 100, 0));
const caixaFila = document.getElementById("fila");
caixaFila.innerHTML = fila.length ? "" : "<p>Nenhuma oferta salva ainda. No Radar, toque em CRIAR OFERTA e depois em Salvar na fila.</p>";
fila.slice().reverse().forEach((item) => {
  const div = document.createElement("div"); div.className = "item";
  div.textContent = item.nome + " · " + dinheiro(item.preco) + " · comissão " + item.comissao + "%";
  caixaFila.appendChild(div);
});
function desenharHistorico() {
  const historico = JSON.parse(localStorage.getItem("resultadosDiarios") || "[]");
  const caixa = document.getElementById("historico");
  caixa.innerHTML = historico.length ? "<h3>Últimos registros</h3>" : "";
  historico.slice().reverse().slice(0, 7).forEach((r) => {
    const div = document.createElement("div"); div.className = "item";
    div.textContent = r.data + " · " + r.visualizacoes + " visualizações · " + r.cliques + " cliques · " + r.vendas + " vendas · " + dinheiro(r.comissao);
    caixa.appendChild(div);
  });
}
document.getElementById("salvar").addEventListener("click", () => {
  const registro = {
    data: new Date().toLocaleDateString("pt-BR"),
    visualizacoes: Number(document.getElementById("visualizacoes").value || 0),
    cliques: Number(document.getElementById("cliques").value || 0),
    vendas: Number(document.getElementById("vendas").value || 0),
    comissao: Number(document.getElementById("comissao").value || 0),
  };
  const historico = JSON.parse(localStorage.getItem("resultadosDiarios") || "[]");
  historico.push(registro);
  localStorage.setItem("resultadosDiarios", JSON.stringify(historico));
  document.getElementById("mensagem").textContent = "Resultado de hoje salvo.";
  desenharHistorico();
});
desenharHistorico();