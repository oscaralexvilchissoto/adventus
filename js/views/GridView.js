/**
 * GridView.js
 * -----------
 * Capa View (MVC) responsable de renderizar el tablero de 24 tarjetas Polaroid,
 * actualizar la barra de progreso y mostrar avisos (toast).
 * No contiene lógica de fechas ni de almacenamiento; solo manipula el DOM.
 */
export class GridView {
  constructor() {
    this.gridEl = document.getElementById("grid");
    this.progressTextEl = document.getElementById("progressText");
    this.progressFillEl = document.getElementById("progressFill");
    this.progressBarEl = document.getElementById("progressBar");
    this.adminBannerEl = document.getElementById("adminBanner");
    this.toastEl = document.getElementById("toast");
    this.toastTimer = null;
  }

  /**
   * Muestra el banner discreto cuando está activo ?admin=true.
   * @param {boolean} isAdmin
   */
  setAdminBanner(isAdmin) {
    if (!this.adminBannerEl) return;
    this.adminBannerEl.classList.toggle("hidden", !isAdmin);
  }

  /**
   * Actualiza la barra y el texto de progreso (X de 24).
   * @param {{opened: number, total: number, percentage: number}} progress
   */
  updateProgress({ opened, total, percentage }) {
    this.progressTextEl.textContent = `${opened} de ${total}`;
    this.progressFillEl.style.width = `${percentage}%`;
    if (this.progressBarEl) {
      this.progressBarEl.setAttribute("aria-valuenow", String(opened));
    }
  }

  /**
   * Renderiza las 24 tarjetas en el grid y conecta el callback de clic.
   * @param {Array<object>} daysWithState
   * @param {(dayItem: object, slotEl: HTMLElement) => void} onCardClick
   */
  render(daysWithState, onCardClick) {
    this.gridEl.innerHTML = "";

    for (const item of daysWithState) {
      const slot = document.createElement("div");
      slot.className = "card-slot";
      slot.dataset.day = String(item.day);

      if (item.opened) slot.classList.add("is-open");
      if (!item.unlocked) slot.classList.add("is-locked");
      if (item.isToday) slot.classList.add("is-today");

      // Ligera inclinación alternada estilo álbum Polaroid cuando está abierta
      const tilt = ((item.day % 5) - 2) * 1.1;
      slot.style.transform = item.opened ? `rotate(${tilt}deg)` : "none";

      const badgeText = !item.unlocked
        ? "🔒 Próximamente"
        : item.isToday
          ? "✨ ¡Ábrelo hoy!"
          : "💌 Abrir recuerdo";

      slot.innerHTML = `
        <div class="card-inner">
          <div class="face face-front">
            <div class="day-num">${item.day}</div>
            <div class="day-month">Diciembre</div>
            <div class="badge">${badgeText}</div>
          </div>
          <div class="face face-back">
            <div class="polaroid-img">
              <img src="${item.photo}" alt="Recuerdo del día ${item.day}" loading="lazy" />
            </div>
            <div class="polaroid-caption">
              <p class="polaroid-title">Día ${item.day}</p>
              <div class="polaroid-hint">Toca para leer cartita</div>
            </div>
          </div>
        </div>
      `;

      slot.addEventListener("click", () => onCardClick(item, slot));
      this.gridEl.appendChild(slot);
    }
  }

  /**
   * Anima la apertura (flip 3D) de una tarjeta recién descubierta.
   * @param {HTMLElement} slotEl
   * @param {number} day
   */
  revealCard(slotEl, day) {
    const tilt = ((day % 5) - 2) * 1.1;
    slotEl.classList.add("is-open");
    slotEl.classList.remove("is-today");
    slotEl.style.transform = `rotate(${tilt}deg)`;
  }

  /**
   * Ejecuta una pequeña sacudida en tarjetas bloqueadas.
   * @param {HTMLElement} slotEl
   */
  shakeCard(slotEl) {
    slotEl.classList.remove("shake");
    void slotEl.offsetWidth; // Reinicia la animación CSS
    slotEl.classList.add("shake");
  }

  /**
   * Muestra una notificación temporal en la parte inferior.
   * @param {string} message
   */
  showToast(message) {
    this.toastEl.textContent = message;
    this.toastEl.classList.add("show");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.remove("show");
    }, 2600);
  }
}
