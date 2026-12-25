/**
 * ModalView.js
 * ------------
 * Capa View (MVC) encargada de mostrar y cerrar el modal:
 *  - Modo recuerdo: foto Polaroid + fecha + título + cartita + firma cursiva
 *  - Modo mensaje (Nochebuena y regalos del 31): carta centrada sin foto + acción opcional
 */
export class ModalView {
  constructor() {
    this.modalBgEl = document.getElementById("modalBg");
    this.modalCardEl = document.getElementById("modalCard");
    this.photoSideEl = document.getElementById("modalPhotoSide");
    this.imgEl = document.getElementById("modalImg");
    this.dateEl = document.getElementById("modalDate");
    this.dayTagEl = document.getElementById("modalDayTag");
    this.titleEl = document.getElementById("modalTitle");
    this.textEl = document.getElementById("modalText");
    this.signEl = document.getElementById("modalSign");
    this.closeBtnEl = document.getElementById("btnClose");

    this.onActionCallback = null;
    this.#bindEvents();
  }

  /**
   * Conecta los eventos de cierre (botón, clic fuera del modal y tecla Escape).
   */
  #bindEvents() {
    this.closeBtnEl.addEventListener("click", () => {
      const action = this.onActionCallback;
      this.close();
      if (typeof action === "function") {
        action();
      }
    });

    this.modalBgEl.addEventListener("click", (event) => {
      if (event.target === this.modalBgEl) {
        this.close();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.modalBgEl.classList.contains("active")) {
        this.close();
      }
    });
  }

  /**
   * Abre el modal normal de un recuerdo con su foto Polaroid y cartita.
   * @param {object} dayItem Objeto del día proveniente de memories.json
   * @param {string} defaultSignature Firma por defecto si el día no define una propia
   */
  open(dayItem, defaultSignature = "Te amo Dany ❤️") {
    this.onActionCallback = null;
    this.modalCardEl?.classList.remove("is-text-only");
    this.photoSideEl?.classList.remove("hidden");

    this.imgEl.src = dayItem.photo;
    this.imgEl.alt = dayItem.title || `Recuerdo del día ${dayItem.day}`;
    this.dateEl.textContent = dayItem.dateLabel || `${dayItem.day} de diciembre`;
    this.dayTagEl.textContent = `DÍA ${dayItem.day} DE 24`;
    this.titleEl.textContent = dayItem.title || `Recuerdo #${dayItem.day}`;
    this.textEl.textContent = dayItem.letter || "";
    this.signEl.textContent = dayItem.signature || defaultSignature;
    this.closeBtnEl.textContent = "Cerrar recuerdo";

    this.modalBgEl.classList.add("active");
  }

  /**
   * Abre un modal de solo texto (mensaje de Nochebuena o regalos del 31 de diciembre).
   * @param {{tag: string, title: string, letter: string, signature?: string, buttonText?: string, onAction?: () => void}} options
   */
  openMessage({ tag, title, letter, signature = "Te amo Dany ❤️", buttonText = "Cerrar", onAction = null }) {
    this.onActionCallback = onAction;
    this.modalCardEl?.classList.add("is-text-only");
    this.photoSideEl?.classList.add("hidden");

    this.dayTagEl.textContent = tag || "";
    this.titleEl.textContent = title || "";
    this.textEl.textContent = letter || "";
    this.signEl.textContent = signature;
    this.closeBtnEl.textContent = buttonText;

    this.modalBgEl.classList.add("active");
  }

  /**
   * Cierra el modal y limpia cualquier acción pendiente.
   */
  close() {
    this.onActionCallback = null;
    this.modalBgEl.classList.remove("active");
  }
}
