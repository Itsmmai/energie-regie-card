# EnergieRegie

> [!WARNING]
> **Alpha-versie.** Deze kaart is gebouwd voor één specifieke installatie (Sigenergy-accu, evcc, dynamisch contract, P1/watermeter) en wordt nu pas algemeen gemaakt. Verwacht ruwe randjes: lege blokken als een entiteit ontbreekt, opties die nog veranderen en weinig foutmeldingen. Gebruik op eigen risico en meld problemen via *Issues*.
>
> *English: alpha release, Dutch-only UI, built for one specific setup. Expect breaking changes. Every entity must be configured yourself; nothing is auto-detected except the weather entity and the per-device list from the Energy dashboard.*

Een energiedashboard voor Home Assistant in één kaart, gebouwd voor een wandtablet (iPad/Android) en telefoon. Alle blokken kun je aan- en uitzetten, verschuiven, of los op een ander dashboard plaatsen.

**Blokken**

| Blok | Inhoud |
|---|---|
| `header` | Titel, 4-daagse weersverwachting en klok |
| `flow` | Live energiestromen (zon, net, thuisaccu, laadpaal → huis), met popups: **Huis** → stroomverbruik per apparaat, **Thuisaccu** → meters, energiestatistieken (dag/week/maand) en de afgelopen 24 uur |
| `car` | Auto: accu, actieradius, laadvermogen, laadplan en evcc-modusknoppen |
| `solar` | Zonneprognose vandaag/morgen met werkelijke opbrengst, instraling en betrouwbaarheid |
| `prices` | Dynamische stroomprijzen per kwartier (vandaag/morgen), tik voor de prijs op een tijdstip |
| `usage` | Vandaag: netto stroomverbruik, stroomsaldo, gasverbruik en gaskosten |
| `water` | Waterverbruik per dag (7/30 dagen) met live doorstroming |
| `gas` | Gasverbruik per dag (7/30 dagen) met prijs of buitentemperatuur als lijn |

## Installatie

### Via de Marketplace (Home Assistant 2026.11+) of HACS
1. **Instellingen → Marketplace** (of HACS) → ⋮ → **Add from link / Aangepaste repository**.
2. Plak `https://github.com/Itsmmai/energie-regie-card`, type **Dashboard / Lovelace**.
3. Installeer **EnergieRegie** en ververs de browser.


### Handmatig
1. Kopieer `dist/energie-regie-card.js` naar `/config/www/energie-regie/`.
2. Voeg een resource toe: **Instellingen → Dashboards → ⋮ → Resources** → `/local/energie-regie/energie-regie-card.js?v=0.9.0`, type **JavaScript module**.

## Gebruik

### Volledige pagina
Het mooist in een **paneel**-weergave (één kaart over de hele breedte):

```yaml
views:
  - title: Energie
    path: energie
    type: panel
    cards:
      - type: custom:energie-regie-card
```

Blokken aan/uit en in volgorde zetten kan in de visuele editor (vinkjes en ▲▼) of in YAML:

```yaml
type: custom:energie-regie-card
sections: [header, flow, car, solar, prices, usage, water]   # zonder gas
```

Blokken staan automatisch per twee naast elkaar; `header` en `usage` zijn altijd breed, en een blok dat alleen overblijft wordt ook breed. Staat `gas` uit, dan verdwijnen ook de gastegels uit `usage`.

### Losse kaarten
Elk blok bestaat ook als eigen kaart:

```yaml
type: custom:energie-regie-prices-card
```

`energie-regie-header-card`, `-flow-card`, `-car-card`, `-solar-card`, `-prices-card`, `-usage-card` (optie `gas: false`), `-water-card`, `-gas-card`.

## Instellingen

Er zijn **geen standaard-entiteiten**: vul zelf de entiteiten van jouw installatie in. Een blok zonder entiteiten blijft leeg; zet het dan uit via `sections`. Een minimaal voorbeeld:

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

### Algemeen
| Optie | Betekenis |
|---|---|
| `sections` | Lijst met blokken in volgorde (zie boven) |
| `show_footer` | Voetregel met update-tijd en status (`true`) |
| `title`, `title_accent`, `subtitle` | Teksten in de kop |
| `weather` | `weather.*`-entiteit voor de verwachting (leeg = de eerste die gevonden wordt) |
| `battery_name` | Titel van de accu-popup (`Thuisaccu`) |
| `irradiance_source` | Onderschrift bij de instralingstegel, bv. `Buienradar` |

### Kleuren
| Optie | Betekenis |
|---|---|
| `theme` | Kleurset: `regie` (standaard, donkerblauw), `nacht` (zwart, gedimd), `grafiet` (neutraal donker), `licht` of `ha` (volgt je Home Assistant-thema). Of automatisch: `auto` (volgt licht/donker van HA) of `zon` (dag/nacht via `sun.sun`). Een entiteit mag ook: een `input_select` met een setnaam als status, of een `input_boolean` (aan = nacht, uit = dag) |
| `theme_day`, `theme_night` | Welke set overdag en 's nachts bij `auto`, `zon` of een aan/uit-entiteit (`licht` en `nacht`) |
| `colors` | Losse kleuren overschrijven. Geldt voor alle sets, of alleen voor één set als je hem onder de setnaam zet |

Alle kleuren in kaart, grafieken en popups komen uit dezelfde set, zodat alles bij elkaar past. Te overschrijven namen:
`bg1`, `bg2`, `glow`, `panel`, `surface`, `deep`, `line`, `txt`, `mut`, `dim`, `green`, `yellow`, `red`, `cyan`, `orange`,
`purple`, `teal`, `blue`, `slate`, `home`, `batt`, `gas`, `gas2`, `water`, `water2`.

```yaml
theme: zon            # overdag licht, na zonsondergang nacht
theme_day: licht
theme_night: nacht
colors:
  green: "#00c853"    # in alle sets
  nacht:
    txt: "#b0b8c4"    # alleen in de nachtset nog iets zachter
```

Voor een wandtablet kun je ook een automatisering laten schakelen, bijvoorbeeld een `input_select.energie_thema`
met de opties `licht`, `nacht`, `grafiet` en `theme: input_select.energie_thema` in de kaart.

### Energiestromen (vermogen in kW)
| Optie | Betekenis |
|---|---|
| `pv_power` | Zonnevermogen |
| `grid_power` | Netvermogen (+ = afname, − = teruglevering) |
| `battery_power` | Accuvermogen (+ = laden) |
| `battery_soc` | Laadstand thuisaccu (%) |
| `load_power` | Totaal verbruik huis |
| `ems_mode` | Modus van de energiebeheerder (alleen weergave) |

### Auto en laden
`car_name`, `car_model`, `car_image_entity` (een `image.*`-entiteit) of `car_image` (eigen pad, bv. `/local/auto.png`), `car_soc`, `car_range`, `car_fuel_range`, `charge_power` (kW), `charging`, `connected`, `plan_end`, `plan_time`, `session_energy`, `session_price`, `evcc_mode` (`select.*` met opties `off`/`smart`/`now`).

### Prijzen en zon
| Optie | Betekenis |
|---|---|
| `price` | Prijssensor met attribuut `prices: [{from, till, price}]` (bv. Frank Energie), waarden in €/kWh |
| `solar_forecast` | Prognose met attribuut `timeseries` (evcc *Solar forecast*) |
| `solar_today`, `solar_remaining`, `solar_tomorrow` | Prognose in kWh (bv. Forecast.Solar) |
| `pv_today` | Opgewekte energie vandaag |
| `irradiance` | Instraling (W/m²) |

### Vandaag, gas en water
`grid_import_today`, `grid_export_today`, `power_cost_today`, `power_balance_today`, `gas_today`, `gas_price`, `gas_stat` (gasmeter met statistiek), `outside_temp`, `water_today` (m³), `water_flow` (L/min), `water_price`, `water_stat` (watermeter met statistiek).

### Accu-popup
`soh`, `cell_temp`, `pcs_temp`, `grid_status`, `running_state`, `load_today`, `batt_in_today`, `batt_out_today`, en voor de energiestatistieken de cumulatieve tellers `acc_pv`, `acc_load`, `acc_grid_in`, `acc_grid_out`, `acc_batt_in`, `acc_batt_out`. Schaal van de meters: `pv_max` (kW).

### Stroomverbruik-popup
De apparatenlijst komt automatisch uit **Instellingen → Energie → Individuele apparaten**, inclusief de hiërarchie ("valt onder"). Zonder Energie-instellingen gebruikt de kaart `consumers: [{entity, name, icon}]`. `consumers_max` bepaalt hoeveel apparaten de popup toont, `standby_power` toont sluimerverbruik.

## Ontwikkeling
Eén bestand zonder build-stap: `dist/energie-regie-card.js`. Testen met `npm install && npm test` (syntaxcontrole plus een rooktest met nep-HA). Een nieuwe versie: hoog `ERC_VERSION` op, werk `CHANGELOG.md` bij en start **Actions → Release → Run workflow**. Versies onder 1.0 worden als alpha/pre-release gepubliceerd. Zie ook `CLAUDE.md`.

## Licentie
MIT
