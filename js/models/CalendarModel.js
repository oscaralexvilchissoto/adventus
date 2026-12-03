/**
 * CalendarModel.js
 * ----------------
 * Capa Model (MVC) del Calendario de Adviento.
 * Se encarga únicamente de:
 *  - Cargar los datos desde data/memories.json
 *  - Validar qué días están desbloqueados según la fecha real (o modo ?admin=true)
 *  - Guardar y leer en localStorage qué días ya fueron abiertos
 *  - Calcular el progreso actual (X de 24)
 */
export class CalendarModel {
  /**
   * @param {string} dataUrl Ruta relativa al JSON de recuerdos (compatible con GitHub Pages)
   * @param {string} storageKey Clave única en localStorage para persistir el progreso
   */
  constructor(dataUrl = "data/memories.json", storageKey = "adventus_dany_2026_opened") {
    this.dataUrl = dataUrl;
    this.storageKey = storageKey;
    this.meta = {};
    this.days = [];
    this.openedDays = this.#loadOpenedDays();

    // Permite probar todos los días abriendo la URL con ?admin=true
    const params = new URLSearchParams(window.location.search);
    this.adminMode = params.get("admin") === "true";
  }

  /**
   * Descarga y guarda en memoria el archivo JSON de recuerdos.
   * @returns {Promise<void>}
   */
  async load() {
    const response = await fetch(this.dataUrl);
    if (!response.ok) {
      throw new Error(`No se pudo cargar ${this.dataUrl} (HTTP ${response.status})`);
    }
    const payload = await response.json();
    this.meta = payload.meta ?? {};
    this.days = Array.isArray(payload.days) ? payload.days : [];
  }

  /**
   * Lee los días ya abiertos desde localStorage.
   * @returns {Set<number>}
   */
  #loadOpenedDays() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  /**
   * Persiste en localStorage el conjunto de días abiertos.
   */
  #saveOpenedDays() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify([...this.openedDays]));
    } catch {
      // Si el navegador bloquea localStorage (ej. modo privado estricto), falla en silencio
    }
  }

  /**
   * Indica si está activo el modo administrador (?admin=true).
   * @returns {boolean}
   */
  isAdminMode() {
    return this.adminMode;
  }

  /**
   * Determina si un día (1..24) ya puede abrirse según la fecha local actual.
   * En JavaScript, diciembre es el mes 11 (enero = 0).
   * @param {number} day Número de día (1 a 24)
   * @param {Date} [now=new Date()] Fecha de referencia
   * @returns {boolean}
   */
  isDayUnlocked(day, now = new Date()) {
    if (this.adminMode) return true;

    const targetYear = Number(this.meta.year) || 2026;
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 11 = diciembre
    const currentDate = now.getDate();

    // Si ya pasó el año objetivo, todo queda desbloqueado
    if (currentYear > targetYear) return true;
    // Si aún no llega el año o todavía no es diciembre, sigue bloqueado
    if (currentYear < targetYear || currentMonth < 11) return false;

    return currentDate >= day;
  }

  /**
   * Indica si el día corresponde exactamente a hoy y aún no se ha abierto.
   * @param {number} day
   * @param {Date} [now=new Date()]
   * @returns {boolean}
   */
  isToday(day, now = new Date()) {
    if (this.adminMode) return false;
    const targetYear = Number(this.meta.year) || 2026;
    return (
      now.getFullYear() === targetYear &&
      now.getMonth() === 11 &&
      now.getDate() === day &&
      !this.isDayOpened(day)
    );
  }

  /**
   * Verifica si el usuario ya abrió este día anteriormente.
   * @param {number} day
   * @returns {boolean}
   */
  isDayOpened(day) {
    return this.openedDays.has(day);
  }

  /**
   * Marca un día como abierto y guarda el progreso en localStorage.
   * @param {number} day
   */
  markDayOpened(day) {
    if (!this.openedDays.has(day)) {
      this.openedDays.add(day);
      this.#saveOpenedDays();
    }
  }

  /**
   * Devuelve todos los días enriquecidos con su estado actual para la Vista.
   * @param {Date} [now=new Date()]
   * @returns {Array<object>}
   */
  getDaysWithState(now = new Date()) {
    return this.days.map((item) => ({
      ...item,
      unlocked: this.isDayUnlocked(item.day, now),
      opened: this.isDayOpened(item.day),
      isToday: this.isToday(item.day, now)
    }));
  }

  /**
   * Busca la información de un día específico.
   * @param {number} day
   * @returns {object|undefined}
   */
  getDay(day) {
    return this.days.find((item) => item.day === day);
  }

  /**
   * Devuelve el resumen de progreso del calendario.
   * @returns {{opened: number, total: number, percentage: number, isComplete: boolean}}
   */
  getProgress() {
    const total = this.days.length || 24;
    const opened = this.openedDays.size;
    const percentage = Math.round((opened / total) * 1000) / 10;
    return {
      opened,
      total,
      percentage,
      isComplete: opened >= total
    };
  }

  /**
   * Devuelve los metadatos generales del calendario (título, firma, etc.).
   * @returns {object}
   */
  getMeta() {
    return this.meta;
  }

  /**
   * Devuelve la lista de canciones MP3 configuradas en memories.json.
   * @returns {Array<string>}
   */
  getPlaylist() {
    return Array.isArray(this.meta.playlist) ? this.meta.playlist : [];
  }
}
