"use strict";
const KEY = "jaco-jornadas-v5";
const companies = [
  "Condominio Monte Carlo",
  "Jacó Beach Onsite Management Services Ltda.",
];
const PEOPLE = [
  ["Harold Valverde", 0],
  ["Arlis Mejías Ramírez", 0],
  ["Nelson Ramón Icabalzeta", 0],
  ["Martín de los Santos", 0],
  ["Marlon Granados", 0],
  ["Cristian Chavarría", 0],
  ["Karen Enríquez", 1],
  ["María Beatriz Rodríguez", 1],
  ["Paula Urbina", 1],
  ["Álvaro Salas", 1],
  ["María Mercedes Torrez González", 1],
  ["Griselda Robles", 1],
];
const INITIAL_HOLIDAYS_2026 = [
  ["2026-01-01", "Año Nuevo"],
  ["2026-04-02", "Jueves Santo"],
  ["2026-04-03", "Viernes Santo"],
  ["2026-04-11", "Día de Juan Santamaría"],
  ["2026-05-01", "Día del Trabajador"],
  ["2026-07-25", "Anexión del Partido de Nicoya"],
  ["2026-08-15", "Día de la Madre"],
  ["2026-08-31", "Día de la Persona Negra y la Cultura Afrodescendiente"],
  ["2026-09-15", "Independencia de Costa Rica"],
  ["2026-12-25", "Navidad"],
];
function seedArmyAbolitionHoliday(data) {
  if (data.seededArmyAbolitionHoliday2026) return false;
  const date = "2026-12-01";
  if (!data.holidays.some((holiday) => holiday.date === date)) {
    data.holidays.push({ id: id(), date, name: "Abolición del Ejército" });
  }
  data.seededArmyAbolitionHoliday2026 = true;
  return true;
}
// Calendario proyectado con las fechas vigentes; los años futuros se pueden editar.
const HOLY_WEEK_2027_2031 = {
  2027: ["03-25", "03-26"],
  2028: ["04-13", "04-14"],
  2029: ["03-29", "03-30"],
  2030: ["04-18", "04-19"],
  2031: ["04-10", "04-11"],
};
const ANNUAL_HOLIDAYS = [
  ["01-01", "Año Nuevo"],
  ["04-11", "Día de Juan Santamaría"],
  ["05-01", "Día del Trabajador"],
  ["07-25", "Anexión del Partido de Nicoya"],
  ["08-02", "Día de la Virgen de los Ángeles"],
  ["08-15", "Día de la Madre"],
  ["08-31", "Día de la Persona Negra y la Cultura Afrocostarricense"],
  ["09-15", "Independencia de Costa Rica"],
  ["12-01", "Abolición del Ejército"],
  ["12-25", "Navidad"],
];
function seedUpcomingHolidays(data) {
  if (data.upcomingHolidaySeedVersion === 1) return false;
  const existing = new Set(data.holidays.map((holiday) => holiday.date));
  for (const [yearText, [thursday, friday]] of Object.entries(HOLY_WEEK_2027_2031)) {
    const year = Number(yearText);
    const byDate = new Map(ANNUAL_HOLIDAYS);
    byDate.set(thursday, "Jueves Santo");
    byDate.set(friday, [byDate.get(friday), "Viernes Santo"].filter(Boolean).reverse().join(" · "));
    for (const [monthDay, name] of byDate) {
      const date = `${year}-${monthDay}`;
      if (!existing.has(date)) {
        data.holidays.push({id: id(), date, name});
        existing.add(date);
      }
    }
  }
  data.upcomingHolidaySeedVersion = 1;
  return true;
}
const TRACKING = {
  pendiente: "Por confirmar",
  disfrutado: "Disfrutado",
  pago_pendiente: "Trabajado – Pago pendiente",
  pagado: "Trabajado – Pagado",
  libre_pendiente: "Trabajado – Día libre pendiente",
  libre_disfrutado: "Trabajado – Día libre disfrutado",
  no_laboro: "No laboró",
  no_aplica: "No aplica",
};
const PENDING_STATES = ["pendiente", "pago_pendiente", "libre_pendiente"];
const WORKED_STATES = ["pago_pendiente", "pagado", "libre_pendiente", "libre_disfrutado"];
const $ = (s) => document.querySelector(s),
  escapeHtml = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const id = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID?.()) ||
  `${Date.now()}-${Math.random()}`;
const normalize = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
function load() {
  let data;
  try {
    data = JSON.parse(
      localStorage.getItem(KEY) ||
        localStorage.getItem("jaco-jornadas-v4") ||
        localStorage.getItem("jaco-jornadas-v3") ||
        localStorage.getItem("jaco-jornadas-v2") ||
        localStorage.getItem("jaco-jornadas-v1"),
    );
  } catch {}
  if (!data || !Array.isArray(data.employees) || !Array.isArray(data.entries))
    data = { employees: [], entries: [] };
  if (!data.seededEmployees) {
    for (const [name, c] of PEOPLE)
      if (
        !data.employees.some(
          (e) =>
            normalize(e.name) === normalize(name) && e.company === companies[c],
        )
      )
        data.employees.push({ id: id(), name, company: companies[c] });
    data.seededEmployees = true;
  }
  if (!Array.isArray(data.holidays))
    data.holidays = INITIAL_HOLIDAYS_2026.map(([date, name]) => ({
      id: id(),
      date,
      name,
    }));
  for (const e of data.entries) {
    if (!Object.hasOwn(TRACKING, e.trackingState))
      e.trackingState = "no_aplica";
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
  return data;
}
const localToday = () => new Date().toLocaleDateString("en-CA");
function personEmployedOn(person, date) {
  if (!person || !/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return false;
  const start = person.startDate || "";
  const end = person.endDate || (person.archivedAt ? person.archivedAt.slice(0, 10) : "");
  return (!start || date >= start) && (!end || date <= end) && (!person.archivedAt || date <= person.archivedAt.slice(0, 10));
}
const isArchived = (person) => Boolean(person.archivedAt || person.endDate && person.endDate < localToday());
const selectedRecords = new Set();
let entryRevision, employeeRevision, bulkRevision, holidayRevision;
let state = load(),
  returnToCalendarDate = null,
  editing = null,
  editingEmployee = null,
  editingHoliday = null,
  activePersonId = null,
  teamFilter = "",
  teamStatus = "active";
function businessSnapshot(data) {
  return JSON.parse(JSON.stringify({
    employees: data.employees || [], holidays: data.holidays || [], entries: data.entries || [],
  }));
}
let lastBusinessSnapshot = businessSnapshot(state);
let lastSavedState = structuredClone(state);
const BACKUPS_KEY = "jaco-jornadas-copias-locales";
const backupsStorageKey = () => `${BACKUPS_KEY}-${window.jornadasCloud?.storageScope?.() || "dispositivo"}`;
function recentBackups() {
  try {
    const items = JSON.parse(localStorage.getItem(backupsStorageKey()) || "[]");
    return Array.isArray(items) ? items.filter((item) => item && typeof item.at === "string" &&
      typeof item.data === "string" && typeof item.id === "string").slice(0, 4) : [];
  } catch { return []; }
}
function renderBackups() {
  const items = recentBackups();
  $("#backupCount").textContent = items.length
    ? `${items.length} copia${items.length === 1 ? "" : "s"} reciente${items.length === 1 ? "" : "s"} en este navegador.`
    : "Todavía no hay copias automáticas en este navegador.";
  $("#backupList").innerHTML = items.map((item) => {
    const date = new Date(item.at);
    const label = Number.isNaN(date.valueOf()) ? "Fecha desconocida" :
      new Intl.DateTimeFormat("es-CR", {dateStyle:"medium", timeStyle:"short", timeZone:"America/Costa_Rica"}).format(date);
    return `<li><div><strong>${escapeHtml(label)}</strong><small>${escapeHtml(item.label || "Antes de guardar cambios")}</small></div>
      <button type="button" class="secondary" data-local-backup="${escapeHtml(item.id)}">Descargar copia</button></li>`;
  }).join("");
}
function keepBackup(previous, label) {
  const data = JSON.stringify({...previous, version: 9, exportedAt: new Date().toISOString()});
  if (data.length > 750000) return;
  const items = [{id:id(), at:new Date().toISOString(), label, data}, ...recentBackups()].slice(0, 4);
  for (let count = items.length; count >= 1; count--) {
    try { localStorage.setItem(backupsStorageKey(), JSON.stringify(items.slice(0, count))); break; }
    catch { if (count === 1) return; }
  }
  renderBackups();
}
$("#backupList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-local-backup]");
  if (!button) return;
  const item = recentBackups().find((copy) => copy.id === button.dataset.localBackup);
  if (!item) return;
  download(`jornadas-copia-${item.at.slice(0, 19).replace(/[:T]/g, "-")}.json`,
    item.data, "application/json");
});

function isClosed(date) {
  return Boolean(date && state.closedMonths?.[date.slice(0, 7)]);
}
function monthLabel(month) {
  if (!/^\d{4}-\d{2}$/.test(month || "")) return month || "";
  const [year, number] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CR", {month: "long", year: "numeric", timeZone: "UTC"})
    .format(new Date(Date.UTC(year, number - 1, 1)));
}
function ensureOpen(...dates) {
  const month = dates.map((date) => date?.slice(0, 7)).find((part) => state.closedMonths?.[part]);
  if (!month) return true;
  alert(`El período ${monthLabel(month)} está cerrado. Reabrilo desde Resumen y pendientes antes de modificarlo.`);
  return false;
}
function protectedChange(previous, current) {
  for (const key of ["entries", "holidays"]) {
    const oldById = new Map(previous[key].map((item) => [item.id, item]));
    const newById = new Map(current[key].map((item) => [item.id, item]));
    for (const id of new Set([...oldById.keys(), ...newById.keys()])) {
      const before = oldById.get(id), after = newById.get(id);
      if (JSON.stringify(before) !== JSON.stringify(after)) {
        const closed = [before?.date, after?.date].find(isClosed);
        if (closed) return closed.slice(0, 7);
      }
    }
  }
  const oldPeople = new Map(previous.employees.map((item) => [item.id, item]));
  const newPeople = new Map(current.employees.map((item) => [item.id, item]));
  const closedDates = state.holidays.filter((holiday) => isClosed(holiday.date)).map((holiday) => holiday.date);
  for (const id of new Set([...oldPeople.keys(), ...newPeople.keys()])) {
    const before = oldPeople.get(id), after = newPeople.get(id);
    if (JSON.stringify(before) === JSON.stringify(after)) continue;
    if (before && after && (before.name !== after.name || before.company !== after.company)) {
      const linked = previous.entries.find((entry) => entry.employeeId === id && isClosed(entry.date));
      if (linked) return linked.date.slice(0, 7);
    }
    const changedDate = closedDates.find((date) =>
      personEmployedOn(before, date) !== personEmployedOn(after, date));
    if (changedDate) return changedDate.slice(0, 7);
  }
  return "";
}
function renderPeriodLock() {
  const month = $("#month").value;
  const info = state.closedMonths?.[month];
  const label = monthLabel(month);
  $("#periodLock").classList.toggle("is-closed", Boolean(info));
  $("#periodLockTitle").textContent = info ? `${label} · Cerrado` : `${label} · Abierto`;
  $("#periodLockDetail").textContent = info
    ? "Consulta y reportes disponibles. Reabrí este mes si necesitás hacer una corrección."
    : "Al cerrarlo se bloquean los cambios en registros y feriados de este mes.";
  $("#periodLockAction").textContent = info ? "Reabrir mes" : "Cerrar mes";
  $("#periodLockAction").setAttribute("aria-label", `${info ? "Reabrir" : "Cerrar"} ${label}`);
}
function applyMonthLock(month, close) {
  if (!/^\d{4}-\d{2}$/.test(month)) return;
  const previous = state.closedMonths?.[month];
  if (close === Boolean(previous)) return;
  if (!state.closedMonths || typeof state.closedMonths !== "object" || Array.isArray(state.closedMonths))
    state.closedMonths = {};
  if (close) state.closedMonths[month] = {at: new Date().toISOString(), actor: window.jornadasCloud?.actor?.() || "Este dispositivo"};
  else delete state.closedMonths[month];
  save({lockEvent: {month, closed: close, previous}});
}
function closeReview(month) {
  const pending = state.entries.filter((entry) => entry.date.startsWith(month) &&
    PENDING_STATES.includes(entry.trackingState))
    .sort((a, b) => a.date.localeCompare(b.date));
  const gaps = state.holidays.filter((holiday) => holiday.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((holiday) => ({
      holiday, people: state.employees.filter((person) => personEmployedOn(person, holiday.date) &&
        !state.entries.some((entry) => entry.date === holiday.date && entry.employeeId === person.id))
        .sort((a, b) => a.company.localeCompare(b.company, "es") || a.name.localeCompare(b.name, "es")),
    })).filter((item) => item.people.length);
  return {pending, gaps, missing: gaps.reduce((total, item) => total + item.people.length, 0)};
}
function openCloseReview(month) {
  const {pending, gaps, missing} = closeReview(month);
  const dialog = $("#closeReviewDialog");
  dialog.dataset.month = month;
  $("#closeReviewTitle").textContent = `Revisar ${monthLabel(month)}`;
  $("#closeReviewSummary").textContent = pending.length || missing
    ? `${pending.length} pendiente${pending.length === 1 ? "" : "s"} · ${missing} sin registro en feriados`
    : "No se encontraron pendientes ni colaboradores sin registro en los feriados de este mes.";
  $("#closeReviewPending").innerHTML = pending.length
    ? `<section class="close-review-group"><h3>Pagos o estados pendientes <span>${pending.length}</span></h3>
      <ul>${pending.map((entry) => `<li><strong>${escapeHtml(employee(entry)?.name || "Colaborador eliminado")}</strong> · ${escapeHtml(displayDate(entry.date))} · ${escapeHtml(TRACKING[entry.trackingState])}</li>`).join("")}</ul>
      <button type="button" class="secondary" id="closeReviewGoPending">Ver pendientes</button></section>`
    : '<p class="close-review-ok">Sin pagos ni estados pendientes en este mes.</p>';
  $("#closeReviewMissing").innerHTML = gaps.length
    ? `<section class="close-review-group"><h3>Colaboradores sin registro en feriados <span>${missing}</span></h3>
      ${gaps.map(({holiday, people}) => `<details class="close-review-holiday">
        <summary><strong>${escapeHtml(displayDate(holiday.date))} · ${escapeHtml(holiday.name)}</strong><span>${people.length} sin registro</span></summary>
        <ul>${people.map((person) => `<li>${escapeHtml(person.name)} · ${escapeHtml(person.company)}</li>`).join("")}</ul>
        <button type="button" class="secondary" data-review-bulk="${escapeHtml(holiday.date)}">Registrar colaboradores</button>
      </details>`).join("")}</section>`
    : '<p class="close-review-ok">Todos los colaboradores tienen registro en los feriados de este mes.</p>';
  $("#closeReviewConfirm").textContent = pending.length || missing ? "Cerrar mes de todos modos" : "Cerrar mes";
  dialog.showModal();
}
$("#periodLockAction").addEventListener("click", () => {
  const month = $("#month").value;
  if (!/^\d{4}-\d{2}$/.test(month)) return;
  if (!state.closedMonths?.[month]) return openCloseReview(month);
  if (confirm(`¿Reabrir ${monthLabel(month)}? Se podrán volver a editar sus registros y feriados. Esta acción quedará en el historial.`))
    applyMonthLock(month, false);
});
$("#closeReviewCancel").onclick = $("#closeReviewX").onclick = () => $("#closeReviewDialog").close();
$("#closeReviewConfirm").onclick = () => {
  const month = $("#closeReviewDialog").dataset.month;
  if (state.closedMonths?.[month]) {
    $("#closeReviewDialog").close();
    render();
    return alert("Este mes ya está cerrado.");
  }
  $("#closeReviewDialog").close();
  applyMonthLock(month, true);
};
$("#closeReviewDialog").addEventListener("click", (event) => {
  if (event.target === $("#closeReviewDialog")) $("#closeReviewDialog").close();
  const date = event.target.closest("[data-review-bulk]")?.dataset.reviewBulk;
  if (date) {
    $("#closeReviewDialog").close();
    openBulk(date);
  }
  if (event.target.id === "closeReviewGoPending") {
    $("#closeReviewDialog").close();
    location.hash = "#pendientes";
  }
});
function historyDescription(entity, value) {
  if (!value) return "";
  if (entity === "colaborador") return `${value.name} · ${value.company}${value.startDate ? " · Ingreso: " + displayDate(value.startDate) : ""}${value.endDate ? " · Salida: " + displayDate(value.endDate) : ""}${value.exitReason ? " · " + value.exitReason : ""}${value.archivedAt ? " · Archivado" : ""}${value.adminNote ? " · Notas: " + value.adminNote : ""}${(value.vacationPeriods || []).map((period) => ` · Vacaciones ${vacationDates(period)}: ${period.days} asignados, ${vacationUsed(period)} disfrutados${period.taken.map((entry) => ` (${vacationDates(entry)}, ${entry.days} días)`).join("")}`).join("")}`;
  if (entity === "feriado") return `${displayDate(value.date)} · ${value.name}`;
  return `${displayDate(value.date)} · ${value.type === "feriado" ? "Feriado" : "Ordinario"} · ${TRACKING[value.trackingState] || TRACKING.no_aplica}${value.paidAt ? " · Pagado: " + displayDate(value.paidAt) : ""}${value.compensatoryDate ? " · Libre disfrutado: " + displayDate(value.compensatoryDate) : ""}${value.note ? " · " + value.note : ""}`;
}
function collectHistoryChanges(previous, current) {
  const actor = window.jornadasCloud?.actor?.() || "Este dispositivo";
  const at = new Date().toISOString();
  const people = new Map([...previous.employees, ...current.employees].map((person) => [person.id, person]));
  const events = [];
  for (const [key, entity] of [["employees", "colaborador"], ["holidays", "feriado"], ["entries", "registro"]]) {
    const oldById = new Map(previous[key].map((item) => [item.id, item]));
    const newById = new Map(current[key].map((item) => [item.id, item]));
    for (const itemId of new Set([...oldById.keys(), ...newById.keys()])) {
      const before = oldById.get(itemId);
      const after = newById.get(itemId);
      if (JSON.stringify(before) === JSON.stringify(after)) continue;
      const value = after || before;
      const person = entity === "registro" ? people.get(value.employeeId) : null;
      events.push({
        id: id(), at, actor, entity,
        action: !before ? "Creó" : !after ? "Eliminó" : entity === "colaborador" && !isArchived(before) && isArchived(after) ? "Archivó" : entity === "colaborador" && isArchived(before) && !isArchived(after) ? "Reactivó" : "Editó",
        title: entity === "registro" ? `${person?.name || "Colaborador eliminado"} · ${displayDate(value.date)}`
          : entity === "feriado" ? value.name : value.name,
        company: entity === "colaborador" ? value.company : person?.company || "",
        before: historyDescription(entity, before),
        after: historyDescription(entity, after),
      });
    }
  }
  return events;
}
let toastTimer;
function showSaveToast(value, mode = "local") {
  const toast = $("#saveToast");
  toast.textContent = value;
  toast.dataset.mode = mode;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 7000);
}
window.jornadasSaveStatus = (mode) => {
  if ($("#saveToast").hidden) return;
  if (mode === "online") showSaveToast("✓ Guardado en línea", "online");
  if (mode === "error") showSaveToast("⚠ Guardado en este dispositivo; revisá la sincronización en Configuración.", "error");
};
function formIsCurrent(token) {
  if (window.jornadasCloud?.isFresh?.(token) !== false) return true;
  alert("Los datos cambiaron mientras tenías este formulario abierto. Cerralo y abrilo de nuevo para revisar la información actual. No se guardó este cambio.");
  return false;
}
function save(options = {}) {
  if (window.jornadasCloud?.canEdit?.() === false) {
    state = structuredClone(lastSavedState);
    render();
    alert("Hay un cambio en línea pendiente de resolver. Abrí Configuración antes de volver a editar.");
    return false;
  }
  const current = businessSnapshot(state);
  const blockedMonth = protectedChange(lastBusinessSnapshot, current);
  if (blockedMonth) {
    state = structuredClone(lastSavedState);
    render();
    alert(`El período ${monthLabel(blockedMonth)} está cerrado. Reabrilo antes de modificarlo.`);
    return false;
  }
  const actor = window.jornadasCloud?.actor?.() || "Este dispositivo";
  const changes = options.lockEvent
    ? [{id: id(), at: new Date().toISOString(), actor, entity: "cierre",
        action: options.lockEvent.closed ? "Cerró" : "Reabrió",
        title: monthLabel(options.lockEvent.month), company: "", before: "", after:
          options.lockEvent.closed ? "Período cerrado para evitar cambios accidentales" : "Período reabierto para correcciones"}]
    : options.importSummary
    ? [{id: id(), at: new Date().toISOString(), actor, entity: "respaldo", action: "Importó",
        title: "Respaldo JSON", company: "", before: "", after: options.importSummary}]
    : collectHistoryChanges(lastBusinessSnapshot, current);
  if (changes.length) state.history = [...(state.history || []), ...changes];
  const previous = lastSavedState;
  const serialized = JSON.stringify(state);
  let stored = false;
  try { localStorage.setItem(KEY, serialized); stored = true; } catch {}
  if (!stored) {
    const backups = recentBackups();
    for (let count = backups.length - 1; count >= 0 && !stored; count--) {
      try {
        localStorage.setItem(backupsStorageKey(), JSON.stringify(backups.slice(0, count)));
        localStorage.setItem(KEY, serialized);
        stored = true;
      } catch {}
    }
  }
  if (!stored) {
    state = structuredClone(previous);
    render();
    alert("No se pudo guardar. La operación se canceló para evitar mostrar cambios sin guardar. Descargá un respaldo y liberá espacio.");
    return false;
  }
  lastBusinessSnapshot = current;
  lastSavedState = structuredClone(state);
  if (changes.length) keepBackup(previous, options.importSummary ? "Antes de importar un respaldo" :
    options.lockEvent ? "Antes de cambiar el cierre mensual" :
    changes.length === 1 ? `Antes de ${changes[0].action.toLowerCase()} ${changes[0].entity}` :
    `Antes de ${changes.length} cambios`);
  render();
  showSaveToast(options.confirmation ? `✓ ${options.confirmation} · guardado en este dispositivo` : "✓ Cambios guardados en este dispositivo", "local");
  window.jornadasCloud?.changed();
  return true;
}
function displayDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return s || "";
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}
function employee(x) {
  return state.employees.find((e) => e.id === x.employeeId);
}
function filters() {
  return state.entries
    .filter((x) => {
      const e = employee(x),
        month = $("#month").value;
      return (
        (!month || x.date.startsWith(month)) &&
        (!$("#search").value ||
          normalize(e?.name || "").includes(normalize($("#search").value))) &&
        (!$("#companyFilter").value ||
          e?.company === $("#companyFilter").value) &&
        (!$("#typeFilter").value || x.type === $("#typeFilter").value) &&
        (!$("#holidayFilter").value || x.date === $("#holidayFilter").value) &&
        (!$("#trackingFilter").value ||
          ($("#trackingFilter").value === "pending_all"
            ? PENDING_STATES.includes(x.trackingState)
            : x.trackingState === $("#trackingFilter").value))
      );
    })
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        String(employee(a)?.name).localeCompare(
          String(employee(b)?.name),
          "es",
        ),
    );
}
const FILTER_PRESETS_KEY = "jaco-jornadas-filtros-v1";
function savedPresets() {
  try {
    const items = JSON.parse(localStorage.getItem(FILTER_PRESETS_KEY) || "[]");
    return Array.isArray(items) ? items.filter((item) => item && typeof item.name === "string" && item.filters && typeof item.filters === "object").slice(0, 20) : [];
  } catch { return []; }
}
function renderSavedPresets() {
  const select = $("#savedPreset");
  const selected = select.value;
  select.innerHTML = '<option value="">Seleccioná uno</option>' +
    savedPresets().map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join("");
  select.value = savedPresets().some((item) => item.id === selected) ? selected : "";
}
function currentFilters() {
  return {month:$("#month").value, search:$("#search").value, company:$("#companyFilter").value,
    type:$("#typeFilter").value, holiday:$("#holidayFilter").value, tracking:$("#trackingFilter").value};
}
function applyFilters(selection) {
  const values = selection || {};
  $("#month").value = /^\d{4}-\d{2}$/.test(values.month || "") ? values.month : new Date().toLocaleDateString("en-CA").slice(0, 7);
  $("#search").value = typeof values.search === "string" ? values.search : "";
  $("#companyFilter").value = companies.includes(values.company) ? values.company : "";
  $("#typeFilter").value = ["feriado","ordinario"].includes(values.type) ? values.type : "";
  renderHolidayFilter();
  const date = typeof values.holiday === "string" ? values.holiday : "";
  $("#holidayFilter").value = state.holidays.some((holiday) => holiday.date === date && date.startsWith($("#month").value)) ? date : "";
  const tracking = typeof values.tracking === "string" ? values.tracking : "";
  $("#trackingFilter").value = tracking === "pending_all" || Object.hasOwn(TRACKING, tracking) ? tracking : "";
  render();
}
$("#savePreset").onclick = () => {
  const name = $("#presetName").value.trim().replace(/\s+/g," ").slice(0,40);
  if (!name) return $("#presetStatus").textContent = "Escribí un nombre para guardar este filtro.";
  const items = savedPresets();
  const existing = items.find((item) => normalize(item.name) === normalize(name));
  if (items.length >= 20 && !existing) return $("#presetStatus").textContent = "Podés guardar hasta 20 filtros. Eliminá uno para agregar otro.";
  const item = {id:existing?.id || id(), name, filters:currentFilters()};
  const next = existing ? items.map((saved) => saved.id === existing.id ? item : saved) : [...items,item];
  try { localStorage.setItem(FILTER_PRESETS_KEY, JSON.stringify(next)); } catch {
    return $("#presetStatus").textContent = "No se pudo guardar en este navegador.";
  }
  renderSavedPresets();
  $("#savedPreset").value = item.id;
  $("#presetStatus").textContent = `Filtro «${name}» guardado en este navegador.`;
};
$("#applyPreset").onclick = () => {
  const item = savedPresets().find((saved) => saved.id === $("#savedPreset").value);
  if (!item) return $("#presetStatus").textContent = "Seleccioná un filtro guardado.";
  applyFilters(item.filters);
  $("#presetStatus").textContent = `Filtro «${item.name}» aplicado.`;
};
$("#deletePreset").onclick = () => {
  const item = savedPresets().find((saved) => saved.id === $("#savedPreset").value);
  if (!item) return $("#presetStatus").textContent = "Seleccioná un filtro guardado.";
  if (!confirm(`¿Eliminar el filtro «${item.name}»?`)) return;
  try { localStorage.setItem(FILTER_PRESETS_KEY, JSON.stringify(savedPresets().filter((saved) => saved.id !== item.id))); } catch {
    return $("#presetStatus").textContent = "No se pudo eliminar en este navegador.";
  }
  renderSavedPresets();
  $("#presetStatus").textContent = `Filtro «${item.name}» eliminado.`;
};
document.querySelectorAll("[data-quick-filter]").forEach((button) => button.onclick = () => {
  const key = button.dataset.quickFilter;
  applyFilters({month:$("#month").value, company:key === "monte" ? companies[0] : "",
    tracking:key === "payment" ? "pago_pendiente" : key === "free" ? "libre_pendiente" : "pending_all"});
  $("#presetStatus").textContent = "Filtro rápido aplicado al mes seleccionado.";
});
$("#clearFilters").onclick = () => {
  applyFilters({month:$("#month").value});
  $("#presetStatus").textContent = "Filtros limpiados.";
};
renderSavedPresets();
function renderHolidayFilter() {
  const select = $("#holidayFilter");
  const selected = select.value;
  const month = $("#month").value;
  const holidays = state.holidays.filter(x => !month || x.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date));
  select.closest("label").hidden = $("#typeFilter").value === "ordinario";
  const years = [...new Set(holidays.map((x) => x.date.slice(0, 4)))];
  select.innerHTML = '<option value="">Todos los feriados</option>' +
    years.map((year) => `<optgroup label="${escapeHtml(year)}">${holidays
      .filter((x) => x.date.startsWith(year + "-"))
      .map((x) => `<option value="${escapeHtml(x.date)}">${escapeHtml(displayDate(x.date))} · ${escapeHtml(x.name)}</option>`)
      .join("")}</optgroup>`).join("");
  select.value = selected && selected.startsWith(month) && $("#typeFilter").value !== "ordinario" ? selected : "";
}
function renderEmployeeCard(person) {
  const pending = state.entries.filter(entry => entry.employeeId === person.id && PENDING_STATES.includes(entry.trackingState)).length;
  const initials = person.name.trim().split(/\s+/).slice(0,2).map(part => part.charAt(0).toLocaleUpperCase("es")).join("");
  return `<article class="person-card${isArchived(person) ? " is-archived" : ""}"><div class="person-card-head"><span class="person-avatar" aria-hidden="true">${escapeHtml(initials)}</span><div class="person-identity"><h4>${escapeHtml(person.name)}</h4><small>${isArchived(person) ? "Archivado" : "Activo"}</small></div></div><span class="person-pending ${pending ? "has-pending" : ""}">${pending ? pending + " pendiente" + (pending === 1 ? "" : "s") : "Sin pendientes"}</span><button type="button" class="secondary" data-profile="${escapeHtml(person.id)}" aria-label="Ver ficha de ${escapeHtml(person.name)}">Ver ficha →</button></article>`;
}

const vacationPanel = document.createElement("section");
vacationPanel.className = "panel person-general-note";
$("#personGeneralNote").after(vacationPanel);

const vacationDialog = document.createElement("dialog");
vacationDialog.setAttribute("aria-labelledby", "vacationDialogTitle");
vacationDialog.innerHTML = `
  <form class="dialog-form">
    <div class="dialog-head"><h2 id="vacationDialogTitle"></h2></div>
    <div class="form-grid">
      <label class="field">Desde <input name="from" type="date" required></label>
      <label class="field">Hasta <input name="through" type="date" required></label>
      <label class="field"><span id="vacationDaysLabel"></span>
        <input name="days" type="number" min="0" max="366" step="0.5" required>
      </label>
    </div>
    <p class="field" id="vacationError" role="alert" hidden></p>
    <div class="dialog-actions">
      <button type="button" class="secondary" data-vacation-cancel>Cancelar</button>
      <button type="submit" class="primary">Guardar</button>
    </div>
  </form>`;
document.body.append(vacationDialog);
const vacationForm = vacationDialog.querySelector("form");
let vacationEdit;

function vacationDates(item) {
  return `${displayDate(item.from)} al ${displayDate(item.through)}`;
}
function validVacationItem(item, minimum) {
  return item && validISODate(item.from) && validISODate(item.through) &&
    item.from <= item.through && Number.isFinite(item.days) &&
    item.days >= minimum && item.days <= 366 && Number.isInteger(item.days * 2);
}
function vacationUsed(period) {
  return period.taken.reduce((sum, item) => sum + item.days, 0);
}
function renderVacations(person) {
  vacationPanel.hidden = !person;
  if (!person) return;
  const periods = [...(person.vacationPeriods || [])].sort((a, b) => b.from.localeCompare(a.from));
  vacationPanel.innerHTML = `
    <div class="section-heading"><h3>Vacaciones</h3>
      <button type="button" class="secondary" data-vacation-action="new-period">Agregar período</button>
    </div>
    ${periods.length ? periods.map((period) => `
      <article class="profile-record" data-vacation-period="${escapeHtml(period.id)}">
        <h4>${vacationDates(period)}</h4>
        <p>Días asignados: <strong>${period.days}</strong> · Disfrutados: <strong>${vacationUsed(period)}</strong> · Saldo: <strong>${period.days - vacationUsed(period)}</strong></p>
        <div class="section-actions">
          <button type="button" class="link" data-vacation-action="edit-period">Editar período</button>
          <button type="button" class="link" data-vacation-action="new-taken">Registrar días disfrutados</button>
          ${period.taken.length ? "" : '<button type="button" class="link" data-vacation-action="delete-period">Eliminar período</button>'}
        </div>
        ${period.taken.length ? `<ul>${[...period.taken].sort((a,b) => b.from.localeCompare(a.from)).map((item) => `
          <li data-vacation-taken="${escapeHtml(item.id)}">
            ${vacationDates(item)} · ${item.days} día(s)
            <button type="button" class="link" data-vacation-action="edit-taken">Editar</button>
            <button type="button" class="link" data-vacation-action="delete-taken">Eliminar</button>
          </li>`).join("")}</ul>` : ""}
      </article>`).join("") : '<p class="empty">Todavía no hay períodos de vacaciones registrados.</p>'}`;
}

vacationPanel.addEventListener("click", (event) => {
  const button = event.target.closest("[data-vacation-action]");
  if (!button) return;
  const person = state.employees.find((item) => item.id === activePersonId);
  if (!person) return;
  const action = button.dataset.vacationAction;
  const periods = person.vacationPeriods || [];
  const period = periods.find((item) => item.id === button.closest("[data-vacation-period]")?.dataset.vacationPeriod);
  const taken = period?.taken.find((item) => item.id === button.closest("[data-vacation-taken]")?.dataset.vacationTaken);
  if (action.startsWith("delete")) {
    if (!confirm(taken ? "¿Eliminar estos días disfrutados?" : "¿Eliminar este período de vacaciones?")) return;
    if (taken) period.taken = period.taken.filter((item) => item.id !== taken.id);
    else person.vacationPeriods = periods.filter((item) => item.id !== period.id);
    save({confirmation: "Vacaciones actualizadas"});
    return;
  }
  const isTaken = action.endsWith("taken");
  const item = isTaken ? taken : period;
  vacationEdit = {personId: person.id, periodId: period?.id, takenId: taken?.id, isTaken,
    revision: window.jornadasCloud?.revisionToken?.()};
  vacationForm.reset();
  $("#vacationError").hidden = true;
  $("#vacationDialogTitle").textContent = isTaken ? "Días de vacaciones disfrutados" : "Período de vacaciones";
  $("#vacationDaysLabel").textContent = isTaken ? "Días a descontar" : "Días asignados";
  vacationForm.elements.days.min = isTaken ? "0.5" : "0";
  if (item) for (const key of ["from", "through", "days"]) vacationForm.elements[key].value = item[key];
  vacationDialog.showModal();
});
vacationForm.querySelector("[data-vacation-cancel]").onclick = () => vacationDialog.close();
vacationForm.onsubmit = (event) => {
  event.preventDefault();
  if (!formIsCurrent(vacationEdit.revision)) return;
  const person = state.employees.find((item) => item.id === vacationEdit.personId);
  if (!person) return;
  const periods = person.vacationPeriods || [];
  const period = periods.find((item) => item.id === vacationEdit.periodId);
  const fields = vacationForm.elements;
  const item = {from: fields.from.value, through: fields.through.value, days: fields.days.valueAsNumber};
  const error = $("#vacationError");
  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }
  if (!validVacationItem(item, vacationEdit.isTaken ? 0.5 : 0))
    return showError("Revisá el orden de las fechas y la cantidad de días.");
  if (vacationEdit.isTaken) {
    if (!period) return;
    const otherTaken = period.taken.filter((entry) => entry.id !== vacationEdit.takenId);
    if (item.days + vacationUsed({taken: otherTaken}) > period.days)
      return showError("La cantidad supera el saldo disponible de este período.");
    period.taken = [...otherTaken, {...item, id: vacationEdit.takenId || id()}];
  } else {
    if (periods.some((entry) => entry.id !== period?.id && entry.from <= item.through && item.from <= entry.through))
      return showError("Estas fechas se superponen con otro período.");
    if (period && item.days < vacationUsed(period))
      return showError("Ya hay más días disfrutados que los días asignados que ingresaste.");
    person.vacationPeriods = [...periods.filter((entry) => entry.id !== period?.id),
      {...item, id: period?.id || id(), taken: period?.taken || []}];
  }
  if (save({confirmation: "Vacaciones actualizadas"}) !== false) vacationDialog.close();
};

function renderPersonProfile() {
  const person = state.employees.find((item) => item.id === activePersonId);
  $("#downloadPerson").disabled = $("#printPerson").disabled = !person;
  renderVacations(person);
  $("#personProfileActions").innerHTML = person ? `${isArchived(person) ? "" : `<button type="button" class="primary" data-new-for-employee="${escapeHtml(person.id)}">+ Registrar día</button>`}<button type="button" class="secondary" data-edit-employee="${escapeHtml(person.id)}">Editar colaborador</button>${person.adminNote ? "" : `<button type="button" class="secondary" data-edit-notes-profile>Agregar notas</button>`}<button type="button" class="link${isArchived(person) ? "" : " danger"}" data-remove-employee="${escapeHtml(person.id)}">${isArchived(person) ? "Reactivar" : "Registrar salida"}</button>` : "";
  $("#personGeneralNote").hidden = !person?.adminNote;
  $("#personGeneralNoteText").textContent = person?.adminNote || "";
  if (!person) {
    $("#personTitle").textContent = "Elegí un colaborador";
    $("#personCompany").textContent = "";
    $("#personSummary").innerHTML = "";
    $("#personRecords").innerHTML = '<p class="empty">Abrí una ficha desde la lista de colaboradores.</p>';
    $("#personYear").innerHTML = '<option value="">Todos los años</option>';
    return;
  }
  const records = state.entries.filter((entry) => entry.employeeId === person.id);
  const selected = $("#personYear").value;
  const years = [...new Set(records.map((entry) => entry.date.slice(0, 4)))].sort((a,b) => b.localeCompare(a));
  $("#personYear").innerHTML = '<option value="">Todos los años</option>' +
    years.map((year) => `<option value="${escapeHtml(year)}">${escapeHtml(year)}</option>`).join("");
  $("#personYear").value = years.includes(selected) ? selected : "";
  const visible = records.filter((entry) => !$("#personYear").value || entry.date.startsWith($("#personYear").value))
    .sort((a, b) => b.date.localeCompare(a.date));
  $("#personTitle").textContent = person.name;
  $("#personCompany").textContent = person.company + (person.startDate ? " · Ingreso: " + displayDate(person.startDate) : "") + (person.endDate ? " · Salida: " + displayDate(person.endDate) : "") + (isArchived(person) ? " · Archivado" : " · Activo") + (person.exitReason ? " · " + person.exitReason : "");
  const totals = [
    ["Registros", visible.length],
    ["Pago pendiente", visible.filter((entry) => entry.trackingState === "pago_pendiente").length],
    ["Libres pendientes", visible.filter((entry) => entry.trackingState === "libre_pendiente").length],
    ["Pagados", visible.filter((entry) => entry.trackingState === "pagado").length],
    ["Libres disfrutados", visible.filter((entry) => entry.trackingState === "libre_disfrutado").length],
  ];
  $("#personSummary").innerHTML = totals.map(([label, count]) =>
    `<div class="profile-stat"><span>${escapeHtml(label)}</span><strong>${count}</strong></div>`).join("");
  const holidays = new Map(state.holidays.map((holiday) => [holiday.date, holiday.name]));
  $("#personRecords").innerHTML = visible.length ? visible.map((entry) => `
    <article class="profile-record">
      <div><time datetime="${escapeHtml(entry.date)}">${escapeHtml(displayDate(entry.date))}</time><h3>${escapeHtml(holidays.get(entry.date) || (entry.type === "feriado" ? "Feriado registrado" : "Día ordinario"))}</h3>
      <span class="tracking tracking-${escapeHtml(entry.trackingState || "no_aplica")}"><span class="tracking-dot" aria-hidden="true"></span>${escapeHtml(TRACKING[entry.trackingState] || TRACKING.no_aplica)}</span>
      ${entry.paidAt ? `<p>Pagado: ${escapeHtml(displayDate(entry.paidAt))}</p>` : ""}
      ${entry.compensatoryDate ? `<p>Día libre disfrutado: ${escapeHtml(displayDate(entry.compensatoryDate))}</p>` : ""}
      ${entry.note ? `<p class="profile-note">${escapeHtml(entry.note)}</p>` : ""}</div>
      <button type="button" class="secondary" data-edit="${escapeHtml(entry.id)}"${isClosed(entry.date) ? ' disabled title="Período cerrado"' : ""}>Editar</button>
    </article>`).join("") : '<p class="empty">No hay registros para este año.</p>';
}
$("#personYear").addEventListener("change", renderPersonProfile);
$("#downloadPerson").onclick = () => {
  const person = state.employees.find((item) => item.id === activePersonId);
  if (!person) return;
  const year = $("#personYear").value;
  const names = new Map(state.holidays.map((holiday) => [holiday.date, holiday.name]));
  const records = state.entries.filter((entry) => entry.employeeId === person.id && (!year || entry.date.startsWith(year)))
    .sort((a,b) => a.date.localeCompare(b.date));
  const headings = ["Fecha", "Feriado / día", "Empresa", "Tipo de día", "Estado", "Fecha de pago", "Día libre disfrutado", "Comentarios"];
  const rows = records.map((entry) => [
    entry.date, names.get(entry.date) || (entry.type === "feriado" ? "Feriado registrado" : "Día ordinario"),
    person.company, entry.type === "feriado" ? "Feriado" : "Ordinario",
    TRACKING[entry.trackingState] || TRACKING.no_aplica, entry.paidAt || "", entry.compensatoryDate || "", entry.note || "",
  ]);
  try {
    download(`ficha-${normalize(person.name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}-${year || "todos-los-anos"}.xlsx`,
      window.makeReportWorkbook({title:"Ficha de " + person.name,
        period:year ? "Año " + year : "Todos los años", company:person.company,
        headings, rows}), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    $("#personDownloadStatus").textContent = "Ficha Excel preparada para descargar.";
  } catch {
    $("#personDownloadStatus").textContent = "No se pudo preparar la ficha. Volvé a cargar la página.";
  }
};
$("#printPerson").onclick = () => {
  if (!state.employees.some((item) => item.id === activePersonId)) return;
  document.body.dataset.printProfile = "true";
  window.print();
};
window.addEventListener("afterprint", () => { delete document.body.dataset.printProfile; });
function openPersonProfile(personId) {
  if (!state.employees.some((person) => person.id === personId)) return;
  activePersonId = personId;
  $("#personYear").value = "";
  renderPersonProfile();
  if (location.hash !== "#ficha") history.pushState(null, "", "#ficha");
  showView("ficha");
}
function renderHistory() {
  const search = normalize($("#historySearch").value.trim());
  const type = $("#historyType").value;
  const events = [...(Array.isArray(state.history) ? state.history : [])]
    .filter((event) => (!type || event.entity === type) &&
      (!search || normalize([event.title, event.actor, event.before, event.after].join(" ")).includes(search)))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  $("#historyCount").textContent = `${events.length} movimiento${events.length === 1 ? "" : "s"}`;
  let previousDay = "";
  $("#historyList").innerHTML = events.length ? events.map((event) => {
    const date = new Date(event.at);
    const validDate = !Number.isNaN(date.valueOf());
    const day = validDate ? new Intl.DateTimeFormat("es-CR", {dateStyle: "long", timeZone: "America/Costa_Rica"}).format(date) : "Fecha desconocida";
    const time = validDate ? new Intl.DateTimeFormat("es-CR", {timeStyle: "short", timeZone: "America/Costa_Rica"}).format(date) : "";
    const heading = day !== previousDay ? `<h3 class="history-day">${escapeHtml(day)}</h3>` : "";
    previousDay = day;
    const kind = {registro: "Registro", feriado: "Feriado", colaborador: "Colaborador", respaldo: "Importación", cierre: "Cierre mensual"}[event.entity] || "Cambio";
    return `${heading}<article class="history-item">
      <div class="history-top"><span class="history-kind history-kind-${escapeHtml(event.entity)}">${escapeHtml(kind)}</span><span class="history-time">${escapeHtml(time)}</span></div>
      <h4>${escapeHtml(event.action)} · ${escapeHtml(event.title)}</h4>
      <p class="history-actor">${escapeHtml(event.actor || "Este dispositivo")}${event.company ? " · " + escapeHtml(event.company) : ""}</p>
      ${event.before || event.after ? `<div class="history-diff">
        ${event.before ? `<div><span>ANTES</span><p>${escapeHtml(event.before)}</p></div>` : ""}
        ${event.after ? `<div><span>DESPUÉS</span><p>${escapeHtml(event.after)}</p></div>` : ""}
      </div>` : ""}
    </article>`;
  }).join("") : '<p class="history-empty">Todavía no hay movimientos para mostrar con estos filtros. Los cambios nuevos aparecerán aquí.</p>';
}
$("#historySearch").addEventListener("input", renderHistory);
$("#historyType").addEventListener("change", renderHistory);
function renderTasks(month) {
  const pending = state.entries.filter((entry) => entry.date.startsWith(month) && PENDING_STATES.includes(entry.trackingState))
    .sort((a,b) => a.date.localeCompare(b.date) || (employee(a)?.name || "").localeCompare(employee(b)?.name || "", "es"));
  const today = localToday();
  const due = state.holidays.filter((holiday) => holiday.date.startsWith(month) && holiday.date <= today)
    .sort((a,b) => a.date.localeCompare(b.date))
    .map((holiday) => {
      const recorded = new Set(state.entries.filter((entry) => entry.date === holiday.date).map((entry) => entry.employeeId));
      return {holiday, missing:state.employees.filter((person) => personEmployedOn(person, holiday.date) && !recorded.has(person.id)).length};
    }).filter((item) => item.missing);
  const rows = [
    ...pending.map((entry) => `<div class="task-row"><div><strong>${escapeHtml(TRACKING[entry.trackingState])}</strong><small>${escapeHtml(employee(entry)?.name || "Colaborador eliminado")} · ${escapeHtml(displayDate(entry.date))}</small></div><button type="button" class="secondary" data-task-edit="${escapeHtml(entry.id)}" ${isClosed(entry.date) ? 'disabled title="Período cerrado"' : ""}>Revisar</button></div>`),
    ...due.map(({holiday,missing}) => `<div class="task-row"><div><strong>${escapeHtml(holiday.name)} · ${missing} sin registro</strong><small>${escapeHtml(displayDate(holiday.date))} · Revisá quién falta</small></div><button type="button" class="secondary" data-task-date="${escapeHtml(holiday.date)}">Ver feriado</button></div>`)
  ];
  const total = rows.length;
  const countText = total + (total === 1 ? " asunto" : " asuntos");
  $("#taskCount").textContent = countText;
  $("#homeTaskCount").textContent = String(total);
  $("#homeActivePeople").textContent = String(state.employees.filter(person=>!isArchived(person)&&personEmployedOn(person,today)).length);
  $("#homeMonth").value=month;
  $("#homeTaskPeriod").textContent = "Pagos, días libres y feriados sin completar";
  $("#taskIntro").textContent = `${pending.length} registro${pending.length === 1 ? "" : "s"} pendiente${pending.length === 1 ? "" : "s"} · ${due.length} feriado${due.length === 1 ? "" : "s"} con personas sin registrar`;
  $("#taskList").innerHTML = total ? rows.join("") : '<p class="task-empty">No hay asuntos por resolver en este mes.</p>';
  $("#homeTaskList").innerHTML = total ? rows.slice(0, 3).join("") : '<p class="task-empty">Todo está al día para este mes.</p>';
  $("#homeTaskMore").hidden = total <= 3;
  $("#homeTaskList").closest(".home-urgent").classList.toggle("has-urgent", total > 0);
  window.renderUnifiedHomeTasks?.(month, rows, total);
}
document.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-task-edit]");
  const day = event.target.closest("[data-task-date]");
  if (edit) { const entry = state.entries.find((item) => item.id === edit.dataset.taskEdit); if (entry) openEntry(entry); }
  if (day) openCalendarDay(day.dataset.taskDate);
});
function render() {
  const month = $("#month").value,
    period = state.entries.filter((x) => !month || x.date.startsWith(month));
  renderPeriodLock();
  renderTasks(month);
  $("#controlMonth").value = month;
  renderHolidayFilter();
  for (const [elementId, value] of [
    ["pending", "pendiente"],
    ["freePending", "libre_pendiente"],
    ["freeEnjoyed", "libre_disfrutado"],
    ["enjoyed", "disfrutado"],
    ["paymentPending", "pago_pendiente"],
    ["paid", "pagado"],
  ])
    $(`#${elementId}`).textContent = period.filter(
      (x) => x.trackingState === value,
    ).length;
  const rows = filters();
  const selectable = new Set(rows.filter((entry) => !isClosed(entry.date)).map((entry) => entry.id));
  for (const selected of selectedRecords) if (!selectable.has(selected)) selectedRecords.delete(selected);
  $("#resultCount").textContent =
    `${rows.length} registro${rows.length === 1 ? "" : "s"}`;
  $("#empty").hidden = rows.length > 0;
  $("#rows").innerHTML = rows
    .map(
      (x) =>
        `<tr><td class="record-select-cell" data-label="Seleccionar"><input type="checkbox" data-select-record="${escapeHtml(x.id)}" aria-label="Seleccionar registro de ${escapeHtml(employee(x)?.name || "colaborador")} del ${escapeHtml(displayDate(x.date))}"${selectedRecords.has(x.id) ? " checked" : ""}${isClosed(x.date) ? " disabled" : ""} /></td><td data-label="Fecha">${escapeHtml(displayDate(x.date))}</td><td data-label="Colaborador">${escapeHtml(employee(x)?.name || "Colaborador eliminado")}</td><td data-label="Empresa">${escapeHtml(employee(x)?.company || "—")}</td><td data-label="Tipo"><span class="pill ${x.type === "feriado" ? "feriado" : ""}">${x.type === "feriado" ? "Feriado" : "Ordinario"}</span></td><td data-label="Estado"><span class="tracking tracking-${escapeHtml(x.trackingState || "no_aplica")}"><span class="tracking-dot" aria-hidden="true"></span>${escapeHtml(TRACKING[x.trackingState] || TRACKING.no_aplica)}</span>${x.paidAt ? `<small class="status-date">Pago: ${escapeHtml(displayDate(x.paidAt))}</small>` : ""}${x.compensatoryDate ? `<small class="status-date">Día libre: ${escapeHtml(displayDate(x.compensatoryDate))}</small>` : ""}</td><td data-label="Comentarios">${escapeHtml(x.note) || '<span class="muted">—</span>'}</td><td data-label="Acciones"><div class="actions"><button class="link" data-edit="${escapeHtml(x.id)}"${isClosed(x.date) ? " disabled title=\"Período cerrado\"" : ""}>Editar</button><button class="link danger" data-delete="${escapeHtml(x.id)}"${isClosed(x.date) ? " disabled title=\"Período cerrado\"" : ""}>Eliminar</button></div></td></tr>`,
    )
    .join("");
  updateRecordSelection();
  const visiblePeople = state.employees.filter((person) =>
    (!$("#teamSearch").value || normalize(person.name).includes(normalize($("#teamSearch").value))) &&
    (!teamFilter || person.company === teamFilter) &&
    (teamStatus === "archived" ? isArchived(person) : !isArchived(person)));
  const visibleEntries = state.entries.filter((entry) => visiblePeople.some((person) => person.id === entry.employeeId));
  $("#teamOverview").textContent = `${visiblePeople.length} colaborador${visiblePeople.length === 1 ? "" : "es"} ${teamStatus === "archived" ? "archivados" : "activos"} · ${visibleEntries.length} registro${visibleEntries.length === 1 ? "" : "s"} conservados`;
  $("#employees").innerHTML = companies.filter((company) => !teamFilter || company === teamFilter)
    .map((company) => {
      const members = visiblePeople.filter((person) => person.company === company)
        .sort((a, b) => a.name.localeCompare(b.name, "es"));
      return `<section class="team-group"><div class="team-header"><div><span class="team-eyebrow">EMPRESA</span><h3>${escapeHtml(company)}</h3></div><span class="team-count">${members.length} colaborador${members.length === 1 ? "" : "es"}</span></div>
        <div class="team-list">${members.length ? members.map(renderEmployeeCard).join("") : '<p class="team-empty">No hay colaboradores en esta categoría.</p>'}</div></section>`;
    }).join("");
  const salaryChoice = $("#salaryPerson"), previousSalary = salaryChoice.value;
  salaryChoice.innerHTML = '<option value="">Ingresar nombre manualmente</option>' + state.employees.filter(p => !isArchived(p)).sort((a,b)=>a.name.localeCompare(b.name,"es")).map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} · ${escapeHtml(p.company)}</option>`).join("");
  if ([...salaryChoice.options].some(o=>o.value===previousSalary)) salaryChoice.value=previousSalary;
  renderHolidays();
  renderEntryEmployeeOptions($("#entryForm").elements.date.value || localToday(), $("#entryForm").elements.employeeId.value);
  renderCalendar();
  renderMatrix();
  renderPending();
  renderReports();
  renderHistory();
  renderPersonProfile();
}
function renderHolidays() {
  const year = $("#holidayYear").value;
  const matches = state.holidays
    .filter((holiday) => holiday.date.startsWith(year + "-"))
    .sort((a, b) => a.date.localeCompare(b.date));
  const linked = state.entries.filter((entry) => matches.some((holiday) => holiday.date === entry.date));
  $("#holidaySummary").textContent = `${matches.length} feriado${matches.length === 1 ? "" : "s"} · ${linked.length} registro${linked.length === 1 ? "" : "s"} asociado${linked.length === 1 ? "" : "s"}`;
  $("#holidays").innerHTML = matches.length ? matches.map((holiday) => {
    const date = new Date(holiday.date + "T12:00:00Z");
    const month = new Intl.DateTimeFormat("es-CR", {month: "short", timeZone: "UTC"}).format(date).replace(".", "").toLocaleUpperCase("es");
    const weekday = new Intl.DateTimeFormat("es-CR", {weekday: "long", timeZone: "UTC"}).format(date);
    const records = state.entries.filter((entry) => entry.date === holiday.date);
    const pending = records.filter((entry) => PENDING_STATES.includes(entry.trackingState)).length;
    return `<article class="holiday-card">
      <div class="holiday-card-main">
        <time class="holiday-date" datetime="${escapeHtml(holiday.date)}"><span>${escapeHtml(month)}</span><strong>${escapeHtml(holiday.date.slice(8, 10))}</strong></time>
        <div class="holiday-details"><span class="holiday-eyebrow">${escapeHtml(weekday)} · ${escapeHtml(year)}</span><h3>${escapeHtml(holiday.name)}</h3>
          <div class="holiday-meta"><span>${records.length} registro${records.length === 1 ? "" : "s"}</span>${pending ? `<span class="holiday-pending">${pending} pendiente${pending === 1 ? "" : "s"}</span>` : ""}</div>
        </div>
      </div>
      <div class="holiday-actions"><button type="button" class="secondary" data-calendar-date="${escapeHtml(holiday.date)}" aria-label="Ver detalle de ${escapeHtml(holiday.name)}">Ver detalle</button><button type="button" class="secondary holiday-bulk-button" data-bulk-holiday="${escapeHtml(holiday.date)}"${isClosed(holiday.date) ? " disabled title=\"Período cerrado\"" : ""} aria-label="Registrar colaboradores para ${escapeHtml(holiday.name)}">Registrar colaboradores</button><button type="button" class="link" data-edit-holiday="${escapeHtml(holiday.id)}"${isClosed(holiday.date) ? " disabled title=\"Período cerrado\"" : ""} aria-label="Editar ${escapeHtml(holiday.name)}">Editar</button><button type="button" class="link danger" data-delete-holiday="${escapeHtml(holiday.id)}"${isClosed(holiday.date) ? " disabled title=\"Período cerrado\"" : ""} aria-label="Eliminar ${escapeHtml(holiday.name)}">Eliminar</button></div>
    </article>`;
  }).join("") : '<p class="empty holiday-empty">No hay feriados registrados para este año. Agregá el primero con el botón de arriba.</p>';
}
function isCompensation(entry){
  return entry.trackingState==="libre_disfrutado" && validISODate(entry.compensatoryDate);
}
function compensationOrigin(entry){
  const holiday=state.holidays.find(h=>h.date===entry.date);
  return (holiday?.name ? holiday.name+" · " : entry.type==="feriado"?"Feriado del ":"Día trabajado del ")+displayDate(entry.date);
}
function calendarPreviewEntries(month){
  const companySelect=$("#calendarCompany"), personSelect=$("#calendarPerson"), trackingSelect=$("#calendarTracking");
  const company=companySelect.value;
  const companyOptions='<option value="">Todas las empresas</option>'+companies.map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
  if(companySelect.dataset.options!==companyOptions){companySelect.innerHTML=companyOptions;companySelect.dataset.options=companyOptions;companySelect.value=company;}
  const previousPerson=personSelect.value;
  const people=state.employees.filter(person=>!companySelect.value||person.company===companySelect.value).sort((a,b)=>a.name.localeCompare(b.name,"es"));
  const personOptions='<option value="">Todos los colaboradores</option>'+people.map(person=>`<option value="${escapeHtml(person.id)}">${escapeHtml(person.name)}${isArchived(person)?" (archivado)":""}</option>`).join("");
  if(personSelect.dataset.options!==personOptions){personSelect.innerHTML=personOptions;personSelect.dataset.options=personOptions;if(people.some(p=>p.id===previousPerson))personSelect.value=previousPerson;}
  if(!trackingSelect.dataset.ready){trackingSelect.innerHTML='<option value="">Todos los estados</option>'+Object.entries(TRACKING).map(([key,name])=>`<option value="${escapeHtml(key)}">${escapeHtml(name)}</option>`).join("");trackingSelect.dataset.ready="1";}
  const matches=entry=>(!companySelect.value||employee(entry)?.company===companySelect.value)&&(!personSelect.value||entry.employeeId===personSelect.value)&&(!trackingSelect.value||(entry.trackingState||"no_aplica")===trackingSelect.value);
  const entries=state.entries.filter(entry=>entry.date.startsWith(month)&&matches(entry));
  // El día compensatorio es una vista del registro original, no un registro adicional.
  const compensations=state.entries.filter(entry=>isCompensation(entry)&&entry.compensatoryDate.startsWith(month)&&matches(entry)).sort((a,b)=>a.compensatoryDate.localeCompare(b.compensatoryDate)||(employee(a)?.name||"").localeCompare(employee(b)?.name||"","es"));
  const active=Boolean(companySelect.value||personSelect.value||trackingSelect.value);
  $("#calendarClear").disabled=!active;
  $("#calendarFilterCount").textContent=entries.length+" registro"+(entries.length===1?"":"s")+" del período · "+compensations.length+" día"+(compensations.length===1?" libre compensatorio":"s libres compensatorios")+(active?" · Al abrir la fecha se muestran todos los colaboradores.":" · Los días libres se muestran en su fecha de disfrute.");
  return {entries,compensations};
}
function renderCalendar() {
  const month = $("#month").value;
  if (!/^\d{4}-\d{2}$/.test(month)) return;
  const {entries:preview,compensations}=calendarPreviewEntries(month);
  const [year, number] = month.split("-").map(Number);
  const calendarYears = [...new Set([
    ...Array.from({length:81}, (_,i)=>2020+i),
    ...state.holidays.map(h=>Number(h.date.slice(0,4))),
    ...state.entries.map(e=>Number(e.date.slice(0,4))),
    ...state.entries.filter(isCompensation).map(e=>Number(e.compensatoryDate.slice(0,4))),
    year
  ])].filter(y=>Number.isInteger(y)&&y>=1000&&y<=9999).sort((x,y)=>x-y);
  const yearSelect=$("#calendarYear"), yearSignature=calendarYears.join(",");
  if(yearSelect.dataset.years!==yearSignature){
    yearSelect.innerHTML=calendarYears.map(y=>`<option value="${y}">${y}</option>`).join("");
    yearSelect.dataset.years=yearSignature;
  }
  yearSelect.value=String(year);
  $("#calendarMonth").value=String(number).padStart(2,"0");
  $("#calendarToday").disabled=month===localToday().slice(0,7);
  const start = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  $("#calendarTitle").textContent = new Intl.DateTimeFormat("es-CR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, number - 1, 1)));
  const labels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const cells = labels.map((day) => `<div class="calendar-weekday">${day}</div>`);
  for (let i = 0; i < start; i++) cells.push('<div class="calendar-blank" aria-hidden="true"></div>');
  for (let day = 1; day <= length; day++) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    const holiday = state.holidays.find((x) => x.date === date)?.name;
    const entries = preview.filter((x) => x.date === date);
    const visibleEntries = entries.slice(0, 3);
    const entryList = visibleEntries.length
      ? `<div class="day-entries">${visibleEntries.map((entry) => {
          const person = employee(entry);
          const label = `${person?.name || "Colaborador eliminado"} · ${isCompensation(entry) ? "Día libre: "+displayDate(entry.compensatoryDate) : TRACKING[entry.trackingState] || TRACKING.no_aplica}`;
          return `<span class="day-entry tracking-${escapeHtml(entry.trackingState || "no_aplica")}" title="${escapeHtml(label)}"><span class="tracking-dot" aria-hidden="true"></span><span class="day-entry-copy"><span class="day-entry-text">${escapeHtml(isCompensation(entry)?(person?.name||"Colaborador eliminado"):label)}</span>${isCompensation(entry)?`<span class="day-origin-note">Libre: ${escapeHtml(displayDate(entry.compensatoryDate))}</span>`:""}</span></span>`;
        }).join("")}${entries.length > visibleEntries.length ? `<span class="day-more">+${entries.length - visibleEntries.length} más</span>` : ""}</div>`
      : "";
    const dayCompensations=compensations.filter(entry=>entry.compensatoryDate===date);
    const visibleCompensations=dayCompensations.slice(0,3);
    const compensationList=dayCompensations.length ? `<div class="day-compensations"><span class="day-compensation-heading"><span aria-hidden="true">✓</span> ${dayCompensations.length===1?"Día libre disfrutado":dayCompensations.length+" días libres disfrutados"}</span>${visibleCompensations.map(entry=>`<span class="day-compensation-item" title="${escapeHtml((employee(entry)?.name||"Colaborador eliminado")+" · "+compensationOrigin(entry))}"><strong>${escapeHtml(employee(entry)?.name||"Colaborador eliminado")}</strong><small>Por ${escapeHtml(compensationOrigin(entry))}</small></span>`).join("")}${dayCompensations.length>visibleCompensations.length?`<span class="day-compensation-more">+${dayCompensations.length-visibleCompensations.length} más</span>`:""}<span class="day-compensation-mobile">${dayCompensations.length} libre${dayCompensations.length!==1?"s":""}</span></div>`:"";
    cells.push(`<button type="button" class="calendar-day${dayCompensations.length?" has-compensation":""}${holiday ? " is-holiday" : ""}" data-calendar-date="${date}" aria-label="${day} de ${escapeHtml($("#calendarTitle").textContent)}: ${entries.length} registros${holiday ? `, ${escapeHtml(holiday)}` : ""}${dayCompensations.length ? `, ${dayCompensations.length} día(s) libre(s) disfrutado(s)` : ""}"><span class="day-number">${day}</span>${holiday ? `<small class="day-holiday">${escapeHtml(holiday)}</small>` : ""}${entryList}${compensationList}${entries.length ? `<span class="day-count">${entries.length} registro${entries.length === 1 ? "" : "s"}</span>` : ""}</button>`);
  }
  $("#calendarGrid").innerHTML = cells.join("");
}
function renderCalendarDayList() {
  const dialog = $("#calendarDayDialog");
  const date = dialog.dataset.date;
  const filter = dialog.dataset.filter || "todos";
  const compensationEntries=state.entries.filter(entry=>isCompensation(entry)&&entry.compensatoryDate===date).sort((a,b)=>(employee(a)?.name||"").localeCompare(employee(b)?.name||"","es")||a.date.localeCompare(b.date));
  const compensationPanel=$("#calendarDayCompensations");
  compensationPanel.hidden=!compensationEntries.length;
  $("#calendarDayCompensationList").innerHTML=compensationEntries.map(entry=>`<div class="calendar-compensation-row"><div><strong>${escapeHtml(employee(entry)?.name||"Colaborador eliminado")}</strong><small>${escapeHtml(employee(entry)?.company||"—")}</small><span class="calendar-compensation-origin">Compensa: ${escapeHtml(compensationOrigin(entry))}</span></div><div class="calendar-compensation-actions"><button type="button" class="secondary" data-comp-origin="${escapeHtml(entry.date)}">Ver fecha original</button>${isClosed(entry.date)?"":`<button type="button" class="secondary" data-day-edit="${escapeHtml(entry.id)}">Editar registro</button>`}</div></div>`).join("");
  const entries = state.entries.filter((entry) => entry.date === date)
    .sort((a, b) => (employee(a)?.company || "").localeCompare(employee(b)?.company || "", "es") ||
      (employee(a)?.name || "").localeCompare(employee(b)?.name || "", "es"));
  const recorded = new Set(entries.map((entry) => entry.employeeId));
  const missing = state.employees.filter((person) => personEmployedOn(person, date) && !recorded.has(person.id))
    .sort((a, b) => a.company.localeCompare(b.company, "es") || a.name.localeCompare(b.name, "es"));
  const counts = {
    todos: entries.length, trabajaron: entries.filter((entry) => WORKED_STATES.includes(entry.trackingState)).length,
    no_laboro: entries.filter((entry) => entry.trackingState === "no_laboro").length,
    pago_pendiente: entries.filter((entry) => entry.trackingState === "pago_pendiente").length,
    libre_pendiente: entries.filter((entry) => entry.trackingState === "libre_pendiente").length,
    sin_registro: missing.length,
  };
  const labels = {todos:"Todos", trabajaron:"Trabajaron", no_laboro:"No laboró",
    pago_pendiente:"Pago pendiente", libre_pendiente:"Libre pendiente", sin_registro:"Sin registro"};
  const hasDirectRecords=entries.length>0 || state.holidays.some(h=>h.date===date) || !compensationEntries.length;
  $("#calendarDaySummary").hidden=!hasDirectRecords;
  $("#calendarDayEntries").hidden=!hasDirectRecords;
  $("#calendarDaySummary").innerHTML = Object.entries(labels).map(([key, label]) =>
    `<button type="button" class="day-summary-chip${filter === key ? " active" : ""}" data-day-filter="${key}" aria-pressed="${filter === key}"><span>${escapeHtml(label)}</span><strong>${counts[key]}</strong></button>`).join("");
  const visible = entries.filter((entry) => filter === "todos" ||
    filter === "trabajaron" && WORKED_STATES.includes(entry.trackingState) ||
    filter === entry.trackingState);
  $("#calendarDayEntries").innerHTML = filter === "sin_registro"
    ? (missing.length ? missing.map((person) => `<div class="calendar-detail-row"><div class="calendar-detail-person"><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.company)} · Sin registro en esta fecha</small></div>${isClosed(date) ? "" : `<button type="button" class="secondary" data-day-new="${escapeHtml(person.id)}">Registrar</button>`}</div>`).join("")
      : '<p class="calendar-detail-empty">Todos los colaboradores tienen registro en esta fecha.</p>')
    : (visible.length ? visible.map((entry) => `<div class="calendar-detail-row">
        <div class="calendar-detail-person"><strong>${escapeHtml(employee(entry)?.name || "Colaborador eliminado")}</strong><small>${escapeHtml(employee(entry)?.company || "—")} · ${entry.type === "feriado" ? "Feriado" : "Ordinario"}</small></div>
        <span class="tracking tracking-${escapeHtml(entry.trackingState || "no_aplica")}"><span class="tracking-dot" aria-hidden="true"></span>${escapeHtml(TRACKING[entry.trackingState] || TRACKING.no_aplica)}</span>
        ${entry.paidAt ? `<p class="calendar-detail-note">Pagado: ${escapeHtml(displayDate(entry.paidAt))}</p>` : ""}
        ${entry.compensatoryDate ? `<p class="calendar-detail-note">Día libre disfrutado: ${escapeHtml(displayDate(entry.compensatoryDate))}</p>` : ""}
        ${entry.note ? `<p class="calendar-detail-note">${escapeHtml(entry.note)}</p>` : ""}
        <button type="button" class="secondary calendar-detail-edit" data-day-edit="${escapeHtml(entry.id)}"${isClosed(entry.date) ? ' disabled title="Período cerrado"' : ""} aria-label="Editar registro de ${escapeHtml(employee(entry)?.name || "colaborador")}">Editar</button>
      </div>`).join("") : '<p class="calendar-detail-empty">No hay registros en esta categoría.</p>');
}
$("#calendarDayCompensations").addEventListener("click",event=>{
  const button=event.target.closest("[data-comp-origin]");
  if(!button)return;
  $("#calendarDayDialog").close();
  openCalendarDay(button.dataset.compOrigin);
});
$("#calendarDaySummary").addEventListener("click", (event) => {
  const button = event.target.closest("[data-day-filter]");
  if (!button) return;
  $("#calendarDayDialog").dataset.filter = button.dataset.dayFilter;
  renderCalendarDayList();
});
function openCalendarDay(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const dialog = $("#calendarDayDialog");
  const holiday = state.holidays.find((item) => item.date === date);
  dialog.dataset.date = date;
  dialog.dataset.filter = holiday && !state.entries.some(e=>e.date===date) ? "sin_registro" : "todos";
  $("#calendarDayTitle").textContent = new Intl.DateTimeFormat("es-CR", {
    day:"numeric", month:"long", year:"numeric", timeZone:"UTC",
  }).format(new Date(date + "T12:00:00Z"));
  $("#calendarDayHoliday").textContent = holiday ? holiday.name : "Día sin feriado registrado";
  $("#calendarDayBulk").hidden = !holiday || isClosed(date);
  $("#calendarDayAdd").hidden = isClosed(date);
  const total = state.entries.filter((entry) => entry.date === date).length;
  const compensations=state.entries.filter(entry=>isCompensation(entry)&&entry.compensatoryDate===date).length;
  $("#calendarDayCount").textContent = `${total} registro${total===1?"":"s"} directo${total===1?"":"s"}${compensations?` · ${compensations} día${compensations===1?" libre compensatorio":"s libres compensatorios"}`:""}${isClosed(date)?" · Período cerrado":""}`;
  renderCalendarDayList();
  dialog.showModal();
}
function renderMatrix() {
  const year = Number($("#matrixYear").value);
  const datesByDay = new Map(
    state.holidays.filter((x) => x.date.startsWith(`${year}-`)).map((x) => [x.date, x.name]),
  );
  for (const entry of state.entries)
    if (entry.type === "feriado" && entry.date.startsWith(`${year}-`) && !datesByDay.has(entry.date))
      datesByDay.set(entry.date, "Feriado registrado");
  const dates = [...datesByDay].sort(([a], [b]) => a.localeCompare(b));
  const company = $("#matrixCompany").value;
  const people = state.employees.filter((person) => (!company || person.company === company) &&
    (dates.some(([date]) => personEmployedOn(person, date)) || state.entries.some((entry) => entry.employeeId === person.id && entry.date.startsWith(`${year}-`))))
    .sort((a,b) => a.company.localeCompare(b.company,"es") || a.name.localeCompare(b.name,"es"));
  $("#matrixEmpty").hidden = dates.length > 0 && people.length > 0;
  $("#matrixEmpty").textContent = dates.length === 0
    ? "No hay feriados ni registros para este año."
    : "No hay colaboradores en la empresa seleccionada.";
  $("#matrixHead").innerHTML = `<tr><th>Colaborador</th>${dates.map(([date, name]) => `<th title="${escapeHtml(name)}">${escapeHtml(displayDate(date).slice(0, 5))}<small>${escapeHtml(name)}</small></th>`).join("")}</tr>`;
  $("#matrixBody").innerHTML = people.map((person) => `<tr><th scope="row"><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.company)}</small></th>${dates.map(([date]) => { const entry = state.entries.find((x) => x.employeeId === person.id && x.date === date); return `<td>${entry ? `<span class="tracking tracking-${escapeHtml(entry.trackingState)}"><span class="tracking-dot" aria-hidden="true"></span>${escapeHtml(TRACKING[entry.trackingState])}</span>` : personEmployedOn(person, date) ? '<span class="muted">—</span>' : '<span class="muted" title="Fuera del período laboral">Fuera</span>'}</td>`; }).join("")}</tr>`).join("");
}
function renderPending() {
  const entries = state.entries.filter((x) => PENDING_STATES.includes(x.trackingState)).sort((a,b) => a.date.localeCompare(b.date));
  $("#pendingCount").textContent = `${entries.length} pendiente${entries.length === 1 ? "" : "s"}`;
  $("#pendingList").innerHTML = entries.length ? entries.map((x) => `<div class="pending-item"><div><strong>${escapeHtml(employee(x)?.name || "Colaborador eliminado")}</strong><small>${escapeHtml(employee(x)?.company || "—")} · ${escapeHtml(displayDate(x.date))}</small></div><span class="tracking tracking-${escapeHtml(x.trackingState)}"><span class="tracking-dot" aria-hidden="true"></span>${escapeHtml(TRACKING[x.trackingState])}</span><button type="button" class="link" data-edit="${escapeHtml(x.id)}"${isClosed(x.date) ? " disabled title=\"Período cerrado\"" : ""}>Editar</button></div>`).join("") : '<p class="empty">No hay registros pendientes.</p>';
}
const REPORT_LABELS = {
  mensual: ["Reporte mensual", "Detalle de feriados y días laborados por mes."],
  anual: ["Reporte anual", "Detalle de feriados y días laborados del año."],
  pendientes: ["Pendientes al cierre", "Estados pendientes con fecha hasta el cierre elegido."],
};
let reportKind = "mensual";
function reportRecords() {
  const company = $("#reportCompany").value;
  const year = $("#reportYear").value;
  const month = $("#reportMonth").value;
  const cutoff = $("#reportCutoff").value;
  return state.entries
    .filter((entry) => {
      const person = employee(entry);
      if (company && person?.company !== company) return false;
      if (reportKind === "mensual") return entry.date.startsWith(year + "-" + month);
      if (reportKind === "anual") return entry.date.startsWith(year + "-");
      return !!cutoff && entry.date <= cutoff &&
        PENDING_STATES.includes(entry.trackingState);
    })
    .sort((a,b) => a.date.localeCompare(b.date) ||
      (employee(a)?.company || "").localeCompare(employee(b)?.company || "", "es") ||
      (employee(a)?.name || "").localeCompare(employee(b)?.name || "", "es"));
}
function reportPeriodText() {
  if (reportKind === "pendientes") return "Corte al " + displayDate($("#reportCutoff").value);
  if (reportKind === "anual") return "Año " + $("#reportYear").value;
  const monthName = $("#reportMonth").selectedOptions[0]?.textContent || "";
  return monthName + " de " + $("#reportYear").value;
}
function renderReports() {
  $("#reportDownloadStatus").textContent = "";
  const yearSelect = $("#reportYear");
  const selectedYear = yearSelect.value || String(new Date().getFullYear());
  const years = [...new Set([String(new Date().getFullYear()),
    ...state.holidays.map((x) => x.date.slice(0,4)),
    ...state.entries.map((x) => x.date.slice(0,4)), $("#month").value.slice(0,4)])]
    .filter((x) => /^\d{4}$/.test(x)).sort((a,b) => b.localeCompare(a));
  yearSelect.innerHTML = years.map((year) => `<option value="${year}">${year}</option>`).join("");
  yearSelect.value = years.includes(selectedYear) ? selectedYear : years[0];
  const [title, subtitle] = REPORT_LABELS[reportKind];
  $("#reportTitle").textContent = title;
  $("#reportSubtitle").textContent = subtitle;
  $("#reportMonthWrap").hidden = reportKind !== "mensual";
  $("#reportYearWrap").hidden = reportKind === "pendientes";
  $("#reportCutoffWrap").hidden = reportKind !== "pendientes";
  document.querySelectorAll("[data-report-kind]").forEach((button) =>
    button.setAttribute("aria-selected", String(button.dataset.reportKind === reportKind)));
  $("#reportPeriod").textContent = reportPeriodText() +
    " · " + ($("#reportCompany").selectedOptions[0]?.textContent || "Todas las empresas");
  const rows = reportRecords();
  const counts = [
    ["Registros", rows.length],
    ["Pendiente", rows.filter((x) => x.trackingState === "pendiente").length],
    ["Disfrutado", rows.filter((x) => x.trackingState === "disfrutado").length],
    ["Pago pendiente", rows.filter((x) => x.trackingState === "pago_pendiente").length],
    ["Pagado", rows.filter((x) => x.trackingState === "pagado").length],
    ["Libre pendiente", rows.filter((x) => x.trackingState === "libre_pendiente").length],
    ["Libre disfrutado", rows.filter((x) => x.trackingState === "libre_disfrutado").length],
  ];
  $("#reportSummary").innerHTML = counts.map(([label, count]) =>
    `<div><span>${label}</span><strong>${count}</strong></div>`).join("");
  const holidayNames = new Map(state.holidays.map((x) => [x.date, x.name]));
  $("#reportRows").innerHTML = rows.map((entry) => {
    const person = employee(entry);
    const dayName = holidayNames.get(entry.date) ||
      (entry.type === "feriado" ? "Feriado registrado" : "Día ordinario");
    return `<tr><td>${escapeHtml(displayDate(entry.date))}</td><td>${escapeHtml(dayName)}</td><td>${escapeHtml(person?.name || "Colaborador eliminado")}</td><td>${escapeHtml(person?.company || "—")}</td><td>${escapeHtml(TRACKING[entry.trackingState] || TRACKING.no_aplica)}</td><td>${escapeHtml(displayDate(entry.paidAt) || "—")}</td><td>${escapeHtml(displayDate(entry.compensatoryDate) || "—")}</td><td>${escapeHtml(entry.note || "—")}</td></tr>`;
  }).join("");
  $("#reportEmpty").hidden = rows.length > 0;
  $("#reportFootnote").textContent = reportKind === "pendientes"
    ? "Se muestran los registros pendientes de revisión, pago o día libre hasta la fecha de corte."
    : "Los estados reflejan la información actual de los registros.";
}
function renderEntryEmployeeOptions(date, preferred) {
  const select = $("#entryForm").elements.employeeId;
  const selected = preferred || select.value;
  const people = state.employees.filter((person) =>
    (personEmployedOn(person, date) && (!isArchived(person) || date < localToday())) ||
    person.id === selected && !!editing)
    .sort((a,b) => a.company.localeCompare(b.company, "es") || a.name.localeCompare(b.name, "es"));
  select.innerHTML = people.length ? people.map((person) =>
    `<option value="${escapeHtml(person.id)}">${escapeHtml(person.name)} · ${escapeHtml(person.company)}</option>`).join("")
    : '<option value="">No hay colaboradores para esta fecha</option>';
  if (people.some((person) => person.id === selected)) select.value = selected;
}
function updateEntryWarning() {
  const form = $("#entryForm");
  const match = state.entries.find((entry) => entry.employeeId === form.elements.employeeId.value &&
    entry.date === form.elements.date.value && entry.id !== editing);
  const missingPayment = form.elements.trackingState.value === "pagado" && !form.elements.paidAt.value;
  const warnings = [];
  if (match) warnings.push('Ya hay un registro para este colaborador en esta fecha. <button type="button" class="link" id="editExistingEntry">Abrir el existente</button>');
  if (missingPayment) warnings.push("Falta indicar la fecha real de pago.");
  $("#entryWarning").innerHTML = warnings.join("<br>");
  $("#entryWarning").hidden = !warnings.length;
  $("#editExistingEntry")?.addEventListener("click", () => {
    $("#entryDialog").close();
    openEntry(match);
  });
}
for (const field of ["employeeId", "date", "paidAt"]) {
  $("#entryForm").elements[field].addEventListener(field === "date" || field === "paidAt" ? "input" : "change", () => {
    if (field === "date") renderEntryEmployeeOptions($("#entryForm").elements.date.value);
    updateEntryWarning();
  });
}
function updateEntryStatusFields() {
  const status = $("#entryForm").elements.trackingState.value;
  $("#paidAtWrap").hidden = status !== "pagado";
  $("#compensatoryDateWrap").hidden = status !== "libre_disfrutado";
  $("#entryStatusHelp").textContent = {
    libre_pendiente: "Trabajó el feriado y todavía se le debe un día libre.",
    libre_disfrutado: "Trabajó el feriado y ya disfrutó su día libre. Anotá la fecha si la conocés.",
    pagado: "Trabajó el feriado y recibió el pago. Anotá la fecha si la conocés.",
    no_laboro: "No trabajó este feriado.",
  }[status] || "";
  updateEntryWarning();
}
$("#entryForm").elements.trackingState.addEventListener("change", updateEntryStatusFields);
function syncEntryGuide() {
  const status = $("#entryForm").elements.trackingState.value;
  $("#entrySituation").value = WORKED_STATES.includes(status) ? "trabajo" : status;
  $("#entryResolution").value = WORKED_STATES.includes(status) ? status : "";
  $("#entryResolutionWrap").hidden = !WORKED_STATES.includes(status);
  $("#entryResolution").required = $("#entrySituation").value === "trabajo";
}
function applyEntryGuide() {
  const worked = $("#entrySituation").value === "trabajo";
  $("#entryResolutionWrap").hidden = !worked;
  $("#entryResolution").required = worked;
  if (!worked) $("#entryResolution").value = "";
  $("#entryForm").elements.trackingState.value = worked ? $("#entryResolution").value : $("#entrySituation").value;
  updateEntryStatusFields();
}
$("#entrySituation").addEventListener("change",applyEntryGuide);
$("#entryResolution").addEventListener("change",applyEntryGuide);
$("#entryForm").elements.date.addEventListener("input",()=>{
  if (!editing) $("#entryForm").elements.type.value=state.holidays.some(h=>h.date===$("#entryForm").elements.date.value)?"feriado":"ordinario";
});
function openEntry(x, selectedDate) {
  if (!ensureOpen(x?.date, selectedDate)) return;
  if (!state.employees.length) {
    alert("Primero agregá al menos un colaborador.");
    return;
  }
  editing = x?.id || null;
  entryRevision = window.jornadasCloud?.revisionToken?.();
  const f = $("#entryForm");
  f.reset();
  f.elements.date.value = x?.date || selectedDate || localToday();
  renderEntryEmployeeOptions(f.elements.date.value, x?.employeeId);
  if (x) {
    for (const k of ["employeeId", "date", "type", "note"])
      f.elements[k].value = x[k] ?? "";
  } else f.elements.type.value = state.holidays.some(h=>h.date===f.elements.date.value) ? "feriado" : "ordinario";
  f.elements.trackingState.value = x?.trackingState || "";
  syncEntryGuide();
  f.elements.paidAt.value = x?.paidAt || "";
  f.elements.compensatoryDate.value = x?.compensatoryDate || "";
  updateEntryStatusFields();
  $("#dialogTitle").textContent = x ? "Editar registro" : "Nuevo registro";
  $("#entryDialog").showModal();
}
$("#calendarDayClose").onclick = () => $("#calendarDayDialog").close();
function closeCalendarDayFromOutside(event) {
  const dialog = $("#calendarDayDialog");
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) {
    event.preventDefault();
    dialog.close();
  }
}
$("#calendarDayDialog").addEventListener("click", closeCalendarDayFromOutside);
$("#calendarDayDialog").addEventListener("contextmenu", closeCalendarDayFromOutside);
$("#calendarDayAdd").onclick = () => {
  const date = $("#calendarDayDialog").dataset.date;
  returnToCalendarDate = date;
  $("#calendarDayDialog").close();
  openEntry(null, date);
};
$("#calendarDayBulk").onclick = () => {
  const date = $("#calendarDayDialog").dataset.date;
  $("#calendarDayDialog").close();
  openBulk(date);
};
$("#entryDialog").addEventListener("close", () => {
  if (returnToCalendarDate) {
    const date = returnToCalendarDate;
    returnToCalendarDate = null;
    openCalendarDay(date);
  }
});
const registerChoice = $("#registerChoice");
for (const selector of ["#newEntry","#newEntryFromControl","#homeRegister"]) $(selector).onclick=()=>registerChoice.showModal();
$("#closeRegisterChoice").onclick=()=>registerChoice.close();
$("#registerSingle").onclick=()=>{registerChoice.close(); const month=$("#month").value; const today=localToday(); openEntry(null,today.startsWith(month)?today:month+"-01");};
$("#registerBulk").onclick=()=>{registerChoice.close();const month=$("#month").value; const holiday=state.holidays.find(h=>h.date.startsWith(month)&&!isClosed(h.date));openBulk(holiday?.date);};
$("#bulkFromControl").onclick = () => openBulk();
$("#closeDialog").onclick = $("#cancelDialog").onclick = () =>
  $("#entryDialog").close();
$("#entryForm").onsubmit = (e) => {
  e.preventDefault();
  if (!formIsCurrent(entryRevision)) return;
  const f = e.currentTarget,
    v = Object.fromEntries(new FormData(f));
  const selectedPerson = state.employees.find((x) => x.id === v.employeeId);
  if (!selectedPerson) return alert("Seleccioná un colaborador válido.");
  const originalRecord = state.entries.find((item) => item.id === editing);
  if (!personEmployedOn(selectedPerson, v.date) &&
      !(originalRecord?.employeeId === v.employeeId && originalRecord.date === v.date))
    return alert("La fecha está fuera del período laboral de este colaborador. Revisá su fecha de ingreso o salida.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date))
    return alert("Ingresá una fecha válida.");
  if (!Object.hasOwn(TRACKING, v.trackingState))
    return alert("Seleccioná un estado válido.");
  if (v.trackingState === "pagado" && !v.paidAt &&
      !confirm("Este registro quedará como pagado sin fecha de pago. ¿Querés guardarlo así?")) return;
  if (v.paidAt && !validISODate(v.paidAt)) return alert("Revisá la fecha de pago.");
  if (v.compensatoryDate && !validISODate(v.compensatoryDate)) return alert("Revisá la fecha del día libre.");
  const original = state.entries.find((item) => item.id === editing);
  if (!ensureOpen(original?.date, v.date)) return;
  if (
    state.entries.some(
      (x) =>
        x.employeeId === v.employeeId && x.date === v.date && x.id !== editing,
    )
  )
    return alert(
      "Ese colaborador ya tiene un registro en esta fecha. Editá el existente.",
    );
  const record = {
    id: editing || id(),
    employeeId: v.employeeId,
    date: v.date,
    type: v.type,
    trackingState: v.trackingState,
    paidAt: v.trackingState === "pagado" ? v.paidAt || "" : "",
    compensatoryDate: v.trackingState === "libre_disfrutado" ? v.compensatoryDate || "" : "",
    note: v.note.trim(),
  };
  if (editing)
    state.entries = state.entries.map((x) => (x.id === editing ? record : x));
  else state.entries.push(record);
  $("#entryDialog").close();
  save({confirmation: `${selectedPerson.name} · ${displayDate(v.date)} · ${TRACKING[v.trackingState]}`});
};
let exitRevision;
function openExitDialog(person) {
  const form = $("#exitForm");
  form.reset();
  form.dataset.employeeId = person.id;
  exitRevision = window.jornadasCloud?.revisionToken?.();
  $("#exitPerson").textContent = person.name;
  const date = form.elements.lastDay;
  date.max = localToday();
  date.min = person.startDate || "";
  date.value = localToday();
  $("#exitDialog").showModal();
}
$("#cancelExit").onclick = () => $("#exitDialog").close();
$("#exitForm").onsubmit = (event) => {
  event.preventDefault();
  if (!formIsCurrent(exitRevision)) return;
  const form = event.currentTarget;
  const person = state.employees.find((item) => item.id === form.dataset.employeeId);
  if (!person || isArchived(person)) return alert("Revisá el estado actual del colaborador.");
  const endDate = form.elements.lastDay.value;
  const reason = form.elements.reason.value;
  if (!["Renuncia", "Despido", "Otro motivo"].includes(reason)) return alert("Seleccioná el motivo de salida.");
  if (!validISODate(endDate) || endDate > localToday() || (person.startDate && endDate < person.startDate))
    return alert("Revisá el último día laboral.");
  const later = state.entries.find((entry) => entry.employeeId === person.id && entry.date > endDate);
  if (later) return alert(`Hay un registro del ${displayDate(later.date)} posterior al último día laboral. Revisá la fecha antes de archivar.`);
  person.exitReason = reason;
  person.endDate = endDate;
  person.archivedAt = new Date().toISOString();
  $("#exitDialog").close();
  save({confirmation: `${person.name} · ${reason}. Expediente archivado.`});
};
function openEmployee(e) {
  editingEmployee = e?.id || null;
  employeeRevision = window.jornadasCloud?.revisionToken?.();
  const f = $("#employeeForm");
  f.reset();
  if (e) {
    f.elements.name.value = e.name;
    f.elements.company.value = e.company;
    f.elements.startDate.value = e.startDate || "";
    f.elements.endDate.value = e.endDate || "";
    f.elements.adminNote.value = e.adminNote || "";
  } else f.elements.startDate.value = localToday();
  $("#employeeDialogTitle").textContent = e
    ? "Editar colaborador"
    : "Agregar colaborador";
  $("#employeeDialog").showModal();
  f.elements.name.focus();
}
$("#addEmployee").onclick = () => openEmployee();
$("#closeEmployeeDialog").onclick = $("#cancelEmployeeDialog").onclick = () =>
  $("#employeeDialog").close();
$("#employeeForm").onsubmit = (event) => {
  event.preventDefault();
  if (!formIsCurrent(employeeRevision)) return;
  const f = event.currentTarget,
    name = f.elements.name.value.trim().replace(/\s+/g, " "),
    company = f.elements.company.value,
    startDate = f.elements.startDate.value,
    endDate = f.elements.endDate.value;
  if (startDate && !validISODate(startDate) || endDate && !validISODate(endDate)) return alert("Revisá las fechas de ingreso y salida.");
  if (startDate && endDate && endDate < startDate) return alert("La fecha de salida debe ser posterior o igual a la fecha de ingreso.");
  if (!name) return alert("Ingresá el nombre.");
  if (!companies.includes(company)) return alert("Seleccioná una empresa.");
  if (
    state.employees.some(
      (e) =>
        e.id !== editingEmployee &&
        normalize(e.name) === normalize(name) &&
        e.company === company,
    )
  )
    return alert("Ya existe ese colaborador en esa empresa.");
  if (editingEmployee) {
    const e = state.employees.find((x) => x.id === editingEmployee);
    if (!e) return alert("No se encontró el colaborador.");
    const outside = state.entries.find((entry) => entry.employeeId === e.id &&
      (startDate && entry.date < startDate || endDate && entry.date > endDate));
    if (outside) return alert(`Hay un registro del ${displayDate(outside.date)} fuera de estas fechas laborales. Corregí las fechas antes de guardar.`);
    e.name = name;
    e.company = company;
    e.startDate = startDate;
    e.endDate = endDate;
    e.adminNote = f.elements.adminNote.value.trim().slice(0, 2000);
  } else state.employees.push({ id: id(), name, company, startDate, endDate, adminNote: f.elements.adminNote.value.trim().slice(0,2000) });
  $("#employeeDialog").close();
  save({confirmation: `${name} · ${editingEmployee ? "ficha actualizada" : "colaborador agregado"}`});
};
const bulkDraft = new Map();
const bulkSelected = new Set();
function updateBulkSelectionInfo(message = "") {
  $("#bulkSelectionInfo").textContent = message || `${bulkSelected.size} colaborador(es) seleccionados. Los que ya tienen registro se editan individualmente.`;
}
let bulkDate = "";
function renderBulkRows() {
  const date = $("#bulkHoliday").value;
  const company = $("#bulkCompany").value;
  const people = state.employees.filter((person) => personEmployedOn(person, date) && (!company || person.company === company))
    .sort((a, b) => a.company.localeCompare(b.company, "es") || a.name.localeCompare(b.name, "es"));
  const registered = people.filter((person) =>
    state.entries.some((entry) => entry.date === date && entry.employeeId === person.id)).length;
  $("#bulkCount").textContent = `${people.length} colaborador${people.length === 1 ? "" : "es"} · ${registered} con registro en esta fecha`;
  $("#bulkRows").innerHTML = people.length ? people.map((person) => {
    const existing = state.entries.find((entry) => entry.date === date && entry.employeeId === person.id);
    if (!bulkDraft.has(person.id))
      bulkDraft.set(person.id, {status: existing?.trackingState || "", note: existing?.note || "",
        paidAt: existing?.paidAt || "", compensatoryDate: existing?.compensatoryDate || ""});
    const draft = bulkDraft.get(person.id);
    const shortCompany = person.company === companies[0] ? "Monte Carlo" : "Jacó Beach Onsite";
    const dateField = draft.status === "pagado"
      ? `<label class="field bulk-date">Fecha de pago (opcional)<input type="date" data-bulk-paid value="${escapeHtml(draft.paidAt)}" aria-label="Fecha de pago de ${escapeHtml(person.name)}" /></label>`
      : draft.status === "libre_disfrutado"
      ? `<label class="field bulk-date">Día libre disfrutado (opcional)<input type="date" data-bulk-free value="${escapeHtml(draft.compensatoryDate)}" aria-label="Día libre de ${escapeHtml(person.name)}" /></label>` : "";
    return `<div class="bulk-row" data-bulk-person="${escapeHtml(person.id)}">
      <div class="bulk-person"><label><input type="checkbox" data-bulk-select aria-label="Seleccionar a ${escapeHtml(person.name)}"${bulkSelected.has(person.id) ? " checked" : ""}${existing ? " disabled" : ""} /> <strong>${escapeHtml(person.name)}</strong></label><small>${escapeHtml(shortCompany)}${existing ? " · Ya registrado" : ""}</small></div>
      <label class="field">Estado
        <select data-bulk-state aria-label="Estado de ${escapeHtml(person.name)}">
          <option value="">Sin registrar / no cambiar</option>
          ${Object.entries(TRACKING).map(([value, label]) => `<option value="${value}"${draft.status === value ? " selected" : ""}>${escapeHtml(label)}</option>`).join("")}
        </select>
      </label>
      <label class="field">Comentario
        <input data-bulk-note aria-label="Comentario de ${escapeHtml(person.name)}" maxlength="500" value="${escapeHtml(draft.note)}" placeholder="Opcional" />
      </label>
      ${dateField}
    </div>`;
  }).join("") : '<p class="empty">No hay colaboradores en esta empresa.</p>';
  updateBulkSelectionInfo();
}
function collectBulkChanges(date) {
  const changes = [];
  for (const [employeeId, draft] of bulkDraft) {
    if (!state.employees.some((person) => person.id === employeeId && personEmployedOn(person, date))) continue;
    const note = draft.note.trim();
    const existing = state.entries.find((entry) => entry.date === date && entry.employeeId === employeeId);
    if (!draft.status || !Object.hasOwn(TRACKING, draft.status)) continue;
    const paidAt = draft.status === "pagado" ? draft.paidAt || "" : "";
    const compensatoryDate = draft.status === "libre_disfrutado" ? draft.compensatoryDate || "" : "";
    if (!existing || existing.trackingState !== draft.status || (existing.note || "") !== note ||
        existing.type !== "feriado" || (existing.paidAt || "") !== paidAt ||
        (existing.compensatoryDate || "") !== compensatoryDate)
      changes.push({employeeId, existing, status: draft.status, note, paidAt, compensatoryDate});
  }
  return changes;
}
function openBulk(preferredDate) {
  if (preferredDate && !ensureOpen(preferredDate)) return;
  bulkRevision = window.jornadasCloud?.revisionToken?.();
  if (!state.employees.length) return alert("Primero agregá al menos un colaborador.");
  const holidays = state.holidays.filter((holiday) => !isClosed(holiday.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!holidays.length) return alert("No hay feriados abiertos para registrar. Reabrí el mes desde Resumen y pendientes.");
  $("#bulkHoliday").innerHTML = holidays.map((holiday) =>
    `<option value="${escapeHtml(holiday.date)}">${escapeHtml(displayDate(holiday.date))} · ${escapeHtml(holiday.name)}</option>`).join("");
  const today = new Date().toLocaleDateString("en-CA");
  const fallback = holidays.find((holiday) => holiday.date >= today)?.date || holidays[holidays.length - 1].date;
  bulkDate = holidays.some((holiday) => holiday.date === preferredDate) ? preferredDate : fallback;
  $("#bulkHoliday").value = bulkDate;
  $("#bulkCompany").value = $("#companyFilter").value || "";
  bulkDraft.clear();
  bulkSelected.clear();
  $("#bulkSharedState").value = "";
  $("#bulkSharedPaid").value = "";
  $("#bulkSharedFree").value = "";
  $("#bulkSharedState").onchange();
  renderBulkRows();
  $("#bulkDialog").showModal();
  $("#bulkHoliday").focus();
  $("#bulkDialog").scrollTop = 0;
}
$("#bulkRows").addEventListener("input", (event) => {
  const row = event.target.closest("[data-bulk-person]");
  if (!row || event.target.matches("[data-bulk-select]")) return;
  const previous = bulkDraft.get(row.dataset.bulkPerson) || {};
  bulkDraft.set(row.dataset.bulkPerson, {
    status: row.querySelector("[data-bulk-state]").value,
    note: row.querySelector("[data-bulk-note]").value,
    paidAt: row.querySelector("[data-bulk-paid]")?.value ?? previous.paidAt ?? "",
    compensatoryDate: row.querySelector("[data-bulk-free]")?.value ?? previous.compensatoryDate ?? "",
  });
});
$("#bulkRows").addEventListener("change", (event) => {
  if (event.target.matches("[data-bulk-state]")) {
    event.target.dispatchEvent(new Event("input", {bubbles: true}));
    renderBulkRows();
  }
});
$("#bulkCompany").addEventListener("change", () => { bulkSelected.clear(); renderBulkRows(); });
$("#bulkSharedState").innerHTML += Object.entries(TRACKING).map(([value, label]) =>
  `<option value="${value}">${escapeHtml(label)}</option>`).join("");
$("#bulkSharedState").onchange = () => {
  $("#bulkSharedPaidWrap").hidden = $("#bulkSharedState").value !== "pagado";
  $("#bulkSharedFreeWrap").hidden = $("#bulkSharedState").value !== "libre_disfrutado";
};
$("#bulkRows").addEventListener("change", (event) => {
  if (!event.target.matches("[data-bulk-select]")) return;
  const employeeId = event.target.closest("[data-bulk-person]").dataset.bulkPerson;
  if (event.target.checked) bulkSelected.add(employeeId); else bulkSelected.delete(employeeId);
  updateBulkSelectionInfo();
});
$("#bulkSelectAll").onclick = () => {
  $("#bulkRows").querySelectorAll("[data-bulk-select]:not(:disabled)").forEach((input) => {
    bulkSelected.add(input.closest("[data-bulk-person]").dataset.bulkPerson);
  });
  renderBulkRows();
};
$("#bulkClearSelection").onclick = () => { bulkSelected.clear(); renderBulkRows(); };
$("#bulkApplyState").onclick = () => {
  const status = $("#bulkSharedState").value;
  if (!Object.hasOwn(TRACKING, status)) return alert("Escogé el estado que querés aplicar.");
  if (!bulkSelected.size) return alert("Marcá al menos un colaborador.");
  const date = $("#bulkHoliday").value;
  if (!ensureOpen(date)) return;
  const paidAt = status === "pagado" ? $("#bulkSharedPaid").value : "";
  const compensatoryDate = status === "libre_disfrutado" ? $("#bulkSharedFree").value : "";
  if (paidAt && !validISODate(paidAt) || compensatoryDate && !validISODate(compensatoryDate))
    return alert("Revisá la fecha de pago o del día libre.");
  let applied = 0;
  for (const employeeId of bulkSelected) {
    if (state.entries.some((entry) => entry.date === date && entry.employeeId === employeeId)) continue;
    const draft = bulkDraft.get(employeeId);
    if (!draft) continue;
    bulkDraft.set(employeeId, {...draft, status, paidAt, compensatoryDate});
    applied++;
  }
  renderBulkRows();
  updateBulkSelectionInfo(`${TRACKING[status]} aplicado a ${applied} colaborador(es). Tocá «Guardar registros» para confirmar.`);
};
$("#bulkHoliday").addEventListener("change", () => {
  if (collectBulkChanges(bulkDate).length &&
      !confirm("Hay cambios sin guardar. ¿Cambiar de feriado y descartarlos?")) {
    $("#bulkHoliday").value = bulkDate;
    return;
  }
  bulkDate = $("#bulkHoliday").value;
  bulkDraft.clear();
  renderBulkRows();
});
$("#closeBulkDialog").onclick = $("#cancelBulkDialog").onclick = () => $("#bulkDialog").close();
$("#bulkDialog").addEventListener("click", (event) => {
  const box = $("#bulkDialog").getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) $("#bulkDialog").close();
});
$("#bulkForm").onsubmit = (event) => {
  event.preventDefault();
  if (!formIsCurrent(bulkRevision)) return;
  const date = $("#bulkHoliday").value;
  if (!state.holidays.some((holiday) => holiday.date === date))
    return alert("Seleccioná un feriado válido.");
  if (!ensureOpen(date)) return;
  if ([...bulkDraft.values()].some((draft) => !draft.status && draft.note.trim()))
    return alert("Hay un comentario sin estado. Escogé el estado de esa persona o borrá el comentario.");
  const changes = collectBulkChanges(date);
  if (!changes.length) return alert("No hay cambios para guardar.");
  if (changes.some((change) => change.paidAt && !validISODate(change.paidAt) ||
      change.compensatoryDate && !validISODate(change.compensatoryDate)))
    return alert("Revisá las fechas de pago o día libre.");
  const missingPayment = changes.filter((change) => change.status === "pagado" && !change.paidAt);
  if (missingPayment.length && !confirm(`${missingPayment.length} registro(s) quedarán como pagados sin fecha de pago. ¿Querés guardarlos así?`)) return;
  for (const change of changes) {
    if (change.existing) {
      change.existing.trackingState = change.status;
      change.existing.paidAt = change.paidAt;
      change.existing.compensatoryDate = change.compensatoryDate;
      change.existing.note = change.note;
      change.existing.type = "feriado";
    } else state.entries.push({
      id: id(), employeeId: change.employeeId, date, type: "feriado",
      trackingState: change.status, paidAt: change.paidAt,
      compensatoryDate: change.compensatoryDate, note: change.note,
    });
  }
  $("#month").value = date.slice(0, 7);
  $("#holidayYear").value = date.slice(0, 4);
  $("#bulkDialog").close();
  save({confirmation: `${changes.length} registro${changes.length === 1 ? "" : "s"} del ${displayDate(date)} actualizados`});
};
function openHoliday(holiday) {
  if (!ensureOpen(holiday?.date)) return;
  holidayRevision = window.jornadasCloud?.revisionToken?.();
  editingHoliday = holiday?.id || null;
  const form = $("#holidayForm");
  form.reset();
  form.elements.name.value = holiday?.name || "";
  form.elements.date.value = holiday?.date || `${$("#holidayYear").value}-01-01`;
  $("#holidayDialogTitle").textContent = holiday ? "Editar feriado" : "Agregar feriado";
  $("#holidayDialog").showModal();
  form.elements.name.focus();
}
$("#addHoliday").onclick = () => openHoliday();
$("#closeHolidayDialog").onclick = $("#cancelHolidayDialog").onclick = () => $("#holidayDialog").close();
$("#holidayForm").onsubmit = (event) => {
  event.preventDefault();
  if (!formIsCurrent(holidayRevision)) return;
  const form = event.currentTarget;
  const name = form.elements.name.value.trim().replace(/\s+/g, " ");
  const date = form.elements.date.value;
  if (!name) return alert("Escribí el nombre del feriado.");
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date)
    return alert("Seleccioná una fecha válida.");
  if (!ensureOpen(state.holidays.find((item) => item.id === editingHoliday)?.date, date)) return;
  if (state.holidays.some((x) => x.date === date && x.id !== editingHoliday))
    return alert("Ya existe un feriado en esa fecha. Editá el existente.");
  const holiday = {id: editingHoliday || id(), name, date};
  if (editingHoliday) state.holidays = state.holidays.map((x) => x.id === editingHoliday ? holiday : x);
  else state.holidays.push(holiday);
  $("#holidayYear").value = date.slice(0, 4);
  $("#holidayDialog").close();
  save({confirmation: `${name} · ${displayDate(date)} · feriado guardado`});
};
document.querySelectorAll("[data-team-status]").forEach((button) => button.onclick = () => {
  teamStatus = button.dataset.teamStatus;
  document.querySelectorAll("[data-team-status]").forEach((item) => {
    item.classList.toggle("active", item === button);
    item.setAttribute("aria-pressed", String(item === button));
  });
  render();
});
document.querySelectorAll("[data-team-filter]").forEach(
  (button) =>
    (button.onclick = () => {
      teamFilter = button.dataset.teamFilter;
      document.querySelectorAll("[data-team-filter]").forEach((b) => {
        b.classList.toggle("active", b === button);
        b.setAttribute("aria-pressed", String(b === button));
      });
      render();
    }),
);
document.addEventListener("click", (e) => {
  const edit = e.target.closest("[data-edit]"),
    calendarDate = e.target.closest("[data-calendar-date]"),
    dayEdit = e.target.closest("[data-day-edit]"),
    editHoliday = e.target.closest("[data-edit-holiday]"),
    deleteHoliday = e.target.closest("[data-delete-holiday]"),
    bulkHoliday = e.target.closest("[data-bulk-holiday]"),
    del = e.target.closest("[data-delete]"),
    remove = e.target.closest("[data-remove-employee]"),
    editEmployee = e.target.closest("[data-edit-employee]"),
    newForEmployee = e.target.closest("[data-new-for-employee]"),
    profile = e.target.closest("[data-profile]");
  if (profile) openPersonProfile(profile.dataset.profile);
  if (e.target.closest("[data-edit-notes-profile]")) $("#editPersonNotes").click();
  if (newForEmployee) {
    openEntry(null);
    if ($("#entryDialog").open) { $("#entryForm").elements.employeeId.value = newForEmployee.dataset.newForEmployee; updateEntryWarning(); }
  }
  if (editEmployee)
    openEmployee(
      state.employees.find((x) => x.id === editEmployee.dataset.editEmployee),
    );
  if (edit) openEntry(state.entries.find((x) => x.id === edit.dataset.edit));
  const dayNew=e.target.closest("[data-day-new]");
  if (dayNew) {
    const date=$("#calendarDayDialog").dataset.date;
    $("#calendarDayDialog").close(); returnToCalendarDate=date;
    openEntry(null,date);
    if($("#entryDialog").open){$("#entryForm").elements.employeeId.value=dayNew.dataset.dayNew;updateEntryWarning();}else{returnToCalendarDate=null;openCalendarDay(date);}
  }
  if (dayEdit) {
    const record = state.entries.find((x) => x.id === dayEdit.dataset.dayEdit);
    if (record) {
      returnToCalendarDate = $("#calendarDayDialog").dataset.date || record.date;
      $("#calendarDayDialog").close();
      openEntry(record);
    }
  }
  if (calendarDate) openCalendarDay(calendarDate.dataset.calendarDate);
  if (bulkHoliday) openBulk(bulkHoliday.dataset.bulkHoliday);
  if (editHoliday)
    openHoliday(state.holidays.find((x) => x.id === editHoliday.dataset.editHoliday));
  if (deleteHoliday && ensureOpen(state.holidays.find((item) => item.id === deleteHoliday.dataset.deleteHoliday)?.date) && confirm("¿Eliminar este feriado? Los registros de colaboradores en esa fecha se conservarán.")) {
    state.holidays = state.holidays.filter((x) => x.id !== deleteHoliday.dataset.deleteHoliday);
    save();
  }
  if (del && ensureOpen(state.entries.find((item) => item.id === del.dataset.delete)?.date) && confirm("¿Eliminar este registro?")) {
    state.entries = state.entries.filter((x) => x.id !== del.dataset.delete);
    save();
  }
  if (remove) {
    const x = state.employees.find((person) => person.id === remove.dataset.removeEmployee);
    if (!x) return;
    if (isArchived(x)) {
      if (!confirm(`¿Reactivar a ${x.name}? Volverá a la lista de colaboradores activos.`)) return;
      x.archivedAt = "";
      x.endDate = "";
      delete x.exitReason;
      save({confirmation: `${x.name} reactivado. Sus registros permanecen disponibles.`});
    } else {
      openExitDialog(x);
    }
  }
});
for (const s of [
  "#month",
  "#search",
  "#companyFilter",
  "#typeFilter",
  "#trackingFilter",
])
  $(s).addEventListener(s === "#search" ? "input" : "change", render);
$("#holidayFilter").addEventListener("change", () => {
  const date = $("#holidayFilter").value;
  if (date) $("#month").value = date.slice(0, 7);
  render();
});
$("#controlMonth").addEventListener("change", () => {
  const chosen = $("#controlMonth").value;
  if (!chosen) {
    $("#controlMonth").value = $("#month").value;
    return;
  }
  $("#month").value = chosen;
  render();
});
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({length: 81}, (_, i) => String(2100 - i))
  .map((year) => `<option value="${year}">${year}</option>`).join("");
for (const selector of ["#matrixYear", "#holidayYear"]) {
  $(selector).innerHTML = yearOptions;
  $(selector).value = String(Math.min(2100, Math.max(2020, currentYear)));
}
$("#matrixYear").addEventListener("change", renderMatrix);
$("#matrixCompany").addEventListener("change", renderMatrix);
$("#holidayYear").addEventListener("change", renderHolidays);
function selectCalendarPeriod(period) {
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(period))return;
  $("#month").value=period;
  $("#month").dispatchEvent(new Event("change",{bubbles:true}));
}
$("#homeMonth").addEventListener("change",()=>{const period=$("#homeMonth").value;if(period)selectCalendarPeriod(period);else $("#homeMonth").value=$("#month").value;});
for(const selector of ["#calendarCompany","#calendarPerson","#calendarTracking"]) $(selector).addEventListener("change",renderCalendar);
$("#calendarClear").onclick=()=>{for(const selector of ["#calendarCompany","#calendarPerson","#calendarTracking"]) $(selector).value="";renderCalendar();};
for(const selector of ["#calendarMonth","#calendarYear"]){
  $(selector).addEventListener("change",()=>selectCalendarPeriod($("#calendarYear").value+"-"+$("#calendarMonth").value));
}
$("#calendarToday").onclick=()=>selectCalendarPeriod(localToday().slice(0,7));
for (const [button, offset] of [["#previousMonth", -1], ["#nextMonth", 1]])
  $(button).onclick = () => {
    const [year, month] = $("#month").value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1 + offset, 1));
    selectCalendarPeriod(date.toISOString().slice(0, 7));
  };
const personnelMenu = $("#personnelMenu");
document.addEventListener("click", (event) => {
  if (personnelMenu?.open && !event.target.closest("#personnelMenu")) personnelMenu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && personnelMenu?.open) {
    personnelMenu.open = false;
    personnelMenu.querySelector("summary").focus();
    event.stopImmediatePropagation();
  }
});
$("#menuDisclosure").addEventListener("toggle", () =>
  $("#menuToggle").setAttribute("aria-label", $("#menuDisclosure").open ? "Cerrar menú" : "Abrir menú"),
);
document.addEventListener("click", (event) => {
  if ($("#menuDisclosure").open && !event.target.closest("#menuDisclosure, #sideNav"))
    $("#menuDisclosure").open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("#menuDisclosure").open) {
    $("#menuDisclosure").open = false;
    $("#menuToggle").focus();
  }
});
const views = new Set(["inicio", "resumen", "calendario", "registro", "matriz", "pendientes", "equipo", "ficha", "feriados", "reportes", "historial", "configuracion", "deducciones", "electricidad", "control"]);
function showView(view, scroll = true) {
  const selected = views.has(view) ? view : "inicio";
  document.body.dataset.view = selected;
  document.querySelectorAll("#sideNav a, #menuPanel a").forEach((item) => {
    const active = item.getAttribute("href") === `#${selected === "ficha" ? "equipo" : selected}`;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  $("#menuDisclosure").open = false;
  if (personnelMenu) personnelMenu.open = false;
  $("#menuToggle").setAttribute("aria-label", "Abrir menú");
  if (scroll) window.scrollTo({top: 0, behavior: "auto"});
}
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const view = link.getAttribute("href").slice(1);
  if (!views.has(view)) return;
  event.preventDefault();
  const summaryState = link.dataset.summaryState;
  if (summaryState && Object.hasOwn(TRACKING, summaryState)) {
    $("#trackingFilter").value = summaryState;
    $("#search").value = "";
    $("#companyFilter").value = "";
    $("#typeFilter").value = "";
    $("#holidayFilter").value = "";
    render();
  }
  if (location.hash !== `#${view}`) history.pushState(null, "", `#${view}`);
  showView(view);
  if (link.id === "homeTaskMore") requestAnimationFrame(() => {
    const panel = $("#taskList").closest(".task-panel");
    panel?.scrollIntoView({block:"start", behavior:"smooth"});
  });
});
window.addEventListener("popstate", () => showView(location.hash.slice(1)));
window.addEventListener("hashchange", () => showView(location.hash.slice(1)));
const APPEARANCE_KEY = "jaco-jornadas-apariencia";
const sizePresets = {
  pequeno: {titlePx: 32, subtitlePx: 20, bodyPx: 13},
  normal: {titlePx: 38, subtitlePx: 24, bodyPx: 16},
  grande: {titlePx: 48, subtitlePx: 28, bodyPx: 18},
  "muy-grande": {titlePx: 54, subtitlePx: 32, bodyPx: 20},
};
const fontRanges = {
  title: {min: 24, max: 64, step: 2},
  subtitle: {min: 16, max: 42, step: 2},
  body: {min: 12, max: 26, step: 1},
};
const defaultAppearance = {font: "referencia", size: "normal", theme: "marino", ...sizePresets.normal};
function fontSize(value, range, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n >= range.min && n <= range.max
    ? Math.round(n) : fallback;
}
function applyAppearance(preferences) {
  const font = ["referencia", "profesional", "clasica", "moderna", "editorial", "ejecutiva"].includes(preferences?.font) ? preferences.font : "referencia";
  const size = Object.hasOwn(sizePresets, preferences?.size) ? preferences.size : "normal";
  const theme = ["marino", "crema", "claro", "azul", "arena"].includes(preferences?.theme) ? preferences.theme : "marino";
  document.body.dataset.font = $("#fontChoice").value = font;
  document.body.dataset.textSize = $("#textSize").value = size;
  document.body.dataset.theme = $("#themeChoice").value = theme;
  for (const kind of ["title", "subtitle", "body"]) {
    const key = kind + "Px";
    const px = fontSize(preferences?.[key], fontRanges[kind], sizePresets[size][key]);
    document.body.style.setProperty("--" + kind + "-size", px + "px");
    $("#" + key).textContent = px + "px";
  }
}
function saveAppearance() {
  const preferences = {
    fontRelease: 3,
    themeRelease: 2,
    font: $("#fontChoice").value,
    size: $("#textSize").value,
    theme: $("#themeChoice").value,
    titlePx: parseInt($("#titlePx").value, 10),
    subtitlePx: parseInt($("#subtitlePx").value, 10),
    bodyPx: parseInt($("#bodyPx").value, 10),
  };
  applyAppearance(preferences);
  try {
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(preferences));
    $("#settingsStatus").textContent = "Preferencias guardadas.";
  } catch {
    $("#settingsStatus").textContent = "La apariencia se aplicó, pero no se pudo guardar en este navegador.";
  }
}
for (const selector of ["#fontChoice", "#themeChoice"])
  $(selector).addEventListener("change", saveAppearance);
$("#textSize").addEventListener("change", () => {
  applyAppearance({
    font: $("#fontChoice").value,
    theme: $("#themeChoice").value,
    size: $("#textSize").value,
    ...sizePresets[$("#textSize").value],
  });
  saveAppearance();
});
document.querySelectorAll("[data-font-stepper] button").forEach((button) => {
  button.addEventListener("click", () => {
    const kind = button.closest("[data-font-stepper]").dataset.fontStepper;
    const output = $("#" + kind + "Px");
    const range = fontRanges[kind];
    const next = Math.min(range.max, Math.max(range.min, parseInt(output.value, 10) + Number(button.dataset.step) * range.step));
    if (next === parseInt(output.value, 10)) return;
    output.textContent = next + "px";
    saveAppearance();
  });
});
$("#resetAppearance").onclick = () => {
  applyAppearance(defaultAppearance);
  saveAppearance();
  $("#settingsStatus").textContent = "Diseño recomendado restablecido.";
};
$("#configBackup").onclick = () => $("#backup").click();
renderBackups();
$("#importBackup").onclick = () => $("#importBackupFile").click();
function validISODate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}
$("#importBackupFile").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const status = $("#importStatus");
  try {
    if (file.size > 10_000_000) throw new Error("Archivo demasiado grande");
    const imported = JSON.parse(await file.text());
    if (!imported || !Array.isArray(imported.employees) || !Array.isArray(imported.entries))
      throw new Error("Formato inválido");
    const lockedDate = [...imported.entries,
      ...(Array.isArray(imported.holidays) ? imported.holidays : [])]
      .map((item) => item?.date).find((date) => typeof date === "string" && isClosed(date));
    if (lockedDate && !ensureOpen(lockedDate)) {
      status.textContent = "No se importó nada: el archivo contiene meses cerrados. Reabrí esos meses antes de importar.";
      return;
    }
    const candidate = structuredClone(state);
    const employeeMap = new Map();
    let peopleAdded = 0, holidaysAdded = 0, holidaysUpdated = 0, vacationPeriodsAdded = 0, vacationsAdded = 0;
    for (const incoming of imported.employees) {
      if (!incoming || typeof incoming !== "object") continue;
      const name = String(incoming.name || "").trim().slice(0, 120);
      const company = String(incoming.company || "").trim();
      if (!name || !companies.includes(company)) continue;
      let existing = candidate.employees.find((person) =>
        normalize(person.name) === normalize(name) && person.company === company);
      if (!existing) {
        existing = {id:id(), name, company,
          startDate: validISODate(incoming.startDate) ? incoming.startDate : "",
          endDate: validISODate(incoming.endDate) ? incoming.endDate : "",
          archivedAt: typeof incoming.archivedAt === "string" && !Number.isNaN(Date.parse(incoming.archivedAt)) ? incoming.archivedAt : ""};
        if (["Renuncia", "Despido", "Otro motivo"].includes(incoming.exitReason)) existing.exitReason = incoming.exitReason;
        existing.adminNote = String(incoming.adminNote || "").trim().slice(0,2000);
        candidate.employees.push(existing);
        peopleAdded++;
      }
      if (Array.isArray(incoming.vacationPeriods)) {
        for (const period of incoming.vacationPeriods) {
          if (!validVacationItem(period, 0) || typeof period.id !== "string" || !period.id) continue;
          const periods = existing.vacationPeriods || [];
          let current = periods.find((item) => item.id === period.id ||
            (item.from === period.from && item.through === period.through));
          if (!current) {
            if (periods.some((item) => item.from <= period.through && period.from <= item.through)) continue;
            current = {id: period.id, from: period.from, through: period.through, days: period.days, taken: []};
            existing.vacationPeriods = [...periods, current];
            vacationPeriodsAdded++;
          }
          if (!Array.isArray(period.taken)) continue;
          for (const entry of period.taken) {
            if (!validVacationItem(entry, 0.5) || typeof entry.id !== "string" || !entry.id ||
              current.taken.some((item) => item.id === entry.id ||
                (item.from === entry.from && item.through === entry.through && item.days === entry.days)) ||
              vacationUsed(current) + entry.days > current.days) continue;
            current.taken.push({id: entry.id, from: entry.from, through: entry.through, days: entry.days});
            vacationsAdded++;
          }
        }
      }
      employeeMap.set(String(incoming.id || `${company}|${name}`), existing.id);
    }
    if (Array.isArray(imported.holidays)) {
      for (const holiday of imported.holidays) {
        if (!holiday || !validISODate(holiday.date) || !String(holiday.name || "").trim()) continue;
        const name = String(holiday.name).trim().slice(0, 120);
        const existing = candidate.holidays.find((item) => item.date === holiday.date);
        if (existing) {
          if (existing.name !== name) { existing.name = name; holidaysUpdated++; }
        } else { candidate.holidays.push({id:id(), date:holiday.date, name}); holidaysAdded++; }
      }
    }
    let added = 0, updated = 0, skipped = 0;
    for (const incoming of imported.entries) {
      if (!incoming || !validISODate(incoming.date)) { skipped++; continue; }
      const mappedEmployeeId = employeeMap.get(String(incoming.employeeId));
      if (!mappedEmployeeId) { skipped++; continue; }
      const record = {
        id:id(), employeeId:mappedEmployeeId, date:incoming.date,
        type:incoming.type === "ordinario" ? "ordinario" : "feriado",
        trackingState:Object.hasOwn(TRACKING, incoming.trackingState) ? incoming.trackingState : "no_aplica",
        note:String(incoming.note || "").trim().slice(0, 500),
        paidAt:incoming.trackingState === "pagado" && validISODate(incoming.paidAt) ? incoming.paidAt : "",
        compensatoryDate:incoming.trackingState === "libre_disfrutado" && validISODate(incoming.compensatoryDate) ? incoming.compensatoryDate : "",
      };
      const index = candidate.entries.findIndex((item) =>
        item.employeeId === mappedEmployeeId && item.date === incoming.date);
      if (index >= 0) {
        record.id = candidate.entries[index].id;
        if (JSON.stringify(candidate.entries[index]) !== JSON.stringify(record)) {
          candidate.entries[index] = record;
          updated++;
        }
      } else { candidate.entries.push(record); added++; }
    }
    if (Array.isArray(imported.history)) {
      const known = new Set((candidate.history || []).map((item) => item.id));
      for (const item of imported.history) {
        if (!item || typeof item.id !== "string" || typeof item.at !== "string" ||
            typeof item.title !== "string" ||
            !["registro", "feriado", "colaborador", "respaldo", "cierre"].includes(item.entity) ||
            known.has(item.id)) continue;
        if (!Array.isArray(candidate.history)) candidate.history = [];
        candidate.history.push({
          id:item.id, at:item.at, entity:item.entity,
          action:String(item.action || "Editó"), title:item.title,
          company:String(item.company || ""), actor:String(item.actor || "Este dispositivo"),
          before:String(item.before || ""), after:String(item.after || ""),
        });
        known.add(item.id);
      }
    }
    const blockedMonth = protectedChange(lastBusinessSnapshot, businessSnapshot(candidate));
    if (blockedMonth) {
      status.textContent = `No se importó nada: ${monthLabel(blockedMonth)} está cerrado.`;
      return;
    }
    const summary = `${added} registros nuevos · ${updated} actualizados · ${peopleAdded} colaboradores nuevos · ${holidaysAdded} feriados nuevos · ${holidaysUpdated} feriados actualizados · ${vacationPeriodsAdded} períodos de vacaciones nuevos · ${vacationsAdded} disfrutes nuevos`;
    if (!confirm(`Se combinará el respaldo con los datos actuales:\n\n${summary}${skipped ? `\n${skipped} registros inválidos u omitidos` : ""}\n\nSe intentará guardar una copia local de la versión anterior. ¿Continuar?`)) {
      status.textContent = "Importación cancelada; no se modificó ningún dato.";
      return;
    }
    state = candidate;
    if (save({importSummary: summary})) status.textContent = `Importación completa: ${summary}.`;
    else status.textContent = "No se completó la importación. Los datos anteriores se conservaron.";
  } catch (error) {
    status.textContent = "No se pudo importar el archivo. Verificá que sea un respaldo JSON válido y de menos de 10 MB.";
  } finally {
    event.target.value = "";
  }
});
try {
  const savedAppearance = JSON.parse(localStorage.getItem(APPEARANCE_KEY));
  if(savedAppearance && !savedAppearance.fontRelease){
    const previousNormal = savedAppearance.size==="normal" &&
      (!savedAppearance.titlePx || savedAppearance.titlePx===42) &&
      (!savedAppearance.subtitlePx || savedAppearance.subtitlePx===24) &&
      (!savedAppearance.bodyPx || savedAppearance.bodyPx===16);
    const updatedAppearance={...savedAppearance,...(previousNormal?sizePresets.normal:{}),font:"referencia",fontRelease:3,theme:"marino",themeRelease:2};
    applyAppearance(updatedAppearance);
    try{localStorage.setItem(APPEARANCE_KEY,JSON.stringify(updatedAppearance));}catch{}
  }else if(savedAppearance && (savedAppearance.themeRelease!==2 || savedAppearance.fontRelease!==3)){
    const oldNormal=savedAppearance.fontRelease!==3 && savedAppearance.size==="normal" && savedAppearance.titlePx===36 && savedAppearance.subtitlePx===22 && savedAppearance.bodyPx===15;
    const updatedAppearance={...savedAppearance,...(oldNormal?sizePresets.normal:{}),...(savedAppearance.themeRelease!==2?{theme:"marino",themeRelease:2}:{}),...(savedAppearance.fontRelease!==3?{font:"referencia",fontRelease:3}:{})};
    applyAppearance(updatedAppearance);
    try{localStorage.setItem(APPEARANCE_KEY,JSON.stringify(updatedAppearance));}catch{}
  }else applyAppearance(savedAppearance || defaultAppearance);
} catch {
  applyAppearance(defaultAppearance);
}
function download(filename, data, type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("#backup").onclick = () =>
  download(
    `jornadas-respaldo-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(
      { ...state, version: 9, exportedAt: new Date().toISOString() },
      null,
      2,
    ),
    "application/json",
  );
const csvCell = (s) => '"' + String(s ?? "").replace(/"/g, '""') + '"';
$("#exportCsv").onclick = () => {
  const header = [
      "Fecha",
      "Colaborador",
      "Empresa",
      "Tipo de día",
      "Estado",
      "Fecha de pago",
      "Día libre disfrutado",
      "Comentarios",
    ],
    data = filters().map((x) => [
      x.date,
      employee(x)?.name || "",
      employee(x)?.company || "",
      x.type,
      TRACKING[x.trackingState] || TRACKING.no_aplica,
      x.paidAt || "",
      x.compensatoryDate || "",
      x.note,
    ]);
  download(
    `jornadas-${$("#month").value || "todas"}.csv`,
    "\ufeff" +
      [header, ...data].map((row) => row.map(csvCell).join(";")).join("\r\n"),
    "text/csv;charset=utf-8",
  );
};
const reportToday = new Date();
$("#reportCutoff").value = [reportToday.getFullYear(), String(reportToday.getMonth()+1).padStart(2,"0"), String(reportToday.getDate()).padStart(2,"0")].join("-");
$("#reportMonth").innerHTML = Array.from({length:12}, (_, i) => {
  const month = String(i+1).padStart(2,"0");
  const label = new Intl.DateTimeFormat("es-CR", {month:"long"}).format(new Date(2026, i, 1));
  return `<option value="${month}">${label.charAt(0).toUpperCase() + label.slice(1)}</option>`;
}).join("");
$("#reportMonth").value = String(reportToday.getMonth()+1).padStart(2,"0");
for (const selector of ["#reportMonth", "#reportYear", "#reportCutoff", "#reportCompany"])
  $(selector).addEventListener("change", renderReports);
document.querySelectorAll("[data-report-kind]").forEach((button) => button.addEventListener("click", () => {
  reportKind = button.dataset.reportKind;
  renderReports();
}));
$("#printReport").onclick = () => window.print();
$("#downloadReport").onclick = () => {
  const names = new Map(state.holidays.map((x) => [x.date, x.name]));
  const header = ["Fecha", "Feriado / día", "Colaborador", "Empresa", "Tipo de día", "Estado", "Fecha de pago", "Día libre disfrutado", "Comentarios"];
  const data = reportRecords().map((entry) => {
    const person = employee(entry);
    return [entry.date, names.get(entry.date) || (entry.type === "feriado" ? "Feriado registrado" : "Día ordinario"),
      person?.name || "Colaborador eliminado", person?.company || "",
      entry.type === "feriado" ? "Feriado" : "Ordinario",
      TRACKING[entry.trackingState] || TRACKING.no_aplica, entry.paidAt || "", entry.compensatoryDate || "", entry.note || ""];
  });
  const period = reportKind === "pendientes" ? $("#reportCutoff").value :
    $("#reportYear").value + (reportKind === "mensual" ? "-" + $("#reportMonth").value : "");
  const company = $("#reportCompany").value ? "-" + ($("#reportCompany").value === companies[0] ? "monte-carlo" : "onsite") : "";
  try {
    const workbook = window.makeReportWorkbook({
      title: REPORT_LABELS[reportKind][0],
      period: reportPeriodText(),
      company: $("#reportCompany").selectedOptions[0]?.textContent || "Todas las empresas",
      headings: header,
      rows: data,
    });
    download(`reporte-${reportKind}-${period}${company}.xlsx`, workbook,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    $("#reportDownloadStatus").textContent = "Archivo Excel preparado para descargar.";
  } catch (error) {
    $("#reportDownloadStatus").textContent = "No se pudo preparar el archivo Excel. Volvé a cargar la página e intentá de nuevo.";
  }
};

function updateRecordSelection() {
  const visible = filters().filter((entry) => !isClosed(entry.date));
  $("#selectedRecordCount").textContent = `${selectedRecords.size} registro(s) seleccionados`;
  $("#openRecordUpdate").disabled = selectedRecords.size === 0;
  $(".record-selection-bar").hidden = selectedRecords.size === 0;
  const selectAll = $("#selectVisibleRecords");
  selectAll.disabled = visible.length === 0;
  selectAll.checked = visible.length > 0 && visible.every((entry) => selectedRecords.has(entry.id));
  selectAll.indeterminate = !selectAll.checked && visible.some((entry) => selectedRecords.has(entry.id));
}
$("#rows").addEventListener("change", (event) => {
  const input = event.target.closest("[data-select-record]");
  if (!input) return;
  const entry = state.entries.find((entry) => entry.id === input.dataset.selectRecord);
  if (!entry || isClosed(entry.date)) return;
  if (input.checked) selectedRecords.add(entry.id); else selectedRecords.delete(entry.id);
  updateRecordSelection();
});
$("#selectVisibleRecords").onchange = (event) => {
  for (const entry of filters().filter((entry) => !isClosed(entry.date))) {
    if (event.target.checked) selectedRecords.add(entry.id); else selectedRecords.delete(entry.id);
  }
  render();
};
$("#clearRecordSelection").onclick = () => { selectedRecords.clear(); render(); };
let recordUpdateToken, recordUpdateSnapshot = [];
$("#recordUpdateState").innerHTML += Object.entries(TRACKING).map(([value,label]) =>
  `<option value="${value}">${escapeHtml(label)}</option>`).join("");
function updateRecordPreview() {
  const status = $("#recordUpdateState").value;
  $("#recordUpdatePaidWrap").hidden = status !== "pagado";
  $("#recordUpdateFreeWrap").hidden = status !== "libre_disfrutado";
  $("#recordUpdatePaid").required = status === "pagado";
  $("#recordUpdateFree").required = status === "libre_disfrutado";
  $("#recordUpdateSummary").textContent = `${recordUpdateSnapshot.length} registro(s) · ${status ? TRACKING[status] : "Escogé el nuevo estado"}`;
  $("#recordUpdatePreview").innerHTML = "<table><thead><tr><th>Colaborador</th><th>Fecha</th><th>Estado actual</th><th>Nuevo estado</th></tr></thead><tbody>" +
    recordUpdateSnapshot.map((entry) => `<tr><td>${escapeHtml(employee(entry)?.name || "Colaborador")}</td><td>${escapeHtml(displayDate(entry.date))}</td><td>${escapeHtml(TRACKING[entry.trackingState])}</td><td>${escapeHtml(TRACKING[status] || "—")}</td></tr>`).join("") + "</tbody></table>";
}
$("#openRecordUpdate").onclick = () => {
  recordUpdateSnapshot = structuredClone(state.entries.filter((entry) => selectedRecords.has(entry.id)));
  if (!recordUpdateSnapshot.length || !ensureOpen(...recordUpdateSnapshot.map((entry) => entry.date))) return;
  recordUpdateToken = window.jornadasCloud?.revisionToken?.();
  $("#recordUpdateForm").reset();
  updateRecordPreview();
  $("#recordUpdateDialog").showModal();
};
$("#recordUpdateState").onchange = updateRecordPreview;
$("#closeRecordUpdate").onclick = $("#cancelRecordUpdate").onclick = () => $("#recordUpdateDialog").close();
$("#recordUpdateForm").onsubmit = (event) => {
  event.preventDefault();
  if (!formIsCurrent(recordUpdateToken)) return;
  const status = $("#recordUpdateState").value;
  if (!Object.hasOwn(TRACKING, status)) return alert("Escogé un estado válido.");
  const paidAt = status === "pagado" ? $("#recordUpdatePaid").value : "";
  const compensatoryDate = status === "libre_disfrutado" ? $("#recordUpdateFree").value : "";
  if (status === "pagado" && !validISODate(paidAt) || status === "libre_disfrutado" && !validISODate(compensatoryDate))
    return alert("Ingresá la fecha de pago o del día libre disfrutado.");
  if (!recordUpdateSnapshot.length || recordUpdateSnapshot.some((before) => {
    const current = state.entries.find((entry) => entry.id === before.id);
    return !current || JSON.stringify(current) !== JSON.stringify(before);
  })) return alert("Los registros cambiaron. Cerrá este cuadro y revisá la selección nuevamente.");
  if (!ensureOpen(...recordUpdateSnapshot.map((entry) => entry.date))) return;
  for (const before of recordUpdateSnapshot) {
    const entry = state.entries.find((entry) => entry.id === before.id);
    entry.trackingState = status;
    entry.paidAt = paidAt;
    entry.compensatoryDate = compensatoryDate;
  }
  if (save({confirmation: `${recordUpdateSnapshot.length} registro(s) actualizados · ${TRACKING[status]}`}) !== false) {
    selectedRecords.clear();
    $("#recordUpdateDialog").close();
    render();
  }
};
$("#editPersonNotes").onclick = () => {
  const person = state.employees.find((person) => person.id === activePersonId);
  if (person) { openEmployee(person); $("#employeeForm").elements.adminNote.focus(); }
};
for (const selector of ["#recordUpdateDialog", "#printPreviewDialog"]) {
  $(selector).addEventListener("click", (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
      event.currentTarget.close();
  });
}
function printTable(rows) {
  return '<table class="clean-print-table"><thead><tr><th>Fecha</th><th>Colaborador</th><th>Empresa</th><th>Día</th><th>Estado</th><th>Pago / día libre</th><th>Comentarios</th></tr></thead><tbody>' +
    rows.map((entry) => `<tr><td>${escapeHtml(displayDate(entry.date))}</td><td>${escapeHtml(employee(entry)?.name || "Colaborador eliminado")}</td><td>${escapeHtml(employee(entry)?.company || "")}</td><td>${escapeHtml(state.holidays.find((holiday) => holiday.date === entry.date)?.name || (entry.type === "feriado" ? "Feriado" : "Ordinario"))}</td><td>${escapeHtml(TRACKING[entry.trackingState] || "")}</td><td>${escapeHtml(entry.paidAt ? "Pago: " + displayDate(entry.paidAt) : entry.compensatoryDate ? "Libre: " + displayDate(entry.compensatoryDate) : "—")}</td><td>${escapeHtml(entry.note || "")}</td></tr>`).join("") + '</tbody></table>';
}
function openCleanPrint(title, period, rows, note = "") {
  $("#printPreviewContent").innerHTML = `<article class="clean-print-document"><header><small>MONTE CARLO · JACÓ BEACH ONSITE</small><h1>${escapeHtml(title)}</h1><p>${escapeHtml(period)}</p><p>${rows.length} registro(s) · Preparado el ${escapeHtml(displayDate(localToday()))}</p></header>${note ? `<div class="clean-print-note"><strong>Notas del colaborador</strong><p>${escapeHtml(note)}</p></div>` : ""}${rows.length ? printTable(rows) : '<p>No hay registros para este período.</p>'}</article>`;
  $("#printPreviewDialog").showModal();
}
$("#printControl").onclick = () => openCleanPrint("Control de días registrados",
  monthLabel($("#month").value) + " · " + ($("#companyFilter").value || "Todas las empresas") +
  ($("#trackingFilter").value ? " · " + (TRACKING[$("#trackingFilter").value] || "Todos los pendientes") : "") +
  ($("#holidayFilter").value ? " · " + displayDate($("#holidayFilter").value) : "") +
  ($("#search").value ? " · Búsqueda: " + $("#search").value : ""), filters());
$("#printPerson").onclick = () => {
  const person = state.employees.find((person) => person.id === activePersonId);
  if (!person) return;
  const year = $("#personYear").value;
  const rows = state.entries.filter((entry) => entry.employeeId === person.id && (!year || entry.date.startsWith(year))).sort((a,b) => a.date.localeCompare(b.date));
  openCleanPrint("Ficha de " + person.name, person.company + " · " + (year ? "Año " + year : "Todos los años"), rows, person.adminNote || "");
};
$("#printReport").onclick = () => openCleanPrint(REPORT_LABELS[reportKind][0],
  reportPeriodText() + " · " + ($("#reportCompany").value || "Todas las empresas"), reportRecords());
$("#closePrintPreview").onclick = $("#cancelPrintPreview").onclick = () => $("#printPreviewDialog").close();
function clearPrintSheet() {
  delete document.body.dataset.cleanPrint;
  $("#printSheet")?.remove();
}
$("#confirmCleanPrint").onclick = () => {
  clearPrintSheet();
  const sheet = document.createElement("div");
  sheet.id = "printSheet";
  sheet.innerHTML = $("#printPreviewContent").innerHTML;
  document.body.append(sheet);
  document.body.dataset.cleanPrint = "true";
  window.print();
};
window.addEventListener("afterprint", clearPrintSheet);
$("#teamSearch").addEventListener("input",render);
const LAST_FILTERS_KEY = "jaco-jornadas-ultima-vista-v1";
const rememberedFields = ["month", "search", "companyFilter", "typeFilter", "trackingFilter", "holidayFilter",
  "matrixYear", "matrixCompany", "holidayYear", "reportMonth", "reportYear", "reportCompany", "reportCutoff", "calendarCompany", "calendarPerson", "calendarTracking"];
function lastFiltersKey() { return LAST_FILTERS_KEY + "-" + (window.jornadasCloud?.storageScope?.() || "dispositivo"); }
function rememberFilters() {
  const fields = Object.fromEntries(rememberedFields.map((key) => [key, $("#" + key).value]));
  try { localStorage.setItem(lastFiltersKey(), JSON.stringify({fields,teamFilter,teamStatus,reportKind})); } catch {}
}
function restoreFilters() {
  // Las selecciones de calendario pertenecen a la cuenta o espacio actual.
  calendarPreviewEntries($("#month").value);
  for (const key of ["calendarCompany","calendarPerson","calendarTracking"]) $("#" + key).value = "";
  let saved;
  try { saved = JSON.parse(localStorage.getItem(lastFiltersKey()) || "null"); } catch { return; }
  if (!saved || typeof saved !== "object") return;
  renderHolidayFilter();
  renderReports();
  for (const key of rememberedFields) {
    if (key === "holidayFilter") renderHolidayFilter();
    if (key === "calendarPerson") calendarPreviewEntries($("#month").value);
    const element = $("#" + key), value = saved.fields?.[key];
    if (typeof value !== "string" || value.length > 150) continue;
    if (key === "month" && !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) continue;
    if (element.tagName === "SELECT" && ![...element.options].some((option) => option.value === value)) continue;
    element.value = value;
  }
  teamFilter = companies.includes(saved.teamFilter) ? saved.teamFilter : "";
  teamStatus = saved.teamStatus === "archived" ? "archived" : "active";
  reportKind = Object.hasOwn(REPORT_LABELS, saved.reportKind) ? saved.reportKind : "mensual";
  document.querySelectorAll("[data-team-filter]").forEach((button) => {
    const active = button.dataset.teamFilter === teamFilter;
    button.classList.toggle("active",active); button.setAttribute("aria-pressed",String(active));
  });
  document.querySelectorAll("[data-team-status]").forEach((button) => {
    const active = button.dataset.teamStatus === teamStatus;
    button.classList.toggle("active",active); button.setAttribute("aria-pressed",String(active));
  });
}
document.addEventListener("change", (event) => {
  if (rememberedFields.includes(event.target.id) || event.target.id === "controlMonth") rememberFilters();
});
document.addEventListener("input", (event) => { if (event.target.id === "search") rememberFilters(); });
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-team-filter],[data-team-status],[data-report-kind],[data-quick-filter],[data-summary-state],#clearFilters,#applyPreset,#previousMonth,#nextMonth,#calendarClear"))
    setTimeout(rememberFilters,0);
});

$("#month").value = new Date().toISOString().slice(0, 7);
restoreFilters();
render();
showView(location.hash.slice(1) || "inicio", false);
document.documentElement.classList.add("js-ready");
window.jornadasCloud?.start({
  getData: () => state,
  seedHolidays(includeUpcoming) {
    const addedArmyAbolitionHoliday = seedArmyAbolitionHoliday(state);
    const addedUpcomingHolidays = includeUpcoming && seedUpcomingHolidays(state);
    if (!addedArmyAbolitionHoliday && !addedUpcomingHolidays) return false;
    localStorage.setItem(KEY, JSON.stringify(state));
    lastBusinessSnapshot = businessSnapshot(state);
    lastSavedState = structuredClone(state);
    render();
    return true;
  },
  replaceData(data) {
    if (!Array.isArray(data?.employees) || !Array.isArray(data?.entries) || !Array.isArray(data?.holidays))
      throw new Error("Los datos en línea tienen un formato inválido.");
    state = data;
    selectedRecords.clear();
    restoreFilters();
    lastBusinessSnapshot = businessSnapshot(state);
    localStorage.setItem(KEY, JSON.stringify(state));
    lastSavedState = structuredClone(state);
    render();
    renderBackups();
  },
  refreshBackups() { renderBackups(); },
  downloadBackup() { $("#backup").click(); },
});


