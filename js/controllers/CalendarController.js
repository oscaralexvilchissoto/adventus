/**
 * CalendarController.js
 * ---------------------
 * Capa Controller (MVC) que coordina el Model con las Views:
 *  - Inicializa los datos, la nieve y el tablero de 24 días
 *  - Controla la pantalla previa de bienvenida y el reproductor MP3 (1 o más canciones)
 *  - Maneja los clics en cada tarjeta (bloqueo por fecha, flip 3D y apertura del modal)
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

    // Renderiza banner de prueba (?admin=true), progreso y las 24 tarjetas
    this.gridView.setAdminBanner(this.model.isAdminMode());
    this.gridView.updateProgress(this.model.getProgress());
    this.gridView.render(this.model.getDaysWithState(), (item, slotEl) => {
      this.#handleCardClick(item, slotEl);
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

    // Si hay más de 1 canción, muestra el botón "⏭️" para cambiar de pista
    if (this.playlist.length > 1 && this.audioNextBtnEl) {
      this.audioNextBtnEl.classList.remove("hidden");
      this.audioNextBtnEl.addEventListener("click", () => this.#playNextTrack());
    }

    // Al terminar una canción, pasa a la siguiente (o repite la primera si solo hay 1)
    this.audioEl.addEventListener("ended", () => this.#playNextTrack());

    // Botón flotante para pausar o reanudar la música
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
   * Gestiona la interacción al tocar una tarjeta del calendario:
   *  1. Si está bloqueada por fecha -> sacude la tarjeta y avisa cuándo se abre
   *  2. Si es la primera vez que se abre -> hace flip 3D a Polaroid y guarda en localStorage
   *  3. Si ya estaba abierta -> abre el modal con la foto y la cartita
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

    const defaultSignature = this.model.getMeta().signature || "Te amo Dany ❤️";
    this.modalView.open(item, defaultSignature);
  }
}
