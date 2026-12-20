const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const push = require('../push');

module.exports = (io) => {
  // Recompute sent/delivered/seen from who has received/read it, tell the sender
  async function refresh(msg, members) {
    const need = members.map(String).filter((m) => m !== String(msg.sender));
    const del = new Set(msg.deliveredTo.map(String));
    const seen = new Set(msg.seenBy.map(String));
    let status = 'sent';
    if (need.every((m) => seen.has(m))) status = 'seen';
    else if (need.every((m) => del.has(m))) status = 'delivered';
    if (status !== msg.status) {
      msg.status = status;
      io.to(`user:${msg.sender}`).emit('message:status', {
        messageId: msg._id, conversationId: msg.conversation, status,
      });
    }
  }

  const isOnline = async (uid) => (await io.in(`user:${uid}`).fetchSockets()).length > 0;

  // JWT is sent on connection in handshake.auth
  io.use((socket, next) => {
    try {
      socket.userId = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET).id;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    const uid = socket.userId;
    socket.join(`user:${uid}`);

    const convs = await Conversation.find({ members: uid });
    convs.forEach((c) => socket.join(`conv:${c._id}`));

    await User.findByIdAndUpdate(uid, { isOnline: true });
    socket.broadcast.emit('presence', { userId: uid, isOnline: true });

    // anything sent while I was offline is now "delivered"
    const pending = await Message.find({
      conversation: { $in: convs.map((c) => c._id) },
      sender: { $ne: uid }, deliveredTo: { $ne: uid },
    });
    for (const m of pending) {
      m.deliveredTo.push(uid);
      await refresh(m, convs.find((c) => String(c._id) === String(m.conversation)).members);
      await m.save();
    }

    socket.on('message:send', async ({ conversationId, text, image }, ack) => {
      try {
        if (!text?.trim() && !image) return ack?.({ error: 'Empty message' });
        const conv = await Conversation.findOne({ _id: conversationId, members: uid });
        if (!conv) return ack?.({ error: 'Not a member' });

        const msg = await Message.create({
          conversation: conv._id, sender: uid, text: text?.trim(), image,
          seenBy: [uid], deliveredTo: [uid],
        });
        const others = conv.members.filter((m) => String(m) !== uid);
        for (const m of others) if (await isOnline(m)) msg.deliveredTo.push(m);
        await refresh(msg, conv.members);
        await msg.save();

        const inc = {};
        others.forEach((m) => (inc[`unread.${m}`] = 1));
        await Conversation.updateOne({ _id: conv._id }, { $set: { lastMessage: msg._id }, $inc: inc });

        await msg.populate('sender', 'name avatar');
        io.to(`conv:${conv._id}`).emit('message:new', msg);
        ack?.({ ok: true });
        push(others, conv, msg).catch((e) => console.error('Push failed', e.message));
      } catch (e) {
        console.error(e);
        ack?.({ error: 'Failed to send' });
      }
    });

    // only the sender can edit or delete their own message
    const change = async (messageId, apply, ack) => {
      try {
        const msg = await Message.findOne({ _id: messageId, sender: uid, deleted: false });
        if (!msg || !(await Conversation.exists({ _id: msg.conversation, members: uid })))
          return ack?.({ error: 'Not allowed' });
        apply(msg);
        await msg.save();
        await msg.populate('sender', 'name avatar');
        io.to(`conv:${msg.conversation}`).emit('message:updated', msg);
        ack?.({ ok: true });
      } catch (e) { console.error(e); ack?.({ error: 'Failed' }); }
    };
    socket.on('message:edit', ({ messageId, text }, ack) => {
      if (!text?.trim()) return ack?.({ error: 'Empty message' });
      change(messageId, (m) => { m.text = text.trim(); m.edited = true; }, ack);
    });
    socket.on('message:delete', ({ messageId }, ack) =>
      change(messageId, (m) => { m.deleted = true; m.text = undefined; m.image = undefined; }, ack));

    // I opened a chat: mark messages as seen and clear my unread count
    socket.on('message:seen', async ({ conversationId }) => {
      const conv = await Conversation.findOne({ _id: conversationId, members: uid });
      if (!conv) return;
      await Conversation.updateOne({ _id: conv._id }, { $set: { [`unread.${uid}`]: 0 } });
      const msgs = await Message.find({ conversation: conv._id, sender: { $ne: uid }, seenBy: { $ne: uid } });
      for (const m of msgs) {
        m.seenBy.push(uid);
        if (!m.deliveredTo.map(String).includes(uid)) m.deliveredTo.push(uid);
        await refresh(m, conv.members);
        await m.save();
      }
    });

    socket.on('typing', ({ conversationId, isTyping }) => {
      socket.to(`conv:${conversationId}`).emit('typing', { conversationId, userId: uid, isTyping });
    });

    socket.on('disconnect', async () => {
      if (await isOnline(uid)) return; // still connected on another device
      const lastSeen = new Date();
      await User.findByIdAndUpdate(uid, { isOnline: false, lastSeen });
      socket.broadcast.emit('presence', { userId: uid, isOnline: false, lastSeen });
    });
  });
};
