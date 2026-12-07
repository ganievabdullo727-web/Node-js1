import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const file = process.env.NOTES_FILE ?? "data/notes.json";

export async function saveNotes(notes) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(notes, null, 2));
}

export async function loadNotes() {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}