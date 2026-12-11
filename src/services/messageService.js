import { messagesRepo, studentsRepo, usersRepo } from '../data/repositories.js';
import { ROLES } from '../constants.js';
import { toPublicUser } from './authService.js';

const MAX_LENGTH = 2000;

/** Users this user is allowed to chat with. */
async function getContacts(user) {
  if (user.role === ROLES.trainer) {
    const students = await studentsRepo.findAll({ where: { trainerId: user.id } });
    const users = await usersRepo.findAll({ where: { id: students.map((s) => s.userId) } });
    return users.map((u) => ({ ...toPublicUser(u), studentId: students.find((s) => s.userId === u.id)?.id }));
  }
  const student = await studentsRepo.findOne({ userId: user.id });
  if (!student) return [];
  const trainer = await usersRepo.findById(student.trainerId);
  return trainer ? [toPublicUser(trainer)] : [];
}

function involves(message, a, b) {
  return (message.senderId === a && message.receiverId === b) || (message.senderId === b && message.receiverId === a);
}

/** Conversation list, newest activity first. */
export async function getConversations(user) {
  const contacts = await getContacts(user);
  const sent = await messagesRepo.findAll({ where: { senderId: user.id } });
  const received = await messagesRepo.findAll({ where: { receiverId: user.id } });
  const all = [...sent, ...received];

  return contacts
    .map((contact) => {
      const thread = all.filter((m) => involves(m, user.id, contact.id)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      return {
        contact,
        lastMessage: thread[thread.length - 1] || null,
        unread: thread.filter((m) => m.receiverId === user.id && !m.readAt).length,
      };
    })
    .sort((a, b) => {
      if (!a.lastMessage && !b.lastMessage) return a.contact.name.localeCompare(b.contact.name);
      if (!a.lastMessage) return 1;
      if (!b.lastMessage) return -1;
      return b.lastMessage.createdAt.localeCompare(a.lastMessage.createdAt);
    });
}

export async function getThread(userId, contactId) {
  const sent = await messagesRepo.findAll({ where: { senderId: userId, receiverId: contactId } });
  const received = await messagesRepo.findAll({ where: { senderId: contactId, receiverId: userId } });
  return [...sent, ...received].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function sendMessage(senderId, receiverId, content) {
  const text = (content || '').trim();
  if (!text) throw new Error('Message cannot be empty.');
  if (text.length > MAX_LENGTH) throw new Error(`Message is too long (max ${MAX_LENGTH} characters).`);
  return messagesRepo.insert({ senderId, receiverId, content: text, readAt: null });
}

export async function markThreadRead(userId, contactId) {
  return messagesRepo.updateWhere({ senderId: contactId, receiverId: userId, readAt: null }, { readAt: new Date().toISOString() });
}

export async function getUnreadCount(userId) {
  return messagesRepo.count({ receiverId: userId, readAt: null });
}

/** Most recent messages received by the user, with sender info. */
export async function getRecentReceived(userId, limit = 5) {
  const messages = await messagesRepo.findAll({ where: { receiverId: userId }, orderBy: ['createdAt', 'desc'], limit });
  const senders = await usersRepo.findAll({ where: { id: [...new Set(messages.map((m) => m.senderId))] } });
  return messages.map((m) => ({ ...m, sender: toPublicUser(senders.find((u) => u.id === m.senderId)) }));
}
