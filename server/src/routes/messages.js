const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
router.use(auth);

const dir = path.join(__dirname, '../../uploads');
fs.mkdirSync(dir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (_r, f, cb) =>
      cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + (path.extname(f.originalname) || '.jpg')),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  res.json({ url: '/uploads/' + req.file.filename });
});

router.get('/:conversationId/search', async (req, res) => {
  const conv = await Conversation.findOne({ _id: req.params.conversationId, members: req.userId });
  if (!conv) return res.status(403).json({ error: 'Not a member' });
  const q = String(req.query.q || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!q) return res.json([]);
  res.json(await Message.find({ conversation: conv._id, deleted: { $ne: true }, text: new RegExp(q, 'i') })
    .sort({ createdAt: -1 }).limit(50).populate('sender', 'name'));
});

// GET /api/messages/:conversationId?before=<ISO date>&limit=20  (newest first)
router.get('/:conversationId', async (req, res) => {
  const conv = await Conversation.findOne({ _id: req.params.conversationId, members: req.userId });
  if (!conv) return res.status(403).json({ error: 'Not a member' });
  const limit = Math.min(parseInt(req.query.limit) || 20, 50);
  const filter = { conversation: conv._id };
  if (req.query.before) filter.createdAt = { $lt: new Date(req.query.before) };
  const msgs = await Message.find(filter).sort({ createdAt: -1 }).limit(limit).populate('sender', 'name avatar');
  res.json(msgs);
});

module.exports = router;
