/**
 * Dreo Luftbefeuchter Karte (Modell HHM021 / 311) für Home Assistant
 * Version 1.0.0 – MIT-Lizenz
 *
 * Eigenständige Lovelace-Karte ohne Build-Schritt. Es werden nur die
 * Entitäten angezeigt und gesteuert, die in der Konfiguration angegeben sind.
 */

const CARD_VERSION = "1.0.0";
const CARD_TAG = "dreo-humidifier-card";
const DEFAULT_IMAGE = "/hacsfiles/dreo-humidifier-card/dreo-hhm021.webp";

const STYLE = `
  :host { display: block; }
  ha-card { padding: 16px; color: var(--primary-text-color); }

  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 8px; }
  .title { font-size: 1.15em; font-weight: 500; }
  .chip {
    font-size: 0.8em; padding: 4px 10px; border-radius: 999px;
    background: var(--secondary-background-color); white-space: nowrap;
  }
  .chip.ok  { background: rgba(3, 169, 244, 0.15); color: #0288d1; }
  .chip.low { background: rgba(244, 67, 54, 0.15); color: #d32f2f; }

  .hero {
    display: flex; align-items: center; gap: 16px; padding: 12px;
    border-radius: 16px; margin-bottom: 16px;
    background: linear-gradient(135deg, rgba(3, 169, 244, 0.18), rgba(0, 188, 212, 0.04));
  }
  .hero img { width: 96px; height: 96px; object-fit: contain; filter: drop-shadow(0 6px 10px rgba(0,0,0,0.15)); }
  .hero.noimg img { display: none; }
  .hero .info { flex: 1; min-width: 0; }
  .hero .big { font-size: 1.9em; font-weight: 600; line-height: 1.1; }
  .hero .sub { opacity: 0.7; font-size: 0.9em; margin-top: 4px; }

  .section { margin-bottom: 14px; }
  .label {
    font-size: 0.75em; text-transform: uppercase; letter-spacing: 0.06em;
    opacity: 0.6; margin-bottom: 6px;
  }

  button {
    font: inherit; cursor: pointer; color: inherit;
    background: var(--card-background-color, #fff);
    border: 1px solid var(--divider-color, #ddd);
    border-radius: 12px; padding: 8px 12px; transition: background 0.15s, border-color 0.15s;
  }
  button:hover { border-color: #03a9f4; }
  button:disabled { opacity: 0.4; cursor: default; }
  button.active { background: #03a9f4; border-color: #03a9f4; color: #fff; }

  .segments { display: flex; gap: 6px; flex-wrap: wrap; }
  .segments button { min-width: 44px; }

  .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 0; }
  .stepper { display: flex; align-items: center; gap: 6px; }
  .stepper button { padding: 6px 12px; min-width: 40px; }
  .stepper .val { min-width: 72px; text-align: center; font-weight: 500; font-variant-numeric: tabular-nums; }

  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .tile {
    display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px;
    background: var(--secondary-background-color, #f2f2f2);
  }
  .tile .name { font-size: 0.9em; opacity: 0.8; }
  .tile button { width: 100%; }

  input[type=range] { width: 100%; accent-color: #03a9f4; margin: 4px 0; }
  .hidden { display: none !important; }
  .error { color: var(--error-color, #d32f2f); padding: 8px 0; }
`;

class DreoHumidifierCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;

    // Zentrale Event-Delegation über data-action Attribute
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    this.shadowRoot.addEventListener("change", (ev) => this._onChange(ev));
    this.shadowRoot.addEventListener("input", (ev) => this._onInput(ev));
  }

  static getConfigElement() {
    return document.createElement("div");
  }

  static getStubConfig() {
    return {
      name: "Schlafzimmer Luftbefeuchter",
      entities: {
        display_light: "switch.schlafzimmer_luftbefeuchter_schlafzimmer_display_beleuchtung",
        mist_level: "select.schlafzimmer_luftbefeuchter_schlafzimmer_nebelstufe",
        mist_level_number: "number.schlafzimmer_luftbefeuchter_schlafzimmer_nebelstufe",
        timer_on: "number.schlafzimmer_luftbefeuchter_schlafzimmer_timer_ein",
        timer_off: "number.schlafzimmer_luftbefeuchter_schlafzimmer_timer_aus",
        ambient_light: "light.schlafzimmer_luftbefeuchter_schlafzimmer_umgebungslicht",
        water_level: "binary_sensor.schlafzimmer_luftbefeuchter_schlafzimmer_wasserstand",
      },
    };
  }

  setConfig(config) {
    if (!config || !config.entities || typeof config.entities !== "object") {
      throw new Error("Bitte mindestens den Block 'entities' in der Konfiguration angeben.");
    }
    this._config = {
      name: "Dreo Luftbefeuchter",
      image: DEFAULT_IMAGE,
      show_image: true,
      water_low_is_on: true,
      ...config,
    };
    this._built = false;
    if (this._hass) this._ensureBuilt();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    this._ensureBuilt();
    this._update();
  }

  getCardSize() {
    return 7;
  }

  // ---------------------------------------------------------------------------
  // DOM-Aufbau (einmalig, Updates danach nur über _update)
  // ---------------------------------------------------------------------------

  _ensureBuilt() {
    if (!this._built) {
      this._buildDom();
      this._built = true;
    }
  }

  _buildDom() {
    const c = this._config;
    const e = c.entities;
    const hasImage = c.show_image && c.image;

    const mistSection = e.mist_level || e.mist_level_number ? `
      <div class="section">
        <div class="label">Nebelstufe</div>
        ${e.mist_level ? `<div class="segments" data-role="mist-segments"></div>` : ""}
        ${e.mist_level_number && !e.mist_level ? `
          <div class="row">
            <input type="range" data-role="mist-range" data-entity="${e.mist_level_number}">
            <span data-role="mist-range-value" class="val"></span>
          </div>` : ""}
      </div>` : "";

    const timerSection = e.timer_on || e.timer_off ? `
      <div class="section">
        <div class="label">Timer</div>
        ${e.timer_on ? this._timerRow("Einschalten", e.timer_on, "timer-on") : ""}
        ${e.timer_off ? this._timerRow("Ausschalten", e.timer_off, "timer-off") : ""}
      </div>` : "";

    const lightSection = e.display_light || e.ambient_light ? `
      <div class="section">
        <div class="label">Beleuchtung</div>
        <div class="grid">
          ${e.display_light ? `
            <div class="tile">
              <div class="name">Display</div>
              <button data-action="toggle" data-entity="${e.display_light}" data-role="display-btn">–</button>
            </div>` : ""}
          ${e.ambient_light ? `
            <div class="tile">
              <div class="name">Umgebungslicht</div>
              <button data-action="toggle" data-entity="${e.ambient_light}" data-role="ambient-btn">–</button>
              <input type="range" min="1" max="100" value="50" data-role="ambient-range" data-entity="${e.ambient_light}">
            </div>` : ""}
        </div>
      </div>` : "";

    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="header">
          <div class="title">${this._escape(c.name)}</div>
          <div class="chip hidden" data-role="water-chip"></div>
        </div>
        <div class="hero ${hasImage ? "" : "noimg"}">
          ${hasImage ? `<img src="${this._escape(c.image)}" alt="Dreo Luftbefeuchter">` : ""}
          <div class="info">
            <div class="big" data-role="hero-big">–</div>
            <div class="sub" data-role="hero-sub"></div>
          </div>
        </div>
        ${mistSection}
        ${timerSection}
        ${lightSection}
        <div class="error hidden" data-role="error"></div>
      </ha-card>`;
  }

  _timerRow(label, entityId, role) {
    return `
      <div class="row">
        <span>${label}</span>
        <div class="stepper">
          <button data-action="step" data-entity="${entityId}" data-dir="-1" aria-label="${label} verringern">−</button>
          <span class="val" data-role="${role}"></span>
          <button data-action="step" data-entity="${entityId}" data-dir="1" aria-label="${label} erhöhen">+</button>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // Zustand -> Anzeige
  // ---------------------------------------------------------------------------

  _update() {
    const h = this._hass;
    const e = this._config.entities;
    const q = (sel) => this.shadowRoot.querySelector(sel);
    const state = (id) => (id ? h.states[id] : undefined);

    // Wasserstand
    const waterChip = q('[data-role="water-chip"]');
    if (e.water_level) {
      const st = state(e.water_level);
      waterChip.classList.remove("hidden");
      if (!st || st.state === "unavailable" || st.state === "unknown") {
        waterChip.className = "chip";
        waterChip.textContent = "Wasser: unbekannt";
      } else {
        const low = (st.state === "on") === this._config.water_low_is_on;
        waterChip.className = `chip ${low ? "low" : "ok"}`;
        waterChip.textContent = low ? "Wasser nachfüllen" : "Wasserstand OK";
      }
    }

    // Hero: Nebelstufe als Hauptanzeige, optional Luftfeuchte aus eigenem Sensor
    const mistSt = state(e.mist_level) || state(e.mist_level_number);
    const humSt = state(this._config.humidity_entity);
    q('[data-role="hero-big"]').textContent = humSt
      ? `${humSt.state} %`
      : mistSt ? this._formatState(mistSt) : "–";
    q('[data-role="hero-sub"]').textContent = humSt
      ? `Luftfeuchte · Nebelstufe ${mistSt ? this._formatState(mistSt) : "–"}`
      : "Aktuelle Nebelstufe";

    // Nebelstufe: Auswahl-Buttons aus den Optionen der select-Entität
    if (e.mist_level) {
      const segs = q('[data-role="mist-segments"]');
      const st = state(e.mist_level);
      const options = (st && st.attributes.options) || [];
      const current = st ? st.state : null;
      segs.innerHTML = options
        .map((opt) => `<button data-action="mist" data-entity="${e.mist_level}" data-value="${this._escape(opt)}"
            class="${opt === current ? "active" : ""}" aria-pressed="${opt === current}">${this._escape(opt)}</button>`)
        .join("");
    }

    // Nebelstufe als Schieberegler (nur wenn keine select-Entität vorhanden)
    if (e.mist_level_number && !e.mist_level) {
      const range = q('[data-role="mist-range"]');
      const valueEl = q('[data-role="mist-range-value"]');
      const st = state(e.mist_level_number);
      if (st) {
        range.min = st.attributes.min ?? 1;
        range.max = st.attributes.max ?? 9;
        range.step = st.attributes.step ?? 1;
        if (this.shadowRoot.activeElement !== range) range.value = st.state;
        valueEl.textContent = st.state;
      }
    }

    // Timer
    this._setTimer("timer-on", state(e.timer_on));
    this._setTimer("timer-off", state(e.timer_off));

    // Display-Beleuchtung
    const dispBtn = q('[data-role="display-btn"]');
    if (dispBtn) {
      const st = state(e.display_light);
      const on = st?.state === "on";
      dispBtn.textContent = on ? "An" : "Aus";
      dispBtn.classList.toggle("active", on);
      dispBtn.disabled = !st || st.state === "unavailable";
    }

    // Umgebungslicht
    const ambBtn = q('[data-role="ambient-btn"]');
    if (ambBtn) {
      const st = state(e.ambient_light);
      const on = st?.state === "on";
      ambBtn.textContent = on ? "An" : "Aus";
      ambBtn.classList.toggle("active", on);
      ambBtn.disabled = !st || st.state === "unavailable";
      const range = q('[data-role="ambient-range"]');
      if (st && st.attributes.brightness != null) {
        range.parentElement.style.display = "";
        if (this.shadowRoot.activeElement !== range) {
          range.value = Math.round((st.attributes.brightness / 255) * 100);
        }
      } else {
        range.style.display = "none";
      }
    }

    // Fehlermeldung, falls eine konfigurierte Entität fehlt
    const missing = Object.entries(e)
      .filter(([, id]) => id && !state(id))
      .map(([key, id]) => `${key}: ${id}`);
    const errEl = q('[data-role="error"]');
    if (missing.length) {
      errEl.classList.remove("hidden");
      errEl.textContent = `Entität nicht gefunden – ${missing.join(", ")}`;
    } else {
      errEl.classList.add("hidden");
    }
  }

  _setTimer(role, st) {
    const el = this.shadowRoot.querySelector(`[data-role="${role}"]`);
    if (!el || !st) return;
    const value = Number(st.state);
    const unit = st.attributes.unit_of_measurement || "";
    el.textContent = value === 0 ? "aus" : `${st.state} ${unit}`.trim();
  }

  _formatState(st) {
    const unit = st.attributes.unit_of_measurement;
    return unit ? `${st.state} ${unit}` : st.state;
  }

  // ---------------------------------------------------------------------------
  // Interaktion
  // ---------------------------------------------------------------------------

  _onClick(ev) {
    const btn = ev.target.closest("[data-action]");
    if (!btn || btn.disabled) return;
    const entity = btn.dataset.entity;

    switch (btn.dataset.action) {
      case "mist":
        this._callService("select", "select_option", { entity_id: entity, option: btn.dataset.value });
        break;

      case "toggle": {
        const domain = entity.split(".")[0];
        this._callService(domain, "toggle", { entity_id: entity });
        break;
      }

      case "step": {
        const st = this._hass.states[entity];
        if (!st) return;
        const min = Number(st.attributes.min ?? 0);
        const max = Number(st.attributes.max ?? 1440);
        const step = Number(st.attributes.step ?? 1);
        const dir = Number(btn.dataset.dir);
        const next = Math.min(max, Math.max(min, Number(st.state) + dir * step));
        this._callService("number", "set_value", { entity_id: entity, value: next });
        break;
      }
      default:
        break;
    }
  }

  _onChange(ev) {
    const el = ev.target;
    if (el.dataset.role === "mist-range") {
      this._callService("number", "set_value", { entity_id: el.dataset.entity, value: Number(el.value) });
    }
    if (el.dataset.role === "ambient-range") {
      const pct = Number(el.value);
      this._callService("light", "turn_on", {
        entity_id: el.dataset.entity,
        brightness_pct: pct,
      });
    }
  }

  _onInput(ev) {
    const el = ev.target;
    if (el.dataset.role === "mist-range") {
      this.shadowRoot.querySelector('[data-role="mist-range-value"]').textContent = el.value;
    }
  }

  _callService(domain, service, data) {
    if (!this._hass) return;
    this._hass.callService(domain, service, data).catch((err) => {
      console.error(`${CARD_TAG}: Dienstaufruf ${domain}.${service} fehlgeschlagen`, err);
    });
  }

  _escape(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, DreoHumidifierCard);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_TAG,
  name: "Dreo Luftbefeuchter Karte",
  description: "Steuert und visualisiert den Dreo Luftbefeuchter (HHM021 / 311).",
  preview: false,
  documentationURL: "https://github.com/freacly/dreo-humidifier-card",
});

console.info(
  `%c DREO-HUMIDIFIER-CARD %c v${CARD_VERSION} `,
  "color: white; background: #03a9f4; font-weight: 700;",
  "color: #03a9f4; background: white; font-weight: 700;"
);
