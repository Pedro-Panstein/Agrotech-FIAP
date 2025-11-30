/* ============================================================
   SISTEMA DE FINANCEIRO COMPLETO + CHAT + LOGIN CHECK
   ============================================================ */

/* ============================================================
   1. === SISTEMA DO CHAT (SEU CÓDIGO ORIGINAL)
   ============================================================ */
const chatBall = document.getElementById("chat-ball");
const chatContent = document.getElementById("chat-content");
const closeChat = document.getElementById("close-chat");

if (chatBall) {
  chatBall.addEventListener("click", () => {
    chatContent.style.display = "block";
    chatContent.classList.remove("fade-in");
    void chatContent.offsetWidth;
    chatContent.classList.add("fade-in");
  });
}

if (closeChat) {
  closeChat.addEventListener("click", () => {
    chatContent.style.display = "none";
  });
}

/* ============================================================
   2. === VERIFICAÇÃO DE LOGIN (SEU CÓDIGO ORIGINAL)
   ============================================================ */
function loadPageUsername() {
  const username = localStorage.getItem("username");
  if (!username) {
    window.location.href = "../pages/login.html";
  }
}

/* ============================================================
   3. === BASE DE DADOS (LOCALSTORAGE)
   ============================================================ */
let transacoes = [];

function salvarNoStorage() {
  localStorage.setItem("transacoes_financeiro", JSON.stringify(transacoes));
}

function carregarDoStorage() {
  const dados = localStorage.getItem("transacoes_financeiro");
  if (dados) transacoes = JSON.parse(dados);
}

/* ============================================================
   4. === FUNÇÃO PARA ATUALIZAR O DASHBOARD (CARDS)
   ============================================================ */
function atualizarDashboard() {
  const ganhos = transacoes
    .filter((t) => t.tipo === "ganho")
    .reduce((acc, t) => acc + t.valor, 0);

  const gastos = transacoes
    .filter((t) => t.tipo === "gasto")
    .reduce((acc, t) => acc + t.valor, 0);

  const saldo = ganhos - gastos;

  document.querySelector(".card-bg-green h3").textContent =
    ganhos.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  document.querySelector(".card-bg-red h3").textContent = gastos.toLocaleString(
    "pt-BR",
    { minimumFractionDigits: 2 }
  );
  document.querySelector(".card-bg-blue h3").textContent = saldo.toLocaleString(
    "pt-BR",
    { minimumFractionDigits: 2 }
  );
}

/* ============================================================
   5. === FUNÇÃO PARA MONTAR A LISTA DE TRANSAÇÕES
   ============================================================ */
function atualizarListaTransacoes() {
  const container = document.getElementById("transactions-container");
  container.innerHTML = "";

  const ultimas = [...transacoes].reverse().slice(0, 10);

  ultimas.forEach((t) => {
    const div = document.createElement("div");
    div.className = `d-flex flex-wrap gap-2 ${
      t.tipo === "gasto" ? "bg-red" : "bg-green"
    } p-3 align-items-center rounded`;

    div.innerHTML = `
      <i>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
          class="bi bi-circle-fill ${
            t.tipo === "gasto" ? "card-text-red" : "card-text-green"
          }"
          viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="8" />
        </svg>
      </i>

      <span class="flex-grow-1 fw-bolder">${t.descricao}</span>
      <span class="fw-bold">${
        (t.tipo === "gasto" ? "-" : "") +
        t.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
      }</span>
    `;

    container.appendChild(div);
  });
}

/* ============================================================
   6. === MODAL DE ADICIONAR TRANSAÇÃO (GERADO AUTOMATICAMENTE)
   ============================================================ */
function criarModalAdicionar() {
  const modal = document.createElement("div");
  modal.innerHTML = `
  <div class="modal fade" id="modalTransacao" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content p-3">

        <div class="modal-header">
          <h5 class="modal-title">Adicionar Transação</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>

        <div class="modal-body">
          <label>Tipo:</label>
          <select id="tipo" class="form-control">
            <option value="ganho">Ganho</option>
            <option value="gasto">Gasto</option>
          </select>

          <label class="mt-3">Descrição:</label>
          <input id="descricao" class="form-control" type="text">

          <label class="mt-3">Valor (R$):</label>
          <input id="valor" class="form-control" type="number" step="0.01">

          <label class="mt-3">Data:</label>
          <input id="data" class="form-control" type="date">
        </div>

        <div class="modal-footer">
          <button id="btnSalvar" class="btn btn-success w-100">Salvar</button>
        </div>

      </div>
    </div>
  </div>
  `;
  document.body.appendChild(modal);
}

/* ============================================================
   7. === SALVAR NOVA TRANSAÇÃO
   ============================================================ */
function configurarBotaoSalvar() {
  document.getElementById("btnSalvar").addEventListener("click", () => {
    const tipo = document.getElementById("tipo").value;
    const descricao = document.getElementById("descricao").value.trim();
    const valor = parseFloat(document.getElementById("valor").value);
    const data = document.getElementById("data").value;

    if (!descricao || !valor || !data) {
      alert("Preencha todos os campos.");
      return;
    }

    transacoes.push({ tipo, descricao, valor, data });

    salvarNoStorage();
    atualizarDashboard();
    atualizarListaTransacoes();

    bootstrap.Modal.getInstance(
      document.getElementById("modalTransacao")
    ).hide();
  });
}

/* ============================================================
   8. === EXPORTAR CSV
   ============================================================ */
function exportarCSV() {
  let csv = "tipo,descricao,valor,data\n";

  transacoes.forEach((t) => {
    csv += `${t.tipo},${t.descricao},${t.valor},${t.data}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "financeiro.csv";
  link.click();
}

/* ============================================================
   9. === IMPORTAR CSV
   ============================================================ */
function importarCSV(arquivo) {
  const reader = new FileReader();

  reader.onload = (e) => {
    const linhas = e.target.result.split("\n").slice(1);

    linhas.forEach((l) => {
      const [tipo, descricao, valor, data] = l.split(",");
      if (tipo && descricao && valor && data) {
        transacoes.push({
          tipo,
          descricao,
          valor: parseFloat(valor),
          data,
        });
      }
    });

    salvarNoStorage();
    atualizarDashboard();
    atualizarListaTransacoes();
  };

  reader.readAsText(arquivo);
}

/* ============================================================
   10. === INICIALIZAÇÃO
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  carregarDoStorage();
  atualizarDashboard();
  atualizarListaTransacoes();
  criarModalAdicionar();

  // abrir modal ao clicar em "Adicionar"
  document
    .querySelector("button:has(img[src='../assets/AiOutlinePlus.png'])")
    .setAttribute("data-bs-toggle", "modal");
  document
    .querySelector("button:has(img[src='../assets/AiOutlinePlus.png'])")
    .setAttribute("data-bs-target", "#modalTransacao");

  configurarBotaoSalvar();

  // botão exportar CSV
  document
    .querySelector("button:has(svg.bi-download)")
    .addEventListener("click", exportarCSV);

  // botão importar CSV
  document
    .querySelector("button:has(svg.bi-upload)")
    .addEventListener("click", () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".csv";
      input.onchange = () => importarCSV(input.files[0]);
      input.click();
    });
});


const noticias = {
  1: {
    //img: "img/noticia1.jpg",
    titulo: "IA reduz custos de produção em até 18% em fazendas brasileiras",
    texto: "Estudos recentes mostram que a adoção de Inteligência Artificial no monitoramento climático e irrigação reduziu custos operacionais em até 18% em propriedades de médio porte no Brasil."
  },
  2: {
    //img: "img/noticia2.jpg",
    titulo: "Drones agrícolas ganham nova regulamentação",
    texto: "A atualização das normas da Anatel facilita o uso de drones de pulverização por pequenos produtores, impulsionando a agricultura de precisão no país."
  },
  3: {
    //img: "img/noticia3.jpg",
    titulo: "Sensores de solo elevam produtividade de soja",
    texto: "Dispositivos inteligentes que medem umidade e nutrientes em tempo real aumentaram em até 12% a produtividade da soja em fazendas do Mato Grosso."
  },
  4: {
    //img: "img/noticia4.jpg",
    titulo: "Brasil lidera exportações mundiais de milho em 2025",
    texto: "Tecnologias de manejo e novos híbridos impulsionaram o país à primeira colocação global nas exportações do cereal."
  },
  5: {
    //img: "img/noticia5.jpg",
    titulo: "Sistema prevê pragas 15 dias antes do ataque",
    texto: "Câmeras multiespectrais combinadas a modelos de IA estão revolucionando o controle de pragas com alertas antecipados."
  },
  6: {
    //img: "img/noticia6.jpg",
    titulo: "Biotecnologia acelera desenvolvimento de sementes",
    texto: "Técnicas de edição genética estão reduzindo em até 75% o tempo necessário para criar novas variedades resistentes."
  }
};

// Abre o modal ao clicar em uma notícia
document.querySelectorAll(".news-card").forEach(card => {
  card.addEventListener("click", () => {
    const id = card.getAttribute("data-id");
    const noticia = noticias[id];

    //document.getElementById("modalImg").src = noticia.img;
    document.getElementById("modalTitle").textContent = noticia.titulo;
    document.getElementById("modalText").textContent = noticia.texto;

    document.getElementById("modal").classList.add("open");
  });
});

// Fechar modal
document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("modal").classList.remove("open");
});

// Fechar clicando fora
window.addEventListener("click", e => {
  if (e.target.id === "modal") {
    document.getElementById("modal").classList.remove("open");
  }
});