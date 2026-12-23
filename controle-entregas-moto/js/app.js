const CHAVE = "controleEntregasMoto";

let dados = JSON.parse(localStorage.getItem(CHAVE)) || {
  saldoInicial: 11700,
  noites: [],
  pagamentos: []
};

const dinheiro = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const dataBonita = (data) =>
  new Date(data + "T12:00:00").toLocaleDateString("pt-BR");

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

function mostrar() {
  const totalPago = dados.pagamentos.reduce((soma, item) => soma + item.valor, 0);
  const saldo = Math.max(dados.saldoInicial - totalPago, 0);
  const porcentagem = dados.saldoInicial > 0
    ? Math.min((totalPago / dados.saldoInicial) * 100, 100)
    : 0;

  document.getElementById("saldo-moto").textContent = dinheiro(saldo);
  document.getElementById("parcelas-restantes").textContent =
    saldo === 0 ? "moto quitada! 🎉" : `faltam cerca de ${Math.ceil(saldo / 1000)} parcelas`;
  document.getElementById("progresso").style.width = porcentagem + "%";
  document.getElementById("porcentagem").textContent =
    porcentagem.toFixed(1).replace(".", ",") + "% quitado";

  const hoje = new Date();
  const noitesDoMes = dados.noites.filter((noite) => {
    const data = new Date(noite.data + "T12:00:00");
    return data.getMonth() === hoje.getMonth() &&
           data.getFullYear() === hoje.getFullYear();
  });
  const ganhoMes = noitesDoMes.reduce((soma, noite) => soma + noite.valor, 0);

  document.getElementById("ganho-mes").textContent = dinheiro(ganhoMes);
  document.getElementById("noites-mes").textContent = noitesDoMes.length;
  document.getElementById("media-noite").textContent =
    dinheiro(noitesDoMes.length ? ganhoMes / noitesDoMes.length : 0);

  montarLista("lista-noites", dados.noites, "noites", "Nenhuma noite registrada ainda.");
  montarLista("lista-pagamentos", dados.pagamentos, "pagamentos", "Nenhum pagamento registrado ainda.");
}

function montarLista(id, itens, tipo, textoVazio) {
  const lista = document.getElementById(id);
  lista.innerHTML = "";

  if (itens.length === 0) {
    lista.innerHTML = `<li class="vazio">${textoVazio}</li>`;
    return;
  }

  [...itens].reverse().forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${dinheiro(item.valor)}</strong>
        <small>${dataBonita(item.data)}${item.obs ? " • " + item.obs : ""}</small>
      </div>
      <button class="apagar" type="button">Apagar</button>
    `;
    li.querySelector("button").addEventListener("click", () => {
      if (confirm("Apagar este registro?")) {
        dados[tipo] = dados[tipo].filter((registro) => registro.id !== item.id);
        salvar();
        mostrar();
      }
    });
    lista.appendChild(li);
  });
}

document.querySelectorAll("[data-valor]").forEach((botao) => {
  botao.addEventListener("click", () => {
    document.getElementById("valor-noite").value = botao.dataset.valor;
  });
});

document.getElementById("form-noite").addEventListener("submit", (evento) => {
  evento.preventDefault();
  dados.noites.push({
    id: Date.now(),
    data: document.getElementById("data-noite").value,
    valor: Number(document.getElementById("valor-noite").value),
    obs: document.getElementById("obs-noite").value.trim()
  });
  salvar();
  mostrar();
  evento.target.reset();
  preencherDatas();
});

document.getElementById("form-pagamento").addEventListener("submit", (evento) => {
  evento.preventDefault();
  dados.pagamentos.push({
    id: Date.now(),
    data: document.getElementById("data-pagamento").value,
    valor: Number(document.getElementById("valor-pagamento").value),
    obs: document.getElementById("obs-pagamento").value.trim()
  });
  salvar();
  mostrar();
  evento.target.reset();
  preencherDatas();
});

document.getElementById("editar-saldo").addEventListener("click", () => {
  const novoSaldo = prompt("Qual é o saldo inicial da moto?", dados.saldoInicial);
  if (novoSaldo !== null && Number(novoSaldo) >= 0) {
    dados.saldoInicial = Number(novoSaldo);
    salvar();
    mostrar();
  }
});

function preencherDatas() {
  const hoje = new Date().toISOString().slice(0, 10);
  document.getElementById("data-noite").value = hoje;
  document.getElementById("data-pagamento").value = hoje;
}

preencherDatas();
mostrar();