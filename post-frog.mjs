const WEBHOOK = process.env.DISCORD_WEBHOOK_URL;

import { FROGS } from "./frogs.mjs";

const now = new Date();
const frog = FROGS[(now.getUTCFullYear() * 12 + now.getUTCMonth()) % FROGS.length];

const api = "https://api.inaturalist.org/v1/taxa";
const search = await (await fetch(
  `${api}?q=${encodeURIComponent(frog.sci)}&rank=species&taxon_id=20979`
)).json();
const id = search.results[0].id;
const taxon = (await (await fetch(`${api}/${id}`)).json()).results[0];

const photo = taxon.default_photo;
const summary = (taxon.wikipedia_summary ?? "").replace(/<[^>]+>/g, "").split(". ")[0];

const embed = {
  title: `${taxon.preferred_common_name ?? frog.sci}`,
  description: `*${taxon.name}*\n\n${summary}.`,
  image: { url: photo.medium_url.replace("medium", "large") },
  
  /*
  
  fields: [
    { name: "Fun facts", value: frog.facts.map(f => `• ${f}`).join("\n") },
    ...(taxon.conservation_status
      ? [{ name: "IUCN status", value: taxon.conservation_status.status_name, inline: true }]
      : []),
  ],
  footer: { text: `Photo: ${photo.attribution} · via iNaturalist` },
  url: `https://www.inaturalist.org/taxa/${id}`, 
  
  */
};

const month = (d) => d.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
const thisMonth = month(now);
const nextMonth = month(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)));

const send = async (payload) => {
  const res = await fetch(WEBHOOK, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
};

await send({
  content: `${thisMonth}'s frog of the month is the ${taxon.preferred_common_name ?? frog.sci}!`,
  //embeds: [embed],
});
await send ({ content: `![]( ${photo.medium_url.replace("medium", "large") })` });
await send({ content: `Stay tuned for ${nextMonth}'s frog of the month!` });