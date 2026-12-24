/**
 * Dreo Luftbefeuchter Karte (HHM021 / 311) für Home Assistant
 * Version 1.2.0 – MIT-Lizenz
 */

const CARD_VERSION = "1.2.0";
const CARD_TAG = "dreo-humidifier-card";
const DEFAULT_IMAGE = "/hacsfiles/dreo-humidifier-card/dreo-hhm021.webp";
// Wie lange ein Wunschwert angezeigt wird, bevor auf den echten Zustand zurückgesetzt wird
const PENDING_MS = 4000;

const TEXTS = {
  de: {
    mist: "Nebelstufe",
    mist_set: "Stufe einstellen",
    timers: "Timer",
    timer_on: "Einschalten in:",
    timer_off: "Ausschalten in:",
    modes: "Modus",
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
    mist_set: "Set level",
    timers: "Timer",
    timer_on: "Turn on in:",
    timer_off: "Turn off in:",
    modes: "Mode",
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

  .head { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
  .thumb { width: 96px; height: 96px; object-fit: contain; flex: 0 0 auto;
           filter: drop-shadow(0 4px 8px rgba(0,0,0,0.18)); }
  .head-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .name { font-size: 0.85em; opacity: 0.7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mist-line { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  .mist-label { font-size: 1.3em; font-weight: 500; }
  .mist-value { font-size: 1.3em; font-weight: 700; color: #03a9f4; }

  .chip { font-size: 0.75em; padding: 4px 9px; border-radius: 999px; white-space: nowrap;
          background: var(--secondary-background-color); align-self: flex-start; }
  .chip.ok  { background: rgba(3,169,244,0.15); color: #0288d1; }
  .chip.low { background: rgba(244,67,54,0.15); color: #d32f2f; }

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

  .power-btn {
    display: block; width: 100%; margin-bottom: 12px;
    padding: 12px; font-size: 1.05em; font-weight: 600; color: #fff;
    border: none; border-radius: 12px;
  }
  .power-btn:hover { border: none; filter: brightness(1.08); }
  .power-btn.on  { background: #2e9d4f; }
  .power-btn.off { background: #d32f2f; }
  .power-btn:disabled { background: #9e9e9e; opacity: 1; }

  .modes-row { margin-bottom: 12px; }
  .modes { display: flex; gap: 6px; }
  .modes button { flex: 1; min-width: 0; padding: 8px 4px; }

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

const same = (a, b) => {
  if (a === undefined || a === null || b === undefined || b === null) return false;
  if (String(a) === String(b)) return true;
  const na = Number(a);
  const nb = Number(b);
  return !Number.isNaN(na) && !Number.isNaN(nb) && na === nb;
};

class DreoHumidifierCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;
    this._lang = "en";
    this._pending = {};
    this._modesKey = null;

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
    return 6;
  }

  // ---------------------------------------------------------------------------
  // Sprache
  // ---------------------------------------------------------------------------

  _getLang() {
    const raw =
      (this._hass && (this._hass.language || (this._hass.locale && this._hass.locale.language))) || "en";
    return String(raw).toLowerCase().startsWith("de") ? "de" : "en";
  }

  _t(key) {
    return (TEXTS[this._lang] && TEXTS[this._lang][key]) || TEXTS.en[key] || key;
  }

  // Übersetzt Zustandswerte wie "low" oder "medium"
  _value(raw) {
    const key = String(raw).toLowerCase();
    const dict = TEXTS[this._lang].values;
    return dict[key] !== undefined ? dict[key] : String(raw);
  }

  // ---------------------------------------------------------------------------
  // Optimistische Anzeige: zeigt den Wunschwert sofort, bis HA ihn bestätigt
  // ---------------------------------------------------------------------------

  _setPending(entity, key, value) {
    if (!this._pending[entity]) this._pending[entity] = {};
    this._pending[entity][key] = { value, until: Date.now() + PENDING_MS };
    this._update();
    setTimeout(() => this._update(), PENDING_MS + 50);
  }

  _eff(entity, key, actual) {
    const bucket = this._pending[entity];
    const p = bucket && bucket[key];
    if (!p) return actual;
    if (same(actual, p.value) || Date.now() > p.until) {
      delete bucket[key];
      return actual;
    }
    return p.value;
  }

  // ---------------------------------------------------------------------------
  // DOM-Aufbau (einmalig, bei Sprachwechsel neu)
  // ---------------------------------------------------------------------------

  _buildDom() {
    const c = this._config;
    const e = c.entities;
    const t = (k) => this._t(k);
    const esc = (v) => this._escape(v);
    const hasImage = c.show_image && c.image;
    const hasMist = e.mist_level || e.mist_level_number;
    const hasPower = !!e.humidifier;
    const hasTimers = e.timer_on || e.timer_off;
    const hasLights = e.display_light || e.ambient_light;
    this._modesKey = null;

    const powerBlock = hasPower ? `
      <button class="power-btn off" data-action="power" data-entity="${esc(e.humidifier)}" data-role="power-btn"></button>
      <div class="modes-row">
        <div class="label">${t("modes")}</div>
        <div class="modes" data-role="modes"></div>
      </div>` : "";

    const mistBlock = e.mist_level_number ? `
      <div class="section">${this._sliderRow(t("mist_set"), e.mist_level_number, "mist-range")}</div>` : "";

    const timerBlock = hasTimers ? `
      <details class="timers">
        <summary>
          <span>${t("timers")}</span>
          <span class="summary-val" data-role="timer-summary"></span>
        </summary>
        ${e.timer_on ? this._sliderRow(t("timer_on"), e.timer_on, "timer-on") : ""}
        ${e.timer_off ? this._sliderRow(t("timer_off"), e.timer_off, "timer-off") : ""}
      </details>` : "";

    const lightBlock = hasLights ? `
      <div class="section">
        <div class="label">${t("lights")}</div>
        <div class="grid">
          ${e.display_light ? `
            <div class="tile">
              <div class="name">${t("display")}</div>
              <button data-action="toggle" data-entity="${esc(e.display_light)}" data-role="display-btn"></button>
            </div>` : ""}
          ${e.ambient_light ? `
            <div class="tile">
              <div class="name">${t("ambient")}</div>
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
            ${hasMist ? `
              <div class="mist-line">
                <span class="mist-label">${t("mist")}</span>
                <span class="mist-value" data-role="mist-status">–</span>
              </div>` : ""}
            <div class="chip hidden" data-role="water-chip"></div>
          </div>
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
  // Zustand -> Anzeige (ohne DOM-Neuaufbau)
  // ---------------------------------------------------------------------------

  _update() {
    if (!this._hass || !this._config || !this._built) return;
    const h = this._hass;
    const e = this._config.entities;
    const q = (sel) => this.shadowRoot.querySelector(sel);
    const st = (id) => (id ? h.states[id] : undefined);
    const focused = (el) => !!el && this.shadowRoot.activeElement === el;
    const unitOf = (s) => (s && s.attributes.unit_of_measurement) || "";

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

    // Nebelstufe als Ergebnis (übersetzt), Fallback auf Zahlenwert
    const mistStatus = q('[data-role="mist-status"]');
    if (mistStatus) {
      const sel = st(e.mist_level);
      const num = st(e.mist_level_number);
      mistStatus.textContent = sel ? this._value(sel.state) : num ? String(num.state) : "–";
    }

    // Luftbefeuchter: Ein/Aus
    const hum = st(e.humidifier);
    const powerBtn = q('[data-role="power-btn"]');
    if (powerBtn) {
      const on = hum ? this._eff(e.humidifier, "state", hum.state) === "on" : false;
      powerBtn.textContent = `${this._t("power")}: ${on ? this._t("on_label") : this._t("off_label")}`;
      powerBtn.className = `power-btn ${on ? "on" : "off"}`;
      powerBtn.disabled = !hum || hum.state === "unavailable";
    }

    // Luftbefeuchter: Modi
    if (hum && q('[data-role="modes"]')) this._renderModes(hum);

    // Slider: Nebelstufe und Timer
    this._setSlider("mist-range", e.mist_level_number, st(e.mist_level_number), false, focused);
    this._setSlider("timer-on", e.timer_on, st(e.timer_on), true, focused);
    this._setSlider("timer-off", e.timer_off, st(e.timer_off), true, focused);

    // Timer-Zusammenfassung im ausklappbaren Kopf
    const summary = q('[data-role="timer-summary"]');
    if (summary) {
      const parts = [];
      const on = st(e.timer_on);
      const off = st(e.timer_off);
      if (on) parts.push(`${this._t("on_label")} ${this._fmt(this._eff(e.timer_on, "value", on.state), unitOf(on), true)}`);
      if (off) parts.push(`${this._t("off_label")} ${this._fmt(this._eff(e.timer_off, "value", off.state), unitOf(off), true)}`);
      summary.textContent = parts.join(" · ");
    }

    // Display-Beleuchtung
    const dispBtn = q('[data-role="display-btn"]');
    if (dispBtn) this._setToggle(dispBtn, e.display_light, st(e.display_light));

    // Umgebungslicht
    const ambBtn = q('[data-role="ambient-btn"]');
    if (ambBtn) {
      const s = st(e.ambient_light);
      this._setToggle(ambBtn, e.ambient_light, s);
      const range = q('[data-role="ambient-range"]');
      if (range) {
        if (s && s.attributes.brightness != null) {
          range.style.display = "";
          const actual = Math.round((s.attributes.brightness / 255) * 100);
          const pct = this._eff(e.ambient_light, "pct", actual);
          if (!focused(range)) range.value = pct;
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

  _renderModes(hum) {
    const e = this._config.entities;
    const modesEl = this.shadowRoot.querySelector('[data-role="modes"]');
    const modes = hum.attributes.available_modes || [];
    const key = modes.join("|");

    // Buttons nur neu bauen, wenn sich die Modi tatsächlich ändern
    if (key !== this._modesKey) {
      this._modesKey = key;
      modesEl.innerHTML = modes
        .map((m) => `<button data-action="mode" data-entity="${this._escape(e.humidifier)}" data-value="${this._escape(m)}">${this._escape(this._value(m))}</button>`)
        .join("");
    }

    const current = this._eff(e.humidifier, "mode", hum.attributes.mode);
    modesEl.querySelectorAll("button").forEach((b) => {
      const active = b.dataset.value === current;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }

  _setSlider(role, entity, s, zeroAsOff, focused) {
    const input = this.shadowRoot.querySelector(`[data-role="${role}"]`);
    const label = this.shadowRoot.querySelector(`[data-role="${role}-value"]`);
    if (!input || !s) return;
    input.min = s.attributes.min ?? 0;
    input.max = s.attributes.max ?? 100;
    input.step = s.attributes.step ?? 1;
    const isFocused = focused(input);
    const value = this._eff(entity, "value", s.state);
    if (!isFocused) input.value = value;
    if (label) {
      const unit = s.attributes.unit_of_measurement || "";
      label.textContent = this._fmt(isFocused ? input.value : value, unit, zeroAsOff);
    }
  }

  _setToggle(btn, entity, s) {
    const on = s ? this._eff(entity, "state", s.state) === "on" : false;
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
        const on = this._eff(entity, "state", s && s.state) === "on";
        this._setPending(entity, "state", on ? "off" : "on");
        this._call("humidifier", on ? "turn_off" : "turn_on", { entity_id: entity });
        break;
      }
      case "mode": {
        this._setPending(entity, "mode", btn.dataset.value);
        this._call("humidifier", "set_mode", { entity_id: entity, mode: btn.dataset.value });
        break;
      }
      case "toggle": {
        const domain = entity.split(".")[0];
        const s = this._hass.states[entity];
        const on = this._eff(entity, "state", s && s.state) === "on";
        this._setPending(entity, "state", on ? "off" : "on");
        this._call(domain, on ? "turn_off" : "turn_on", { entity_id: entity });
        break;
      }
      default:
        break;
    }
  }

  _onChange(ev) {
    const el = ev.target;
    const role = el.dataset.role;
    if (["mist-range", "timer-on", "timer-off"].includes(role)) {
      const entity = el.dataset.entity;
      const value = Number(el.value);
      this._setPending(entity, "value", value);
      this._call("number", "set_value", { entity_id: entity, value });
      el.blur();
    }
    if (role === "ambient-range") {
      const entity = el.dataset.entity;
      const pct = Number(el.value);
      this._setPending(entity, "pct", pct);
      this._call("light", "turn_on", { entity_id: entity, brightness_pct: pct });
      el.blur();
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
      // Bei Fehler sofort auf den echten Zustand zurückspringen
      this._pending = {};
      this._update();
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
