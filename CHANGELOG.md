# Changelog

## 0.10.0 (alpha)
- Kleurthema's: vaste sets `regie` (standaard), `nacht`, `grafiet`, `licht` en `ha` (volgt het Home Assistant-thema).
- Automatisch wisselen: `theme: auto` (licht/donker van HA) of `theme: zon` (dag/nacht via `sun.sun`), met `theme_day` en `theme_night`.
- `theme` mag ook een entiteit zijn (input_select met setnaam, of input_boolean: aan = nacht), handig voor automatiseringen.
- `colors` om losse kleuren te overschrijven, voor alle sets of per set.
- Alle kleuren in kaart, grafieken en popups komen nu uit één set variabelen; keuze ook in de visuele editor.

## 0.9.0 (alpha, eerste openbare versie)
- Geen persoonlijke standaard-entiteiten meer; alles moet in de kaartconfig.
- Nieuwe opties `battery_name` en `irradiance_source`.
- `weather` mag leeg blijven: de eerste `weather.*`-entiteit wordt gebruikt.
- Voetregel toont "EMS:" in plaats van een merknaam.
- Lege entiteiten worden uit history-/statistiekopvragingen gefilterd.

## 0.8.0
- Blokken aan/uit en verschuifbaar (`sections`), visuele editor met vinkjes en ▲▼.
- Elk blok ook als losse kaart (`energie-regie-<blok>-card`).
- Zonder gas verdwijnen de gastegels uit "Vandaag".

## 0.7.0
- Waterblok (7/30 dagen, live doorstroming).
- Popup **Huis** (stroomverbruik per apparaat uit de Energie-instellingen) en popup **Thuisaccu** (meters, energiestatistieken, afgelopen 24 uur, gezondheid).

## 0.6.0
- Stroomverbruik per apparaat, hiërarchie uit de Energie-instellingen.

## 0.5.x
- Tik/hover in de prijsgrafiek toont de prijs per kwartier.

## 0.4.x
- Zon- en prijsblok gelijk uitgelijnd met kerncijfertegels.

## 0.3.x
- Gasblok met prijs- of temperatuurlijn en graaddagen.

## 0.2.0
- Prijzen per hele dag met nu-markering, zonneprognose met werkelijke opbrengst.

## 0.1.0
- Eerste versie.
