// Vendas
/*
  vendas_merged.js
  - Mantém a lógica original (salvarVenda, atualizarUltimaVenda, etc.)
  - Adiciona:
    * Máscara de moeda no campo de valor
    * Persistência em localStorage
    * Toast de feedback (Bootstrap)
    * Botão Exportar CSV
    * Autocomplete via datalist
    * Gráfico simples em canvas
    * Inicialização automática ao abrir a página
*/

const STORAGE_KEY = "agro_vendas_storage_v1";

// ===============================
//  SEU CÓDIGO ORIGINAL (preservado)
// ===============================

let vendas = [];

const elContadorVendas = document.getElementById("contador-vendas");
const elContadorClientes = document.getElementById("contador-clientes");
const elMelhorCliente = document.getElementById("melhor-cliente");
const elMaisVendido = document.getElementById("mais-vendido");

const elUltData = document.getElementById("ultima-data");
const elUltProduto = document.getElementById("ultimo-produto");
const elUltCliente = document.getElementById("ultimo-cliente");
const elUltValor = document.getElementById("ultimo-valor");

const tbodyMensal = document.getElementById("tbody-mensal");
const qtdTomate = document.getElementById("qtd-tomate");
const qtdAlface = document.getElementById("qtd-alface");
const qtdCebola = document.getElementById("qtd-cebola");

const inData = document.getElementById("input-data");
const inProduto = document.getElementById("input-produto");
const inCliente = document.getElementById("input-cliente");
const inValor = document.getElementById("input-valor");

// Sugestões iniciais
const produtoSuggestions = ["Tomate", "Alface", "Cebola", "Pepino", "Cenoura"];
const clienteSuggestions = [
  "Fazenda São José",
  "Mercado Central",
  "Padaria Bom Pão",
  "Restaurante Verde",
];

// ===============================
//  INICIALIZAÇÃO AO CARREGAR A PÁGINA
// ===============================

document.addEventListener("DOMContentLoaded", () => {
  attachMaskCurrency();
  attachSalvarListener();
  attachExportButton();
  attachAutocomplete();
  ensureToastElement();
  ensureProductChart();
  loadFromStorage();

  atualizarContadores();
  atualizarResumoMensal();

  if (vendas.length) {
    const ultima = vendas[vendas.length - 1];
    atualizarUltimaVenda(
      ultima.data,
      ultima.produto,
      ultima.cliente,
      ultima.valor
    );
    recomputeProductCounts();
  }
});

// ===============================
//  LOCALSTORAGE
// ===============================

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vendas));
}

function loadFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  vendas = raw ? JSON.parse(raw) : [];
}

// ===============================
//  MÁSCARA DE MOEDA
// ===============================

function attachMaskCurrency() {
  if (!inValor) return;

  inValor.setAttribute("inputmode", "decimal");

  inValor.addEventListener("input", (e) => {
    const v = e.target.value.replace(/\D/g, "");
    const n = (Number(v) / 100).toFixed(2);
    const parts = n.split(".");
    let intPart = parts[0];
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    e.target.value = `R$ ${intPart},${parts[1]}`;
  });
}

function parseCurrencyToNumber(str) {
  if (!str) return 0;
  return Number(str.replace(/[R$\s\.]/g, "").replace(",", ".")) || 0;
}

// ===============================
//  BOTÃO SALVAR (SEU CÓDIGO + melhorias)
// ===============================

function attachSalvarListener() {
  document.getElementById("btn-salvar").addEventListener("click", salvarVenda);
}

function salvarVenda() {
  const data = inData.value;
  const produto = inProduto.value.trim().toUpperCase();
  const cliente = inCliente.value.trim().toUpperCase();
  const valor = inValor.value.trim();

  if (!data || !produto || !cliente || !valor) {
    showToast("Preencha todos os campos!", true);
    return;
  }

  if (parseCurrencyToNumber(valor) <= 0) {
    showToast("Valor inválido.", true);
    return;
  }

  vendas.push({ data, produto, cliente, valor });
  saveToStorage();

  atualizarUltimaVenda(data, produto, cliente, valor);
  atualizarResumoMensal();
  atualizarContadores();
  atualizarProdutos(produto);

  inData.value = "";
  inProduto.value = "";
  inCliente.value = "";
  inValor.value = "";
  inData.focus();

  showToast("Venda salva com sucesso!");
}

// ===============================
//  FUNÇÕES ORIGINAIS (preservadas)
// ===============================

function atualizarUltimaVenda(data, produto, cliente, valor) {
  const [ano, mes, dia] = data.split("-");
  elUltData.textContent = `${dia}/${mes}/${ano}`;
  elUltProduto.textContent = produto;
  elUltCliente.textContent = cliente;
  elUltValor.textContent = valor.startsWith("R$") ? valor : `R$ ${valor}`;
}

function atualizarResumoMensal() {
  const mapa = new Map();
  vendas.forEach((v) => mapa.set(v.cliente, (mapa.get(v.cliente) || 0) + 1));

  tbodyMensal.innerHTML = "";

  let melhorCliente = "";
  let maiorQtd = 0;

  mapa.forEach((qtd, cliente) => {
    tbodyMensal.innerHTML += `<tr><td>${cliente}</td><td>${qtd}</td></tr>`;
    if (qtd > maiorQtd) {
      maiorQtd = qtd;
      melhorCliente = cliente;
    }
  });

  elMelhorCliente.textContent = melhorCliente || "0000";
}

function atualizarContadores() {
  elContadorVendas.textContent = vendas.length.toString().padStart(2, "0");
  const clientesUnicos = new Set(vendas.map((v) => v.cliente));
  elContadorClientes.textContent = clientesUnicos.size
    .toString()
    .padStart(2, "0");
}

function atualizarProdutos(produto) {
  if (produto.includes("TOMATE"))
    qtdTomate.textContent = Number(qtdTomate.textContent) + 1;
  else if (produto.includes("ALFACE"))
    qtdAlface.textContent = Number(qtdAlface.textContent) + 1;
  else if (produto.includes("CEBOLA"))
    qtdCebola.textContent = Number(qtdCebola.textContent) + 1;

  const dados = {
    Tomate: Number(qtdTomate.textContent),
    Alface: Number(qtdAlface.textContent),
    Cebola: Number(qtdCebola.textContent),
  };

  let maisVendido = "0000";
  let maior = 0;

  for (const [nome, qtd] of Object.entries(dados)) {
    if (qtd > maior) {
      maior = qtd;
      maisVendido = nome;
    }
  }

  elMaisVendido.textContent = maisVendido;

  updateProductChart(dados);
}

function recomputeProductCounts() {
  qtdTomate.textContent = "0";
  qtdAlface.textContent = "0";
  qtdCebola.textContent = "0";

  vendas.forEach((v) => atualizarProdutos(v.produto));
}

// ===============================
//  TOAST (Bootstrap)
// ===============================

function ensureToastElement() {
  if (document.getElementById("toast-agro")) return;
  document.body.insertAdjacentHTML(
    "beforeend",
    `
  <div id="toast-agro" class="toast position-fixed bottom-0 end-0 m-3" style="z-index:999999;">
    <div class="toast-header">
      <strong class="me-auto">Agro Connect</strong>
      <button class="btn-close ms-2" data-bs-dismiss="toast"></button>
    </div>
    <div class="toast-body"></div>
  </div>`
  );
}

function showToast(msg, isError = false) {
  ensureToastElement();
  const t = document.getElementById("toast-agro");
  t.querySelector(".toast-body").textContent = msg;
  t.querySelector(".toast-header").style.background = isError
    ? "#ffdddd"
    : "#c8e6c9";
  new bootstrap.Toast(t).show();
}

// ===============================
//  EXPORTAR CSV
// ===============================

function attachExportButton() {
  if (document.getElementById("btn-export-csv")) return;

  const btn = document.createElement("button");
  btn.id = "btn-export-csv";
  btn.className = "btn btn-outline-secondary mt-3";
  btn.textContent = "Exportar CSV";
  btn.onclick = exportCSV;

  document.querySelector(".container").prepend(btn);
}

function exportCSV() {
  if (!vendas.length) {
    showToast("Nenhuma venda para exportar.", true);
    return;
  }

  const header = "data,produto,cliente,valor\n";
  const lines = vendas
    .map(
      (v) => `${v.data},${v.produto},${v.cliente},${v.valor.replace("R$ ", "")}`
    )
    .join("\n");

  const blob = new Blob([header + lines], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "vendas.csv";
  a.click();

  URL.revokeObjectURL(url);
}

// ===============================
//  AUTOCOMPLETE
// ===============================

function attachAutocomplete() {
  // produtos
  const dl1 = document.createElement("datalist");
  dl1.id = "prod-list";
  produtoSuggestions.forEach((p) => dl1.appendChild(new Option(p, p)));
  document.body.appendChild(dl1);
  inProduto.setAttribute("list", "prod-list");

  // clientes
  const dl2 = document.createElement("datalist");
  dl2.id = "cli-list";
  clienteSuggestions.forEach((c) => dl2.appendChild(new Option(c, c)));
  document.body.appendChild(dl2);
  inCliente.setAttribute("list", "cli-list");
}

// ===============================
//  GRÁFICO SIMPLES EM CANVAS
// ===============================

function ensureProductChart() {
  const card = qtdTomate.closest(".card");
  card
    .querySelector(".card-body")
    .insertAdjacentHTML(
      "beforeend",
      `<canvas id="product-chart" width="400" height="140"></canvas>`
    );
}

function updateProductChart(data) {
  const canvas = document.getElementById("product-chart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const labels = Object.keys(data);
  const values = Object.values(data);

  const max = Math.max(1, ...values);
  const barW = 60;
  const gap = 50;

  labels.forEach((label, i) => {
    const x = 40 + i * (barW + gap);
    const h = (values[i] / max) * 100;
    const y = canvas.height - h - 20;

    ctx.fillStyle = "#14521f";
    ctx.fillRect(x, y, barW, h);

    ctx.fillStyle = "#000";
    ctx.fillText(label, x + barW / 2 - 10, canvas.height - 5);
    ctx.fillText(values[i], x + barW / 2 - 5, y - 5);
  });
}
