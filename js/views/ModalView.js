/**
 * ModalView.js
 * ------------
 * Capa View (MVC) encargada de mostrar y cerrar el modal
 * con la foto Polaroid, fecha, título, cartita y firma cursiva.
 */
export class ModalView {
  constructor() {
    this.modalBgEl = document.getElementById("modalBg");
    this.imgEl = document.getElementById("modalImg");
    this.dateEl = document.getElementById("modalDate");
    this.dayTagEl = document.getElementById("modalDayTag");
    this.titleEl = document.getElementById("modalTitle");
    this.textEl = document.getElementById("modalText");
    this.signEl = document.getElementById("modalSign");
    this.closeBtnEl = document.getElementById("btnClose");

    this.#bindEvents();
  }

  /**
   * Conecta los eventos de cierre (botón, clic fuera del modal y tecla Escape).
   */
  #bindEvents() {
    this.closeBtnEl.addEventListener("click", () => this.close());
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
   * Abre el modal con la información de un día específico.
   * @param {object} dayItem Objeto del día proveniente de memories.json
   * @param {string} defaultSignature Firma por defecto si el día no define una propia
   */
  open(dayItem, defaultSignature = "Te amo Dany ❤️") {
    this.imgEl.src = dayItem.photo;
    this.imgEl.alt = dayItem.title || `Recuerdo del día ${dayItem.day}`;
    this.dateEl.textContent = dayItem.dateLabel || `${dayItem.day} de diciembre`;
    this.dayTagEl.textContent = `DÍA ${dayItem.day} DE 24`;
    this.titleEl.textContent = dayItem.title || `Recuerdo #${dayItem.day}`;
    this.textEl.textContent = dayItem.letter || "";

    // Usa la firma personalizada del día (en fuente cursiva con corazón)
    this.signEl.textContent = dayItem.signature || defaultSignature;

    this.modalBgEl.classList.add("active");
  }

  /**
   * Cierra el modal.
   */
  close() {
    this.modalBgEl.classList.remove("active");
  }
}
