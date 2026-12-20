const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
router.use(auth);

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!q) return res.json([]);
  const rx = new RegExp(q, 'i');
  const users = await User.find({ _id: { $ne: req.userId }, $or: [{ name: rx }, { email: rx }] })
    .select('name email avatar isOnline').limit(20);
  res.json(users);
});

router.put('/push-token', async (req, res) => {
  const { token } = req.body;
  // one phone belongs to one account at a time
  if (token) await User.updateMany({ pushToken: token }, { pushToken: null });
  await User.findByIdAndUpdate(req.userId, { pushToken: token || null });
  res.json({ ok: true });
});

module.exports = router;
