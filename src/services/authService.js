import { usersRepo } from '../data/repositories.js';
import { sessionStore } from '../data/session.js';
import { ROLES, ROLE_LABELS } from '../constants.js';

/** Never expose the password field outside the service layer. */
export function toPublicUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

export async function login({ email, password, role }) {
  const user = await usersRepo.findOne({ email: email.trim().toLowerCase() });
  // Prototype only: passwords are compared in plain text. A real backend
  // must hash passwords (bcrypt/argon2) and verify on the server.
  if (!user || user.password !== password) throw new Error('E-posta veya şifre hatalı.');
  if (role && user.role !== role) {
    throw new Error(`Bu hesap ${ROLE_LABELS[user.role]} olarak kayıtlı. Yukarıdan rolü değiştirin.`);
  }
  sessionStore.set({ userId: user.id, startedAt: new Date().toISOString() });
  return toPublicUser(user);
}

export function logout() {
  sessionStore.clear();
}

export async function getSessionUser() {
  const session = sessionStore.get();
  if (!session?.userId) return null;
  const user = await usersRepo.findById(session.userId);
  if (!user) sessionStore.clear();
  return toPublicUser(user);
}

export async function isEmailTaken(email, exceptUserId) {
  const existing = await usersRepo.findOne({ email: email.trim().toLowerCase() });
  return Boolean(existing && existing.id !== exceptUserId);
}

export async function registerTrainer({ name, email, password }) {
  if (await isEmailTaken(email)) throw new Error('Bu e-posta ile kayıtlı bir hesap zaten var.');
  const user = await usersRepo.insert({
    role: ROLES.trainer,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    avatar: null,
    title: 'Kişisel Antrenör',
  });
  sessionStore.set({ userId: user.id, startedAt: new Date().toISOString() });
  return toPublicUser(user);
}

export async function updateProfile(userId, { name, email, avatar, title }) {
  if (email && (await isEmailTaken(email, userId))) throw new Error('Bu e-posta zaten kullanılıyor.');
  const patch = { name: name?.trim(), avatar };
  if (email) patch.email = email.trim().toLowerCase();
  if (title !== undefined) patch.title = title;
  return toPublicUser(await usersRepo.update(userId, patch));
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await usersRepo.findById(userId);
  if (!user || user.password !== currentPassword) throw new Error('Mevcut şifre hatalı.');
  await usersRepo.update(userId, { password: newPassword });
}
