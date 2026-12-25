/**
 * CalendarController.js
 * ---------------------
 * Capa Controller (MVC) que coordina el Model con las Views:
 *  - Inicializa los datos, la nieve y el tablero de 24 días
 *  - Controla la pantalla previa de bienvenida y el reproductor MP3 (1 o más canciones)
 *  - Maneja los clics en cada tarjeta (bloqueo por fecha, flip 3D y apertura del modal)
 *  - Controla la caja sorpresa del 24 (11:59 p.m. + carta del Día 24 leída),
 *    el mensaje de Nochebuena, la transición al árbol y los 2 regalos del 31 de diciembre
 */
export class CalendarController {
  /**
   * @param {import('../models/CalendarModel.js').CalendarModel} model
   * @param {import('../views/GridView.js').GridView} gridView
   * @param {import('../views/ModalView.js').ModalView} modalView
   * @param {import('../views/SnowView.js').SnowView} snowView
   */
  constructor(model, gridView, modalView, snowView) {
    this.model = model;
    this.gridView = gridView;
    this.modalView = modalView;
    this.snowView = snowView;

    // Elementos de la pantalla previa y audio
    this.welcomeScreenEl = document.getElementById("welcomeScreen");
    this.startBtnEl = document.getElementById("btnStart");
    this.audioEl = document.getElementById("bgMusic");
    this.audioControlsEl = document.getElementById("audioControls");
    this.audioToggleBtnEl = document.getElementById("audioToggleBtn");
    this.audioNextBtnEl = document.getElementById("audioNextBtn");

    // Botones de sorpresa y cambio de vista
    this.surpriseBtnEl = document.getElementById("btnSurprise");
    this.backToGridBtnEl = document.getElementById("btnBackToGrid");

    this.playlist = [];
    this.trackIndex = 0;
  }

  /**
   * Arranca la aplicación: carga el JSON, pinta el calendario y conecta eventos.
   */
  async init() {
    this.snowView.start();

    try {
      await this.model.load();
    } catch (error) {
      console.error(error);
      this.gridView.showToast("⚠️ No se pudieron cargar los recuerdos.");
      return;
    }

    // Configura la playlist de audio y la pantalla de bienvenida
    this.playlist = this.model.getPlaylist();
    this.#setupAudio();
    this.#setupWelcome();
    this.#setupSurpriseEvents();

    // Renderiza banner de prueba (?admin=true), progreso, cuadrícula y estado de la caja sorpresa
    this.gridView.setAdminBanner(this.model.isAdminMode());
    this.gridView.updateProgress(this.model.getProgress());
    this.gridView.render(this.model.getDaysWithState(), (item, slotEl) => {
      this.#handleCardClick(item, slotEl);
    });
    this.#refreshSurpriseState();

    // Si ya se había activado el árbol antes (ej. entrando del 25 al 31), muéstralo directo
    if (this.model.isTreeUnlocked()) {
      this.#renderAndShowTree(true);
    }
  }

  /**
   * Conecta los clics de la caja sorpresa y el botón para volver a la cuadrícula.
   */
  #setupSurpriseEvents() {
    if (this.surpriseBtnEl) {
      this.surpriseBtnEl.addEventListener("click", () => this.#handleSurpriseClick());
    }
    if (this.backToGridBtnEl) {
      this.backToGridBtnEl.addEventListener("click", () => this.gridView.showGridView());
    }
  }

  /**
   * Refresca el estado visual de la caja sorpresa según la hora (11:59 p.m. del 24)
   * y si ya se leyó la cartita del Día 24.
   */
  #refreshSurpriseState() {
    this.gridView.updateSurpriseButton({
      timeUnlocked: this.model.isSurpriseTimeUnlocked(),
      day24Read: this.model.isDay24LetterRead(),
      treeUnlocked: this.model.isTreeUnlocked()
    });
  }

  /**
   * Configura la pantalla previa: al dar clic en "Abrir mi calendario",
   * se oculta con transición y arranca la música de fondo.
   */
  #setupWelcome() {
    if (!this.startBtnEl || !this.welcomeScreenEl) return;

    this.startBtnEl.addEventListener("click", () => {
      this.welcomeScreenEl.classList.add("is-hidden");
      this.#startMusic();
    });
  }

  /**
   * Configura el reproductor MP3 para soportar 1 canción en loop o una playlist completa.
   */
  #setupAudio() {
    if (!this.audioEl || this.playlist.length === 0) return;

    this.audioEl.volume = 0.4;
    this.audioEl.src = this.playlist[0];

    if (this.playlist.length > 1 && this.audioNextBtnEl) {
      this.audioNextBtnEl.classList.remove("hidden");
      this.audioNextBtnEl.addEventListener("click", () => this.#playNextTrack());
    }

    this.audioEl.addEventListener("ended", () => this.#playNextTrack());

    if (this.audioToggleBtnEl) {
      this.audioToggleBtnEl.addEventListener("click", () => {
        if (this.audioEl.paused) {
          this.audioEl.play();
          this.audioToggleBtnEl.textContent = "🎵 Música: ON";
        } else {
          this.audioEl.pause();
          this.audioToggleBtnEl.textContent = "🔇 Música: OFF";
        }
      });
    }
  }

  /**
   * Inicia la reproducción al entrar desde la pantalla previa.
   */
  #startMusic() {
    if (!this.audioEl || this.playlist.length === 0) return;

    this.audioControlsEl?.classList.add("visible");
    this.audioEl.play().catch(() => {
      if (this.audioToggleBtnEl) {
        this.audioToggleBtnEl.textContent = "🔇 Música: OFF";
      }
    });
  }

  /**
   * Avanza a la siguiente canción de la playlist de forma circular.
   */
  #playNextTrack() {
    if (this.playlist.length === 0) return;
    this.trackIndex = (this.trackIndex + 1) % this.playlist.length;
    this.audioEl.src = this.playlist[this.trackIndex];
    this.audioEl.play().catch(() => {});
    if (this.audioToggleBtnEl) {
      this.audioToggleBtnEl.textContent = "🎵 Música: ON";
    }
  }

  /**
   * Gestiona la interacción al tocar una tarjeta del calendario.
   * @param {object} item
   * @param {HTMLElement} slotEl
   */
  #handleCardClick(item, slotEl) {
    if (!item.unlocked) {
      this.gridView.shakeCard(slotEl);
      this.gridView.showToast(`🔒 No sea impaciente mi amor, podrás abrir este recuerdo el ${item.day} de diciembre`);
      return;
    }

    if (!this.model.isDayOpened(item.day)) {
      this.model.markDayOpened(item.day);
      this.gridView.revealCard(slotEl, item.day);

      const progress = this.model.getProgress();
      this.gridView.updateProgress(progress);

      if (progress.isComplete) {
        this.gridView.showToast(" Mi amooooor hoy es navidad y ya has descubierto los 24 recuerdos! Te amoooo mi dany, Feliz Navidad ❤️");
      }
      return;
    }

    // Si abre la cartita del Día 24, habilita la caja sorpresa (si ya es la hora)
    if (item.day === 24 && !this.model.isDay24LetterRead()) {
      this.model.markDay24LetterRead();
      this.#refreshSurpriseState();
      if (this.model.isSurpriseTimeUnlocked()) {
        this.gridView.showToast("✨ ¡Caja sorpresa desbloqueada abajo de la cuadrícula!");
      }
    }

    const defaultSignature = this.model.getMeta().signature || "Te amo Dany ❤️";
    this.modalView.open(item, defaultSignature);
  }

  /**
   * Gestiona el clic en la caja sorpresa debajo de la cuadrícula:
   *  - Si ya se activó el árbol antes, pasa directo al árbol
   *  - Si aún no son las 11:59 p.m. del 24 de diciembre -> sacude y avisa
   *  - Si aún no ha leído la cartita del Día 24 -> sacude y avisa
   *  - Si ya cumple ambas -> muestra el mensaje de Nochebuena y al pulsar el botón arma el árbol
   */
  #handleSurpriseClick() {
    if (this.model.isTreeUnlocked()) {
      this.#renderAndShowTree(false);
      return;
    }

    if (!this.model.isSurpriseTimeUnlocked()) {
      this.gridView.shakeElement(this.surpriseBtnEl);
      this.gridView.showToast("🔒 Esta sorpresa se desbloquea el 24 de diciembre a las 11:59 p.m.");
      return;
    }

    if (!this.model.isDay24LetterRead()) {
      this.gridView.shakeElement(this.surpriseBtnEl);
      this.gridView.showToast("💌 Primero abre y lee tu cartita del día 24, mi amor");
      return;
    }

    const eve = this.model.getChristmasEveMessage();
    this.modalView.openMessage({
      tag: eve.tag || "NOCHEBUENA · 24 DE DICIEMBRE",
      title: eve.title || "Navidad / noche buena",
      letter: eve.letter || "",
      signature: eve.signature || "Te amo Dany ❤️",
      buttonText: eve.buttonText || "Ver nuestro árbol 🎄",
      onAction: () => {
        this.model.markTreeUnlocked();
        this.#refreshSurpriseState();
        this.#renderAndShowTree(false);
      }
    });
  }

  /**
   * Renderiza el árbol con las 24 fotos y los 2 regalos del 31 de diciembre y cambia la vista.
   * @param {boolean} instant
   */
  #renderAndShowTree(instant) {
    const defaultSignature = this.model.getMeta().signature || "Te amo Dany ❤️";

    this.gridView.renderTree(this.model.getDays(), (dayItem) => {
      this.modalView.open(dayItem, defaultSignature);
    });

    this.gridView.renderGifts(this.model.getBonusGiftsWithState(), (gift, cardEl) => {
      if (!gift.unlocked) {
        this.gridView.shakeElement(cardEl);
        this.gridView.showToast(`🔒 Este regalo se abrirá el ${gift.unlockDay || 31} de diciembre, mi amor`);
        return;
      }

      this.modalView.openMessage({
        tag: gift.tag || "REGALO · 31 DE DICIEMBRE",
        title: gift.title || gift.label,
        letter: gift.letter || "",
        signature: gift.signature || defaultSignature,
        buttonText: "Cerrar regalo"
      });
    });

    this.gridView.showTreeView(instant);
  }
}
