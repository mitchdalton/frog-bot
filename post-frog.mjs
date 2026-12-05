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
const name = taxon.preferred_common_name ?? frog.sci;
const imageUrl = photo.medium_url.replace("medium", "large");

const month = (d) => d.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
const thisMonth = month(now);
const nextMonth = month(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)));

const send = async (content) => {
  const res = await fetch(WEBHOOK, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
  });
  if (!res.ok) throw new Error(`Discord ${res.status}: ${await res.text()}`);
};

await send(`${thisMonth}'s frog of the month is the ${name}!`);
await send(imageUrl);
await send(`Stay tuned for ${nextMonth}'s frog of the month!`);