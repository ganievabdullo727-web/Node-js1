import { loadNotes, saveNotes } from "./store.js";

export async function add(text) {
  if (!text.trim()) {
    throw new Error("Usage: add <text>");
  }

  const notes = await loadNotes();
  const id = notes.length ? notes.at(-1).id + 1 : 1;

  notes.push({
    id,
    text,
    createdAt: new Date().toISOString()
  });

  await saveNotes(notes);

  console.log(`Added #${id}: ${text}`);
}

export async function list() {
  const notes = await loadNotes();

  if (notes.length === 0) {
    console.log("No notes yet");
    return;
  }

  for (const note of notes) {
    console.log(`#${note.id} ${note.text}`);
  }
}

export async function remove(id) {
  const notes = await loadNotes();

  const filteredNotes = notes.filter(
    (note) => note.id !== Number(id)
  );

  if (filteredNotes.length === notes.length) {
    throw new Error("Note not found");
  }

  await saveNotes(filteredNotes);

  console.log(`Removed #${id}`);
}
export async function search(word) {
  const notes = await loadNotes();

  const results = notes.filter((note) =>
    note.text.toLowerCase().includes(word.toLowerCase())
  );

  if (results.length === 0) {
    console.log("No notes found");
    return;
  }

  for (const note of results) {
    console.log(`#${note.id} ${note.text}`);
  }
}
export function help() {
  console.log("Available commands:");
  console.log("add <text> - Add a note");
  console.log("list - Show all notes");
  console.log("remove <id> - Remove a note");
  console.log("search <word> - Search notes");
  console.log("--help - Show all commands");
}