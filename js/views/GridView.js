/**
 * GridView.js
 * -----------
 * Capa View (MVC) responsable de:
 *  - Renderizar el tablero de 24 tarjetas Polaroid y actualizar la barra de progreso
 *  - Actualizar el estado de la caja sorpresa debajo de la cuadrícula
 *  - Renderizar el árbol de Navidad (hojas verdes + tronco vertical café) y los 2 regalos del 31
 *  - Mostrar notificaciones flotantes (toast)
 */

// Distribución exacta de las 24 fotos:
// Hojas verdes: 1 (Día 24 en la punta) + 2 + 3 + 4 + 5 + 7 = 22 fotos
// Tronco vertical café (una encima de la otra): 2 fotos = 24 total
const TREE_BRANCHES = [
  { type: "topper", days: [24] },
  { type: "branch", days: [2, 3] },
  { type: "branch", days: [4, 5, 6] },
  { type: "branch", days: [7, 8, 9, 10] },
  { type: "branch", days: [11, 12, 13, 14, 15] },
  { type: "branch", days: [16, 17, 18, 19, 20, 21, 22] }
];
const TREE_TRUNK_VERTICAL = [1, 23];

export class GridView {
  constructor() {
    this.gridSectionEl = document.getElementById("gridSection");
    this.gridEl = document.getElementById("grid");
    this.treeViewEl = document.getElementById("treeView");
    this.treeRowsEl = document.getElementById("treeRows");
    this.giftsRowEl = document.getElementById("giftsRow");

    this.surpriseBtnEl = document.getElementById("btnSurprise");
    this.surpriseNoteEl = document.getElementById("surpriseNote");
    this.surpriseTitleEl = document.getElementById("surpriseTitle");
    this.surpriseSubEl = document.getElementById("surpriseSub");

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
   * Actualiza el aspecto y texto de la caja sorpresa debajo de la cuadrícula.
   * @param {{timeUnlocked: boolean, day24Read: boolean, treeUnlocked: boolean}} state
   */
  updateSurpriseButton({ timeUnlocked, day24Read, treeUnlocked }) {
    if (!this.surpriseBtnEl) return;

    const isReady = treeUnlocked || (timeUnlocked && day24Read);
    this.surpriseBtnEl.classList.toggle("is-ready", isReady);

    if (treeUnlocked) {
      this.surpriseNoteEl.textContent = "Tu arbolito navideño y tus 2 regalos del 31 están listos aquí 👇";
      this.surpriseTitleEl.textContent = "Ver nuestro árbol de Navidad";
      this.surpriseSubEl.textContent = "Toca para abrir el árbol 🎄";
      return;
    }

    if (!timeUnlocked) {
      this.surpriseNoteEl.textContent = "Esta caja sorpresa se desbloquea el 24 de diciembre a las 11:59 p.m. 👇";
      this.surpriseTitleEl.textContent = "🔒 Caja sorpresa de Nochebuena";
      this.surpriseSubEl.textContent = "Disponible el 24 dic · 11:59 p.m.";
      return;
    }

    if (!day24Read) {
      this.surpriseNoteEl.textContent = "¡Ya casi! Primero abre y lee tu cartita del día 24 👇";
      this.surpriseTitleEl.textContent = "🔒 Caja sorpresa del 24";
      this.surpriseSubEl.textContent = "Lee primero la cartita del día 24";
      return;
    }

    this.surpriseNoteEl.textContent = "¡Ya leíste tu cartita del día 24! Ahora sí, pica la caja sorpresa ✨";
    this.surpriseTitleEl.textContent = "Abrir mi sorpresa de Navidad";
    this.surpriseSubEl.textContent = "Toca para leer tu mensaje y armar el árbol 🎄";
  }

  /**
   * Renderiza el árbol de Navidad con las 24 fotos (hojas verdes + tronco vertical café).
   * @param {Array<object>} days
   * @param {(dayItem: object) => void} onPhotoClick
   */
  renderTree(days, onPhotoClick) {
    if (!this.treeRowsEl) return;
    this.treeRowsEl.innerHTML = "";

    const byDay = new Map(days.map((item) => [item.day, item]));
    let delayIndex = 0;

    const createPhotoEl = (day, extraClass) => {
      const item = byDay.get(day);
      if (!item) return null;

      const el = document.createElement("div");
      el.className = `tree-photo ${extraClass || ""}`;
      el.style.animationDelay = `${0.1 + delayIndex * 0.045}s`;
      delayIndex++;

      el.innerHTML = `
        <img src="${item.photo}" alt="Recuerdo del día ${day}" loading="lazy" />
        <span class="tree-day-pill">Día ${day}</span>
      `;
      el.addEventListener("click", () => onPhotoClick(item));
      return el;
    };

    // Filas verdes del pino: 1 (Día 24) + 2 + 3 + 4 + 5 + 7
    for (const rowDef of TREE_BRANCHES) {
      const rowEl = document.createElement("div");
      rowEl.className = "tree-row";
      for (const day of rowDef.days) {
        const extra = rowDef.type === "topper" ? "is-topper" : "";
        const photoEl = createPhotoEl(day, extra);
        if (photoEl) rowEl.appendChild(photoEl);
      }
      this.treeRowsEl.appendChild(rowEl);
    }

    // Tronco café vertical (2 fotos una encima de la otra)
    const trunkCol = document.createElement("div");
    trunkCol.className = "tree-trunk-col";
    for (const day of TREE_TRUNK_VERTICAL) {
      const photoEl = createPhotoEl(day, "is-trunk-item");
      if (photoEl) trunkCol.appendChild(photoEl);
    }
    this.treeRowsEl.appendChild(trunkCol);
  }

  /**
   * Renderiza las 2 cajas de regalo debajo del árbol para el 31 de diciembre.
   * @param {Array<object>} giftsWithState
   * @param {(gift: object, cardEl: HTMLElement) => void} onGiftClick
   */
  renderGifts(giftsWithState, onGiftClick) {
    if (!this.giftsRowEl) return;
    this.giftsRowEl.innerHTML = "";

    for (const gift of giftsWithState) {
      const card = document.createElement("div");
      card.className = "gift-card";
      if (gift.style === "gold") card.classList.add("is-gold");
      if (gift.unlocked) card.classList.add("is-unlocked");

      const statusText = gift.unlocked
        ? "✨ ¡Abrir regalo!"
        : `🔒 ${gift.unlockDay || 31} de diciembre`;

      card.innerHTML = `
        <div class="gift-box">
          <div class="gift-bow" aria-hidden="true">🎀</div>
          <div class="gift-lid"></div>
        </div>
        <div class="gift-label">${gift.label || `Regalo #${gift.id}`}</div>
        <div class="gift-status">${statusText}</div>
      `;

      card.addEventListener("click", () => onGiftClick(gift, card));
      this.giftsRowEl.appendChild(card);
    }
  }

  /**
   * Hace la transición suave desde la cuadrícula al árbol de Navidad.
   * @param {boolean} [instant=false] Si true, cambia sin esperar el fade (ej. al recargar en modo árbol)
   */
  showTreeView(instant = false) {
    if (!this.gridSectionEl || !this.treeViewEl) return;

    if (instant) {
      this.gridSectionEl.classList.add("hidden");
      this.treeViewEl.classList.remove("hidden");
      return;
    }

    this.gridSectionEl.classList.add("is-leaving");
    setTimeout(() => {
      this.gridSectionEl.classList.add("hidden");
      this.gridSectionEl.classList.remove("is-leaving");
      this.treeViewEl.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 300);
  }

  /**
   * Vuelve a mostrar la cuadrícula principal de 24 tarjetas.
   */
  showGridView() {
    if (!this.gridSectionEl || !this.treeViewEl) return;
    this.treeViewEl.classList.add("hidden");
    this.gridSectionEl.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
   * Ejecuta una pequeña sacudida en tarjetas, caja sorpresa o regalos bloqueados.
   * @param {HTMLElement} el
   */
  shakeElement(el) {
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth; // Reinicia la animación CSS
    el.classList.add("shake");
  }

  /** Alias compatible para tarjetas bloqueadas. */
  shakeCard(slotEl) {
    this.shakeElement(slotEl);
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
    }, 2800);
  }
}
