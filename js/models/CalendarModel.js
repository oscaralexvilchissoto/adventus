/**
 * CalendarModel.js
 * ----------------
 * Capa Model (MVC) del Calendario de Adviento.
 * Se encarga únicamente de:
 *  - Cargar los datos desde data/memories.json
 *  - Validar qué días están desbloqueados según la fecha real (o modo ?admin=true)
 *  - Validar el desbloqueo de la caja sorpresa (24 dic · 11:59 p.m. + carta del Día 24 leída)
 *  - Validar el desbloqueo de los 2 regalos bonus (31 de diciembre)
 *  - Guardar y leer en localStorage el progreso (sin ensuciar en modo ?admin=true)
 */
export class CalendarModel {
  /**
   * @param {string} dataUrl Ruta relativa al JSON de recuerdos (compatible con GitHub Pages)
   * @param {string} storageKey Clave única en localStorage para persistir los días abiertos
   */
  constructor(dataUrl = "data/memories.json", storageKey = "adventus_dany_2026_opened") {
    this.dataUrl = dataUrl;
    this.storageKey = storageKey;
    this.day24ReadKey = "adventus_dany_2026_day24_read";
    this.treeUnlockedKey = "adventus_dany_2026_tree_unlocked";

    this.meta = {};
    this.days = [];
    this.bonusGifts = [];

    // Permite probar todos los días, la sorpresa y los regalos abriendo la URL con ?admin=true
    const params = new URLSearchParams(window.location.search);
    this.adminMode = params.get("admin") === "true";

    this.openedDays = this.#loadOpenedDays();
    this.day24LetterRead = this.#loadBoolean(this.day24ReadKey);
    this.treeUnlocked = this.#loadBoolean(this.treeUnlockedKey);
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
    this.bonusGifts = Array.isArray(payload.bonusGifts) ? payload.bonusGifts : [];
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
   * Persiste en localStorage el conjunto de días abiertos (solo fuera de modo ?admin=true).
   */
  #saveOpenedDays() {
    if (this.adminMode) return;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify([...this.openedDays]));
    } catch {
      // Si el navegador bloquea localStorage (ej. modo privado estricto), falla en silencio
    }
  }

  /**
   * Lee un valor booleano guardado en localStorage.
   * @param {string} key
   * @returns {boolean}
   */
  #loadBoolean(key) {
    try {
      return localStorage.getItem(key) === "true";
    } catch {
      return false;
    }
  }

  /**
   * Guarda un valor booleano en localStorage (solo fuera de modo ?admin=true).
   * @param {string} key
   * @param {boolean} value
   */
  #saveBoolean(key, value) {
    if (this.adminMode) return;
    try {
      localStorage.setItem(key, value ? "true" : "false");
    } catch {
      // Falla en silencio si localStorage no está disponible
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

    if (currentYear > targetYear) return true;
    if (currentYear < targetYear || currentMonth < 11) return false;

    return currentDate >= day;
  }

  /**
   * Indica si ya llegó el 24 de diciembre a las 11:59 p.m. (hora local) o después.
   * @param {Date} [now=new Date()]
   * @returns {boolean}
   */
  isSurpriseTimeUnlocked(now = new Date()) {
    if (this.adminMode) return true;
    const targetYear = Number(this.meta.year) || 2026;
    const unlockAt = new Date(targetYear, 11, 24, 23, 59, 0);
    return now >= unlockAt;
  }

  /**
   * Verifica si la usuaria ya abrió/leyó la cartita del Día 24.
   * @returns {boolean}
   */
  isDay24LetterRead() {
    return this.day24LetterRead;
  }

  /**
   * Marca como leída la cartita del Día 24.
   */
  markDay24LetterRead() {
    if (!this.day24LetterRead) {
      this.day24LetterRead = true;
      this.#saveBoolean(this.day24ReadKey, true);
    }
  }

  /**
   * Indica si ya se desbloqueó y vio la vista del árbol de Navidad.
   * @returns {boolean}
   */
  isTreeUnlocked() {
    return this.treeUnlocked;
  }

  /**
   * Guarda que la transición al árbol ya fue activada.
   */
  markTreeUnlocked() {
    if (!this.treeUnlocked) {
      this.treeUnlocked = true;
      this.#saveBoolean(this.treeUnlockedKey, true);
    }
  }

  /**
   * Valida si un regalo bonus (ej. 31 de diciembre) ya puede abrirse.
   * @param {object} gift
   * @param {Date} [now=new Date()]
   * @returns {boolean}
   */
  isGiftUnlocked(gift, now = new Date()) {
    if (this.adminMode) return true;

    const targetYear = Number(this.meta.year) || 2026;
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 11 = diciembre
    const currentDate = now.getDate();

    const unlockMonth = (Number(gift.unlockMonth) || 12) - 1;
    const unlockDay = Number(gift.unlockDay) || 31;

    if (currentYear > targetYear) return true;
    if (currentYear < targetYear) return false;
    if (currentMonth > unlockMonth) return true;
    if (currentMonth < unlockMonth) return false;

    return currentDate >= unlockDay;
  }

  /**
   * Devuelve los regalos bonus enriquecidos con su estado de bloqueo.
   * @param {Date} [now=new Date()]
   * @returns {Array<object>}
   */
  getBonusGiftsWithState(now = new Date()) {
    return this.bonusGifts.map((gift) => ({
      ...gift,
      unlocked: this.isGiftUnlocked(gift, now)
    }));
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
   * Devuelve los días crudos (para renderizar el árbol de Navidad).
   * @returns {Array<object>}
   */
  getDays() {
    return this.days;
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
   * Devuelve el mensaje especial de Nochebuena configurado en memories.json.
   * @returns {object}
   */
  getChristmasEveMessage() {
    return this.meta.christmasEveMessage ?? {
      tag: "NOCHEBUENA · 24 DE DICIEMBRE",
      title: "Navidad / noche buena",
      letter: "",
      signature: this.meta.signature || "Te amo Dany ❤️",
      buttonText: "Ver nuestro árbol 🎄"
    };
  }

  /**
   * Devuelve la lista de canciones MP3 configuradas en memories.json.
   * @returns {Array<string>}
   */
  getPlaylist() {
    return Array.isArray(this.meta.playlist) ? this.meta.playlist : [];
  }
}
