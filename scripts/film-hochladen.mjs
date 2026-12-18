/**
 * Lädt die Filmszenen (Videoclips) und Standbilder in deinen Supabase-Speicher
 * "vorlagen/film/". Nur EINMAL nötig (und wieder, wenn sich eine Szene ändert).
 *
 * Starten:  npm run film-hochladen
 * Braucht SUPABASE_URL und SUPABASE_SECRET_KEY in .env.local.
 */
import { readFile, readdir } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const liste = JSON.parse(await readFile(new URL("../src/config/film-clips.json", import.meta.url)));
const url = process.env.SUPABASE_URL?.trim();
const schluessel = process.env.SUPABASE_SECRET_KEY?.trim();
if (!url || !schluessel) {
  console.error("❌ SUPABASE_URL oder SUPABASE_SECRET_KEY fehlt in .env.local");
  process.exit(1);
}
const basis = new URL(url).origin;
const db = createClient(basis, schluessel, { auth: { persistSession: false } });
const ORDNER = "film";

async function hochladen(name, daten, typ) {
  const { error } = await db.storage.from("vorlagen").upload(`${ORDNER}/${name}`, daten, { contentType: typ, upsert: true });
  if (error) throw new Error(`${name}: ${error.message}`);
  // Prüfen, ob die Datei öffentlich abrufbar ist
  const test = await fetch(`${basis}/storage/v1/object/public/vorlagen/${ORDNER}/${name}`, { method: "HEAD" });
  if (!test.ok) throw new Error(`${name} ist hochgeladen, aber nicht öffentlich erreichbar (${test.status}). Ist der Speicher "vorlagen" öffentlich (Public)?`);
}

const nurFehlende = !process.argv.includes("--alle");
const { data: vorhanden } = await db.storage.from("vorlagen").list(ORDNER, { limit: 1000 });
const schonDa = new Set((vorhanden ?? []).map((d) => d.name));

const clips = Object.entries(liste.clips);
let n = 0;
for (const [nr, clip] of clips) {
  n++;
  if (nurFehlende && schonDa.has(clip.datei)) {
    console.log(`⏭️  ${n}/${clips.length} Szene ${nr} ist schon da`);
    continue;
  }
  process.stdout.write(`⬇️  ${n}/${clips.length} Szene ${nr} wird geladen … `);
  const antwort = await fetch(liste.higgsfieldBasis + clip.quelle);
  if (!antwort.ok) throw new Error(`Szene ${nr} konnte nicht von Higgsfield geladen werden (${antwort.status})`);
  const daten = new Uint8Array(await antwort.arrayBuffer());
  process.stdout.write(`${(daten.length / 1024 / 1024).toFixed(1)} MB, hochladen … `);
  await hochladen(clip.datei, daten, "video/mp4");
  console.log("✅");
}

const standbildOrdner = new URL("../film/standbilder/", import.meta.url);
for (const name of await readdir(standbildOrdner)) {
  if (!name.endsWith(".jpg")) continue;
  await hochladen(name, await readFile(new URL(name, standbildOrdner)), "image/jpeg");
  console.log(`✅ Standbild ${name}`);
}

console.log("\n🎉 Fertig! Alle Filmszenen liegen in Supabase unter vorlagen/film/.");
