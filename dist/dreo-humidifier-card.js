/**
 * Dreo Luftbefeuchter Karte (HHM021 / 311) für Home Assistant
 * Version 1.1.0 – MIT-Lizenz
 */

const CARD_VERSION = "1.1.0";
const CARD_TAG = "dreo-humidifier-card";
const DEFAULT_IMAGE = "/hacsfiles/dreo-humidifier-card/dreo-hhm021.webp";

const TEXTS = {
  de: {
    mist: "Nebelstufe",
    timers: "Timer",
    timer_on: "Einschalten",
    timer_off: "Ausschalten",
    power: "Luftbefeuchter",
    on_label: "Ein",
    off_label: "Aus",
    off_short: "aus",
    lights: "Beleuchtung",
    display: "Display",
    ambient: "Umgebungslicht",
    water_low: "Wasser nachfüllen",
    water_ok: "Wasserstand OK",
    water_unknown: "Wasser unbekannt",
    missing: "Entität nicht gefunden",
    values: {
      normal: "Normal",
      auto: "Auto",
      sleep: "Schlafen",
      low: "Niedrig",
      medium: "Mittel",
      high: "Hoch",
      on: "An",
      off: "Aus",
    },
  },
  en: {
    mist: "Mist level",
    timers: "Timer",
    timer_on: "Turn on",
    timer_off: "Turn off",
    power: "Humidifier",
    on_label: "On",
    off_label: "Off",
    off_short: "off",
    lights: "Lighting",
    display: "Display",
    ambient: "Ambient light",
    water_low: "Refill water",
    water_ok: "Water OK",
    water_unknown: "Water unknown",
    missing: "Entity not found",
    values: {
      normal: "Normal",
      auto: "Auto",
      sleep: "Sleep",
      low: "Low",
      medium: "Medium",
      high: "High",
      on: "On",
      off: "Off",
    },
  },
};

const STYLE = `
  :host { display: block; }
  ha-card { padding: 14px 16px; color: var(--primary-text-color); }

  .head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .thumb { width: 52px; height: 52px; object-fit: contain; flex: 0 0 auto;
           filter: drop-shadow(0 3px 6px rgba(0,0,0,0.15)); }
  .head-text { flex: 1; min-width: 0; }
  .name { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .status { font-size: 1.5em; font-weight: 600; line-height: 1.2; margin-top: 2px; }
  .sub { font-size: 0.72em; opacity: 0.6; text-transform: uppercase; letter-spacing: 0.05em; }

  .chip { font-size: 0.75em; padding: 4px 9px; border-radius: 999px; white-space: nowrap;
          background: var(--secondary-background-color); }
  .chip.ok  { background: rgba(3,169,244,0.15); color: #0288d1; }
  .chip.low { background: rgba(244,67,54,0.15); color: #d32f2f; }

  .power { display: flex; gap: 8px; align-items: stretch; margin-bottom: 12px; }
  .modes { display: flex; gap: 6px; flex: 1; }
  .modes button { flex: 1; min-width: 0; padding: 6px 4px; }
  .power-btn { min-width: 110px; }

  button {
    font: inherit; font-size: 0.9em; cursor: pointer; color: inherit;
    background: var(--card-background-color, #fff);
    border: 1px solid var(--divider-color, #ddd);
    border-radius: 12px; padding: 8px 10px;
    transition: background 0.15s, border-color 0.15s;
  }
  button:hover { border-color: #03a9f4; }
  button:disabled { opacity: 0.4; cursor: default; }
  button.active { background: #03a9f4; border-color: #03a9f4; color: #fff; }

  .section { margin-bottom: 12px; }
  .row { display: flex; justify-content: space-between; align-items: center; font-size: 0.9em; }
  .label { font-size: 0.72em; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.6; margin-bottom: 4px; }
  .val { font-variant-numeric: tabular-nums; font-weight: 500; }

  input[type=range] { width: 100%; accent-color: #03a9f4; margin: 4px 0; }
  .slider-row { padding: 4px 0; }

  details.timers { border-top: 1px solid var(--divider-color, #ddd); padding-top: 8px; margin-bottom: 12px; }
  details summary {
    cursor: pointer; list-style: none; display: flex; align-items: center; gap: 8px;
    font-size: 0.72em; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.8; padding: 4px 0;
  }
  details summary::-webkit-details-marker { display: none; }
  details summary .summary-val { margin-left: auto; text-transform: none; letter-spacing: 0; font-size: 1.05em; opacity: 0.9; }
  details summary::after { content: "▾"; transition: transform 0.2s; }
  details[open] summary::after { transform: rotate(180deg); }
  details .slider-row:first-of-type { margin-top: 6px; }

  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .tile {
    display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: 12px;
    background: var(--secondary-background-color, #f2f2f2);
  }
  .tile .name { font-size: 0.82em; opacity: 0.8; white-space: normal; }
  .tile button { width: 100%; }

  .hidden { display: none !important; }
  .error { color: var(--error-color, #d32f2f); font-size: 0.85em; padding: 6px 0; }
`;

class DreoHumidifierCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;
    this._lang = "en";

    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    this.shadowRoot.addEventListener("change", (ev) => this._onChange(ev));
    this.shadowRoot.addEventListener("input", (ev) => this._onInput(ev));
  }

  static getStubConfig() {
    return {
      name: "Schlafzimmer Luftbefeuchter",
      entities: {
        humidifier: "humidifier.schlafzimmer_luftbefeuchter_schlafzimmer_luftbefeuchter",
        mist_level: "select.schlafzimmer_luftbefeuchter_schlafzimmer_nebelstufe",
        mist_level_number: "number.schlafzimmer_luftbefeuchter_schlafzimmer_nebelstufe",
        timer_on: "number.schlafzimmer_luftbefeuchter_schlafzimmer_timer_ein",
        timer_off: "number.schlafzimmer_luftbefeuchter_schlafzimmer_timer_aus",
        display_light: "switch.schlafzimmer_luftbefeuchter_schlafzimmer_display_beleuchtung",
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
    if (this._hass) this.hass = this._hass;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const lang = this._getLang();
    if (!this._built || lang !== this._lang) {
      this._lang = lang;
      this._buildDom();
      this._built = true;
    }
    this._update();
  }

  getCardSize() {
    return 5;
  }

  // ---------------------------------------------------------------------------
  // Sprache
  // ---------------------------------------------------------------------------

  _getLang() {
    const raw = (this._hass && (this._hass.language || (this._hass.locale && this._hass.locale.language))) || "en";
    return String(raw).toLowerCase().startsWith("de") ? "de" : "en";
  }

  _t(key) {
    return (TEXTS[this._lang] && TEXTS[this._lang][key]) || TEXTS.en[key] || key;
  }

  // Übersetzt Zustandswerte wie "low" oder "medium" in die HA-Sprache
  _value(raw) {
    const key = String(raw).toLowerCase();
    const dict = TEXTS[this._lang].values;
    return dict[key] !== undefined ? dict[key] : String(raw);
  }

  // ---------------------------------------------------------------------------
  // DOM-Aufbau (einmalig, bei Sprachwechsel neu)
  // ---------------------------------------------------------------------------

  _buildDom() {
    const c = this._config;
    const e = c.entities;
    const hasImage = c.show_image && c.image;
    const hasMist = e.mist_level || e.mist_level_number;
    const hasPower = e.humidifier;
    const hasTimers = e.timer_on || e.timer_off;
    const hasLights = e.display_light || e.ambient_light;
    const esc = (v) => this._escape(v);

    const powerBlock = hasPower ? `
      <div class="power">
        <button class="power-btn" data-action="power" data-entity="${esc(e.humidifier)}" data-role="power-btn"></button>
        <div class="modes" data-role="modes"></div>
      </div>` : "";

    const mistBlock = e.mist_level_number ? `
      <div class="section">
        ${this._sliderRow(this._t("mist"), e.mist_level_number, "mist-range")}
      </div>` : "";

    const timerBlock = hasTimers ? `
      <details class="timers" data-role="timers">
        <summary>
          <span>${this._t("timers")}</span>
          <span class="summary-val" data-role="timer-summary"></span>
        </summary>
        ${e.timer_on ? this._sliderRow(this._t("timer_on"), e.timer_on, "timer-on") : ""}
        ${e.timer_off ? this._sliderRow(this._t("timer_off"), e.timer_off, "timer-off") : ""}
      </details>` : "";

    const lightBlock = hasLights ? `
      <div class="section">
        <div class="label">${this._t("lights")}</div>
        <div class="grid">
          ${e.display_light ? `
            <div class="tile">
              <div class="name">${this._t("display")}</div>
              <button data-action="toggle" data-entity="${esc(e.display_light)}" data-role="display-btn"></button>
            </div>` : ""}
          ${e.ambient_light ? `
            <div class="tile">
              <div class="name">${this._t("ambient")}</div>
              <button data-action="toggle" data-entity="${esc(e.ambient_light)}" data-role="ambient-btn"></button>
              <input type="range" min="1" max="100" data-role="ambient-range" data-entity="${esc(e.ambient_light)}">
            </div>` : ""}
        </div>
      </div>` : "";

    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="head">
          ${hasImage ? `<img class="thumb" src="${esc(c.image)}" alt="">` : ""}
          <div class="head-text">
            <div class="name">${esc(c.name)}</div>
            ${hasMist ? `<div class="status" data-role="mist-status">–</div><div class="sub">${this._t("mist")}</div>` : ""}
          </div>
          <div class="chip hidden" data-role="water-chip"></div>
        </div>
        ${powerBlock}
        ${mistBlock}
        ${timerBlock}
        ${lightBlock}
        <div class="error hidden" data-role="error"></div>
      </ha-card>`;
  }

  _sliderRow(label, entity, role) {
    return `
      <div class="slider-row">
        <div class="row">
          <span class="label" style="margin:0">${label}</span>
          <span class="val" data-role="${role}-value"></span>
        </div>
        <input type="range" data-role="${role}" data-entity="${this._escape(entity)}">
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // Zustand -> Anzeige
  // ---------------------------------------------------------------------------

  _update() {
    const h = this._hass;
    const e = this._config.entities;
    const q = (sel) => this.shadowRoot.querySelector(sel);
    const st = (id) => (id ? h.states[id] : undefined);
    const focused = (el) => el && this.shadowRoot.activeElement === el;

    // Wasserstand
    const water = q('[data-role="water-chip"]');
    if (water && e.water_level) {
      const s = st(e.water_level);
      water.classList.remove("hidden");
      if (!s || s.state === "unavailable" || s.state === "unknown") {
        water.className = "chip";
        water.textContent = this._t("water_unknown");
      } else {
        const low = (s.state === "on") === this._config.water_low_is_on;
        water.className = `chip ${low ? "low" : "ok"}`;
        water.textContent = low ? this._t("water_low") : this._t("water_ok");
      }
    }

    // Nebelstufe als Status (übersetzt), Fallback auf Zahlenwert
    const mistStatus = q('[data-role="mist-status"]');
    if (mistStatus) {
      const sel = st(e.mist_level);
      const num = st(e.mist_level_number);
      if (sel) mistStatus.textContent = this._value(sel.state);
      else if (num) mistStatus.textContent = String(num.state);
      else mistStatus.textContent = "–";
    }

    // Luftbefeuchter: Ein/Aus
    const hum = st(e.humidifier);
    const powerBtn = q('[data-role="power-btn"]');
    if (powerBtn) {
      const on = hum?.state === "on";
      powerBtn.textContent = `${this._t("power")}: ${on ? this._t("on_label") : this._t("off_label")}`;
      powerBtn.classList.toggle("active", on);
      powerBtn.disabled = !hum || hum.state === "unavailable";
    }

    // Luftbefeuchter: Modi aus den verfügbaren Modi der Entität
    const modesEl = q('[data-role="modes"]');
    if (modesEl && hum) {
      const modes = hum.attributes.available_modes || [];
      const current = hum.attributes.mode;
      modesEl.innerHTML = modes
        .map((m) => `
          <button data-action="mode" data-entity="${this._escape(e.humidifier)}" data-value="${this._escape(m)}"
                  class="${m === current ? "active" : ""}" aria-pressed="${m === current}">
            ${this._escape(this._value(m))}
          </button>`)
        .join("");
    }

    // Slider: Nebelstufe und Timer
    this._setSlider("mist-range", st(e.mist_level_number), false);
    this._setSlider("timer-on", st(e.timer_on), true);
    this._setSlider("timer-off", st(e.timer_off), true);

    // Timer-Zusammenfassung im ausklappbaren Kopf
    const summary = q('[data-role="timer-summary"]');
    if (summary) {
      const on = st(e.timer_on);
      const off = st(e.timer_off);
      const parts = [];
      if (on) parts.push(`${this._t("on_label")} ${this._fmt(on.state, on.attributes.unit_of_measurement, true)}`);
      if (off) parts.push(`${this._t("off_label")} ${this._fmt(off.state, off.attributes.unit_of_measurement, true)}`);
      summary.textContent = parts.join(" · ");
    }

    // Display-Beleuchtung
    const dispBtn = q('[data-role="display-btn"]');
    if (dispBtn) this._setToggle(dispBtn, st(e.display_light));

    // Umgebungslicht
    const ambBtn = q('[data-role="ambient-btn"]');
    if (ambBtn) {
      const s = st(e.ambient_light);
      this._setToggle(ambBtn, s);
      const range = q('[data-role="ambient-range"]');
      if (range) {
        if (s && s.attributes.brightness != null) {
          range.style.display = "";
          if (!focused(range)) range.value = Math.round((s.attributes.brightness / 255) * 100);
        } else {
          range.style.display = "none";
        }
      }
    }

    // Fehlermeldung, falls eine konfigurierte Entität fehlt
    const missing = Object.entries(e)
      .filter(([, id]) => id && !st(id))
      .map(([key, id]) => `${key}: ${id}`);
    const errEl = q('[data-role="error"]');
    if (errEl) {
      if (missing.length) {
        errEl.classList.remove("hidden");
        errEl.textContent = `${this._t("missing")} – ${missing.join(", ")}`;
      } else {
        errEl.classList.add("hidden");
      }
    }
  }

  _setSlider(role, s, zeroAsOff) {
    const input = this.shadowRoot.querySelector(`[data-role="${role}"]`);
    const label = this.shadowRoot.querySelector(`[data-role="${role}-value"]`);
    if (!input || !s) return;
    input.min = s.attributes.min ?? 0;
    input.max = s.attributes.max ?? 100;
    input.step = s.attributes.step ?? 1;
    if (this.shadowRoot.activeElement !== input) input.value = s.state;
    if (label) label.textContent = this._fmt(s.state, s.attributes.unit_of_measurement, zeroAsOff);
  }

  _setToggle(btn, s) {
    const on = s?.state === "on";
    btn.textContent = on ? this._t("on_label") : this._t("off_label");
    btn.classList.toggle("active", on);
    btn.disabled = !s || s.state === "unavailable";
  }

  _fmt(value, unit, zeroAsOff) {
    if (zeroAsOff && Number(value) === 0) return this._t("off_short");
    return unit ? `${value} ${unit}` : `${value}`;
  }

  // ---------------------------------------------------------------------------
  // Interaktion
  // ---------------------------------------------------------------------------

  _onClick(ev) {
    const btn = ev.target.closest && ev.target.closest("[data-action]");
    if (!btn || btn.disabled || !this._hass) return;
    const entity = btn.dataset.entity;

    switch (btn.dataset.action) {
      case "power": {
        const s = this._hass.states[entity];
        const service = s && s.state === "on" ? "turn_off" : "turn_on";
        this._call("humidifier", service, { entity_id: entity });
        break;
      }
      case "mode":
        this._call("humidifier", "set_mode", { entity_id: entity, mode: btn.dataset.value });
        break;
      case "toggle":
        this._call(entity.split(".")[0], "toggle", { entity_id: entity });
        break;
      default:
        break;
    }
  }

  _onChange(ev) {
    const el = ev.target;
    const role = el.dataset.role;
    if (["mist-range", "timer-on", "timer-off"].includes(role)) {
      this._call("number", "set_value", { entity_id: el.dataset.entity, value: Number(el.value) });
    }
    if (role === "ambient-range") {
      this._call("light", "turn_on", { entity_id: el.dataset.entity, brightness_pct: Number(el.value) });
    }
  }

  _onInput(ev) {
    const el = ev.target;
    const role = el.dataset.role;
    if (["mist-range", "timer-on", "timer-off"].includes(role)) {
      const s = this._hass && this._hass.states[el.dataset.entity];
      const label = this.shadowRoot.querySelector(`[data-role="${role}-value"]`);
      if (label) {
        label.textContent = this._fmt(el.value, s && s.attributes.unit_of_measurement, role !== "mist-range");
      }
    }
  }

  _call(domain, service, data) {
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
  documentationURL: "https://github.com/Freacly/dreo-humidifier-card",
});

console.info(
  `%c DREO-HUMIDIFIER-CARD %c v${CARD_VERSION} `,
  "color: white; background: #03a9f4; font-weight: 700;",
  "color: #03a9f4; background: white; font-weight: 700;"
);
