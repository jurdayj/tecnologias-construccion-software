console.log("📘 tasks.js cargado correctamente");

// === PARÁMETROS DE USUARIO ===
const params = new URLSearchParams(window.location.search);
const userId = params.get("user");
const username = decodeURIComponent(params.get("name") || "Usuario");

if (!userId) window.location.href = "/login";

document.getElementById("userId").value = userId;
document.getElementById("userGreeting").textContent = `Bienvenido, ${username}`;

// === FUNCIÓN PRINCIPAL ===
async function loadTasks() {
  const res = await fetch(`/api/tasks/${userId}`);
  const tasks = await res.json();
  const list = document.getElementById("taskList");
  const stats = document.getElementById("stats");
  list.innerHTML = "";

  if (tasks.length === 0) {
    list.innerHTML = `<li class="list-group-item text-center text-muted">No tienes tareas registradas.</li>`;
    stats.textContent = "";
    return;
  }

  // Contar tareas (Total, Completadas, Pendientes)
  const completed = tasks.filter(t => t.done).length;
  stats.textContent = `Total: ${tasks.length} | Completadas: ${completed} | Pendientes: ${tasks.length - completed}`;

  tasks.forEach(t => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center gap-2";

    // Casilla para marcar como completada
    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "form-check-input mt-0";
    check.checked = Boolean(t.done);
    check.title = "Marcar como completada/pendiente";
    check.addEventListener("change", async () => {
      await fetch(`/api/toggle/${t.id}`);
      loadTasks();
    });

    // Texto de la tarea
    const titleSpan = document.createElement("span");
    titleSpan.textContent = t.title;
    titleSpan.className = t.done ? "flex-grow-1 task-done" : "flex-grow-1";
    titleSpan.title = "Haz doble clic para editar";
    titleSpan.addEventListener("dblclick", () => startEditMode(t.id, titleSpan));

    // Acciones (Editar / Eliminar)
    const actions = document.createElement("div");
    actions.className = "d-flex gap-2";

    // Editar
    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-sm btn-warning";
    editBtn.textContent = "Editar";
    editBtn.title = "Editar título";
    editBtn.addEventListener("click", () => startEditMode(t.id, titleSpan));

    // Eliminar
    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-sm btn-danger";
    delBtn.textContent = "Eliminar";
    delBtn.title = "Eliminar tarea";
    delBtn.addEventListener("click", async () => {
      if (confirm(`¿Eliminar la tarea "${t.title}"?`)) {
        await fetch(`/api/tasks/${t.id}`, { method: "DELETE" });
        loadTasks();
      }
    });

    actions.append(editBtn, delBtn);
    li.append(check, titleSpan, actions);
    list.appendChild(li);
  });
}

// === FORMULARIO NUEVA TAREA ===
document.getElementById("taskForm").addEventListener("submit", async e => {
  e.preventDefault();
  const title = document.getElementById("taskInput").value.trim();
  if (!title) return;
  await fetch(`/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle })
      });
    }
    loadTasks();
  });
}

loadTasks();