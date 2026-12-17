console.log("📘 tasks.js cargado correctamente");

// === PARÁMETROS DE USUARIO ===
const params = new URLSearchParams(window.location.search);
const userId = params.get("user");
const username = decodeURIComponent(params.get("name") || "Usuario");
const token = localStorage.getItem("token");

if (!userId || !token) window.location.href = "/login";

document.getElementById("userId").value = userId;

function authHeaders(extra = {}) {
  return {
    ...extra,
    Authorization: `Bearer ${token}`
  };
}

// === DICCIONARIO DE INTERNACIONALIZACIÓN (i18n) ===
let currentLang = "es";

const translations = {
  es: {
    greeting: "Bienvenido",
    subGreeting: "Organiza tus tareas del día y gestiona tu progreso",
    onlineLabel: "en línea",
    placeholder: "Escribe una nueva tarea...",
    btnAddTask: "Agregar",
    btnLogout: "🚪 Cerrar sesión",
    emptyTasks: "No tienes tareas registradas.",
    statsTotal: "Total",
    statsDone: "Completadas",
    statsPending: "Pendientes",
    btnEdit: "Editar",
    btnDelete: "Eliminar",
    confirmDelete: "¿Eliminar la tarea",
    csvLabel: "Importar tareas desde CSV (Web Worker)",
    btnImportCsv: "Importar CSV",
    workerNoFile: "Selecciona un archivo .csv primero.",
    workerProcessing: "Procesando CSV en segundo plano...",
    workerDone: "tareas importadas vía Web Worker",
    workerEmpty: "El archivo no contiene tareas válidas (mínimo 3 caracteres).",
    workerError: "Ocurrió un error al procesar o importar el CSV."
  },
  en: {
    greeting: "Welcome",
    subGreeting: "Organize your daily tasks and track progress",
    onlineLabel: "online",
    placeholder: "Write a new task...",
    btnAddTask: "Add",
    btnLogout: "🚪 Log out",
    emptyTasks: "You have no registered tasks.",
    statsTotal: "Total",
    statsDone: "Completed",
    statsPending: "Pending",
    btnEdit: "Edit",
    btnDelete: "Delete",
    confirmDelete: "Delete task",
    csvLabel: "Import tasks from CSV (Web Worker)",
    btnImportCsv: "Import CSV",
    workerNoFile: "Select a .csv file first.",
    workerProcessing: "Processing CSV in background...",
    workerDone: "tasks imported via Web Worker",
    workerEmpty: "The file has no valid tasks (minimum 3 characters).",
    workerError: "An error occurred while processing or importing the CSV."
  }
};

// Función para actualizar textos estáticos de la interfaz
function updateStaticTexts() {
  const t = translations[currentLang];
  document.getElementById("userGreeting").textContent = `${t.greeting}, ${username}`;
  document.getElementById("subGreeting").textContent = t.subGreeting;
  document.getElementById("onlineLabel").textContent = t.onlineLabel;
  document.getElementById("taskInput").placeholder = t.placeholder;
  document.getElementById("btnAddTask").textContent = t.btnAddTask;
  document.getElementById("btnLogout").textContent = t.btnLogout;
  document.getElementById("csvLabel").textContent = t.csvLabel;
  document.getElementById("btnImportCsv").textContent = t.btnImportCsv;
}

const btnLogout = document.getElementById("btnLogout");
if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    localStorage.removeItem("token");
  });
}

// Selector de idioma (evento change)
const langSelect = document.getElementById("langSelect");
if (langSelect) {
  langSelect.addEventListener("change", (e) => {
    currentLang = e.target.value;
    updateStaticTexts();
    loadTasks(); // Vuelve a renderizar la lista y estadísticas con el nuevo idioma
  });
}

// === WEBSOCKET: USUARIOS EN TIEMPO REAL (SOCKET.IO) ===
const socket = io();

socket.on("usersCount", (count) => {
  const onlineCountSpan = document.getElementById("onlineCount");
  if (onlineCountSpan) {
    onlineCountSpan.textContent = count;
  }
});

// === SERVICIO EXTERNO DISTRIBUIDO: CLIMA DINÁMICO (OPEN-METEO API) ===
async function loadWeather() {
  const citySelect = document.getElementById("citySelect");
  const tempSpan = document.getElementById("weatherTemp");

  const [lat, lon] = citySelect.value.split(",");
  tempSpan.textContent = "⏳...";

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day&timezone=auto`;
    const res = await fetch(url);
    const data = await res.json();

    const temp = data.current.temperature_2m;
    const isDay = data.current.is_day;
    const icon = isDay ? "☀️" : "🌙";

    tempSpan.innerHTML = `${temp}°C ${icon}`;
  } catch (err) {
    console.error("Error al obtener el clima:", err);
    tempSpan.textContent = "N/D";
  }
}

document.getElementById("citySelect").addEventListener("change", loadWeather);

// === FUNCIÓN PRINCIPAL DE TAREAS ===
async function loadTasks() {
  const t = translations[currentLang];
  const res = await fetch(`/api/tasks/${userId}`, {
    headers: authHeaders()
  });

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    return;
  }

  const tasks = await res.json();
  const list = document.getElementById("taskList");
  const stats = document.getElementById("stats");
  list.innerHTML = "";

  if (tasks.length === 0) {
    list.innerHTML = `<li class="list-group-item text-center text-muted">${t.emptyTasks}</li>`;
    stats.textContent = "";
    return;
  }

  // Contar tareas (Total, Completadas, Pendientes)
  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;
  stats.textContent = `${t.statsTotal}: ${tasks.length} | ${t.statsDone}: ${completed} | ${t.statsPending}: ${pending}`;

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center gap-2";

    // Casilla para marcar como completada
    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "form-check-input mt-0";
    check.checked = Boolean(task.done);
    check.title = "Marcar como completada/pendiente";
    check.addEventListener("change", async () => {
      await fetch(`/api/toggle/${task.id}`, {
        headers: authHeaders()
      });
      loadTasks();
    });

    // Texto de la tarea
    const titleSpan = document.createElement("span");
    titleSpan.textContent = task.title;
    titleSpan.className = task.done ? "flex-grow-1 task-done" : "flex-grow-1";
    titleSpan.title = "Haz doble clic para editar";
    titleSpan.addEventListener("dblclick", () => startEditMode(task.id, titleSpan));

    // Acciones (Editar / Eliminar)
    const actions = document.createElement("div");
    actions.className = "d-flex gap-2";

    // Botón Editar
    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-sm btn-warning";
    editBtn.textContent = t.btnEdit;
    editBtn.addEventListener("click", () => startEditMode(task.id, titleSpan));

    // Botón Eliminar
    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-sm btn-danger";
    delBtn.textContent = t.btnDelete;
    delBtn.addEventListener("click", async () => {
      if (confirm(`${t.confirmDelete} "${task.title}"?`)) {
        await fetch(`/api/tasks/${task.id}`, {
          method: "DELETE",
          headers: authHeaders()
        });
        loadTasks();
      }
    });

    actions.append(editBtn, delBtn);
    li.append(check, titleSpan, actions);
    list.appendChild(li);
  });
}

// === FORMULARIO NUEVA TAREA ===
document.getElementById("taskForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("taskInput").value.trim();
  if (!title) return;
  await fetch(`/api/tasks`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/x-www-form-urlencoded" }),
    body: new URLSearchParams({ userId, title })
  });
  document.getElementById("taskInput").value = "";
  loadTasks();
});

// === MODO EDICIÓN ===
function startEditMode(id, element) {
  const oldText = element.textContent;
  const input = document.createElement("input");
  input.type = "text";
  input.className = "form-control";
  input.value = oldText;

  element.replaceWith(input);
  input.focus();

  input.addEventListener("blur", async () => {
    const newTitle = input.value.trim();
    if (newTitle && newTitle !== oldText) {
      await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ title: newTitle })
      });
    }
    loadTasks();
  });
}

//Importación CSV con Web Worker
const btnImportCsv = document.getElementById("btnImportCsv");
const csvFileInput = document.getElementById("csvFileInput");
const workerStatus = document.getElementById("workerStatus");

if (btnImportCsv && csvFileInput && workerStatus) {
  btnImportCsv.addEventListener("click", () => {
    const t = translations[currentLang];
    const file = csvFileInput.files[0];

    if (!file) {
      workerStatus.className = "text-danger small";
      workerStatus.textContent = t.workerNoFile;
      return;
    }

    btnImportCsv.disabled = true;
    workerStatus.className = "text-muted small";
    workerStatus.textContent = t.workerProcessing;

    const reader = new FileReader();

    reader.onerror = () => {
      workerStatus.className = "text-danger small";
      workerStatus.textContent = t.workerError;
      btnImportCsv.disabled = false;
    };

    reader.onload = (event) => {
      const csvContent = event.target.result;
      const worker = new Worker("/public/scripts/worker.js");

      console.log("[Hilo Principal] Enviando contenido CSV al Web Worker...");
      worker.postMessage(csvContent);

      worker.onerror = (err) => {
        console.error("[Hilo Principal] Error en el Web Worker:", err);
        worker.terminate();
        workerStatus.className = "text-danger small";
        workerStatus.textContent = t.workerError;
        btnImportCsv.disabled = false;
      };

      worker.onmessage = async (messageEvent) => {
        const { headers, rows } = messageEvent.data;
        console.log("[Hilo Principal] Respuesta recibida del Worker. Guardando tareas...");

        if (!rows || rows.length === 0) {
          worker.terminate();
          workerStatus.className = "text-secondary small";
          workerStatus.textContent = t.workerEmpty;
          btnImportCsv.disabled = false;
          return;
        }

        const lowerHeaders = headers.map((h) => h.toLowerCase());
        let titleColIndex = lowerHeaders.findIndex(
          (h) => h === "tarea" || h === "title" || h === "titulo" || h === "título" || h === "task"
        );
        if (titleColIndex === -1) {
          titleColIndex = headers.length > 1 && lowerHeaders[0] === "id" ? 1 : 0;
        }

        try {
          let importedCount = 0;
          for (const row of rows) {
            const title = (row[titleColIndex] || "").trim();
            if (title.length >= 3) {
              const res = await fetch("/api/tasks", {
                method: "POST",
                headers: authHeaders({ "Content-Type": "application/x-www-form-urlencoded" }),
                body: new URLSearchParams({ userId, title })
              });

              if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("token");
                window.location.href = "/login";
                return;
              }

              if (res.ok) importedCount++;
            }
          }

          csvFileInput.value = "";
          workerStatus.className = importedCount > 0 ? "text-success small fw-semibold" : "text-secondary small";
          workerStatus.textContent = importedCount > 0
            ? `✓ ${importedCount} ${t.workerDone}`
            : t.workerEmpty;
          loadTasks();
        } catch (err) {
          console.error("[Hilo Principal] Error al guardar tareas importadas:", err);
          workerStatus.className = "text-danger small";
          workerStatus.textContent = t.workerError;
        } finally {
          worker.terminate();
          btnImportCsv.disabled = false;
        }
      };
    };

    reader.readAsText(file, "UTF-8");
  });
}

// === CARGAS INICIALES ===
updateStaticTexts();
loadTasks();
loadWeather();