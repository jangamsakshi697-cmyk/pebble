const router = require('express').Router();
const auth = require('../middleware/auth');
const Conversation = require('../models/Conversation');
router.use(auth);

const populate = (q) =>
  q.populate('members', 'name avatar isOnline lastSeen')
   .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'name' } });

const shape = (c, uid) => {
  const o = c.toObject();
  o.unread = (c.unread && c.unread.get(String(uid))) || 0;
  return o;
};

// join members' sockets to the new room and tell them
async function announce(req, conv) {
  const io = req.app.get('io');
  for (const m of conv.members) {
    const id = m._id || m;
    io.in(`user:${id}`).socketsJoin(`conv:${conv._id}`);
    io.to(`user:${id}`).emit('conversation:new', { id: conv._id });
  }
}

router.get('/', async (req, res) => {
  const list = await populate(
    Conversation.find({ members: req.userId }).sort({ updatedAt: -1 })
  );
  res.json(list.map((c) => shape(c, req.userId)));
});

router.post('/direct', async (req, res) => {
  const { userId } = req.body;
  if (!userId || userId === req.userId) return res.status(400).json({ error: 'Invalid user' });
  let conv = await Conversation.findOne({
    isGroup: false, members: { $all: [req.userId, userId], $size: 2 },
  });
  if (!conv) {
    conv = await Conversation.create({ members: [req.userId, userId] });
    await announce(req, conv);
  }
  conv = await populate(Conversation.findById(conv._id));
  res.json(shape(conv, req.userId));
});

router.post('/group', async (req, res) => {
  const { name, memberIds = [] } = req.body;
  if (!name || memberIds.length < 1)
    return res.status(400).json({ error: 'Group name and at least one member are required' });
  const members = [...new Set([req.userId, ...memberIds])];
  let conv = await Conversation.create({ isGroup: true, name, members, admins: [req.userId] });
  await announce(req, conv);
  conv = await populate(Conversation.findById(conv._id));
  res.status(201).json(shape(conv, req.userId));
});

router.post('/:id/members', async (req, res) => {
  const conv = await Conversation.findById(req.params.id);
  if (!conv || !conv.isGroup) return res.status(404).json({ error: 'Group not found' });
  if (!conv.admins.map(String).includes(req.userId))
    return res.status(403).json({ error: 'Only admins can add members' });
  await Conversation.updateOne({ _id: conv._id }, { $addToSet: { members: { $each: req.body.userIds || [] } } });
  const updated = await populate(Conversation.findById(conv._id));
  await announce(req, updated);
  res.json(shape(updated, req.userId));
});

module.exports = router;
