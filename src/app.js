const formatScore = (value) =>
  Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const defaultEmployees = [
  { id: "ana-souza", name: "Ana Souza", sector: "Hortifruti", admission: "2024-02-12", status: "Ativo" },
  { id: "bruno-almeida", name: "Bruno Almeida", sector: "Bebidas", admission: "2023-09-04", status: "Ativo" },
  { id: "carla-nunes", name: "Carla Nunes", sector: "Frios", admission: "2022-11-18", status: "Ativo" },
  { id: "elisa-martins", name: "Elisa Martins", sector: "Padaria", admission: "2021-03-22", status: "Inativo" },
];

let employees = JSON.parse(localStorage.getItem("employees") || "null") || defaultEmployees;
let assessments = JSON.parse(localStorage.getItem("assessments") || "[]");
let currentAccess = "";
const adminPassword = "1234";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function saveEmployees() {
  localStorage.setItem("employees", JSON.stringify(employees));
}

function saveAssessments() {
  localStorage.setItem("assessments", JSON.stringify(assessments));
}

function setActiveTab(tabName) {
  document.querySelectorAll("[data-tab]").forEach((item) => item.classList.toggle("active", item.dataset.tab === tabName));
  document.querySelectorAll(".tab-page").forEach((page) => page.classList.toggle("active", page.id === tabName));
}

function applyAccess(access) {
  currentAccess = access;
  document.getElementById("accessScreen").classList.add("hidden");
  document.getElementById("accessName").textContent = access === "admin" ? "Administrador" : "Encarregado";

  document.querySelectorAll(".admin-only").forEach((item) => {
    item.hidden = access !== "admin";
  });

  setActiveTab(access === "admin" ? "dashboard" : "avaliacao");
}

function setupAccess() {
  const choicePanel = document.getElementById("choicePanel");
  const passwordPanel = document.getElementById("passwordPanel");
  const passwordInput = document.getElementById("adminPassword");
  const passwordError = document.getElementById("adminPasswordError");

  document.getElementById("showAdminPassword").addEventListener("click", () => {
    choicePanel.hidden = true;
    passwordPanel.hidden = false;
    passwordError.hidden = true;
    passwordInput.value = "";
    passwordInput.focus();
  });

  document.getElementById("backToAccess").addEventListener("click", () => {
    passwordPanel.hidden = true;
    choicePanel.hidden = false;
    passwordError.hidden = true;
    passwordInput.value = "";
  });

  document.querySelectorAll("[data-access]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.access !== "admin") {
        passwordPanel.hidden = true;
        choicePanel.hidden = false;
        passwordError.hidden = true;
        passwordInput.value = "";
        applyAccess(button.dataset.access);
        return;
      }

      if (passwordInput.value === adminPassword) {
        passwordError.hidden = true;
        passwordInput.value = "";
        applyAccess("admin");
      } else {
        passwordError.hidden = false;
      }
    });
  });

  passwordInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      document.querySelector('[data-access="admin"]').click();
    }
  });

  document.getElementById("changeAccess").addEventListener("click", () => {
    currentAccess = "";
    passwordPanel.hidden = true;
    choicePanel.hidden = false;
    passwordError.hidden = true;
    passwordInput.value = "";
    document.getElementById("accessScreen").classList.remove("hidden");
  });
}

function renderEmployees() {
  const container = document.getElementById("employeeCards");
  if (!container) return;

  if (!employees.length) {
    container.innerHTML = '<p class="empty">Nenhum repositor cadastrado.</p>';
    renderEmployeeOptions();
    return;
  }

  container.innerHTML = employees
    .map(
      (employee) => `
        <article class="person-card">
          <strong>${employee.name}</strong>
          <span>${employee.sector}</span>
          <small>Admissão: ${employee.admission}</small>
          <span class="pill ${employee.status === "Ativo" ? "ok" : "muted"}">${employee.status}</span>
          <div class="card-actions">
            <button type="button" data-edit="${employee.id}">Editar</button>
            <button type="button" class="danger-button" data-delete="${employee.id}">Excluir</button>
          </div>
        </article>
      `
    )
    .join("");

  renderEmployeeOptions();
}

function renderEmployeeOptions() {
  const select = document.getElementById("evaluationEmployee");
  if (!select) return;
  const activeEmployees = employees.filter((employee) => employee.status === "Ativo");
  select.innerHTML = activeEmployees.length
    ? activeEmployees.map((employee) => `<option value="${employee.id}">${escapeHtml(employee.name)} - ${escapeHtml(employee.sector)}</option>`).join("")
    : '<option value="">Nenhum repositor ativo</option>';
}

function resetEmployeeForm() {
  document.getElementById("employeeId").value = "";
  document.getElementById("employeeName").value = "";
  document.getElementById("employeeSector").value = "Mercearia Salgada";
  document.getElementById("employeeAdmission").value = "";
  document.getElementById("employeeStatus").value = "Ativo";
  document.getElementById("employeeFormTitle").textContent = "Cadastro de repositor";
  document.getElementById("employeeSubmit").textContent = "Cadastrar";
  document.getElementById("employeeCancel").hidden = true;
}

function setupEmployeeForm() {
  const form = document.getElementById("employeeForm");
  const cards = document.getElementById("employeeCards");
  if (!form || !cards) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.getElementById("employeeId").value || crypto.randomUUID();
    const employee = {
      id,
      name: document.getElementById("employeeName").value.trim(),
      sector: document.getElementById("employeeSector").value,
      admission: document.getElementById("employeeAdmission").value,
      status: document.getElementById("employeeStatus").value,
    };

    employees = employees.some((item) => item.id === id)
      ? employees.map((item) => (item.id === id ? employee : item))
      : [employee, ...employees];

    saveEmployees();
    renderEmployees();
    resetEmployeeForm();
  });

  document.getElementById("employeeCancel").addEventListener("click", resetEmployeeForm);

  cards.addEventListener("click", (event) => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    if (editId) {
      const employee = employees.find((item) => item.id === editId);
      if (!employee) return;
      document.getElementById("employeeId").value = employee.id;
      document.getElementById("employeeName").value = employee.name;
      document.getElementById("employeeSector").value = employee.sector;
      document.getElementById("employeeAdmission").value = employee.admission;
      document.getElementById("employeeStatus").value = employee.status;
      document.getElementById("employeeFormTitle").textContent = "Editar repositor";
      document.getElementById("employeeSubmit").textContent = "Salvar alterações";
      document.getElementById("employeeCancel").hidden = false;
    }

    if (deleteId) {
      const employee = employees.find((item) => item.id === deleteId);
      const confirmed = confirm(`Excluir o cadastro de ${employee?.name || "repositor"}?`);
      if (!confirmed) return;
      employees = employees.filter((item) => item.id !== deleteId);
      saveEmployees();
      renderEmployees();
      resetEmployeeForm();
    }
  });

  renderEmployees();
}

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    if (currentAccess !== "admin" && button.classList.contains("admin-only")) return;
    setActiveTab(button.dataset.tab);
  });
});

function getCurrentScores() {
  const weights = {
    ruptura: 0.3,
    validade: 0.25,
    organizacao: 0.2,
    precificacao: 0.15,
    limpeza: 0.1,
  };
  const criterionScores = {
    ruptura: 10,
    validade: 10,
    organizacao: 10,
    precificacao: 10,
    limpeza: 10,
  };

  document.querySelectorAll(".audit-input").forEach((field) => {
    const criterion = field.dataset.criterion;
    const penalty = Number(field.value || 0) * Number(field.dataset.penalty);
    criterionScores[criterion] = Math.max(0, criterionScores[criterion] - penalty);
  });

  const finalScore = Object.entries(criterionScores).reduce((sum, [criterion, value]) => sum + value * weights[criterion], 0);
  return { criterionScores, finalScore };
}

function updateScore() {
  const { criterionScores, finalScore } = getCurrentScores();

  Object.entries(criterionScores).forEach(([criterion, value]) => {
    const target = document.querySelector(`[data-score="${criterion}"]`);
    if (target) target.textContent = formatScore(value);
  });

  const scoreBox = document.getElementById("score");
  const scoreStatus = document.getElementById("scoreStatus");
  const actionPlan = document.getElementById("actionPlan");
  scoreBox.textContent = formatScore(finalScore);
  scoreBox.classList.toggle("danger", finalScore < 8.5);
  scoreStatus.textContent = finalScore >= 8.5 ? "Dentro da meta" : "Abaixo da meta";
  scoreStatus.classList.toggle("ok", finalScore >= 8.5);
  actionPlan.hidden = finalScore >= 8.5;
}

document.querySelectorAll(".audit-input").forEach((field) => {
  field.addEventListener("input", updateScore);
});

document.querySelectorAll(".report-actions button").forEach((button) => {
  button.addEventListener("click", () => {
    const original = button.textContent;
    button.textContent = original.includes("Excel") ? "Excel gerado" : "PDF gerado";
    setTimeout(() => {
      button.textContent = original;
    }, 1400);
  });
});

function renderAssessments() {
  const rows = document.getElementById("assessmentRows");
  if (!rows) return;

  const defaultRows = `
    <tr><td>2026-05-19</td><td>Diego Ramos</td><td>Mercearia Seca</td><td>9</td><td>10</td><td>9</td><td>9</td><td>9</td><td>9,35</td><td>-</td></tr>
    <tr><td>2026-05-14</td><td>Bruno Almeida</td><td>Bebidas</td><td>8</td><td>9</td><td>7</td><td>8</td><td>9</td><td>8,65</td><td>-</td></tr>
    <tr class="danger-row"><td>2026-05-20</td><td>Carla Nunes</td><td>Frios</td><td>7</td><td>7</td><td>7</td><td>8</td><td>7</td><td>7,20</td><td>Checklist de validade</td></tr>
  `;

  const savedRows = assessments
    .map((assessment) => {
      const rowClass = assessment.finalScore < 8.5 ? ' class="danger-row"' : "";
      return `
        <tr${rowClass}>
          <td>${escapeHtml(assessment.date)}</td>
          <td>${escapeHtml(assessment.employeeName)}</td>
          <td>${escapeHtml(assessment.category)}</td>
          <td>${formatScore(assessment.scores.ruptura)}</td>
          <td>${formatScore(assessment.scores.organizacao)}</td>
          <td>${formatScore(assessment.scores.precificacao)}</td>
          <td>${formatScore(assessment.scores.validade)}</td>
          <td>${formatScore(assessment.scores.limpeza)}</td>
          <td>${formatScore(assessment.finalScore)}</td>
          <td>${escapeHtml(assessment.actionPlan || assessment.observation || "-")}</td>
        </tr>
      `;
    })
    .join("");

  rows.innerHTML = savedRows + defaultRows;
}

function setupAssessmentSave() {
  const button = document.getElementById("saveAssessment");
  if (!button) return;

  button.addEventListener("click", () => {
    const employeeId = document.getElementById("evaluationEmployee").value;
    const employee = employees.find((item) => item.id === employeeId);
    const { criterionScores, finalScore } = getCurrentScores();
    const observation = document.querySelector('label textarea[placeholder^="Ex.: orientar"]')?.value || "";
    const actionPlan = document.querySelector("#actionPlan textarea")?.value || "";

    if (!employee) {
      alert("Cadastre ou ative um repositor antes de salvar a observação.");
      return;
    }

    if (finalScore < 8.5 && !actionPlan.trim()) {
      alert("Informe o plano de ação para avaliação abaixo da meta.");
      return;
    }

    assessments = [
      {
        id: crypto.randomUUID(),
        store: document.getElementById("storeSelect").value,
        employeeId,
        employeeName: employee.name,
        category: document.getElementById("evaluationCategory").value,
        date: document.getElementById("assessmentDate").value,
        shift: document.getElementById("assessmentShift").value,
        scores: criterionScores,
        finalScore,
        observation,
        actionPlan,
      },
      ...assessments,
    ];

    saveAssessments();
    renderAssessments();
    button.textContent = "Observação salva";
    setTimeout(() => {
      button.textContent = "Salvar observação da loja";
    }, 1500);
  });
}

updateScore();
setupAccess();
setupEmployeeForm();
renderAssessments();
setupAssessmentSave();
