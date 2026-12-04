/**
 * SnowView.js
 * -----------
 * Capa View (MVC) encargada únicamente de dibujar
 * la animación sutil de copos de nieve en el <canvas>.
 */
export class SnowView {
  /**
   * @param {string} canvasId ID del elemento <canvas>
   * @param {number} flakeCount Cantidad de copos en pantalla
   */
  constructor(canvasId = "snowCanvas", flakeCount = 55) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.flakeCount = flakeCount;
    this.flakes = [];
  }

  /**
   * Inicia la animación y se adapta al tamaño de la ventana.
   */
  start() {
    if (!this.canvas || !this.ctx) return;

    this.#initFlakes();
    window.addEventListener("resize", () => this.#initFlakes());
    this.#animate();
  }

  /**
   * Genera las partículas de nieve con posiciones y velocidades aleatorias.
   */
  #initFlakes() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.flakes = Array.from({ length: this.flakeCount }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: Math.random() * 2.8 + 1.2,
      speed: Math.random() * 0.9 + 0.4,
      drift: Math.random() * 0.6 - 0.3
    }));
  }

  /**
   * Bucle de renderizado con requestAnimationFrame.
   */
  #animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    this.ctx.beginPath();

    for (const flake of this.flakes) {
      this.ctx.moveTo(flake.x, flake.y);
      this.ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);

      flake.y += flake.speed;
      flake.x += flake.drift;

      // Recicla el copo cuando sale de la pantalla
      if (flake.y > this.canvas.height) {
        flake.y = -5;
        flake.x = Math.random() * this.canvas.width;
      }
      if (flake.x > this.canvas.width) flake.x = 0;
      if (flake.x < 0) flake.x = this.canvas.width;
    }

    this.ctx.fill();
    requestAnimationFrame(() => this.#animate());
  }
}
