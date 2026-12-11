import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCheck, MessageSquare, Search, Send, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getConversations, getThread, markThreadRead, sendMessage } from '../../services/messageService.js';
import { Avatar, Button, Card, EmptyState, Loader, PageHeader } from '../../components/ui/index.js';
import { formatDate, formatTime, relativeTime, toISODate, todayISO } from '../../utils/date.js';

function dayLabel(iso) {
  const date = toISODate(iso);
  if (date === todayISO()) return 'Today';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date === toISODate(yesterday)) return 'Yesterday';
  return formatDate(iso, { weekday: 'long', day: 'numeric', month: 'short' });
}

function Thread({ user, contact, onBack }) {
  const toast = useToast();
  const thread = useQuery(() => getThread(user.id, contact.id), [user.id, contact.id]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const messages = thread.data || [];

  // Mark incoming messages as read whenever the open thread has unread ones.
  useEffect(() => {
    if (messages.some((m) => m.receiverId === user.id && !m.readAt)) markThreadRead(user.id, contact.id);
  }, [messages, user.id, contact.id]);

  useEffect(() => {
    // Scroll only the message pane (not the whole page) to the newest message.
    const pane = endRef.current?.parentElement;
    if (pane) pane.scrollTop = pane.scrollHeight;
  }, [messages.length, contact.id]);

  const send = async (e) => {
    e?.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await sendMessage(user.id, contact.id, text);
      setText('');
    } catch (err) {
      toast.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat__thread">
      <div className="chat__thread-head">
        {onBack && <Button variant="ghost" size="sm" iconOnly icon={ArrowLeft} className="chat__back" onClick={onBack} aria-label="Back to conversations" />}
        <Avatar name={contact.name} src={contact.avatar} size={38} />
        <div className="grow">
          <div style={{ fontWeight: 600 }}>{contact.name}</div>
          <div className="text-xs subtle" style={{ textTransform: 'capitalize' }}>{contact.role === 'trainer' ? contact.title || 'Trainer' : 'Student'}</div>
        </div>
        {user.role === 'trainer' && contact.studentId && (
          <Link to={`/trainer/students/${contact.studentId}`}>
            <Button variant="secondary" size="sm" icon={UserRound}>Profile</Button>
          </Link>
        )}
      </div>

      <div className="chat__messages">
        {thread.loading && !thread.data ? (
          <Loader />
        ) : messages.length === 0 ? (
          <EmptyState icon={MessageSquare} compact title="No messages yet" description={`Say hi to ${contact.name.split(' ')[0]} 👋`} />
        ) : (
          messages.map((m, i) => {
            const mine = m.senderId === user.id;
            const showDay = i === 0 || toISODate(messages[i - 1].createdAt) !== toISODate(m.createdAt);
            return (
              <Fragment key={m.id}>
                {showDay && <div className="chat__day">{dayLabel(m.createdAt)}</div>}
                <div className={`bubble ${mine ? 'bubble--out' : 'bubble--in'}`}>
                  {m.content}
                  <div className="bubble__meta">
                    {formatTime(m.createdAt)}
                    {mine &&
                      (m.readAt ? (
                        <CheckCheck size={14} className="read" aria-label="Read" />
                      ) : (
                        <Check size={14} aria-label="Sent, unread" />
                      ))}
                  </div>
                </div>
              </Fragment>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form className="chat__composer" onSubmit={send}>
        <textarea
          className="textarea"
          rows={1}
          value={text}
          maxLength={2000}
          placeholder={`Message ${contact.name.split(' ')[0]}…`}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          aria-label="Message"
        />
        <Button type="submit" iconOnly icon={Send} loading={sending} disabled={!text.trim()} aria-label="Send" />
      </form>
    </div>
  );
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const conversations = useQuery(() => getConversations(user), [user.id]);
  const list = conversations.data || [];

  const activeId = params.get('with') || (user.role === 'student' && list[0]?.contact.id) || null;
  const active = list.find((c) => c.contact.id === activeId);

  const filtered = useMemo(
    () => list.filter((c) => c.contact.name.toLowerCase().includes(search.trim().toLowerCase())),
    [list, search],
  );

  const select = (id) => setParams(id ? { with: id } : {});

  return (
    <>
      <PageHeader title="Messages" description={user.role === 'trainer' ? 'Chat with your students.' : 'Chat with your trainer.'} />
      {conversations.loading && !conversations.data ? (
        <Loader />
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon={MessageSquare}
            title="No contacts yet"
            description={user.role === 'trainer' ? 'Add a student to start a conversation.' : 'You are not connected to a trainer yet.'}
            action={user.role === 'trainer' && <Link to="/trainer/students"><Button>Go to students</Button></Link>}
          />
        </Card>
      ) : (
        <Card className={`chat ${active ? 'has-active' : ''}`}>
          <div className="chat__sidebar">
            <div className="chat__search">
              <div className="input-icon">
                <Search size={16} />
                <input className="input input-sm" placeholder="Search conversations" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search conversations" />
              </div>
            </div>
            <div className="chat__contacts">
              {filtered.map(({ contact, lastMessage, unread }) => (
                <button
                  key={contact.id}
                  className={`chat-contact ${contact.id === activeId ? 'active' : ''} ${unread ? 'unread' : ''}`}
                  onClick={() => select(contact.id)}
                >
                  <Avatar name={contact.name} src={contact.avatar} size={40} />
                  <div className="grow">
                    <div className="row-between">
                      <span className="truncate" style={{ fontWeight: 600 }}>{contact.name}</span>
                      {lastMessage && <span className="text-xs subtle" style={{ flexShrink: 0 }}>{relativeTime(lastMessage.createdAt)}</span>}
                    </div>
                    <div className="row-between">
                      <span className="chat-contact__preview truncate">
                        {lastMessage ? `${lastMessage.senderId === user.id ? 'You: ' : ''}${lastMessage.content}` : 'No messages yet'}
                      </span>
                      {unread > 0 && <span className="unread-pill">{unread}</span>}
                    </div>
                  </div>
                </button>
              ))}
              {!filtered.length && <p className="text-sm subtle" style={{ padding: 16 }}>No matches.</p>}
            </div>
          </div>
          {active ? (
            <Thread key={active.contact.id} user={user} contact={active.contact} onBack={user.role === 'trainer' ? () => select(null) : undefined} />
          ) : (
            <div className="chat__thread">
              <EmptyState icon={MessageSquare} title="Select a conversation" description="Choose a contact on the left to view the message history." />
            </div>
          )}
        </Card>
      )}
    </>
  );
}
