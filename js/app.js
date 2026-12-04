/**
 * app.js
 * ------
 * Punto de entrada principal de la aplicación (ES Module).
 * Instancia el Model, las Views y el Controller cuando el DOM está listo.
 */
import { CalendarModel } from "./models/CalendarModel.js";
import { GridView } from "./views/GridView.js";
import { ModalView } from "./views/ModalView.js";
import { SnowView } from "./views/SnowView.js";
import { CalendarController } from "./controllers/CalendarController.js";

document.addEventListener("DOMContentLoaded", () => {
  const model = new CalendarModel("data/memories.json");
  const gridView = new GridView();
  const modalView = new ModalView();
  const snowView = new SnowView("snowCanvas", 55);

  const controller = new CalendarController(model, gridView, modalView, snowView);
  controller.init();
});
