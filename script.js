const classes = [
  { id: 1, name: "Barre Sculpt", time: "07:00", coach: "Lucia", spots: 3, level: "Intermedio" },
  { id: 2, name: "Barre Flow", time: "09:30", coach: "Ana", spots: 0, level: "Todos" },
  { id: 3, name: "Core & Barre", time: "14:00", coach: "Sofia", spots: 6, level: "Fuerza" },
  { id: 4, name: "Stretch Barre", time: "18:30", coach: "Camila", spots: 1, level: "Suave" },
];

const feed = [
  ["08:10", "Confirmacion enviada a 12 alumnas para Barre Flow."],
  ["09:00", "Pago recurrente aprobado: Essential 8 de Mariana Lopez."],
  ["10:25", "Lista de espera movida: Renata obtuvo cupo para 18:30."],
  ["12:40", "Recordatorio de cancelacion sin cargo enviado para clase de manana."],
  ["15:05", "Alumna inactiva detectada: campana de reactivacion programada."],
  ["17:15", "Check-in movil habilitado para la clase Core & Barre."],
];

const classList = document.querySelector("#classList");
const selectedClass = document.querySelector("#selectedClass");
const selectedStatus = document.querySelector("#selectedStatus");
const reserveBtn = document.querySelector("#reserveBtn");
const reserveNote = document.querySelector("#reserveNote");
const signupForm = document.querySelector("#signupForm");
const resultPanel = document.querySelector("#resultPanel");
const messageFeed = document.querySelector("#messageFeed");
const reservasHoy = document.querySelector("#reservasHoy");
const ocupacion = document.querySelector("#ocupacion");

let activeClass = null;

function renderClasses() {
  classList.innerHTML = "";
  classes.forEach((item) => {
    const card = document.createElement("button");
    card.className = "class-card";
    card.type = "button";
    card.dataset.id = item.id;
    card.innerHTML = `
      <span>
        <strong>${item.name}</strong>
        <span class="class-meta">
          <span class="pill">${item.time}</span>
          <span class="pill">${item.coach}</span>
          <span class="pill">${item.level}</span>
        </span>
      </span>
      <span class="capacity">${item.spots > 0 ? `${item.spots} cupos` : "Espera"}</span>
    `;
    card.addEventListener("click", () => selectClass(item.id));
    classList.appendChild(card);
  });
}

function selectClass(id) {
  activeClass = classes.find((item) => item.id === id);
  document.querySelectorAll(".class-card").forEach((card) => {
    card.classList.toggle("selected", Number(card.dataset.id) === id);
  });
  selectedClass.textContent = `${activeClass.name} ${activeClass.time}`;
  selectedStatus.textContent = activeClass.spots > 0 ? "Cupo disponible" : "Lista de espera";
  reserveNote.textContent = activeClass.spots > 0
    ? "Se apartara el cupo, se cobrara el pase si aplica y se enviara confirmacion."
    : "El sistema te avisara en cuanto se libere un cupo.";
}

function renderFeed(extraMessage) {
  const items = extraMessage ? [extraMessage, ...feed] : feed;
  messageFeed.innerHTML = items.slice(0, 6).map(([time, text]) => `
    <article class="message">
      <time>${time}</time>
      <p>${text}</p>
    </article>
  `).join("");
}

reserveBtn.addEventListener("click", () => {
  if (!activeClass) {
    reserveNote.textContent = "Primero selecciona una clase del horario.";
    return;
  }

  if (activeClass.spots > 0) {
    activeClass.spots -= 1;
    selectedStatus.textContent = "Reserva confirmada";
    reserveNote.textContent = "Listo: confirmacion, calendario y recordatorio fueron enviados.";
    reservasHoy.textContent = String(Number(reservasHoy.textContent) + 1);
  } else {
    selectedStatus.textContent = "Agregada a lista";
    reserveNote.textContent = "Listo: se activo aviso automatico cuando haya cupo.";
  }

  renderClasses();
  selectClass(activeClass.id);
  renderFeed([new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }), `Nueva accion automatica para ${activeClass.name}.`]);
});

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(signupForm);
  const name = data.get("name");
  const plan = data.get("plan");
  resultPanel.innerHTML = `
    <span class="status-dot"></span>
    <p><strong>${name}</strong> ya tiene perfil activo, pago ${plan} registrado, bienvenida enviada y primera clase sugerida.</p>
  `;
  ocupacion.textContent = "86%";
  renderFeed([new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }), `Alta completada para ${name}; no se requirio recepcion.`]);
  signupForm.reset();
});

document.querySelectorAll("[data-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector('select[name="plan"]').value = button.dataset.plan;
    document.querySelector("#inscripcion").scrollIntoView({ behavior: "smooth" });
  });
});

renderClasses();
renderFeed();
