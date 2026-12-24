# Dreo Luftbefeuchter Karte

Eine Lovelace-Karte für Home Assistant, mit der du den **Dreo Luftbefeuchter HHM021 (311)** übersichtlich visualisieren und steuern kannst. Die Karte kommt ohne Build-Schritt aus und zeigt nur die Entitäten an, die du konfigurierst.

## Funktionen

- Produktbild des Luftbefeuchters mit aktueller Nebelstufe als Hauptanzeige
- Wasserstand-Anzeige (Hinweis „Wasser nachfüllen“ oder „Wasserstand OK“)
- Nebelstufe: Auswahl per Buttons (bei `select`) oder Schieberegler (bei `number`)
- Timer „Einschalten“ und „Ausschalten“ mit +/- Schritten
- Display-Beleuchtung ein/aus
- Umgebungslicht ein/aus mit Helligkeitsregler
- Optionale Anzeige der Luftfeuchte über einen eigenen Sensor
- Hinweis, falls eine konfigurierte Entität nicht gefunden wird

## Installation

### Über HACS (empfohlen)

1. In HACS unter **Frontend** → Menü (⋮) → **Benutzerdefinierte Repositories** das Repo `https://github.com/freacly/dreo-humidifier-card` als Typ **Dashboard** hinzufügen.
2. Die Karte **Dreo Luftbefeuchter Karte** installieren.
3. Home Assistant neu laden bzw. den Browser-Cache leeren.

### Manuell

1. Den Ordner `dist/` in `/config/www/dreo-humidifier-card/` kopieren. Danach liegen `dreo-humidifier-card.js` und `dreo-hhm021.webp` dort.
2. Unter **Einstellungen → Dashboards → Ressourcen** hinzufügen:
   - URL: `/local/dreo-humidifier-card/dreo-humidifier-card.js`
   - Typ: **JavaScript-Modul**
3. Für das Bild in der Konfiguration `image: /local/dreo-humidifier-card/dreo-hhm021.webp` angeben (bei HACS ist der Standardpfad bereits gesetzt).

## Konfiguration

Im Dashboard die Karte als **Manuell** (YAML) einfügen:

```yaml
type: custom:dreo-humidifier-card
name: Schlafzimmer Luftbefeuchter
entities:
  display_light: switch.schlafzimmer_luftbefeuchter_schlafzimmer_display_beleuchtung
  mist_level: select.schlafzimmer_luftbefeuchter_schlafzimmer_nebelstufe
  mist_level_number: number.schlafzimmer_luftbefeuchter_schlafzimmer_nebelstufe
  timer_on: number.schlafzimmer_luftbefeuchter_schlafzimmer_timer_ein
  timer_off: number.schlafzimmer_luftbefeuchter_schlafzimmer_timer_aus
  ambient_light: light.schlafzimmer_luftbefeuchter_schlafzimmer_umgebungslicht
  water_level: binary_sensor.schlafzimmer_luftbefeuchter_schlafzimmer_wasserstand
```
<img width="451" height="546" alt="image" src="https://github.com/user-attachments/assets/18ff05b3-c2ac-4b25-beb5-35999ae99f64" />


### Optionen

| Option | Standard | Beschreibung |
|---|---|---|
| `name` | `Dreo Luftbefeuchter` | Titel der Karte |
| `image` | `/hacsfiles/dreo-humidifier-card/dreo-hhm021.webp` | Pfad zum Produktbild |
| `show_image` | `true` | Bild ein- oder ausblenden |
| `humidity_entity` | – | Optionaler Sensor für die Luftfeuchte (z. B. `sensor.xyz_luftfeuchte`) |
| `water_low_is_on` | `true` | Ist der Wasserstand-Sensor `on`, bedeutet das „Wasser fehlt“. Wenn dein Sensor es umgekehrt meldet, auf `false` setzen. |

### Entitäten

| Schlüssel | Entität | Verhalten |
|---|---|---|
| `display_light` | `switch.…_display_beleuchtung` | Schaltet die Display-Beleuchtung um |
| `mist_level` | `select.…_nebelstufe` | Nebelstufe per Button wählen. Die Optionen kommen aus der Entität. |
| `mist_level_number` | `number.…_nebelstufe` | Zeigt die Nebelstufe als Wert an. Ohne `mist_level` wird sie auch als Schieberegler bedient. |
| `timer_on` | `number.…_timer_ein` | Einschaltzeit mit +/- verstellen, `0` wird als „aus“ angezeigt |
| `timer_off` | `number.…_timer_aus` | Ausschaltzeit mit +/- verstellen, `0` wird als „aus“ angezeigt |
| `ambient_light` | `light.…_umgebungslicht` | Ein/Aus und Helligkeit, falls die Entität `brightness` unterstützt |
| `water_level` | `binary_sensor.…_wasserstand` | Wasserstand-Hinweis im Kopf der Karte |

> **Hinweis zur Nebelstufe:** Die Karte zeigt den Wert der `select`-Entität als Hauptanzeige und bedient sie über Buttons. Die `number`-Entität wird mit angezeigt. Wenn du nur die `number`-Entität hast, nutzt die Karte sie automatisch als Schieberegler.

## Entwicklung

Die Karte besteht aus einer einzigen Datei `dist/dreo-humidifier-card.js`. Änderungen daran wirken nach einem Browser-Neuladen (ggf. mit Cache-Leerung oder Resource-Versionsnummer `?v=2`).

## Lizenz

MIT
