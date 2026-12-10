const STORAGE_KEY = "pawcare_appointments";

const bookingForm = document.querySelector("#bookingForm");
const appointmentsList = document.querySelector("#appointmentsList");
const formFeedback = document.querySelector("#formFeedback");
const statusFilter = document.querySelector("#statusFilter");
const clearButton = document.querySelector("#clearButton");
const dateInput = document.querySelector('#bookingForm input[name="date"]');
const revealItems = document.querySelectorAll(".reveal");

const demoAppointments = [
  {
    id: crypto.randomUUID(),
    tutor: "Marina Costa",
    phone: "(51) 90000-0000",
    pet: "Mel",
    type: "Cachorro",
    size: "Pequeno",
    service: "Banho e secagem",
    date: getFutureDate(1),
    time: "10:30",
    notes: "Demo de agendamento inicial.",
    status: "Pendente",
  },
  {
    id: crypto.randomUUID(),
    tutor: "Carlos Lima",
    phone: "(51) 91111-1111",
    pet: "Nina",
    type: "Gato",
    size: "Medio",
    service: "Combo spa pet",
    date: getFutureDate(2),
    time: "15:00",
    notes: "Cliente prefere atendimento no turno da tarde.",
    status: "Confirmado",
  },
];

function getFutureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

// Data de hoje no fuso local (evita o deslocamento de um dia do toISOString, que usa UTC).
function getTodayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Escapa texto digitado pelo usuario antes de interpolar no HTML,
// para que marcacoes como <script> sejam exibidas como texto e nao executadas.
function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isValidAppointment(appointment) {
  return (
    appointment &&
    typeof appointment === "object" &&
    typeof appointment.id === "string" &&
    typeof appointment.pet === "string" &&
    typeof appointment.tutor === "string" &&
    typeof appointment.date === "string" &&
    typeof appointment.time === "string" &&
    typeof appointment.status === "string"
  );
}

function loadAppointments() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoAppointments));
    return demoAppointments;
  }

  try {
    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed) || !parsed.every(isValidAppointment)) {
      throw new Error("Dados salvos em formato invalido.");
    }

    return parsed;
  } catch {
    // localStorage corrompido ou em formato invalido: descarta e recomeca com a demo.
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoAppointments));
    return demoAppointments;
  }
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function formatDate(dateValue) {
  const parts = String(dateValue ?? "").split("-");
  if (parts.length !== 3) return String(dateValue ?? "");
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

function renderAppointments() {
  const appointments = loadAppointments();
  const selectedStatus = statusFilter.value;
  const filtered =
    selectedStatus === "todos"
      ? appointments
      : appointments.filter((appointment) => appointment.status === selectedStatus);

  if (!filtered.length) {
    appointmentsList.innerHTML = `
      <div class="empty-state">
        <h3>Nenhum agendamento encontrado</h3>
        <p>Cadastre um novo pedido ou altere o filtro de status.</p>
      </div>
    `;
    return;
  }

  appointmentsList.innerHTML = filtered
    .map(
      (appointment) => `
        <article class="appointment-card">
          <div class="appointment-top">
            <div>
              <h3>${escapeHtml(appointment.pet)}</h3>
              <p>${escapeHtml(appointment.service)}</p>
            </div>
            <span class="status">${escapeHtml(appointment.status)}</span>
          </div>

          <dl>
            <div>
              <dt>Tutor</dt>
              <dd>${escapeHtml(appointment.tutor)}</dd>
            </div>
            <div>
              <dt>Pet</dt>
              <dd>${escapeHtml(appointment.type)} - ${escapeHtml(appointment.size)}</dd>
            </div>
            <div>
              <dt>Data</dt>
              <dd>${escapeHtml(formatDate(appointment.date))} as ${escapeHtml(appointment.time)}</dd>
            </div>
            <div>
              <dt>Contato</dt>
              <dd>${escapeHtml(appointment.phone)}</dd>
            </div>
          </dl>

          ${
            appointment.notes
              ? `<p class="appointment-notes">${escapeHtml(appointment.notes)}</p>`
              : ""
          }

          <div class="card-actions">
            <button class="small-button" data-action="confirm" data-id="${escapeHtml(appointment.id)}">
              Confirmar
            </button>
            <button class="small-button" data-action="finish" data-id="${escapeHtml(appointment.id)}">
              Concluir
            </button>
            <button class="small-button danger" data-action="delete" data-id="${escapeHtml(appointment.id)}">
              Excluir
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

// Impede agendamento no passado: o calendario nao oferece datas anteriores a hoje.
dateInput.min = getTodayLocal();

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(bookingForm);
  const newAppointment = {
    id: crypto.randomUUID(),
    tutor: formData.get("tutor").trim(),
    phone: formData.get("phone").trim(),
    pet: formData.get("pet").trim(),
    type: formData.get("type"),
    size: formData.get("size"),
    service: formData.get("service"),
    date: formData.get("date"),
    time: formData.get("time"),
    notes: formData.get("notes").trim(),
    status: "Pendente",
  };

  if (!newAppointment.date || newAppointment.date < getTodayLocal()) {
    formFeedback.textContent = "Escolha uma data de hoje em diante para agendar.";
    return;
  }

  const appointments = loadAppointments();
  appointments.unshift(newAppointment);
  saveAppointments(appointments);

  bookingForm.reset();
  dateInput.min = getTodayLocal();
  formFeedback.textContent = "Agendamento salvo com sucesso na demo.";
  renderAppointments();
  document.querySelector("#agenda").scrollIntoView({ behavior: "smooth", block: "start" });
});

appointmentsList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const appointments = loadAppointments();

  if (button.dataset.action === "delete") {
    saveAppointments(appointments.filter((appointment) => appointment.id !== button.dataset.id));
    renderAppointments();
    return;
  }

  const updatedAppointments = appointments.map((appointment) => {
    if (appointment.id !== button.dataset.id) return appointment;

    return {
      ...appointment,
      status: button.dataset.action === "confirm" ? "Confirmado" : "Concluido",
    };
  });

  saveAppointments(updatedAppointments);
  renderAppointments();
});

statusFilter.addEventListener("change", renderAppointments);

clearButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  formFeedback.textContent = "Dados da demo restaurados.";
  renderAppointments();
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

renderAppointments();
