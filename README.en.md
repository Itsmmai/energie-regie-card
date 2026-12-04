# EnergieRegie

🇳🇱 [Nederlands](README.md) · 🇬🇧 English

> [!WARNING]
> **Alpha release.** This card was built for one specific setup (Sigenergy home battery, evcc, dynamic energy contract, P1/water meter) and is only now being made generic. Expect rough edges: empty blocks when an entity is missing, options that may still change, and few error messages. Use at your own risk and report problems via *Issues*.
>
> The card's interface is **Dutch only** for now. Every entity must be configured yourself; nothing is auto-detected except the weather entity and the per-device list from the Energy dashboard.

An energy dashboard for Home Assistant in a single card, built for a wall tablet (iPad/Android) and phone. Every block can be switched on and off, reordered, or placed on its own on another dashboard.

**Blocks**

| Block | Contents |
|---|---|
| `header` | Title, 4-day weather forecast and clock |
| `flow` | Live energy flows (solar, grid, home battery, EV charger → house), with popups: **Huis** (house) → power usage per device, **Thuisaccu** (home battery) → gauges, energy statistics (day/week/month) and the last 24 hours |
| `car` | Car: battery, range, charging power, charge plan and evcc mode buttons |
| `solar` | Solar forecast today/tomorrow with actual yield, irradiance and reliability |
| `prices` | Dynamic electricity prices per 15 minutes (today/tomorrow), tap for the price at a given time |
| `usage` | Today: net electricity usage, electricity balance, gas usage and gas cost |
| `water` | Water usage per day (7/30 days) with live flow |
| `gas` | Gas usage per day (7/30 days) with price or outside temperature as a line |

## Installation

### Via the Marketplace (Home Assistant 2026.11+) or HACS
1. **Settings → Marketplace** (or HACS) → ⋮ → **Add from link / Custom repository**.
2. Paste `https://github.com/Itsmmai/energie-regie-card`, type **Dashboard / Lovelace**.
3. Install **EnergieRegie** and refresh the browser.

### Manual
1. Copy `dist/energie-regie-card.js` to `/config/www/energie-regie/`.
2. Add a resource: **Settings → Dashboards → ⋮ → Resources** → `/local/energie-regie/energie-regie-card.js?v=0.9.0`, type **JavaScript module**.

## Usage

### Full page
Looks best in a **panel** view (one card across the full width):

```yaml
views:
  - title: Energie
    path: energie
    type: panel
    cards:
      - type: custom:energie-regie-card
```

Blocks can be switched on/off and reordered in the visual editor (checkboxes and ▲▼) or in YAML:

```yaml
type: custom:energie-regie-card
sections: [header, flow, car, solar, prices, usage, water]   # without gas
```

Blocks are automatically placed two side by side; `header` and `usage` are always full width, and a block left on its own also becomes full width. If `gas` is off, the gas tiles in `usage` disappear as well.

### Separate cards
Every block also exists as its own card:

```yaml
type: custom:energie-regie-prices-card
```

`energie-regie-header-card`, `-flow-card`, `-car-card`, `-solar-card`, `-prices-card`, `-usage-card` (option `gas: false`), `-water-card`, `-gas-card`.

## Configuration

There are **no default entities**: fill in the entities of your own installation. A block without entities stays empty; switch it off via `sections`. A minimal example:

```yaml
type: custom:energie-regie-card
sections: [header, flow, prices, usage]
pv_power: sensor.pv_power
grid_power: sensor.grid_power
battery_power: sensor.battery_power
battery_soc: sensor.battery_soc
load_power: sensor.house_power
price: sensor.electricity_price
```

### General
| Option | Meaning |
|---|---|
| `sections` | List of blocks in order (see above) |
| `show_footer` | Footer line with update time and status (`true`) |
| `title`, `title_accent`, `subtitle` | Texts in the header |
| `weather` | `weather.*` entity for the forecast (empty = the first one found) |
| `battery_name` | Title of the battery popup (`Thuisaccu`) |
| `irradiance_source` | Caption under the irradiance tile, e.g. `Buienradar` |

### Energy flows (power in kW)
| Option | Meaning |
|---|---|
| `pv_power` | Solar power |
| `grid_power` | Grid power (+ = import, − = export) |
| `battery_power` | Battery power (+ = charging) |
| `battery_soc` | Home battery state of charge (%) |
| `load_power` | Total house consumption |
| `ems_mode` | Mode of the energy management system (display only) |

### Car and charging
`car_name`, `car_model`, `car_image_entity` (an `image.*` entity) or `car_image` (your own path, e.g. `/local/car.png`), `car_soc`, `car_range`, `car_fuel_range`, `charge_power` (kW), `charging`, `connected`, `plan_end`, `plan_time`, `session_energy`, `session_price`, `evcc_mode` (`select.*` with options `off`/`smart`/`now`).

### Prices and solar
| Option | Meaning |
|---|---|
| `price` | Price sensor with attribute `prices: [{from, till, price}]` (e.g. Frank Energie), values in €/kWh |
| `solar_forecast` | Forecast with attribute `timeseries` (evcc *Solar forecast*) |
| `solar_today`, `solar_remaining`, `solar_tomorrow` | Forecast in kWh (e.g. Forecast.Solar) |
| `pv_today` | Energy produced today |
| `irradiance` | Irradiance (W/m²) |

### Today, gas and water
`grid_import_today`, `grid_export_today`, `power_cost_today`, `power_balance_today`, `gas_today`, `gas_price`, `gas_stat` (gas meter with statistics), `outside_temp`, `water_today` (m³), `water_flow` (L/min), `water_price`, `water_stat` (water meter with statistics).

### Battery popup
`soh`, `cell_temp`, `pcs_temp`, `grid_status`, `running_state`, `load_today`, `batt_in_today`, `batt_out_today`, and for the energy statistics the cumulative counters `acc_pv`, `acc_load`, `acc_grid_in`, `acc_grid_out`, `acc_batt_in`, `acc_batt_out`. Gauge scale: `pv_max` (kW).

### Power usage popup
The device list comes automatically from **Settings → Energy → Individual devices**, including the hierarchy ("upstream device"). Without Energy settings the card uses `consumers: [{entity, name, icon}]`. `consumers_max` sets how many devices the popup shows, `standby_power` shows standby consumption.

## Development
A single file without a build step: `dist/energie-regie-card.js`. Test with `npm install && npm test` (syntax check plus a smoke test with a fake HA). A new version: bump `ERC_VERSION`, update `CHANGELOG.md` and run **Actions → Release → Run workflow**. Versions below 1.0 are published as alpha/pre-release. See also `CLAUDE.md`.

## License
MIT
