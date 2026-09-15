const STORAGE_KEY = "pawcare_appointments";

const bookingForm = document.querySelector("#bookingForm");
const appointmentsList = document.querySelector("#appointmentsList");
const formFeedback = document.querySelector("#formFeedback");
const statusFilter = document.querySelector("#statusFilter");
const clearButton = document.querySelector("#clearButton");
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

function loadAppointments() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoAppointments));
    return demoAppointments;
  }

  return JSON.parse(saved);
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split("-");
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
              <h3>${appointment.pet}</h3>
              <p>${appointment.service}</p>
            </div>
            <span class="status">${appointment.status}</span>
          </div>

          <dl>
            <div>
              <dt>Tutor</dt>
              <dd>${appointment.tutor}</dd>
            </div>
            <div>
              <dt>Pet</dt>
              <dd>${appointment.type} - ${appointment.size}</dd>
            </div>
            <div>
              <dt>Data</dt>
              <dd>${formatDate(appointment.date)} as ${appointment.time}</dd>
            </div>
            <div>
              <dt>Contato</dt>
              <dd>${appointment.phone}</dd>
            </div>
          </dl>

          <div class="card-actions">
            <button class="small-button" data-action="confirm" data-id="${appointment.id}">
              Confirmar
            </button>
            <button class="small-button" data-action="finish" data-id="${appointment.id}">
              Concluir
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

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

  const appointments = loadAppointments();
  appointments.unshift(newAppointment);
  saveAppointments(appointments);

  bookingForm.reset();
  formFeedback.textContent = "Agendamento salvo com sucesso na demo.";
  renderAppointments();
  document.querySelector("#agenda").scrollIntoView({ behavior: "smooth", block: "start" });
});

appointmentsList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const appointments = loadAppointments();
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
