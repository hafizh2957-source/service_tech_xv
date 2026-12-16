import fs from "node:fs";
import path from "node:path";
import { createSeedData } from "./seed.js";

const dbFile = path.resolve(process.env.DB_FILE || "data/db.json");

function load() {
  if (!fs.existsSync(dbFile)) {
    const seed = createSeedData();
    save(seed);
    return seed;
  }
  return JSON.parse(fs.readFileSync(dbFile, "utf8"));
}

function save(data) {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  const tempFile = `${dbFile}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2));
  fs.renameSync(tempFile, dbFile);
}

export const db = load();

export function persist() {
  save(db);
}

export function resetDatabaseForTest() {
  const seed = createSeedData();
  for (const key of Object.keys(db)) delete db[key];
  Object.assign(db, seed);
  persist();
}
