// Rooktest: laadt de kaart in een nagebootste browser met nep-HA en controleert
// dat alles zonder fouten rendert (lege config, voorbeeldconfig, alle losse kaarten).
// Gebruik: npm install && npm test
import { parseHTML } from "linkedom";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { window, document, customElements, HTMLElement } = parseHTML("<html><body></body></html>");
Object.assign(globalThis, { window, document, customElements, HTMLElement,
  requestAnimationFrame: (f) => setTimeout(f, 0), cancelAnimationFrame: clearTimeout });
window.customCards = [];

const errs = [];
process.on("uncaughtException", (e) => errs.push(e.message));
process.on("unhandledRejection", (e) => errs.push(String(e)));
await import(pathToFileURL(path.join(here, "../dist/energie-regie-card.js")).href);

const example = JSON.parse(fs.readFileSync(path.join(here, "example-config.json"), "utf8"));
const states = {};
for (const v of Object.values(example)) if (typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v))
  states[v] = { state: v.startsWith("weather.") ? "sunny" : "1.5", attributes: { temperature: 5 } };
const hass = { states, connection: { subscribeMessage: async () => () => {} },
  callWS: async () => ({}), callApi: async () => [], locale: { language: "nl" }, language: "nl" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let fail = 0;
for (const [name, cfg] of [["leeg", {}], ["voorbeeld", example]]) {
  const el = document.createElement("energie-regie-card"); document.body.appendChild(el);
  try { el.setConfig(cfg); el.hass = hass; await wait(200); el.hass = { ...hass }; await wait(200);
    if (!el.shadowRoot?.querySelector(".wrap")) throw new Error("geen .wrap gerenderd");
    console.log(`ok   ${name}`);
  } catch (e) { fail++; console.log(`FOUT ${name}: ${e.message}`); }
}
for (const k of ["header", "flow", "car", "solar", "prices", "usage", "water", "gas"]) {
  const el = document.createElement(`energie-regie-${k}-card`); document.body.appendChild(el);
  try { el.setConfig({}); el.hass = hass; await wait(50); console.log(`ok   ${k}-card`); }
  catch (e) { fail++; console.log(`FOUT ${k}-card: ${e.message}`); }
}
await wait(300);
if (errs.length) { fail += errs.length; console.log("async fouten:", errs.slice(0, 5)); }
console.log(fail ? `${fail} fout(en)` : "alles ok");
process.exit(fail ? 1 : 0);
