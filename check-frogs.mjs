import { FROGS } from "./frogs.mjs";
const api = "https://api.inaturalist.org/v1/taxa";
for (const f of FROGS) {
  const r = (await (await fetch(
    `${api}?q=${encodeURIComponent(f.sci)}&rank=species&taxon_id=20978`
  )).json()).results[0];
  const p = r?.default_photo;
  const status = !r ? "NO MATCH" : r.name === f.sci ? "OK" : `RENAMED -> ${r.name}`;
  console.log(f.sci.padEnd(32), status.padEnd(28), p ? (p.license_code ?? "no-license") : "no-photo");
  await new Promise((res) => setTimeout(res, 700));
}