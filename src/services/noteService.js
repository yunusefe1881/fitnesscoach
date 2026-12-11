import { notesRepo } from '../data/repositories.js';

/**
 * Private trainer notes. Every read/write is scoped by trainerId, so a note is
 * only ever returned to the trainer who wrote it (students never call this).
 */
export async function getNotes(trainerId, studentId) {
  const notes = await notesRepo.findAll({ where: { trainerId, studentId } });
  return notes.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));
}

function cleanContent(content) {
  const text = (content || '').trim();
  if (!text) throw new Error('Note cannot be empty.');
  if (text.length > 2000) throw new Error('Note is too long (max 2000 characters).');
  return text;
}

export async function addNote(trainerId, studentId, content) {
  return notesRepo.insert({ trainerId, studentId, content: cleanContent(content), pinned: false });
}

async function ownNote(trainerId, noteId) {
  const note = await notesRepo.findById(noteId);
  if (!note || note.trainerId !== trainerId) throw new Error('Note not found.');
  return note;
}

export async function updateNote(trainerId, noteId, content) {
  await ownNote(trainerId, noteId);
  return notesRepo.update(noteId, { content: cleanContent(content) });
}

export async function togglePinNote(trainerId, noteId) {
  const note = await ownNote(trainerId, noteId);
  return notesRepo.update(noteId, { pinned: !note.pinned });
}

export async function deleteNote(trainerId, noteId) {
  await ownNote(trainerId, noteId);
  return notesRepo.remove(noteId);
}
