export const chatName = (conv, myId) =>
  conv.isGroup ? conv.name : conv.members.find((m) => m._id !== myId)?.name || 'Chat';

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
export const isSameDay = sameDay;

export const timeOnly = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const listTime = (iso) => {
  const now = new Date();
  if (sameDay(iso, now)) return timeOnly(iso);
  if (sameDay(iso, new Date(now - 864e5))) return 'Yesterday';
  return new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short' });
};

export const dayLabel = (iso) => {
  const now = new Date();
  if (sameDay(iso, now)) return 'Today';
  if (sameDay(iso, new Date(now - 864e5))) return 'Yesterday';
  return new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
};

export const lastSeenText = (iso) => {
  if (!iso) return 'offline';
  return sameDay(iso, new Date()) ? `last seen today at ${timeOnly(iso)}` : `last seen ${listTime(iso)}`;
};
