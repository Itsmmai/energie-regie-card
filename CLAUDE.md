# CLAUDE.md — EnergieRegie

Instructies voor Claude bij het werken aan deze repo. Lees dit eerst.

## Communicatie
- **Altijd in het Nederlands antwoorden.** Kort en zakelijk, geen geslijm; "nee" is ook een antwoord.
- De eigenaar (Ab) is geen programmeur maar wel technisch: leg uit wat er verandert en waarom, zonder jargon-lappen.
- Eén wens per sessie. Werk op een branch en lever een pull request op; Ab merget zelf.

## Wat dit is
Eén Lovelace-kaart voor Home Assistant (`dist/energie-regie-card.js`), vanilla JS met Shadow DOM, geen build-stap.
Geïnstalleerd via de HA Marketplace (opvolger van HACS) als plugin. Status: **alpha** (versie 0.x).

### Opbouw van het bestand
- `ERC_VERSION` bovenaan: versienummer, ook gebruikt door de release-workflow.
- `ERC_DEFAULTS`: alle opties met standaardwaarde. **Geen persoonlijke entiteiten** in de code; alles komt uit de kaartconfig.
- `ERC_SECTIONS`: de blokken `header, flow, car, solar, prices, usage, water, gas` (naam + of ze breed zijn).
- `_build()`: bouwt de HTML per blok (`SEC`), koppelt blokken per twee naast elkaar. `c._solo` = losse kaart.
- Renderfuncties controleren eerst of hun element bestaat, zodat een uitgeschakeld blok geen fouten geeft.
- `set hass` → rAF-gethrottelde `_update()`. Historie via WS `history/history_during_period`, statistiek via
  `recorder/statistics_during_period` (`units: {energy: "kWh"}`), apparaten via `energy/get_prefs`, weer via
  `weather/subscribe_forecast` (`_wid()` kiest automatisch de eerste `weather.*` als `weather` leeg is).
- Grafieken zijn SVG met `preserveAspectRatio="none"` en `vector-effect: non-scaling-stroke`.
- `ERCEditor` = visuele editor (`energie-regie-card-editor`), blokken aan/uit en ▲▼.
- `ERCSectionCard`-subklassen = losse kaarten `energie-regie-<blok>-card`.
- Popups: Huis (verbruik per apparaat), Thuisaccu (meters, sankey "Energiestatistieken", 24 uur, gezondheid).

### Regels voor wijzigingen
- Nieuwe optie? Toevoegen aan `ERC_DEFAULTS` (standaard `null`/leeg), documenteren in `README.md`.
- Nieuw blok? Toevoegen aan `ERC_SECTIONS`, `SEC`, een losse kaartklasse, de editor, README en de lijst in `test/smoke.mjs`.
- Tekst die van de gebruiker komt altijd escapen (er is een `_e`/`esc`-helper).
- Lege entiteiten (`null`) mogen nooit crashen: `_st(null)` geeft `undefined`; filter id-lijsten met `.filter(Boolean)`.
- UI-teksten in het Nederlands.

## Testen
```
npm install
npm test
```
Doet `node --check` plus een rooktest (`test/smoke.mjs`) met linkedom en nep-HA: lege config, voorbeeldconfig
(`test/example-config.json`) en alle losse kaarten. Moet "alles ok" geven vóór elke PR.
Visueel testen kan alleen in Ab's eigen HA; vraag hem dan te kijken.

## Release maken
1. Hoog `ERC_VERSION` op in `dist/energie-regie-card.js` en vul `CHANGELOG.md` aan.
2. PR mergen naar `main`.
3. Ab start op GitHub **Actions → Release → Run workflow**. Versies onder 1.0 krijgen automatisch "(alpha)" en worden pre-release.
4. In HA: **Instellingen → Marketplace → EnergieRegie → updaten**, daarna harde refresh. ("Bèta tonen" staat aan voor deze repo, anders ziet de Marketplace pre-releases niet.)

## Bekende valkuilen
- Vanuit een Claude-sessie kunnen **geen tags** gepusht worden (403) en **geen repo-instellingen** gewijzigd worden. Branches pushen en PR's openen werkt wel. Release dus via de workflow.
- Het GitHub-token op Ab's Debian-server heeft geen beheerrechten; repo-instellingen doet Ab zelf in de GitHub-UI.
- Een kaart nooit twee keer registreren: de Marketplace zet zelf de resource `/local/community/energie-regie-card/...`. Geen extra handmatige resource toevoegen (dubbele `customElements.define` breekt de kaart).
- De oude handmatige versies en backups staan op HA in `/config/energie-regie-oud` (niet meer in gebruik).

## Ab's eigen installatie (alleen ter referentie)
- Dashboard `dashboard-homesweethome`, view `energie` (paneel met één `custom:energie-regie-card`). Al zijn entiteiten staan
  in die kaartconfig, niet in de code. Wijzig die config alleen via de HA-koppeling (ha-mcp) en alleen als Ab erom vraagt.
- Hardware/integraties: Sigenergy-accu en -omvormer, evcc (wallbox, zonneprognose), Frank Energie (prijzen), WaterP1-meter, FordPass.
- Open punt: de lijn "werkelijk" in het zonneblok (`pv_power` = `sensor.sigen_plant_sigen_pv_power`) lijkt te laag te meten;
  mogelijk is `sensor.sigen_plant_pv_power_2` beter.
- Ideeën: entiteit-kiezers in de editor, blok voor warmtepomp/stadsverwarming, een screenshot in de README (dan `images` weer uit de ignore-lijst van `validate.yml` halen; nodig voor opname in de standaard HACS-catalogus).
- Wens: **signalering**. Berichten naar de mobiele app (`notify.mobile_app_*`), Pushover en andere `notify.*`-diensten,
  plus koppeling met alerting (HA `alert`, Alert2, Alert Redux). Let op: de kaart draait alleen als een dashboard open
  staat, dus versturen hoort níet in de kaart maar in HA zelf. Richting: (1) blueprint(s) in de repo met een kiesbare
  `notify`-dienst. Gewenste signalen, eerst deze: **waterlek** (continu doorstromen, bv. > x l/min langer dan y min of
  geen nulmoment in z uur), **hoog stroomverbruik** (netafname/huisverbruik boven drempel langer dan y min),
  **hoog gasverbruik** (m³/uur of dagtotaal boven drempel). Daarna: negatieve prijs, accu vol/leeg, auto klaar met laden.
  Drempels en duur als blueprint-invoer, met herhaal-/stilteperiode tegen spam; (2) de kaart tóónt actieve meldingen (lijst `alerts:` met alert-entiteiten, badge in de header,
  eventueel knop bevestigen/snoozen via de service van de alert-integratie).
- Kleine, makkelijk terug te draaien HA-wijzigingen mag je doen; vraag eerst bij herstarts, updates, restores en beveiliging.
